import AppKit
import SwiftUI
import UniformTypeIdentifiers

private enum StudyTaskDrag {
    /// UTI dedicado — plainText no macOS compete com seleção de texto e falha no drop.
    static let utType = UTType(exportedAs: "app.estudosguia.study-item-id")

    static func provider(for id: UUID) -> NSItemProvider {
        let provider = NSItemProvider()
        let data = Data(id.uuidString.utf8)
        provider.registerDataRepresentation(forTypeIdentifier: utType.identifier, visibility: .all) { completion in
            completion(data, nil)
            return nil
        }
        return provider
    }

    static func loadID(
        from providers: [NSItemProvider],
        completion: @escaping @MainActor (UUID?) -> Void
    ) {
        guard let provider = providers.first(where: {
            $0.hasItemConformingToTypeIdentifier(utType.identifier)
        }) else {
            Task { @MainActor in completion(nil) }
            return
        }
        provider.loadDataRepresentation(forTypeIdentifier: utType.identifier) { data, _ in
            let id = data
                .flatMap { String(data: $0, encoding: .utf8) }
                .flatMap(UUID.init(uuidString:))
            Task { @MainActor in completion(id) }
        }
    }
}

/// Layout: pomodoro centralizado em cima; kanban em faixa abaixo.
struct PomodoroView: View {
    @Bindable var home: HomeViewModel
    @Bindable var pomodoro: PomodoroViewModel
    @State private var timerDropTargeted = false
    @State private var tasksDropTargeted = false
    @State private var laneDropTarget: StudyColumn?
    @State private var editingItemID: UUID?
    @State private var editTitle = ""
    @State private var editDetail = ""

    private var queueableTasks: [StudyItem] {
        home.studyItems.filter { $0.column == .todo || $0.column == .doing }
    }

    private var selectedTask: StudyItem? {
        guard let id = pomodoro.selectedTaskID else { return nil }
        return home.studyItems.first(where: { $0.id == id })
    }

    private var sessionLabel: String {
        "#\(max(1, pomodoro.completedFocusSessions + 1))"
    }

