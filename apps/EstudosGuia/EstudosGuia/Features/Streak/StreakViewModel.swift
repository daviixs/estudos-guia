import Foundation
import Observation

@MainActor
@Observable
final class StreakViewModel {
    var goals: [StudyGoal]
    var draftTitle: String = ""
    var draftDetail: String = ""
    var draftTargetPerWeek: Int = 5
    var isCreating: Bool = false
    var editingGoalID: UUID?

    private let calendar: Calendar

    init(calendar: Calendar = .current) {
        self.calendar = calendar
        self.goals = Self.seedGoals(calendar: calendar)
    }

    var activeGoals: [StudyGoal] {
        goals.filter { !$0.isArchived }.sorted { $0.createdAt > $1.createdAt }
    }

    var longestCurrentStreak: Int {
        activeGoals.map(\.currentStreak).max() ?? 0
    }

    var goalsHitToday: Int {
        activeGoals.filter { $0.isCompleted(on: .now, calendar: calendar) }.count
    }

    func beginCreate() {
        editingGoalID = nil
        draftTitle = ""
        draftDetail = ""
        draftTargetPerWeek = 5
        isCreating = true
    }

    func beginEdit(_ goal: StudyGoal) {
        editingGoalID = goal.id
        draftTitle = goal.title
        draftDetail = goal.detail
        draftTargetPerWeek = goal.targetPerWeek
        isCreating = true
    }

    func cancelDraft() {
        isCreating = false
        editingGoalID = nil
        draftTitle = ""
        draftDetail = ""
        draftTargetPerWeek = 5
    }

    @discardableResult
    func saveDraft() -> Bool {
        let title = draftTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty else { return false }
        let detail = draftDetail.trimmingCharacters(in: .whitespacesAndNewlines)

        if let editingGoalID,
           let index = goals.firstIndex(where: { $0.id == editingGoalID }) {
            goals[index].title = title
            goals[index].detail = detail
            goals[index].targetPerWeek = draftTargetPerWeek
        } else {
            goals.insert(
                StudyGoal(
                    title: title,
                    detail: detail,
                    targetPerWeek: draftTargetPerWeek
                ),
                at: 0
            )
        }

        cancelDraft()
        return true
    }

    func archive(_ goal: StudyGoal) {
        guard let index = goals.firstIndex(where: { $0.id == goal.id }) else { return }
        goals[index].isArchived = true
    }

    func toggleToday(_ goal: StudyGoal) {
        guard let index = goals.firstIndex(where: { $0.id == goal.id }) else { return }
        let today = calendar.dateComponents([.year, .month, .day], from: .now)
        if goals[index].completedDates.contains(today) {
            goals[index].completedDates.remove(today)
        } else {
            goals[index].completedDates.insert(today)
        }
        recalculateStreak(at: index)
    }

    private func recalculateStreak(at index: Int) {
        var streak = 0
        var cursor = calendar.startOfDay(for: .now)

        // If today not completed, streak counts through yesterday.
        let todayComponents = calendar.dateComponents([.year, .month, .day], from: cursor)
        if !goals[index].completedDates.contains(todayComponents) {
            guard let yesterday = calendar.date(byAdding: .day, value: -1, to: cursor) else {
                goals[index].currentStreak = 0
                return
            }
            cursor = yesterday
        }

        while true {
            let components = calendar.dateComponents([.year, .month, .day], from: cursor)
            if goals[index].completedDates.contains(components) {
                streak += 1
                guard let previous = calendar.date(byAdding: .day, value: -1, to: cursor) else { break }
                cursor = previous
            } else {
                break
            }
        }

        goals[index].currentStreak = streak
        goals[index].bestStreak = max(goals[index].bestStreak, streak)
    }

    private static func seedGoals(calendar: Calendar) -> [StudyGoal] {
        let today = calendar.startOfDay(for: .now)
        func day(_ offset: Int) -> DateComponents {
            let date = calendar.date(byAdding: .day, value: offset, to: today) ?? today
            return calendar.dateComponents([.year, .month, .day], from: date)
        }

        return [
            StudyGoal(
                title: "Estudar todo dia",
                detail: "Pelo menos uma sessao em ESTUDOS/DD-MM-YY",
                targetPerWeek: 7,
                currentStreak: 4,
                bestStreak: 12,
                completedDates: [day(0), day(-1), day(-2), day(-3)]
            ),
            StudyGoal(
                title: "3 pomodoros",
                detail: "Completar tres ciclos de foco",
                targetPerWeek: 5,
                currentStreak: 2,
                bestStreak: 6,
                completedDates: [day(0), day(-1)]
            )
        ]
    }
}