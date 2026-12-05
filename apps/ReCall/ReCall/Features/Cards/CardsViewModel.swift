import Foundation
import Observation

enum CardsScreen: Equatable {
    case library
    case session
}

@MainActor
@Observable
final class CardsViewModel {
    var notes: [StudyNote] = []
    var cards: [FlashCard] = []
    var screen: CardsScreen = .library
    var sessionQueue: [FlashCard] = []
    var sessionIndex: Int = 0
    var draftAnswer: String = ""
    var selectedOption: String?
    var lastResult: GradeResult?
    var showingFeedback: Bool = false
    var sessionCompletedCount: Int = 0
    var isLoading: Bool = false
    var isSubmitting: Bool = false
    var statusMessage: String?
    var usesRemoteAPI: Bool = false
    var activeProviderLabel: String = "—"
    /// Ultimo nivel de dificuldade gerado (1–5), se veio da API.
    var lastPackDifficulty: Int?

    private let api: EstudosAPIClient
    private let settings: AppSettings

    init(api: EstudosAPIClient = EstudosAPIClient(), settings: AppSettings = .shared) {
        self.api = api
        self.settings = settings
        let seed = Self.makeSeed()
        self.notes = seed.notes
        self.cards = seed.cards
    }

    var openCount: Int { cards.filter { $0.kind == .open }.count }
    var closedCount: Int { cards.filter { $0.kind == .closed }.count }

    var dueCards: [FlashCard] {
        cards.filter(\.isDue).sorted { lhs, rhs in
            if lhs.kind != rhs.kind {
                return lhs.kind == .open && rhs.kind == .closed
            }
            return lhs.dueDate < rhs.dueDate
        }
    }

    var currentCard: FlashCard? {
        guard sessionIndex < sessionQueue.count else { return nil }
        return sessionQueue[sessionIndex]
    }

    var sessionProgressLabel: String {
        guard !sessionQueue.isEmpty else { return "0/0" }
        return "\(min(sessionIndex + 1, sessionQueue.count))/\(sessionQueue.count)"
    }

    var packCompositionLabel: String {
        "\(LLMQuestionPack.openCount) abertas · \(LLMQuestionPack.closedCount) fechadas"
    }

    var isSessionFinished: Bool {
        screen == .session && sessionIndex >= sessionQueue.count
    }

    func loadFromAPI() async {
        isLoading = true
        statusMessage = nil
        defer { isLoading = false }

        do {
            _ = try await api.health()
            let library = try await api.fetchLibrary()
            notes = library.notes.map { $0.toDomain() }
            cards = library.cards.map { $0.toDomain() }
            usesRemoteAPI = true

            if let status = try? await api.fetchLLMStatus() {
                activeProviderLabel = status.fallbackToMock
                    ? "\(status.active) → mock"
                    : status.active
                if status.active != settings.llmProvider {
                    _ = try? await api.setLLMProvider(settings.llmProvider)
                    if let refreshed = try? await api.fetchLLMStatus() {
                        activeProviderLabel = refreshed.fallbackToMock
                            ? "\(refreshed.active) → mock"
                            : refreshed.active
                    }
                }
            }
            statusMessage = "API · \(activeProviderLabel)"
        } catch {
            usesRemoteAPI = false
            activeProviderLabel = "local"
            statusMessage = "Offline — mock local (\(error.localizedDescription))"
        }
    }

    func generateRemotePack(dayFolder: String? = nil) async {
        isLoading = true
        statusMessage = nil
        defer { isLoading = false }

        let folder: String? = {
            if let dayFolder, !dayFolder.isEmpty { return dayFolder }
            let saved = settings.lastVaultDayFolder.trimmingCharacters(in: .whitespacesAndNewlines)
            return saved.isEmpty ? nil : saved
        }()

        do {
            let pack: APIGeneratePackResponse
            let root = settings.vaultPath.trimmingCharacters(in: .whitespacesAndNewlines)
            if let folder, !root.isEmpty {
                pack = try await api.generatePackFromLocalDay(root: root, dayFolder: folder)
            } else if let folder {
                throw LocalVaultError.vaultPathMissing
            } else {
                pack = try await api.generatePack()
            }
            usesRemoteAPI = true
            activeProviderLabel = pack.provider
            lastPackDifficulty = pack.difficulty
            if let folder {
                settings.lastVaultDayFolder = folder
            }

            if let library = try? await api.fetchLibrary() {
                notes = library.notes.map { $0.toDomain() }
                cards = library.cards.map { $0.toDomain() }
            } else {
                notes = [pack.note.toDomain()]
                cards = pack.cards.map { $0.toDomain() }
            }

            let source = folder.map { "dia \($0)" } ?? "texto mock"
            let level = pack.difficulty.map { "N\($0)/5 · " } ?? ""
            statusMessage = "Pacote \(level)\(source) via \(pack.provider) · \(pack.model)"
        } catch {
            statusMessage = "Falha ao gerar pacote: \(error.localizedDescription)"
        }
    }

    /// Starts the standard LLM pack session: 3 open + 2 closed.
    func startPackSession() {
        Task { await startPackSessionAsync() }
    }

