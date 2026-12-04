import SwiftUI

struct TodayPlanView: View {
    let entries: [PlanEntry]
    let progressLabel: String
    var onStartSession: () -> Void

    var body: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 8) {
                    DotMatrixText(text: "PLANO DE HOJE", dot: 2.6, gap: 1.1, lit: Theme.accent)
                    Text("Revisões devidas + kanban")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                    Text(progressLabel)
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.slate)
                }

                ScrollView {
                    VStack(alignment: .leading, spacing: 0) {
                        ForEach(Array(entries.enumerated()), id: \.element.id) { index, entry in
                            planRow(entry, isLast: index == entries.count - 1)
                        }
                    }
                }

                Button(action: onStartSession) {
                    HStack(spacing: 10) {
                        Image(systemName: "play.fill")
                            .font(.system(size: 12, weight: .bold))
                        DotMatrixText(text: "INICIAR SESSAO", dot: 2.3, gap: 1.0, lit: .white, dim: Color.white.opacity(0.18))
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 12)
                    .background(Theme.accent)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    .shadow(color: Theme.accent.opacity(0.45), radius: 12, y: 4)
                }
                .buttonStyle(.plain)
            }
        }
    }

    private func planRow(_ entry: PlanEntry, isLast: Bool) -> some View {
        HStack(alignment: .top, spacing: 12) {
            VStack(spacing: 0) {
                Circle()
                    .stroke(Theme.peach.opacity(0.7), lineWidth: 1.5)
                    .frame(width: 12, height: 12)
                if !isLast {
                    Rectangle()
                        .fill(Theme.hairline)
                        .frame(width: 1)
                        .frame(maxHeight: .infinity)
                }
            }
            .frame(width: 12)

            Group {
                if entry.isCollapsedGroup {
                    Text(entry.title)
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.peach)
                        .padding(.bottom, 14)
                } else {
                    HStack(alignment: .top) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(entry.title)
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundStyle(Theme.textPrimary)
                            if !entry.subtitle.isEmpty {
                                Text(entry.subtitle)
                                    .font(Theme.bodyFont)
                                    .foregroundStyle(Theme.slate)
                            }
                        }
                        Spacer(minLength: 8)
                        if let timeRange = entry.timeRange {
                            Text(timeRange)
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.slate)
                        } else if entry.kind == .revisao {
                            Text("revisao")
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.slate)
                        }
                    }
                    .padding(.bottom, 14)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .fixedSize(horizontal: false, vertical: true)
    }
}