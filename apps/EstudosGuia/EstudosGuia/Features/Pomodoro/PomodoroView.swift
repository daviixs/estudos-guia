import SwiftUI

struct PomodoroView: View {
    @Bindable var home: HomeViewModel
    @Bindable var pomodoro: PomodoroViewModel

    private var queueableTasks: [StudyItem] {
        home.studyItems.filter { $0.column == .todo || $0.column == .doing }
    }

    private var selectedTask: StudyItem? {
        guard let id = pomodoro.selectedTaskID else { return nil }
        return home.studyItems.first(where: { $0.id == id })
    }

    var body: some View {
        HStack(alignment: .top, spacing: Theme.gutter) {
            taskRail
            timerBoard
        }
        .padding(Theme.gutter)
    }

    private var taskRail: some View {
        GlassPanel(tint: .deep) {
            VStack(alignment: .leading, spacing: 14) {
                DotMatrixText(text: "TAREFAS", dot: 2.4, gap: 1.0, lit: Theme.peach)
                Text("Do kanban · escolha uma para o pomodoro")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.slate)

                ScrollView {
                    VStack(spacing: 8) {
                        if queueableTasks.isEmpty {
                            Text("Nenhuma tarefa em A estudar / Estudando")
                                .font(Theme.bodyFont)
                                .foregroundStyle(Theme.slate)
                                .frame(maxWidth: .infinity, minHeight: 80, alignment: .leading)
                        } else {
                            ForEach(queueableTasks) { item in
                                taskRow(item)
                            }
                        }
                    }
                }
            }
        }
        .frame(width: 320)
    }

    private func taskRow(_ item: StudyItem) -> some View {
        let selected = pomodoro.selectedTaskID == item.id
        return Button {
            pomodoro.selectTask(item.id)
        } label: {
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(item.title)
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(selected ? Theme.midnight : Theme.textPrimary)
                        .lineLimit(2)
                    Spacer()
                    Text(item.column.rawValue.uppercased())
                        .font(Theme.metaFont)
                        .foregroundStyle(selected ? Theme.midnight.opacity(0.75) : Theme.peach)
                }
                Text(item.detail)
                    .font(Theme.metaFont)
                    .foregroundStyle(selected ? Theme.midnight.opacity(0.65) : Theme.slate)
                    .lineLimit(2)
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(selected ? Theme.peach.opacity(0.9) : Color.white.opacity(0.05))
            )
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(selected ? Theme.peach : Theme.hairline, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }

    private var timerBoard: some View {
        GlassPanel(tint: .warm) {
            VStack(spacing: 22) {
                HStack {
                    DotMatrixText(text: "POMODORO", dot: 2.6, gap: 1.1, lit: Theme.peach)
                    Spacer()
                    DotMatrixText(text: pomodoro.phase.rawValue, dot: 2.2, gap: 1.0, lit: Theme.ember)
                }

                if let selectedTask {
                    Text(selectedTask.title)
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(Theme.textPrimary)
                } else {
                    Text(pomodoro.phase == .focus ? "Selecione uma tarefa do kanban" : "Pausa — sem tarefa")
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.slate)
                }

                FlipDiskMatrix(
                    text: pomodoro.displayTime,
                    diskSize: 11,
                    gap: 2.4,
                    onColor: Theme.peach,
                    offColor: Color.white.opacity(0.10)
                )
                .padding(.vertical, 8)

                HStack(spacing: 12) {
                    controlButton(
                        title: pomodoro.isRunning ? "PAUSAR" : "INICIAR",
                        filled: true
                    ) {
                        pomodoro.toggle(home: home)
                    }
                    .disabled(pomodoro.phase == .focus && pomodoro.selectedTaskID == nil)

                    controlButton(title: "RESET", filled: false) {
                        pomodoro.reset()
                    }

                    controlButton(title: "PULAR", filled: false) {
                        pomodoro.skip(home: home)
                    }
                }

                HStack {
                    Text("Sessoes de foco")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.slate)
                    Spacer()
                    DotMatrixText(
                        text: "\(pomodoro.completedFocusSessions)",
                        dot: 2.4,
                        gap: 1.0,
                        lit: Theme.peach
                    )
                }
                .padding(.top, 4)

                Spacer(minLength: 0)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func controlButton(title: String, filled: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            DotMatrixText(
                text: title,
                dot: 2.1,
                gap: 0.9,
                lit: filled ? Theme.midnight : Theme.textPrimary,
                dim: Color.white.opacity(0.12)
            )
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(filled ? Theme.peach : Color.white.opacity(0.06))
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(Theme.hairline, lineWidth: filled ? 0 : 1)
            )
        }
        .buttonStyle(.plain)
    }
}