import Foundation

struct StudyGoal: Identifiable, Equatable, Hashable {
    let id: UUID
    var title: String
    var detail: String
    var targetPerWeek: Int
    var currentStreak: Int
    var bestStreak: Int
    var completedDates: Set<DateComponents>
    var createdAt: Date
    var isArchived: Bool

    init(
        id: UUID = UUID(),
        title: String,
        detail: String = "",
        targetPerWeek: Int = 5,
        currentStreak: Int = 0,
        bestStreak: Int = 0,
        completedDates: Set<DateComponents> = [],
        createdAt: Date = .now,
        isArchived: Bool = false
    ) {
        self.id = id
        self.title = title
        self.detail = detail
        self.targetPerWeek = min(7, max(1, targetPerWeek))
        self.currentStreak = currentStreak
        self.bestStreak = bestStreak
        self.completedDates = completedDates
        self.createdAt = createdAt
        self.isArchived = isArchived
    }

    func isCompleted(on day: Date, calendar: Calendar = .current) -> Bool {
        let components = calendar.dateComponents([.year, .month, .day], from: day)
        return completedDates.contains(components)
    }
}