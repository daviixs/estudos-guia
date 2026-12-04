import Foundation

struct StudyNote: Identifiable, Equatable, Hashable {
    let id: UUID
    var title: String
    var body: String
    var sourcePath: String
    var dayFolder: String

    init(
        id: UUID = UUID(),
        title: String,
        body: String,
        sourcePath: String,
        dayFolder: String
    ) {
        self.id = id
        self.title = title
        self.body = body
        self.sourcePath = sourcePath
        self.dayFolder = dayFolder
    }
}

enum QuestionKind: String, CaseIterable, Identifiable {
    case open = "ABERTA"
    case closed = "FECHADA"

    var id: String { rawValue }
}

enum ReviewGrade: String, CaseIterable, Identifiable {
    case again = "ERRADO"
    case hard = "PARCIAL"
    case good = "CERTO"
    case easy = "FACIL"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .again: "Errado"
        case .hard: "Parcial"
        case .good: "Certo"
        case .easy: "Facil"
        }
    }
}

enum CardQueue: String, Codable, CaseIterable {
    case new
    case learning
    case review
    case relearning
}

struct FlashCard: Identifiable, Equatable, Hashable {
    let id: UUID
    var kind: QuestionKind
    var question: String
    var referenceAnswer: String
    /// Only for closed questions (typically 4 options).
    var options: [String]
    var noteID: UUID?
    var sourcePath: String
    var intervalDays: Int
    var ease: Double
    var repetitions: Int
    var dueDate: Date
    var lastReviewedAt: Date?
    var lastUserAnswer: String?
    var lastFeedback: String?
    var queue: CardQueue
    var learningStep: Int
    var lapses: Int

    init(
        id: UUID = UUID(),
        kind: QuestionKind,
        question: String,
        referenceAnswer: String,
        options: [String] = [],
        noteID: UUID? = nil,
        sourcePath: String = "",
        intervalDays: Int = 0,
        ease: Double = 2.5,
        repetitions: Int = 0,
        dueDate: Date = .now,
        lastReviewedAt: Date? = nil,
        lastUserAnswer: String? = nil,
        lastFeedback: String? = nil,
        queue: CardQueue? = nil,
        learningStep: Int = 0,
        lapses: Int = 0
    ) {
        self.id = id
        self.kind = kind
        self.question = question
        self.referenceAnswer = referenceAnswer
        self.options = options
        self.noteID = noteID
        self.sourcePath = sourcePath
        self.intervalDays = intervalDays
        self.ease = ease
        self.repetitions = repetitions
        self.dueDate = dueDate
        self.lastReviewedAt = lastReviewedAt
        self.lastUserAnswer = lastUserAnswer
        self.lastFeedback = lastFeedback
        if let queue {
            self.queue = queue
        } else if intervalDays > 0 || repetitions > 0 {
            self.queue = .review
        } else {
            self.queue = .new
        }
        self.learningStep = learningStep
        self.lapses = lapses
    }

    var isDue: Bool {
        dueDate <= .now
    }
}

/// Fixed LLM generation contract for a study pack.
enum LLMQuestionPack {
    static let openCount = 3
    static let closedCount = 2
    static let totalCount = openCount + closedCount
}

struct GradeResult: Equatable {
    var grade: ReviewGrade
    var feedback: String
}

enum SRSScheduler {
    /// Anki SM-2 — **só fallback offline**. Online a API agenda em `scheduleCard`.
    private static let learningStepsMinutes = [1, 10]
    private static let relearningStepsMinutes = [10]
    private static let graduatingIntervalDays = 1
    private static let easyIntervalDays = 4
    private static let easyBonus = 1.3
    private static let hardFactor = 1.2
    private static let intervalModifier = 1.0
    private static let minimumEase = 1.3
    private static let maximumIntervalDays = 36500
    private static let newIntervalFactor = 0.0
    private static let lapseEasePenalty = 0.2

