import SwiftUI

struct StreakView: View {
    @Bindable var viewModel: StreakViewModel

    var body: some View {
        HStack(alignment: .top, spacing: Theme.gutter) {
            VStack(spacing: Theme.gutter) {
                summaryPanel
                if viewModel.isCreating {
                    createPanel
                } else {
                    Spacer(minLength: 0)
                }
            }
            .frame(width: 340)

            goalsPanel
        }
        .padding(Theme.gutter)
    }

    private var summaryPanel: some View {
        GlassPanel(tint: .warm) {
            VStack(alignment: .leading, spacing: 16) {
                DotMatrixText(text: "STREAK", dot: 2.6, gap: 1.1, lit: Theme.peach)

                HStack(alignment: .bottom, spacing: 18) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Maior streak atual")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                        DotMatrixText(
                            text: "\(viewModel.longestCurrentStreak)",
                            dot: 4.2,
                            gap: 1.5,
                            lit: Theme.peach
                        )
                        Text("dias")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                    }

                    Spacer()

                    VStack(alignment: .trailing, spacing: 8) {
                        Text("Metas hoje")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                        DotMatrixText(
                            text: "\(viewModel.goalsHitToday)/\(viewModel.activeGoals.count)",
                            dot: 2.6,
                            gap: 1.1,
                            lit: Theme.ember
                        )
                    }
                }

                Button(action: viewModel.beginCreate) {
                    HStack(spacing: 10) {
                        Image(systemName: "plus")
                            .font(.system(size: 12, weight: .bold))
                        DotMatrixText(
                            text: "NOVA META",
                            dot: 2.1,
                            gap: 0.9,
                            lit: Theme.midnight,
                            dim: Color.white.opacity(0.14)
                        )
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 12)
                    .frame(maxWidth: .infinity)
                    .background(Theme.peach)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .buttonStyle(.plain)
                .disabled(viewModel.isCreating)
                .opacity(viewModel.isCreating ? 0.45 : 1)
            }
        }
        .frame(height: 230)
    }

    private var createPanel: some View {
        GlassPanel(tint: .deep) {
            VStack(alignment: .leading, spacing: 14) {
                DotMatrixText(
                    text: viewModel.editingGoalID == nil ? "CRIAR META" : "EDITAR META",
                    dot: 2.3,
                    gap: 1.0,
                    lit: Theme.peach
                )

                fieldLabel("Titulo")
                TextField("Ex.: Estudar 2h", text: $viewModel.draftTitle)
                    .textFieldStyle(.plain)
                    .padding(12)
                    .background(glassFieldBackground)
                    .foregroundStyle(Theme.textPrimary)

                fieldLabel("Detalhe")
                TextField("Opcional", text: $viewModel.draftDetail)
                    .textFieldStyle(.plain)
                    .padding(12)
                    .background(glassFieldBackground)
                    .foregroundStyle(Theme.textPrimary)

                fieldLabel("Dias por semana")
                HStack(spacing: 8) {
                    ForEach(1...7, id: \.self) { value in
                        Button {
                            viewModel.draftTargetPerWeek = value
                        } label: {
                            Text("\(value)")
                                .font(Theme.metaFont)
                                .foregroundStyle(
                                    viewModel.draftTargetPerWeek == value ? Theme.midnight : Theme.textPrimary
                                )
                                .frame(width: 32, height: 32)
                                .background(
                                    Circle().fill(
                                        viewModel.draftTargetPerWeek == value
                                            ? Theme.peach
                                            : Color.white.opacity(0.08)
                                    )
                                )
                        }
                        .buttonStyle(.plain)
                    }
                }

                HStack(spacing: 10) {
                    Button(action: viewModel.cancelDraft) {
                        Text("Cancelar")
                            .font(Theme.bodyFont)
                            .foregroundStyle(Theme.slate)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 10)
                            .background(
                                Capsule().stroke(Theme.hairline, lineWidth: 1)
                            )
                    }
                    .buttonStyle(.plain)

                    Button {
                        _ = viewModel.saveDraft()
                    } label: {
                        Text("Salvar")
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(Theme.midnight)
                            .padding(.horizontal, 18)
                            .padding(.vertical, 10)
                            .background(Theme.peach)
                            .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                    .disabled(viewModel.draftTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
        }
    }

    private var goalsPanel: some View {
        GlassPanel(tint: .standard) {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    DotMatrixText(text: "METAS", dot: 2.6, gap: 1.1, lit: Theme.peach)
                    Spacer()
                    Text("\(viewModel.activeGoals.count) ativas")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.slate)
                }

                if viewModel.activeGoals.isEmpty {
                    Text("Nenhuma meta ainda. Crie a primeira.")
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.slate)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
                } else {
                    ScrollView {
                        LazyVStack(spacing: 10) {
                            ForEach(viewModel.activeGoals) { goal in
                                goalCard(goal)
                            }
                        }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func goalCard(_ goal: StudyGoal) -> some View {
        let doneToday = goal.isCompleted(on: .now)
        return VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(goal.title)
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Theme.textPrimary)
                    if !goal.detail.isEmpty {
                        Text(goal.detail)
                            .font(Theme.bodyFont)
                            .foregroundStyle(Theme.slate)
                    }
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 4) {
                    DotMatrixText(text: "\(goal.currentStreak)", dot: 2.4, gap: 1.0, lit: Theme.peach)
                    Text("streak")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.slate)
                }
            }

            HStack(spacing: 12) {
                metricChip("Meta \(goal.targetPerWeek)x/sem")
                metricChip("Melhor \(goal.bestStreak)")
                Spacer()

                Menu {
                    Button("Editar") { viewModel.beginEdit(goal) }
                    Button("Arquivar", role: .destructive) { viewModel.archive(goal) }
                } label: {
                    Image(systemName: "ellipsis")
                        .foregroundStyle(Theme.slate)
                        .frame(width: 28, height: 28)
                }

                Button {
                    viewModel.toggleToday(goal)
                } label: {
                    Text(doneToday ? "FEITO HOJE" : "MARCAR HOJE")
                        .font(Theme.metaFont)
                        .foregroundStyle(doneToday ? Theme.midnight : Theme.textPrimary)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                        .background(doneToday ? Theme.peach : Color.white.opacity(0.08))
                        .clipShape(Capsule())
                        .overlay(
                            Capsule()
                                .stroke(Theme.hairline, lineWidth: doneToday ? 0 : 1)
                        )
                }
                .buttonStyle(.plain)
            }
        }
        .padding(14)
        .background(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(Color.white.opacity(0.05))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .stroke(Theme.hairline, lineWidth: 1)
        )
    }

    private func metricChip(_ text: String) -> some View {
        Text(text)
            .font(Theme.metaFont)
            .foregroundStyle(Theme.slate)
            .padding(.horizontal, 10)
            .padding(.vertical, 6)
            .background(
                Capsule().fill(Color.white.opacity(0.06))
            )
    }

    private func fieldLabel(_ text: String) -> some View {
        Text(text)
            .font(Theme.metaFont)
            .foregroundStyle(Theme.slate)
    }

    private var glassFieldBackground: some View {
        RoundedRectangle(cornerRadius: 12, style: .continuous)
            .fill(Color.white.opacity(0.07))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(Color.white.opacity(0.16), lineWidth: 1)
            )
    }
}