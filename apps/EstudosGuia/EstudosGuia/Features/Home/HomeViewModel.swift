import Foundation
import Observation

@MainActor
@Observable
final class HomeViewModel {
    var monthGoal: MonthGoal
    var calendarDays: [CalendarDay]
    var studyItems: [StudyItem]
    var planEntries: [PlanEntry]
    var monthTitle: String
    var planProgressLabel: String

    init(now: Date = .now, calendar: Calendar = .current) {
        let mock = Self.makeMock(now: now, calendar: calendar)
        self.monthGoal = mock.goal
        self.calendarDays = mock.days
        self.studyItems = mock.items
        self.planEntries = mock.plan
        self.monthTitle = mock.monthTitle
        self.planProgressLabel = mock.planProgressLabel
    }

    func items(in column: StudyColumn) -> [StudyItem] {
        studyItems.filter { $0.column == column }
    }

    func move(_ item: StudyItem, to column: StudyColumn) {
        guard let index = studyItems.firstIndex(where: { $0.id == item.id }) else { return }
        studyItems[index].column = column
    }

    private struct MockBundle {
        var goal: MonthGoal
        var days: [CalendarDay]
        var items: [StudyItem]
        var plan: [PlanEntry]
        var monthTitle: String
        var planProgressLabel: String
    }

    private static func makeMock(now: Date, calendar: Calendar) -> MockBundle {
        let components = calendar.dateComponents([.year, .month, .day], from: now)
        guard
            let year = components.year,
            let month = components.month,
            let todayDay = components.day,
            let monthStart = calendar.date(from: DateComponents(year: year, month: month, day: 1)),
            let dayRange = calendar.range(of: .day, in: .month, for: monthStart)
        else {
            return MockBundle(
                goal: MonthGoal(studiedDays: 0, elapsedDays: 1),
                days: [],
                items: [],
                plan: [],
                monthTitle: "Mês",
                planProgressLabel: "0 de 0 atividades"
            )
        }

        let studiedPattern: Set<Int> = [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16, 17, 19, 20, 22, 24, 25]
        let missedPattern: Set<Int> = [4, 7, 11, 14, 18, 21, 23]

        var days: [CalendarDay] = []

        let weekdayOfFirst = calendar.component(.weekday, from: monthStart)
        // Calendar weekday: 1 = Sunday. Make Monday-first grid.
        let mondayBasedIndex = (weekdayOfFirst + 5) % 7
        if mondayBasedIndex > 0, let previousMonth = calendar.date(byAdding: .day, value: -mondayBasedIndex, to: monthStart) {
            for offset in 0..<mondayBasedIndex {
                if let date = calendar.date(byAdding: .day, value: offset, to: previousMonth) {
                    let dayNumber = calendar.component(.day, from: date)
                    days.append(CalendarDay(id: date, dayNumber: dayNumber, status: .empty, inCurrentMonth: false))
                }
            }
        }

        var studiedCount = 0
        for day in dayRange {
            guard let date = calendar.date(from: DateComponents(year: year, month: month, day: day)) else { continue }
            let status: DayStatus
            if day == todayDay {
                status = .today
            } else if day > todayDay {
                status = .empty
            } else if studiedPattern.contains(day) {
                status = .studied
                studiedCount += 1
            } else if missedPattern.contains(day) {
                status = .missed
            } else {
                status = .empty
            }
            days.append(CalendarDay(id: date, dayNumber: day, status: status, inCurrentMonth: true))
        }

        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "pt_BR")
        formatter.dateFormat = "MMMM yyyy"
        let monthTitle = formatter.string(from: monthStart).capitalized

        let items: [StudyItem] = [
            StudyItem(id: UUID(), title: "Classes de palavras", detail: "Revisão D+1 · gramática", column: .todo),
            StudyItem(id: UUID(), title: "Edital 2022", detail: "Fase 0 · leitura guiada", column: .todo),
            StudyItem(id: UUID(), title: "SwiftUI layout", detail: "Notas de hoje · ESTUDOS", column: .doing),
            StudyItem(id: UUID(), title: "SRS — cartões LLM", detail: "Sessão de perguntas", column: .doing),
            StudyItem(id: UUID(), title: "Machado — capítulo 2", detail: "Leitura da noite", column: .done)
        ]

        let plan: [PlanEntry] = [
            PlanEntry(id: UUID(), title: "Revisão D+1", subtitle: "Classes de palavras", kind: .revisao, timeRange: nil, isCollapsedGroup: false, collapsedCount: nil),
            PlanEntry(id: UUID(), title: "Revisão D+1", subtitle: "Concordância verbal", kind: .revisao, timeRange: nil, isCollapsedGroup: false, collapsedCount: nil),
            PlanEntry(id: UUID(), title: "mais 3 revisões", subtitle: "", kind: .revisao, timeRange: nil, isCollapsedGroup: true, collapsedCount: 3),
            PlanEntry(id: UUID(), title: "Fase 0", subtitle: "Ler o edital de 2022 e marcar o que ainda não caiu", kind: .bloco, timeRange: "20:00 - 21:00", isCollapsedGroup: false, collapsedCount: nil),
            PlanEntry(id: UUID(), title: "Sessão de cards", subtitle: "Perguntas da LLM sobre as notas de hoje", kind: .sessao, timeRange: "21:10 - 21:40", isCollapsedGroup: false, collapsedCount: nil),
            PlanEntry(id: UUID(), title: "Leitura da noite", subtitle: "Machado de Assis — Dom Casmurro", kind: .bloco, timeRange: "22:40 - 22:55", isCollapsedGroup: false, collapsedCount: nil)
        ]

        return MockBundle(
            goal: MonthGoal(studiedDays: studiedCount, elapsedDays: max(todayDay - 1, 1)),
            days: days,
            items: items,
            plan: plan,
            monthTitle: monthTitle,
            planProgressLabel: "0 de 2 atividades · 1h 15"
        )
    }
}