    static func schedule(card: FlashCard, grade: ReviewGrade, now: Date = .now) -> FlashCard {
        var next = card
        next.lastReviewedAt = now

        switch next.queue {
        case .new, .learning:
            if next.queue == .new {
                next.queue = .learning
                next.learningStep = 0
            }
            next = scheduleLearningLike(
                next,
                grade: grade,
                now: now,
                steps: learningStepsMinutes,
                mode: .learning
            )
        case .relearning:
            next = scheduleLearningLike(
                next,
                grade: grade,
                now: now,
                steps: relearningStepsMinutes,
                mode: .relearning
            )
        case .review:
            next = scheduleReview(next, grade: grade, now: now)
        }

        return next
    }

    private enum LearningMode {
        case learning
        case relearning
    }

    private static func scheduleLearningLike(
        _ card: FlashCard,
        grade: ReviewGrade,
        now: Date,
        steps: [Int],
        mode: LearningMode
    ) -> FlashCard {
        var next = card
        let step = max(0, next.learningStep)

        switch grade {
        case .again:
            next.queue = mode == .learning ? .learning : .relearning
            next.learningStep = 0
            next.dueDate = addMinutes(now, minutes: steps.first ?? 1)
        case .hard:
            let current = stepMinutes(steps, index: step, fallback: 1)
            next.queue = mode == .learning ? .learning : .relearning
            next.learningStep = step
            next.dueDate = addMinutes(now, minutes: max(1, Int((Double(current) / 2.0).rounded())))
        case .good:
            let nextStep = step + 1
            if nextStep < steps.count {
                next.queue = mode == .learning ? .learning : .relearning
                next.learningStep = nextStep
                next.dueDate = addMinutes(now, minutes: stepMinutes(steps, index: nextStep, fallback: 10))
            } else if mode == .relearning {
                let interval = clampInterval(max(1, next.intervalDays > 0 ? next.intervalDays : graduatingIntervalDays))
                next.queue = .review
                next.learningStep = 0
                next.intervalDays = interval
                next.repetitions += 1
                next.dueDate = addDays(now, days: interval)
            } else {
                next = graduateToReview(next, intervalDays: graduatingIntervalDays, now: now, easeDelta: 0)
            }
        case .easy:
            if mode == .relearning {
                let base = max(next.intervalDays, 1)
                let interval = clampInterval(
                    max(1, Int((Double(base) * next.ease * easyBonus * intervalModifier).rounded()))
                )
                next.queue = .review
                next.learningStep = 0
                next.intervalDays = interval
                next.ease = clampEase(next.ease + 0.15)
                next.repetitions += 1
                next.dueDate = addDays(now, days: interval)
            } else {
                next = graduateToReview(next, intervalDays: easyIntervalDays, now: now, easeDelta: 0.15)
            }
        }

        return next
    }

    private static func scheduleReview(
        _ card: FlashCard,
        grade: ReviewGrade,
        now: Date
    ) -> FlashCard {
        var next = card
        switch grade {
        case .again:
            next.queue = .relearning
            next.learningStep = 0
            next.lapses += 1
            next.ease = clampEase(next.ease - lapseEasePenalty)
            next.intervalDays = clampInterval(Int((Double(next.intervalDays) * newIntervalFactor).rounded()))
            next.dueDate = addMinutes(now, minutes: relearningStepsMinutes.first ?? 10)
        case .hard:
            let base = max(next.intervalDays, 1)
            let interval = clampInterval(
                max(1, Int((Double(base) * hardFactor * intervalModifier).rounded()))
            )
            next.intervalDays = interval
            next.ease = clampEase(next.ease - 0.15)
            next.repetitions += 1
            next.dueDate = addDays(now, days: interval)
        case .good:
            let base = max(next.intervalDays, 1)
            let interval = clampInterval(
                max(1, Int((Double(base) * next.ease * intervalModifier).rounded()))
            )
            next.intervalDays = interval
            next.repetitions += 1
            next.dueDate = addDays(now, days: interval)
        case .easy:
            let base = max(next.intervalDays, 1)
            let interval = clampInterval(
                max(1, Int((Double(base) * next.ease * easyBonus * intervalModifier).rounded()))
            )
            next.intervalDays = interval
            next.ease = clampEase(next.ease + 0.15)
            next.repetitions += 1
            next.dueDate = addDays(now, days: interval)
        }
        return next
    }