    func startPackSessionAsync() async {
        if usesRemoteAPI {
            do {
                let queue = try await api.fetchSessionQueue()
                beginSession(with: queue.cards.map { $0.toDomain() })
                return
            } catch {
                statusMessage = "Fila remota falhou — usando local."
            }
        }

        let open = Array(cards.filter { $0.kind == .open && $0.isDue }.prefix(LLMQuestionPack.openCount))
        let closed = Array(cards.filter { $0.kind == .closed && $0.isDue }.prefix(LLMQuestionPack.closedCount))
        var queue = open + closed
        if queue.count < LLMQuestionPack.totalCount {
            queue = Array(cards.prefix(LLMQuestionPack.totalCount))
        }
        beginSession(with: queue)
    }

    func startSession(dueOnly: Bool = true) {
        if dueOnly {
            startPackSession()
            return
        }
        beginSession(with: cards)
    }

    func exitSession() {
        screen = .library
        sessionQueue = []
        sessionIndex = 0
        draftAnswer = ""
        selectedOption = nil
        lastResult = nil
        showingFeedback = false
    }

    func selectOption(_ option: String) {
        guard !showingFeedback, !isSubmitting else { return }
        selectedOption = option
        draftAnswer = option
    }

    func submitAnswer() {
        Task { await submitAnswerAsync() }
    }

    func submitAnswerAsync() async {
        guard var card = currentCard, !showingFeedback, !isSubmitting else { return }
        let answer = card.kind == .closed ? (selectedOption ?? "") : draftAnswer
        isSubmitting = true
        defer { isSubmitting = false }

        // Online: SRS só na API (card já vem agendado). Offline: SM-2 lite local.
        if usesRemoteAPI {
            do {
                let outcome = try await api.answerCard(id: card.id, answer: answer)
                let scheduled = outcome.card.toDomain()
                upsert(scheduled)
                lastResult = outcome.result.toDomain()
                showingFeedback = true
                sessionCompletedCount += 1
                activeProviderLabel = outcome.provider
                statusMessage = "SRS · API (\(outcome.provider))"
                return
            } catch {
                statusMessage = "Correcao remota falhou — SRS local (fallback)."
            }
        }

        let result = AnswerGrader.grade(card: card, userAnswer: answer)
        card.lastUserAnswer = answer
        card.lastFeedback = result.feedback
        let scheduled = SRSScheduler.schedule(card: card, grade: result.grade)
        upsert(scheduled)
        lastResult = result
        showingFeedback = true
        sessionCompletedCount += 1
    }

    func advanceAfterFeedback() {
        guard showingFeedback else { return }
        showingFeedback = false
        lastResult = nil
        draftAnswer = ""
        selectedOption = nil
        sessionIndex += 1
    }

    private func beginSession(with queue: [FlashCard]) {
        guard !queue.isEmpty else { return }
        sessionQueue = queue
        sessionIndex = 0
        draftAnswer = ""
        selectedOption = nil
        lastResult = nil
        showingFeedback = false
        sessionCompletedCount = 0
        screen = .session
    }

    private func upsert(_ card: FlashCard) {
        if let index = cards.firstIndex(where: { $0.id == card.id }) {
            cards[index] = card
        } else {
            cards.append(card)
        }
        if let queueIndex = sessionQueue.firstIndex(where: { $0.id == card.id }) {
            sessionQueue[queueIndex] = card
        }
    }

    /// Fallback local se a API estiver offline.
    private static func makeSeed() -> (notes: [StudyNote], cards: [FlashCard]) {
        let note = StudyNote(
            title: "SwiftUI + SRS",
            body: """
            SwiftUI usa uma hierarquia de views declarativa.
            @State controla estado local da tela.
            SRS agenda revisoes pelo intervalo e facilidade.
            O vault diario fica em ESTUDOS/DD-MM-YY.
            """,
            sourcePath: "ESTUDOS/02-12-26/swiftui.md",
            dayFolder: "02-12-26"
        )

        let open: [FlashCard] = [
            FlashCard(
                kind: .open,
                question: "O que controla estado local de uma tela em SwiftUI?",
                referenceAnswer: "@State controla estado local da tela",
                noteID: note.id,
                sourcePath: note.sourcePath
            ),
            FlashCard(
                kind: .open,
                question: "Como o SwiftUI descreve a interface?",
                referenceAnswer: "Hierarquia de views declarativa",
                noteID: note.id,
                sourcePath: note.sourcePath
            ),
            FlashCard(
                kind: .open,
                question: "O que o SRS usa para remarcar um cartao?",
                referenceAnswer: "Intervalo e facilidade",
                noteID: note.id,
                sourcePath: note.sourcePath
            )
        ]

        let closed: [FlashCard] = [
            FlashCard(
                kind: .closed,
                question: "Qual pasta diaria o app le no vault?",
                referenceAnswer: "ESTUDOS/DD-MM-YY",
                options: [
                    "NOTES/YYYY-MM-DD",
                    "ESTUDOS/DD-MM-YY",
                    "VAULT/hoje",
                    "OBSIDIAN/daily"
                ],
                noteID: note.id,
                sourcePath: note.sourcePath
            ),
            FlashCard(
                kind: .closed,
                question: "Quantas perguntas a LLM gera por pacote?",
                referenceAnswer: "3 abertas e 2 fechadas",
                options: [
                    "5 abertas",
                    "2 abertas e 3 fechadas",
                    "3 abertas e 2 fechadas",
                    "10 cloze"
                ],
                noteID: note.id,
                sourcePath: note.sourcePath
            )
        ]

        return (notes: [note], cards: open + closed)
    }
}
