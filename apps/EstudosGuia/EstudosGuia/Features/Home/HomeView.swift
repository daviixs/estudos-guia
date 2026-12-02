import SwiftUI

struct HomeView: View {
    @State private var viewModel = HomeViewModel()
    @State private var pomodoro = PomodoroViewModel()
    @State private var streak = StreakViewModel()
    @State private var sidebarSelection: SidebarItem = .home
    @State private var sessionStubMessage: String?

    var body: some View {
        ZStack {
            Theme.kyotoDusk.ignoresSafeArea()
            DigitsBackground().ignoresSafeArea().opacity(0.9)

            HStack(spacing: 0) {
                TaskSidebar(selection: $sidebarSelection)

                Group {
                    switch sidebarSelection {
                    case .home:
                        dashboard
                    case .streak:
                        StreakView(viewModel: streak)
                    case .pomodoro:
                        PomodoroView(home: viewModel, pomodoro: pomodoro)
                    case .session:
                        placeholderPanel(
                            title: "SESSAO LLM",
                            bodyText: "Perguntas da LLM + resposta escrita entram na proxima fase."
                        )
                    case .vault:
                        placeholderPanel(
                            title: "ESTUDOS",
                            bodyText: "Conexao com ESTUDOS/DD-MM-YY em breve."
                        )
                    case .settings:
                        placeholderPanel(
                            title: "AJUSTES",
                            bodyText: "Path fixo, LLM e duracao do pomodoro."
                        )
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .preferredColorScheme(.dark)
        .alert("Em breve", isPresented: Binding(
            get: { sessionStubMessage != nil },
            set: { if !$0 { sessionStubMessage = nil } }
        )) {
            Button("Ok", role: .cancel) { sessionStubMessage = nil }
        } message: {
            Text(sessionStubMessage ?? "")
        }
    }

    private var dashboard: some View {
        VStack(spacing: Theme.gutter) {
            HStack(spacing: Theme.gutter) {
                MonthGoalView(goal: viewModel.monthGoal, monthTitle: viewModel.monthTitle)
                    .frame(maxWidth: .infinity)
                MonthCalendarView(days: viewModel.calendarDays, monthTitle: viewModel.monthTitle)
                    .frame(width: 320)
            }
            .frame(height: 260)

            HStack(spacing: Theme.gutter) {
                TodayPlanView(
                    entries: viewModel.planEntries,
                    progressLabel: viewModel.planProgressLabel,
                    onStartSession: {
                        sidebarSelection = .pomodoro
                    }
                )
                .frame(maxWidth: .infinity)

                StudyKanbanView(viewModel: viewModel)
                    .frame(width: 300)
            }
            .frame(maxHeight: .infinity)
        }
        .padding(Theme.gutter)
    }

    private func placeholderPanel(title: String, bodyText: String) -> some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 12) {
                DotMatrixText(text: title, dot: 2.6, gap: 1.1, lit: Theme.peach)
                Text(bodyText)
                    .font(Theme.bodyFont)
                    .foregroundStyle(Theme.slate)
                Spacer()
            }
        }
        .padding(Theme.gutter)
    }
}

#Preview {
    HomeView()
        .frame(width: 1120, height: 860)
}