    private static func graduateToReview(
        _ card: FlashCard,
        intervalDays: Int,
        now: Date,
        easeDelta: Double
    ) -> FlashCard {
        var next = card
        let interval = clampInterval(max(1, intervalDays))
        next.queue = .review
        next.learningStep = 0
        next.intervalDays = interval
        next.ease = clampEase(next.ease + easeDelta)
        next.repetitions += 1
        next.dueDate = addDays(now, days: interval)
        return next
    }

    private static func stepMinutes(_ steps: [Int], index: Int, fallback: Int) -> Int {
        guard !steps.isEmpty else { return fallback }
        let safe = min(max(0, index), steps.count - 1)
        return steps[safe]
    }

    private static func clampEase(_ ease: Double) -> Double {
        max(minimumEase, ease)
    }

    private static func clampInterval(_ days: Int) -> Int {
        min(maximumIntervalDays, max(0, days))
    }

    private static func addMinutes(_ date: Date, minutes: Int) -> Date {
        Calendar.current.date(byAdding: .minute, value: minutes, to: date) ?? date
    }

    private static func addDays(_ date: Date, days: Int) -> Date {
        Calendar.current.date(byAdding: .day, value: days, to: date) ?? date
    }
}

enum AnswerGrader {
    static func grade(card: FlashCard, userAnswer: String) -> GradeResult {
        switch card.kind {
        case .closed:
            return gradeClosed(userAnswer: userAnswer, reference: card.referenceAnswer)
        case .open:
            return gradeOpen(userAnswer: userAnswer, reference: card.referenceAnswer)
        }
    }

    private static func gradeClosed(userAnswer: String, reference: String) -> GradeResult {
        let answer = normalize(userAnswer)
        let ref = normalize(reference)
        guard !answer.isEmpty else {
            return GradeResult(grade: .again, feedback: "Escolha uma alternativa.")
        }
        if answer == ref {
            return GradeResult(grade: .good, feedback: "Alternativa correta.")
        }
        return GradeResult(grade: .again, feedback: "Alternativa incorreta. Gabarito: \(reference)")
    }

    private static func gradeOpen(userAnswer: String, reference: String) -> GradeResult {
        let answer = normalize(userAnswer)
        let ref = normalize(reference)

        guard !answer.isEmpty else {
            return GradeResult(grade: .again, feedback: "Resposta vazia. Tente escrever o essencial.")
        }

        if answer == ref || ref.contains(answer) || answer.contains(ref) {
            let short = answer.count <= max(12, ref.count / 2)
            return GradeResult(
                grade: short ? .easy : .good,
                feedback: short
                    ? "Direto e correto. Intervalo maior."
                    : "Bateu com o gabarito. Bom recall."
            )
        }

        let answerTokens = Set(answer.split(separator: " ").map(String.init))
        let refTokens = Set(ref.split(separator: " ").map(String.init))
        let overlap = answerTokens.intersection(refTokens).count
        let ratio = Double(overlap) / Double(max(refTokens.count, 1))

        if ratio >= 0.45 {
            return GradeResult(
                grade: .hard,
                feedback: "Parcialmente certo. Faltou precisao em relacao ao gabarito."
            )
        }

        return GradeResult(
            grade: .again,
            feedback: "Nao bateu com o gabarito. Revise e tente de novo em breve."
        )
    }

    private static func normalize(_ text: String) -> String {
        text
            .folding(options: .diacriticInsensitive, locale: .current)
            .lowercased()
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
    }
}