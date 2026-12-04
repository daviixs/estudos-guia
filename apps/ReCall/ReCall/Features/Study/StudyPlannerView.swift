import SwiftUI

/// Aba para criar/editar o que vai para o kanban.
struct StudyPlannerView: View {
    @Bindable var home: HomeViewModel

    @State private var draftTitle = ""
    @State private var draftDetail = ""
    @State private var draftColumn: StudyColumn = .todo
    @State private var editingID: UUID?
    @FocusState private var focusedField: Field?

    private enum Field {
        case title
        case detail
    }

    private var isEditing: Bool { editingID != nil }

    private var canSave: Bool {
        !draftTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        HStack(alignment: .top, spacing: Theme.gutter) {
            formPanel
                .frame(width: 360)
            listPanel
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .padding(Theme.gutter)
    }

    private var formPanel: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 14) {
                DotMatrixText(
                    text: isEditing ? "EDITAR ESTUDO" : "NOVO ESTUDO",
                    dot: 2.4,
                    gap: 1.0,
                    lit: Theme.accent
                )
                Text("O que você cadastrar aqui aparece no kanban da Home e no Pomodoro.")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)

                fieldLabel("Titulo")
                TextField("Ex.: Revisar classes de palavras", text: $draftTitle)
                    .textFieldStyle(.plain)
                    .padding(12)
                    .background(fieldBackground)
                    .foregroundStyle(Theme.textPrimary)
                    .focused($focusedField, equals: .title)
                    .onSubmit { focusedField = .detail }

                fieldLabel("Detalhe")
                TextField("Ex.: D+1 · gramática · 40 min", text: $draftDetail, axis: .vertical)
                    .textFieldStyle(.plain)
                    .lineLimit(3...5)
                    .padding(12)
                    .background(fieldBackground)
                    .foregroundStyle(Theme.textPrimary)
                    .focused($focusedField, equals: .detail)

                fieldLabel("Coluna inicial")
                HStack(spacing: 8) {
                    ForEach(StudyColumn.allCases) { column in
                        columnChip(column)
                    }
                }

                HStack(spacing: 10) {
                    Button(action: save) {
                        Text(isEditing ? "Salvar" : "Adicionar ao kanban")
                            .font(Theme.navFont)
                            .foregroundStyle(Theme.textPrimary)
                            .padding(.horizontal, 16)
                            .padding(.vertical, 12)
                            .frame(maxWidth: .infinity)
                            .background(Theme.accent.opacity(canSave ? 0.28 : 0.12))
                            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .stroke(Theme.accent.opacity(canSave ? 0.6 : 0.25), lineWidth: 1)
                            )
                    }
                    .buttonStyle(.plain)
                    .disabled(!canSave)

                    if isEditing {
                        Button("Cancelar", action: resetForm)
                            .buttonStyle(.plain)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)
                    }
                }

                Spacer(minLength: 0)
            }
        }
    }

    private var listPanel: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    DotMatrixText(text: "FILA DE ESTUDO", dot: 2.4, gap: 1.0, lit: Theme.accent)
                    Spacer()
                    Text("\(home.studyItems.count) itens")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                }

                if home.studyItems.isEmpty {
                    Text("Nada cadastrado ainda. Adicione o primeiro estudo ao lado.")
                        .font(Theme.bodyFont)
                        .foregroundStyle(Theme.muted)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                } else {
                    ScrollView {
                        VStack(spacing: 10) {
                            ForEach(StudyColumn.allCases) { column in
                                let items = home.items(in: column)
                                if !items.isEmpty {
                                    section(column, items: items)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    private func section(_ column: StudyColumn, items: [StudyItem]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(column.rawValue.uppercased())
                .font(Theme.metaFont)
                .foregroundStyle(Theme.accent)

            ForEach(items) { item in
                itemRow(item)
            }
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.white.opacity(0.04))
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .stroke(Theme.hairline, lineWidth: 1)
        )
    }

    private func itemRow(_ item: StudyItem) -> some View {
        HStack(alignment: .top, spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text(item.title)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.textPrimary)
                Text(item.detail)
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)
                    .lineLimit(2)
            }
            Spacer(minLength: 8)

            Button("Editar") {
                beginEdit(item)
            }
            .buttonStyle(.plain)
            .font(Theme.metaFont)
            .foregroundStyle(Theme.accent)

            Button("Apagar", role: .destructive) {
                if editingID == item.id { resetForm() }
                home.deleteStudyItem(id: item.id)
            }
            .buttonStyle(.plain)
            .font(Theme.metaFont)
            .foregroundStyle(Theme.badInk)
        }
        .padding(10)
        .background(Color.white.opacity(0.04))
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
    }

    private func columnChip(_ column: StudyColumn) -> some View {
        let selected = draftColumn == column
        return Button {
            draftColumn = column
        } label: {
            Text(column.rawValue)
                .font(Theme.metaFont)
                .foregroundStyle(selected ? Theme.textPrimary : Theme.muted)
                .padding(.horizontal, 10)
                .padding(.vertical, 8)
                .background(selected ? Theme.accent.opacity(0.22) : Color.white.opacity(0.05))
                .clipShape(Capsule())
                .overlay(
                    Capsule()
                        .stroke(selected ? Theme.accent.opacity(0.55) : Theme.hairline, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
    }

    private func fieldLabel(_ text: String) -> some View {
        Text(text.uppercased())
            .font(Theme.metaFont)
            .foregroundStyle(Theme.muted)
    }

    private var fieldBackground: some View {
        RoundedRectangle(cornerRadius: 12, style: .continuous)
            .fill(Color.white.opacity(0.06))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(Theme.hairline, lineWidth: 1)
            )
    }

    private func save() {
        if let editingID {
            home.updateStudyItem(
                id: editingID,
                title: draftTitle,
                detail: draftDetail,
                column: draftColumn
            )
        } else {
            _ = home.addStudyItem(
                title: draftTitle,
                detail: draftDetail,
                column: draftColumn
            )
        }
        resetForm()
        focusedField = .title
    }

    private func beginEdit(_ item: StudyItem) {
        editingID = item.id
        draftTitle = item.title
        draftDetail = item.detail == "Sem detalhe" ? "" : item.detail
        draftColumn = item.column
        focusedField = .title
    }

    private func resetForm() {
        editingID = nil
        draftTitle = ""
        draftDetail = ""
        draftColumn = .todo
    }
}
