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
}

enum PlanEntryKind: String {
    case revisao
    case bloco
    case sessao
}

struct CalendarDay: Identifiable, Equatable {
    let id: Date
    let dayNumber: Int
    let status: DayStatus
    let inCurrentMonth: Bool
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