    var body: some View {
        VStack(spacing: Theme.gutter) {
            timerStack
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)

            kanbanColumn
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        }
        .padding(Theme.gutter)
    }

    // MARK: - Timer stack

    private var timerStack: some View {
        VStack(spacing: 12) {
            timerCard
            activeTaskCaption
            tasksBlock
        }
    }

    private var timerCard: some View {
        VStack(spacing: 18) {
            phaseTabs

            FlipDiskMatrix(
                text: pomodoro.displayTime,
                diskSize: 11,
                gap: 2.4,
                onColor: Theme.accent,
                offColor: Color.white.opacity(0.10)
            )
            .frame(maxWidth: .infinity)
            .padding(.vertical, 4)

            primaryButton

            HStack(spacing: 10) {
                secondaryControl("RESET") { pomodoro.reset() }
                secondaryControl("PULAR") { pomodoro.skip(home: home) }
            }

            durationRow
                .opacity(pomodoro.isRunning ? 0.4 : 1)
                .disabled(pomodoro.isRunning)
        }
        .padding(.horizontal, 24)
        .padding(.vertical, 20)
        .frame(maxWidth: .infinity)
        .liquidGlassCard(tint: .warm, cornerRadius: 22)
        .onDrop(of: [StudyTaskDrag.utType], isTargeted: $timerDropTargeted) { providers in
            acceptAssignDrop(providers)
        }
        .overlay {
            if timerDropTargeted {
                RoundedRectangle(cornerRadius: 22, style: .continuous)
                    .strokeBorder(Theme.accent, lineWidth: 2)
            }
        }
        .animation(.easeOut(duration: 0.15), value: timerDropTargeted)
    }

    private var phaseTabs: some View {
        HStack(spacing: 6) {
            phaseTab("Foco", phase: .focus)
            phaseTab("Pausa", phase: .shortBreak)
        }
        .padding(4)
        .background(Color.white.opacity(0.06))
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func phaseTab(_ title: String, phase: PomodoroPhase) -> some View {
        let selected = pomodoro.phase == phase
        return Button {
            pomodoro.selectPhase(phase)
        } label: {
            Text(title)
                .font(Theme.navFont)
                .foregroundStyle(selected ? Theme.textPrimary : Theme.muted)
                .padding(.horizontal, 18)
                .padding(.vertical, 10)
                .frame(maxWidth: .infinity)
                .background(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .fill(selected ? Theme.accent.opacity(0.35) : Color.clear)
                )
        }
        .buttonStyle(.plain)
        .disabled(pomodoro.isRunning && !selected)
    }

    private var primaryButton: some View {
        Button {
            pomodoro.toggle(home: home)
        } label: {
            Text(pomodoro.isRunning ? "PAUSAR" : "INICIAR")
                .font(Theme.brandFont)
                .tracking(1.2)
                .foregroundStyle(Theme.bg)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 13)
                .background(Theme.textPrimary)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
        .buttonStyle(.plain)
        .disabled(pomodoro.phase == .focus && pomodoro.selectedTaskID == nil)
        .opacity(pomodoro.phase == .focus && pomodoro.selectedTaskID == nil ? 0.45 : 1)
        .shadow(color: .black.opacity(0.25), radius: 12, y: 6)
    }

    private func secondaryControl(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.muted)
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .frame(maxWidth: .infinity)
                .background(Color.white.opacity(0.05))
                .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .stroke(Theme.hairline, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
    }

    private var durationRow: some View {
        HStack(spacing: 16) {
            compactStepper(label: "Foco", value: pomodoro.focusMinutes, range: 1...180) {
                pomodoro.updateSettings(focusMinutes: $0)
            }
            compactStepper(label: "Pausa", value: pomodoro.breakMinutes, range: 1...60) {
                pomodoro.updateSettings(breakMinutes: $0)
            }
        }
    }

    private func compactStepper(
        label: String,
        value: Int,
        range: ClosedRange<Int>,
        onChange: @escaping (Int) -> Void
    ) -> some View {
        HStack(spacing: 8) {
            Text(label)
                .font(Theme.metaFont)
                .foregroundStyle(Theme.muted)
            Button("−") { onChange(max(range.lowerBound, value - 1)) }
                .buttonStyle(.plain)
                .foregroundStyle(Theme.accent)
            Text("\(value)m")
                .font(Theme.metaFont)
                .foregroundStyle(Theme.textPrimary)
                .frame(minWidth: 28)
            Button("+") { onChange(min(range.upperBound, value + 1)) }
                .buttonStyle(.plain)
                .foregroundStyle(Theme.accent)
        }
        .frame(maxWidth: .infinity)
    }

    private var activeTaskCaption: some View {
        Group {
            if let selectedTask {
                Text("\(sessionLabel)  ·  \(selectedTask.title)")
                    .font(Theme.navFont)
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)
            } else {
                Text("\(sessionLabel)  ·  arraste do kanban para Tarefas")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)
            }
        }
        .frame(maxWidth: .infinity)
        .multilineTextAlignment(.center)
    }

    private var tasksBlock: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Tarefas")
                    .font(Theme.panelTitle)
                    .foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("\(queueableTasks.count)")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)
            }

            Rectangle()
                .fill(Theme.hairline)
                .frame(height: 1)

            if queueableTasks.isEmpty {
                Text(tasksDropTargeted
                    ? "Solte aqui para focar"
                    : "Arraste um card do kanban para cá.")
                    .font(Theme.bodyFont)
                    .foregroundStyle(tasksDropTargeted ? Theme.accent : Theme.muted)
                    .padding(.vertical, 8)
                    .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
            } else {
                ScrollView {
                    LazyVStack(spacing: 6) {
                        ForEach(queueableTasks) { item in
                            focusTaskRow(item)
                        }
                    }
                }
                .frame(maxHeight: 132)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .liquidGlassCard(cornerRadius: 18)
        .onDrop(of: [StudyTaskDrag.utType], isTargeted: $tasksDropTargeted) { providers in
            acceptAssignDrop(providers)
        }
        .overlay {
            if tasksDropTargeted {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(Theme.accent, lineWidth: 2)
            }
        }
        .animation(.easeOut(duration: 0.15), value: tasksDropTargeted)
    }

    private func focusTaskRow(_ item: StudyItem) -> some View {
        let selected = pomodoro.selectedTaskID == item.id
        return HStack(spacing: 12) {
            Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(selected ? Theme.accent : Theme.muted)

            VStack(alignment: .leading, spacing: 2) {
                Text(item.title)
                    .font(Theme.navFont)
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)
                Text(item.detail)
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)
                    .lineLimit(1)
            }

            Spacer(minLength: 0)

            Text(item.column == .doing ? "1 / 1" : "0 / 1")
                .font(Theme.metaFont)
                .foregroundStyle(Theme.muted)
        }
        .padding(.leading, selected ? 10 : 12)
        .padding(.trailing, 12)
        .padding(.vertical, 12)
        .background(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .fill(selected ? Theme.accent.opacity(0.12) : Color.white.opacity(0.06))
        )
        .overlay(alignment: .leading) {
            if selected {
                RoundedRectangle(cornerRadius: 2, style: .continuous)
                    .fill(Theme.accent)
                    .frame(width: 3)
                    .padding(.vertical, 8)
            }
        }
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(selected ? Theme.accent.opacity(0.4) : Theme.hairline, lineWidth: 1)
        )
        .contentShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .onTapGesture { assignTask(item.id) }
        .onDrag { StudyTaskDrag.provider(for: item.id) }
    }

    // MARK: - Kanban

    private var kanbanColumn: some View {
        GlassPanel {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .firstTextBaseline) {
                    DotMatrixText(text: "KANBAN", dot: 2.4, gap: 1.0, lit: Theme.accent)
                    Spacer(minLength: 12)
                    Text("☰ arrasta · solte na coluna ou em Tarefas")
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.muted)
                        .lineLimit(1)
                }

                HStack(alignment: .top, spacing: 10) {
                    ForEach(StudyColumn.allCases) { column in
                        kanbanLane(column)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            }
        }
    }

    private func kanbanLane(_ column: StudyColumn) -> some View {
        let items = home.items(in: column)
        let highlighted = laneDropTarget == column
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(column.rawValue.uppercased())
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.accent)
                Spacer()
                Text("\(items.count)")
                    .font(Theme.metaFont)
                    .foregroundStyle(Theme.muted)
            }

            ScrollView {
                LazyVStack(spacing: 8) {
                    if items.isEmpty {
                        Text(highlighted ? "Solte aqui" : "—")
                            .font(Theme.metaFont)
                            .foregroundStyle(highlighted ? Theme.accent : Theme.faint)
                            .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
                    } else {
                        ForEach(items) { item in
                            kanbanCard(item)
                        }
                    }
                }
                .padding(.bottom, 8)
                .frame(maxWidth: .infinity, alignment: .top)
            }
        }
        .padding(10)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .background(highlighted ? Theme.accent.opacity(0.12) : Theme.bg.opacity(0.35))
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .strokeBorder(highlighted ? Theme.accent : Color.clear, lineWidth: 1.5)
        )
        .onDrop(of: [StudyTaskDrag.utType], isTargeted: Binding(
            get: { laneDropTarget == column },
            set: { laneDropTarget = $0 ? column : (laneDropTarget == column ? nil : laneDropTarget) }
        )) { providers in
            acceptMoveDrop(providers, to: column)
        }
        .animation(.easeOut(duration: 0.15), value: highlighted)
    }

    private func kanbanCard(_ item: StudyItem) -> some View {
        let selected = pomodoro.selectedTaskID == item.id
        let isEditing = editingItemID == item.id

        return VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .top, spacing: 8) {
                // Handle só no ☰ — Menu/TextField não engolem o drag no macOS.
                Image(systemName: "line.3.horizontal")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Theme.muted)
                    .padding(.top, 2)
                    .help("Arrastar")
                    .onDrag { StudyTaskDrag.provider(for: item.id) }

                if isEditing {
                    VStack(alignment: .leading, spacing: 6) {
                        TextField("Título", text: $editTitle)
                            .textFieldStyle(.plain)
                            .font(Theme.navFont)
                            .foregroundStyle(Theme.textPrimary)
                            .padding(8)
                            .background(Color.white.opacity(0.08))
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                        TextField("Detalhe", text: $editDetail)
                            .textFieldStyle(.plain)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)
                            .padding(8)
                            .background(Color.white.opacity(0.06))
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                        HStack(spacing: 10) {
                            Button("Salvar") { saveEdit(item) }
                                .buttonStyle(.plain)
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.accent)
                            Button("Cancelar") { cancelEdit() }
                                .buttonStyle(.plain)
                                .font(Theme.metaFont)
                                .foregroundStyle(Theme.muted)
                        }
                    }
                } else {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.title)
                            .font(Theme.navFont)
                            .foregroundStyle(Theme.textPrimary)
                            .lineLimit(2)
                        Text(item.detail)
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.muted)
                            .lineLimit(2)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .contentShape(Rectangle())
                    .onTapGesture {
                        if item.column == .todo || item.column == .doing {
                            assignTask(item.id)
                        }
                    }
                }
            }

            if !isEditing {
                HStack(spacing: 10) {
                    Button("Editar") { beginEdit(item) }
                        .buttonStyle(.plain)
                        .font(Theme.metaFont)
                        .foregroundStyle(Theme.accent)

                    Menu {
                        ForEach(StudyColumn.allCases) { column in
                            if column != item.column {
                                Button(column.rawValue) {
                                    home.move(item, to: column)
                                }
                            }
                        }
                        if item.column == .todo || item.column == .doing {
                            Divider()
                            Button("Focar nesta") { assignTask(item.id) }
                        }
                    } label: {
                        Text("Mover")
                            .font(Theme.metaFont)
                            .foregroundStyle(Theme.accentSoft)
                    }
                }
            }
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .fill(selected ? Theme.accent.opacity(0.14) : Color.white.opacity(0.05))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .stroke(selected ? Theme.accent.opacity(0.55) : Theme.hairline, lineWidth: 1)
        )
    }

    // MARK: - Actions

    private func acceptAssignDrop(_ providers: [NSItemProvider]) -> Bool {
        StudyTaskDrag.loadID(from: providers) { id in
            guard let id, home.studyItems.contains(where: { $0.id == id }) else { return }
            assignTask(id)
        }
        return providers.contains { $0.hasItemConformingToTypeIdentifier(StudyTaskDrag.utType.identifier) }
    }

    private func acceptMoveDrop(_ providers: [NSItemProvider], to column: StudyColumn) -> Bool {
        StudyTaskDrag.loadID(from: providers) { id in
            guard let id,
                  let item = home.studyItems.first(where: { $0.id == id }) else { return }
            home.move(item, to: column)
            if column == .todo || column == .doing {
                // Manter seleção se já estava focando este card.
                if pomodoro.selectedTaskID == id || column == .doing {
                    pomodoro.selectTask(id)
                }
            } else if pomodoro.selectedTaskID == id {
                pomodoro.selectTask(nil)
            }
        }
        return providers.contains { $0.hasItemConformingToTypeIdentifier(StudyTaskDrag.utType.identifier) }
    }

    private func assignTask(_ id: UUID) {
        pomodoro.selectTask(id)
        if let item = home.studyItems.first(where: { $0.id == id }), item.column == .todo {
            home.move(item, to: .doing)
        }
    }

    private func beginEdit(_ item: StudyItem) {
        editingItemID = item.id
        editTitle = item.title
        editDetail = item.detail == "Sem detalhe" ? "" : item.detail
    }

    private func cancelEdit() {
        editingItemID = nil
        editTitle = ""
        editDetail = ""
    }

    private func saveEdit(_ item: StudyItem) {
        home.updateStudyItem(
            id: item.id,
            title: editTitle,
            detail: editDetail,
            column: item.column
        )
        cancelEdit()
    }
}
