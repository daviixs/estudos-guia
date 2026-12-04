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
    var usesRemoteAPI: Bool = false
    var statusMessage: String?

    private let calendar: Calendar
    private let api: EstudosAPIClient

    init(calendar: Calendar = .current, api: EstudosAPIClient = EstudosAPIClient()) {
        self.calendar = calendar
        self.api = api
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

    func goalsCompleted(on day: Date) -> [StudyGoal] {
        activeGoals.filter { $0.isCompleted(on: day, calendar: calendar) }
    }

    func loadFromAPI() async {
        do {
            let summary = try await api.fetchStreak()
            goals = summary.goals.map { $0.toDomain(calendar: calendar) }
            usesRemoteAPI = true
            statusMessage = "Streak · API"
        } catch {
            usesRemoteAPI = false
            statusMessage = "Streak offline — seed local"
        }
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
        let target = draftTargetPerWeek
        let editingID = editingGoalID

        cancelDraft()

        if usesRemoteAPI {
            Task {
                do {
                    if let editingID {
                        let updated = try await api.updateGoal(
                            id: editingID,
                            title: title,
                            detail: detail,
                            targetPerWeek: target
                        )
                        upsert(updated.toDomain(calendar: calendar))
                    } else {
                        let created = try await api.createGoal(
                            title: title,
                            detail: detail,
                            targetPerWeek: target
                        )
                        goals.insert(created.toDomain(calendar: calendar), at: 0)
                    }
                } catch {
                    statusMessage = "Falha ao salvar meta: \(error.localizedDescription)"
                    await loadFromAPI()
                }
            }
            return true
        }

        if let editingID,
           let index = goals.firstIndex(where: { $0.id == editingID }) {
            goals[index].title = title
            goals[index].detail = detail
            goals[index].targetPerWeek = target
        } else {
            goals.insert(
                StudyGoal(title: title, detail: detail, targetPerWeek: target),
                at: 0
            )
        }
        return true
    }

    func archive(_ goal: StudyGoal) {
        guard let index = goals.firstIndex(where: { $0.id == goal.id }) else { return }
        goals[index].isArchived = true

        guard usesRemoteAPI else { return }
        Task {
            do {
                let archived = try await api.archiveGoal(id: goal.id)
                upsert(archived.toDomain(calendar: calendar))
            } catch {
                statusMessage = "Falha ao arquivar: \(error.localizedDescription)"
                await loadFromAPI()
            }
        }
    }

    func toggleToday(_ goal: StudyGoal) {
        guard let index = goals.firstIndex(where: { $0.id == goal.id }) else { return }

        if usesRemoteAPI {
            Task {
                do {
                    let updated = try await api.toggleGoalToday(id: goal.id)
                    upsert(updated.toDomain(calendar: calendar))
                } catch {
                    statusMessage = "Falha ao marcar dia: \(error.localizedDescription)"
                    await loadFromAPI()
                }
            }
            return
        }

        let today = calendar.dateComponents([.year, .month, .day], from: .now)
        if goals[index].completedDates.contains(today) {
            goals[index].completedDates.remove(today)
        } else {
            goals[index].completedDates.insert(today)
        }
        recalculateStreak(at: index)
    }

    private func upsert(_ goal: StudyGoal) {
        if let index = goals.firstIndex(where: { $0.id == goal.id }) {
            goals[index] = goal
        } else {
            goals.insert(goal, at: 0)
        }
    }

    private func recalculateStreak(at index: Int) {
        var streak = 0
        var cursor = calendar.startOfDay(for: .now)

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
