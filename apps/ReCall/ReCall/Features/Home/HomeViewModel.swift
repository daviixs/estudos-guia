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
    var usesRemoteAPI: Bool = false
    var statusMessage: String?
    /// startOfDay → log do dia (API quando online; local como fallback).
    var dayLogs: [Date: DayLog] = [:]
    /// Metas concluídas no dia vindas de GET /api/home/day (sobrepõe streak local).
    var dayCompletedGoals: [Date: [StudyGoal]] = [:]
    var selectedCalendarDay: Date?
    var dayDetailLoading = false

    private let api: EstudosAPIClient
    private let calendar: Calendar

    init(
        now: Date = .now,
        calendar: Calendar = .current,
        api: EstudosAPIClient = EstudosAPIClient()
    ) {
        self.api = api
        self.calendar = calendar
        let mock = Self.makeMock(now: now, calendar: calendar)
        self.monthGoal = mock.goal
        self.calendarDays = mock.days
        self.studyItems = mock.items
        self.planEntries = mock.plan
        self.monthTitle = mock.monthTitle
        self.planProgressLabel = mock.planProgressLabel
        self.dayLogs = mock.dayLogs
    }

    var selectedDay: CalendarDay? {
        guard let selectedCalendarDay else { return nil }
        return calendarDays.first {
            $0.inCurrentMonth && calendar.isDate($0.id, inSameDayAs: selectedCalendarDay)
        }
    }

    func log(for day: Date) -> DayLog? {
        dayLogs[calendar.startOfDay(for: day)]
    }

    func completedGoals(for day: Date) -> [StudyGoal]? {
        let start = calendar.startOfDay(for: day)
        return dayCompletedGoals[start]
    }

    func selectCalendarDay(_ day: CalendarDay) {
        guard day.inCurrentMonth else { return }
        let start = calendar.startOfDay(for: day.id)
        if selectedCalendarDay.map({ calendar.isDate($0, inSameDayAs: start) }) == true {
            selectedCalendarDay = nil
            return
        }
        selectedCalendarDay = start
        Task { await loadDayDetail(for: start) }
    }

    func clearCalendarSelection() {
        selectedCalendarDay = nil
    }

    func loadDayDetail(for day: Date) async {
        guard usesRemoteAPI else { return }
        let start = calendar.startOfDay(for: day)
        let key = DayKeyFormatter.shared.string(from: start)
        dayDetailLoading = true
        defer { dayDetailLoading = false }
        do {
            let detail = try await api.fetchDayDetail(date: key)
            guard let mapped = detail.toDomain(calendar: calendar) else { return }
            dayLogs[mapped.dayStart] = mapped.log
            dayCompletedGoals[mapped.dayStart] = mapped.completedGoals
        } catch {
            statusMessage = "Dia offline — log local"
        }
    }

    /// Remonta o plano local (mesmo contrato da API) — usado offline ou após mutações.
    func rebuildTodayPlan(cards: [FlashCard]) {
        let built = TodayPlanBuilder.build(
            cards: cards,
            studyItems: studyItems,
            calendar: calendar
        )
        planEntries = built.entries
        planProgressLabel = built.progressLabel
    }

    /// Online: recarrega dashboard da API. Offline: remonta plano com cards locais.
    func refreshPlan(cards: [FlashCard]) async {
        if usesRemoteAPI {
            await loadFromAPI()
            if !usesRemoteAPI {
                rebuildTodayPlan(cards: cards)
            }
        } else {
            rebuildTodayPlan(cards: cards)
        }
    }

    func recordCompletedStudy(title: String, detail: String, on day: Date = .now) {
        mutateLog(on: day) { log in
            log.entries.insert(
                DayLogEntry(kind: .completedStudy, title: title, detail: detail),
                at: 0
            )
        }
    }

    func recordFocusSession(taskTitle: String?, minutes: Int, on day: Date = .now) {
        mutateLog(on: day) { log in
            log.focusSessions += 1
            log.focusMinutes += max(0, minutes)
            if let taskTitle, !taskTitle.isEmpty {
                log.entries.insert(
                    DayLogEntry(
                        kind: .pomodoro,
                        title: taskTitle,
                        detail: "\(minutes) min de foco"
                    ),
                    at: 0
                )
            }
        }
    }

    private func mutateLog(on day: Date, _ body: (inout DayLog) -> Void) {
        let start = calendar.startOfDay(for: day)
        var log = dayLogs[start] ?? DayLog(dayStart: start, entries: [], focusSessions: 0, focusMinutes: 0)
        body(&log)
        dayLogs[start] = log
    }

    func loadFromAPI(year: Int? = nil, month: Int? = nil) async {
        do {
            _ = try await api.health()
            let dashboard = try await api.fetchHome(year: year, month: month)
            apply(dashboard)
            usesRemoteAPI = true
            statusMessage = "Home · API"
        } catch {
            usesRemoteAPI = false
            statusMessage = "Home offline — mock local"
        }
    }

    func items(in column: StudyColumn) -> [StudyItem] {
        studyItems.filter { $0.column == column }
    }

    func move(_ item: StudyItem, to column: StudyColumn) {
        guard let index = studyItems.firstIndex(where: { $0.id == item.id }) else { return }
        let previous = studyItems[index].column
        studyItems[index].column = column

        if column == .done, previous != .done {
            recordCompletedStudy(title: item.title, detail: item.detail)
        }

        guard usesRemoteAPI else { return }
        Task {
            do {
                let updated = try await api.moveStudyItem(id: item.id, column: column)
                if let domain = updated.toDomain(),
                   let idx = studyItems.firstIndex(where: { $0.id == domain.id }) {
                    studyItems[idx] = domain
                }
                if column == .done {
                    await loadDayDetail(for: .now)
                }
            } catch {
                statusMessage = "Falha ao mover: \(error.localizedDescription)"
                await loadFromAPI()
            }
        }
    }

    @discardableResult
    func addStudyItem(title: String, detail: String, column: StudyColumn = .todo) -> StudyItem? {
        let trimmedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedTitle.isEmpty else { return nil }
        let trimmedDetail = detail.trimmingCharacters(in: .whitespacesAndNewlines)
        let localDetail = trimmedDetail.isEmpty ? "Sem detalhe" : trimmedDetail

        let item = StudyItem(
            id: UUID(),
            title: trimmedTitle,
            detail: localDetail,
            column: column
        )
        studyItems.insert(item, at: 0)

        guard usesRemoteAPI else { return item }
        Task {
            do {
                let created = try await api.createStudyItem(
                    title: trimmedTitle,
                    detail: localDetail,
                    column: column
                )
                if let domain = created.toDomain() {
                    if let idx = studyItems.firstIndex(where: { $0.id == item.id }) {
                        studyItems[idx] = domain
                    } else {
                        studyItems.insert(domain, at: 0)
                    }
                }
            } catch {
                studyItems.removeAll { $0.id == item.id }
                statusMessage = "Falha ao criar: \(error.localizedDescription)"
            }
        }
        return item
    }

    func updateStudyItem(id: UUID, title: String, detail: String, column: StudyColumn) {
        let trimmedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedTitle.isEmpty,
              let index = studyItems.firstIndex(where: { $0.id == id }) else { return }
        let trimmedDetail = detail.trimmingCharacters(in: .whitespacesAndNewlines)
        let localDetail = trimmedDetail.isEmpty ? "Sem detalhe" : trimmedDetail
        studyItems[index].title = trimmedTitle
        studyItems[index].detail = localDetail
        studyItems[index].column = column

        guard usesRemoteAPI else { return }
        Task {
            do {
                let updated = try await api.updateStudyItem(
                    id: id,
                    title: trimmedTitle,
                    detail: localDetail,
                    column: column
                )
                if let domain = updated.toDomain(),
                   let idx = studyItems.firstIndex(where: { $0.id == domain.id }) {
                    studyItems[idx] = domain
                }
            } catch {
                statusMessage = "Falha ao editar: \(error.localizedDescription)"
                await loadFromAPI()
            }
        }
    }

    func deleteStudyItem(id: UUID) {
        studyItems.removeAll { $0.id == id }
        guard usesRemoteAPI else { return }
        Task {
            do {
                try await api.deleteStudyItem(id: id)
            } catch {
                statusMessage = "Falha ao apagar: \(error.localizedDescription)"
                await loadFromAPI()
            }
        }
    }

    private func apply(_ dashboard: APIHomeDashboard) {
        let mapped = dashboard.toDomain(calendar: calendar)
        monthTitle = mapped.monthTitle
        monthGoal = mapped.monthGoal
        calendarDays = mapped.calendarDays
        planProgressLabel = mapped.planProgressLabel
        planEntries = mapped.planEntries
        studyItems = mapped.studyItems
    }

    private struct MockBundle {
        var goal: MonthGoal
        var days: [CalendarDay]
        var items: [StudyItem]
        var plan: [PlanEntry]
        var monthTitle: String
        var planProgressLabel: String
        var dayLogs: [Date: DayLog]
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
                planProgressLabel: "0 de 0 atividades",
                dayLogs: [:]
            )
        }

        let studiedPattern: Set<Int> = [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16, 17, 19, 20, 22, 24, 25]
        let missedPattern: Set<Int> = [4, 7, 11, 14, 18, 21, 23]

        var days: [CalendarDay] = []
        var dayLogs: [Date: DayLog] = [:]

        let weekdayOfFirst = calendar.component(.weekday, from: monthStart)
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
            let start = calendar.startOfDay(for: date)
            let status: DayStatus
            if day == todayDay {
                status = .today
            } else if day > todayDay {
                status = .empty
            } else if studiedPattern.contains(day) {
                status = .studied
                studiedCount += 1
                dayLogs[start] = Self.mockLog(for: start, dayNumber: day)
            } else if missedPattern.contains(day) {
                status = .missed
            } else {
                status = .empty
            }
            days.append(CalendarDay(id: date, dayNumber: day, status: status, inCurrentMonth: true))
        }

        // Hoje: seed leve para o painel já ter algo.
        if let todayDate = calendar.date(from: DateComponents(year: year, month: month, day: todayDay)) {
            let todayStart = calendar.startOfDay(for: todayDate)
            dayLogs[todayStart] = DayLog(
                dayStart: todayStart,
                entries: [
                    DayLogEntry(kind: .review, title: "Revisão D+1", detail: "Classes de palavras"),
                    DayLogEntry(kind: .note, title: "Notas do vault", detail: "Pasta do dia · ESTUDOS")
                ],
                focusSessions: 1,
                focusMinutes: 25
            )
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
            planProgressLabel: "0 de 2 atividades · 1h 15",
            dayLogs: dayLogs
        )
    }

    private static func mockLog(for dayStart: Date, dayNumber: Int) -> DayLog {
        let topics = [
            "Classes de palavras",
            "Concordância verbal",
            "Edital 2022",
            "SwiftUI layout",
            "SRS — cartões LLM",
            "Machado — capítulo 2"
        ]
        let topic = topics[dayNumber % topics.count]
        let sessions = 1 + (dayNumber % 3)
        return DayLog(
            dayStart: dayStart,
            entries: [
                DayLogEntry(kind: .completedStudy, title: topic, detail: "Movido para Feito"),
                DayLogEntry(kind: .review, title: "Revisão D+1", detail: topic),
                DayLogEntry(
                    kind: .pomodoro,
                    title: topic,
                    detail: "\(sessions * 25) min de foco"
                )
            ],
            focusSessions: sessions,
            focusMinutes: sessions * 25
        )
    }
}
