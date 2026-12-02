import SwiftUI

enum SidebarItem: String, CaseIterable, Identifiable {
    case home
    case streak
    case vault
    case settings
    case pomodoro
    case session

    var id: String { rawValue }

    var symbol: String {
        switch self {
        case .home: "house.fill"
        case .streak: "flame.fill"
        case .vault: "folder.fill"
        case .settings: "gearshape.fill"
        case .pomodoro: "timer"
        case .session: "play.circle.fill"
        }
    }

    var label: String {
        switch self {
        case .home: "Home"
        case .streak: "Streak / Metas"
        case .vault: "ESTUDOS"
        case .settings: "Ajustes"
        case .pomodoro: "Pomodoro"
        case .session: "Sessão LLM"
        }
    }
}

struct TaskSidebar: View {
    @Binding var selection: SidebarItem

    private let mainItems: [SidebarItem] = [.home, .streak, .vault, .settings]
    private let focusItems: [SidebarItem] = [.pomodoro, .session]

    var body: some View {
        VStack(spacing: 8) {
            Text("EG")
                .font(.system(size: 13, weight: .bold, design: .monospaced))
                .foregroundStyle(Theme.peach)
                .padding(.top, 10)
                .padding(.bottom, 12)

            sectionCaption("tarefas")
            ForEach(mainItems) { item in
                sidebarButton(item)
            }

            Rectangle()
                .fill(Theme.hairline)
                .frame(width: 28, height: 1)
                .padding(.vertical, 8)

            sectionCaption("foco")
            ForEach(focusItems) { item in
                sidebarButton(item)
            }

            Spacer()
        }
        .padding(.vertical, 12)
        .frame(width: 68)
        .frame(maxHeight: .infinity)
        .background(Theme.midnight.opacity(0.72))
        .overlay(alignment: .trailing) {
            Rectangle()
                .fill(Theme.hairline)
                .frame(width: 1)
        }
    }

    private func sectionCaption(_ text: String) -> some View {
        Text(text)
            .font(.system(size: 8, weight: .medium, design: .monospaced))
            .foregroundStyle(Theme.slate.opacity(0.85))
            .tracking(1)
            .padding(.bottom, 2)
    }

    private func sidebarButton(_ item: SidebarItem) -> some View {
        Button {
            selection = item
        } label: {
            Image(systemName: item.symbol)
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(selection == item ? Theme.midnight : Theme.textPrimary.opacity(0.85))
                .frame(width: 40, height: 40)
                .background(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(selection == item ? Theme.peach : Color.clear)
                )
        }
        .buttonStyle(.plain)
        .help(item.label)
    }
}