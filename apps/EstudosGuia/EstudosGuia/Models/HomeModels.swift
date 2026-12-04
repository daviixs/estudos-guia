import Foundation

enum DayStatus: Equatable {
    case empty
    case studied
    case missed
    case today
}

enum StudyColumn: String, CaseIterable, Identifiable {
    case todo = "A estudar"
    case doing = "Estudando"
    case done = "Feito"

    var id: String { rawValue }

    /// Valor enviado/recebido pela API (`todo` | `doing` | `done`).
    var apiValue: String {
        switch self {
        case .todo: "todo"
        case .doing: "doing"
        case .done: "done"
        }
    }

    init?(apiValue: String) {
        switch apiValue.lowercased() {
        case "todo", "a estudar": self = .todo
        case "doing", "estudando": self = .doing
        case "done", "feito": self = .done
        default: return nil
        }
    }
}

enum PlanEntryKind: String {
    case revisao
    case bloco
    case sessao
}

/// Espelha `buildTodayPlan` da API (fallback offline).
enum TodayPlanBuilder {
    static func build(
        cards: [FlashCard],
        studyItems: [StudyItem],
        now: Date = .now,
        calendar: Calendar = .current
    ) -> (entries: [PlanEntry], progressLabel: String) {
        let due = cards
            .filter(\.isDue)
            .sorted { $0.dueDate < $1.dueDate }

        let reviewedToday = cards.filter { card in
            guard let reviewed = card.lastReviewedAt else { return false }
            return calendar.isDate(reviewed, inSameDayAs: now)
        }.count

        let queue = studyItems.filter { $0.column == .todo || $0.column == .doing }

        var entries: [PlanEntry] = []

        if !due.isEmpty {
            entries.append(
                PlanEntry(
                    id: UUID(),
                    title: "Sessão de cards",
                    subtitle: "\(due.count) cartão(ões) devido(s) · pacote 3+2",
                    kind: .sessao,
                    timeRange: nil,
                    isCollapsedGroup: false,
                    collapsedCount: nil
                )
            )

            for card in due.prefix(3) {
                entries.append(
                    PlanEntry(
                        id: card.id,
                        title: "Revisão",
                        subtitle: card.question,
                        kind: .revisao,
                        timeRange: nil,
                        isCollapsedGroup: false,
                        collapsedCount: nil
                    )
                )
            }

            if due.count > 3 {
                let extra = due.count - 3
                entries.append(
                    PlanEntry(
                        id: UUID(),
                        title: "mais \(extra) revisões",
                        subtitle: "",
                        kind: .revisao,
                        timeRange: nil,
                        isCollapsedGroup: true,
                        collapsedCount: extra
                    )
                )
            }
        }

        for item in queue {
            let columnLabel = item.column == .doing ? "Estudando" : "A estudar"
            entries.append(
                PlanEntry(
                    id: item.id,
                    title: item.title,
                    subtitle: "\(item.detail) · \(columnLabel)",
                    kind: .bloco,
                    timeRange: nil,
                    isCollapsedGroup: false,
                    collapsedCount: nil
                )
            )
        }

        let reviewTotal = reviewedToday + due.count
        let reviewPart = reviewTotal == 0
            ? "Nenhuma revisão devida"
            : "\(reviewedToday) de \(reviewTotal) revisões"
        let kanbanPart = queue.isEmpty ? "kanban vazio" : "\(queue.count) no kanban"
        return (entries, "\(reviewPart) · \(kanbanPart)")
    }
}

struct CalendarDay: Identifiable, Equatable {
    let id: Date
    let dayNumber: Int
    let status: DayStatus
    let inCurrentMonth: Bool
}

enum DayLogKind: String, Equatable {
    case completedStudy
    case review
    case pomodoro
    case note

    var sectionTitle: String {
        switch self {
        case .completedStudy: "Feito no kanban"
        case .review: "Revisões"
        case .pomodoro: "Foco"
        case .note: "Notas"
        }
    }
}

struct DayLogEntry: Identifiable, Equatable {
    let id: UUID
    var kind: DayLogKind
    var title: String
    var detail: String

    init(id: UUID = UUID(), kind: DayLogKind, title: String, detail: String = "") {
        self.id = id
        self.kind = kind
        self.title = title
        self.detail = detail
    }
}

struct DayLog: Equatable {
    var dayStart: Date
    var entries: [DayLogEntry]
    var focusSessions: Int
    var focusMinutes: Int

    var isEmpty: Bool {
        entries.isEmpty && focusSessions == 0
    }
}

struct StudyItem: Identifiable, Equatable {
    let id: UUID
    var title: String
    var detail: String
    var column: StudyColumn
}

struct PlanEntry: Identifiable, Equatable {
    let id: UUID
    var title: String
    var subtitle: String
    var kind: PlanEntryKind
    var timeRange: String?
    var isCollapsedGroup: Bool
    var collapsedCount: Int?
}

struct MonthGoal: Equatable {
    var studiedDays: Int
    var elapsedDays: Int

    var progress: Double {
        guard elapsedDays > 0 else { return 0 }
        return min(1, Double(studiedDays) / Double(elapsedDays))
    }

    var percentLabel: String {
        "\(Int((progress * 100).rounded()))%"
    }

    var summaryLabel: String {
        "\(studiedDays) de \(elapsedDays) dias"
    }
}