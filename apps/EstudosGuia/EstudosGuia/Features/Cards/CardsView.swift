import SwiftUI

struct CardsView: View {
    @Bindable var viewModel: CardsViewModel

    var body: some View {
        Group {
            switch viewModel.screen {
            case .library:
                library
            case .session:
                ReviewSessionView(viewModel: viewModel)
            }
        }
        .padding(Theme.gutter)
    }

    private var library: some View {
        HStack(alignment: .top, spacing: Theme.gutter) {
            GlassPanel {
                VStack(alignment: .leading, spacing: 16) {
                    DotMatrixText(text: "CARDS", dot: 2.6, gap: 1.1, lit: Theme.peach)

                    HStack(alignment: .bottom) {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Devidos agora")
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.slate)
                            DotMatrixText(
                                text: "\(viewModel.dueCards.count)",
                                dot: 4.0,
                                gap: 1.4,
                                lit: Theme.peach
                            )
                        }
                        Spacer()
                        VStack(alignment: .trailing, spacing: 6) {
                            Text("Total")
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.slate)
                            DotMatrixText(
                                text: "\(viewModel.cards.count)",
                                dot: 2.6,
                                gap: 1.1,
                                lit: Theme.ember
                            )
                        }
                    }

                    Text("Pacote LLM: \(viewModel.packCompositionLabel). Dificuldade sobe a cada geracao do mesmo dia.")
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.slate)

                    if let status = viewModel.statusMessage {
                        Text(status)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                            .lineLimit(2)
                    }

                    HStack(spacing: 8) {
                        compositionChip("\(viewModel.openCount) ABERTAS", fill: Theme.peach, text: Theme.midnight)
                        compositionChip("\(viewModel.closedCount) FECHADAS", fill: Color.white.opacity(0.08), text: Theme.peach)
                        if let level = viewModel.lastPackDifficulty {
                            compositionChip("N\(level)/5", fill: Theme.ember.opacity(0.35), text: Theme.peach)
                        }
                    }

                    HStack(spacing: 8) {
                        Button {
                            Task { await viewModel.loadFromAPI() }
                        } label: {
                            Text(viewModel.isLoading ? "…" : "SYNC API")
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.peach)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 8)
                                .background(Color.white.opacity(0.06))
                                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                        }
                        .buttonStyle(.plain)
                        .disabled(viewModel.isLoading)

                        Button {
                            Task { await viewModel.generateRemotePack() }
                        } label: {
                            Text("GERAR PACOTE")
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.peach)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 8)
                                .background(Color.white.opacity(0.06))
                                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                        }
                        .buttonStyle(.plain)
                        .disabled(viewModel.isLoading)
                    }

                    Button {
                        viewModel.startPackSession()
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: "play.fill")
                                .font(.system(size: 12, weight: .bold))
                            DotMatrixText(
                                text: "INICIAR PACOTE",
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
                    .disabled(viewModel.cards.isEmpty)
                    .opacity(viewModel.cards.isEmpty ? 0.45 : 1)

                    Text("3 perguntas abertas (digitar) + 2 fechadas (multipla escolha).")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.slate)

                    Button {
                        viewModel.startSession(dueOnly: false)
                    } label: {
                        Text("Revisar todos")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.peach)
                    }
                    .buttonStyle(.plain)

                    Spacer(minLength: 0)
                }
            }
            .frame(width: 320)

            GlassPanel {
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        DotMatrixText(text: "BIBLIOTECA", dot: 2.4, gap: 1.0, lit: Theme.peach)
                        Spacer()
                        Text("\(viewModel.cards.count) cards")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.slate)
                    }

                    ScrollView {
                        LazyVStack(spacing: 10) {
                            ForEach(viewModel.cards.sorted(by: dueSort)) { card in
                                cardRow(card)
                            }
                        }
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private func dueSort(_ a: FlashCard, _ b: FlashCard) -> Bool {
        if a.isDue != b.isDue { return a.isDue && !b.isDue }
        return a.dueDate < b.dueDate
    }

    private func cardRow(_ card: FlashCard) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(card.question)
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(Theme.textPrimary)
                .fixedSize(horizontal: false, vertical: true)

            HStack(spacing: 10) {
                compositionChip(
                    card.kind.rawValue,
                    fill: card.kind == .open ? Theme.peach : Color.white.opacity(0.08),
                    text: card.kind == .open ? Theme.midnight : Theme.peach
                )
                statusChip(card.isDue ? "DEVIDO" : "AGENDADO", emphasize: card.isDue)
                Text(card.sourcePath)
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.slate)
                    .lineLimit(1)
                Spacer()
                Text(intervalLabel(card))
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.slate)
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

    private func compositionChip(_ text: String, fill: Color, text textColor: Color) -> some View {
        Text(text)
            .font(Theme.metaFont)
            .foregroundStyle(textColor)
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(fill)
            .clipShape(Capsule())
    }

    private func statusChip(_ text: String, emphasize: Bool) -> some View {
        Text(text)
            .font(Theme.metaFont)
            .foregroundStyle(emphasize ? Theme.midnight : Theme.slate)
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(emphasize ? Theme.peach.opacity(0.85) : Color.white.opacity(0.06))
            .clipShape(Capsule())
    }

    private func intervalLabel(_ card: FlashCard) -> String {
        if card.isDue { return "agora" }
        if card.intervalDays <= 0 { return "hoje" }
        return "+\(card.intervalDays)d"
    }
}