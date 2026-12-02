import SwiftUI

struct MonthCalendarView: View {
    let days: [CalendarDay]
    let monthTitle: String

    private let columns = Array(repeating: GridItem(.flexible(), spacing: 4), count: 7)
    private let weekdays = ["S", "T", "Q", "Q", "S", "S", "D"]

    var body: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 12) {
                DotMatrixText(text: "CALENDARIO", dot: 2.6, gap: 1.1, lit: Theme.peach)
                Text(monthTitle)
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.textSecondary)

                LazyVGrid(columns: columns, spacing: 4) {
                    ForEach(Array(weekdays.enumerated()), id: \.offset) { _, label in
                        Text(label)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                            .frame(maxWidth: .infinity)
                    }
                    ForEach(days) { day in
                        dayCell(day)
                    }
                }

                HStack(spacing: 12) {
                    legend(Theme.peach, "OK")
                    legend(Theme.ember, "FALHOU")
                    legend(Color.white.opacity(0.85), "HOJE")
                }
            }
        }
    }

    private func dayCell(_ day: CalendarDay) -> some View {
        Text("\(day.dayNumber)")
            .font(.system(size: 11, weight: day.status == .today ? .bold : .medium, design: .monospaced))
            .foregroundStyle(foreground(for: day))
            .frame(maxWidth: .infinity, minHeight: 26)
            .background(background(for: day))
            .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 6, style: .continuous)
                    .stroke(day.status == .today ? Theme.peach : .clear, lineWidth: 1.2)
            )
            .opacity(day.inCurrentMonth ? 1 : 0.25)
    }

    private func foreground(for day: CalendarDay) -> Color {
        switch day.status {
        case .studied, .missed: return Theme.midnight
        case .today: return .white
        case .empty: return Theme.textPrimary.opacity(0.75)
        }
    }

    private func background(for day: CalendarDay) -> Color {
        guard day.inCurrentMonth else { return .clear }
        switch day.status {
        case .studied: return Theme.peach
        case .missed: return Theme.ember.opacity(0.9)
        case .today: return Theme.royal
        case .empty: return Color.white.opacity(0.06)
        }
    }

    private func legend(_ color: Color, _ text: String) -> some View {
        HStack(spacing: 5) {
            Circle().fill(color).frame(width: 7, height: 7)
            Text(text)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.slate)
        }
    }
}