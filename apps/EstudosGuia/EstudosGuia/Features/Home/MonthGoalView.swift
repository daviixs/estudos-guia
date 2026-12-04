import SwiftUI

struct MonthGoalView: View {
    let goal: MonthGoal
    let monthTitle: String
    var hoursLabel: String = "0 H"
    var accuracyLabel: String = "-"
    var masteryLabel: String = "0%"

    var body: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 16) {
                DotMatrixText(text: "PROGRESSO NO MES", dot: 2.6, gap: 1.1, lit: Theme.peach)

                HStack(alignment: .center, spacing: 20) {
                    ZStack {
                        Circle()
                            .stroke(Theme.hairline, lineWidth: 8)
                        Circle()
                            .trim(from: 0, to: goal.progress)
                            .stroke(
                                AngularGradient(colors: [Theme.accentSoft, Theme.accent, Theme.accentDeep], center: .center),
                                style: StrokeStyle(lineWidth: 8, lineCap: .round)
                            )
                            .rotationEffect(.degrees(-90))
                        DotMatrixText(text: goal.percentLabel, dot: 3.4, gap: 1.3, lit: .white)
                    }
                    .frame(width: 118, height: 118)

                    VStack(alignment: .leading, spacing: 8) {
                        Text(monthTitle)
                            .font(Theme.bodyFont)
                            .foregroundStyle(Theme.textSecondary)
                        Text(goal.summaryLabel)
                            .font(Theme.metricFont)
                            .foregroundStyle(Theme.textPrimary)
                        Text("Dias com estudo concluido")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate.opacity(0.9))
                    }
                    Spacer(minLength: 0)
                }

                HStack(spacing: 0) {
                    metric(hoursLabel)
                    divider
                    metric(accuracyLabel)
                    divider
                    metric(masteryLabel)
                }
                .padding(.vertical, 10)
                .background(Theme.midnight.opacity(0.45))
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .stroke(Theme.hairline, lineWidth: 1)
                )
            }
        }
    }

    private var divider: some View {
        Rectangle()
            .fill(Theme.hairline)
            .frame(width: 1, height: 22)
    }

    private func metric(_ value: String) -> some View {
        DotMatrixText(text: value, dot: 2.4, gap: 1.0, lit: Theme.textPrimary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 4)
    }
}