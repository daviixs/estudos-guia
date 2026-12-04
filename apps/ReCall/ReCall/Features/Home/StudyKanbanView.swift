import SwiftUI

struct StudyKanbanView: View {
    @Bindable var viewModel: HomeViewModel

    var body: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 12) {
                DotMatrixText(text: "KANBAN", dot: 2.6, gap: 1.1, lit: Theme.peach)

                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        ForEach(StudyColumn.allCases) { column in
                            columnBlock(column)
                        }
                    }
                }
            }
        }
    }

    private func columnBlock(_ column: StudyColumn) -> some View {
        let items = viewModel.items(in: column)
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(column.rawValue.uppercased())
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.peach)
                Spacer()
                Text("\(items.count)")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.slate)
            }

            if items.isEmpty {
                Text("Nada aqui")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.slate)
                    .frame(maxWidth: .infinity, minHeight: 36, alignment: .leading)
            } else {
                ForEach(items) { item in
                    card(item)
                }
            }
        }
        .padding(10)
        .background(Theme.midnight.opacity(0.35))
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func card(_ item: StudyItem) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(item.title)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(Theme.textPrimary)
                .lineLimit(2)
            Text(item.detail)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.slate)
                .lineLimit(2)
            Menu {
                ForEach(StudyColumn.allCases) { column in
                    if column != item.column {
                        Button(column.rawValue) {
                            viewModel.move(item, to: column)
                        }
                    }
                }
            } label: {
                Text("MOVER")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.peach)
            }
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.white.opacity(0.05))
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(Theme.hairline, lineWidth: 1)
        )
    }
}