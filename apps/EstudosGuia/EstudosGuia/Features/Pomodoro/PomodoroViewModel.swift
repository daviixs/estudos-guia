import Foundation
import Observation

enum PomodoroPhase: String {
    case focus = "FOCO"
    case shortBreak = "PAUSA"

    var defaultSeconds: Int {
        switch self {
        case .focus: 25 * 60
        case .shortBreak: 5 * 60
        }
    }
}

@MainActor
@Observable
final class PomodoroViewModel {
    var phase: PomodoroPhase = .focus
    var remainingSeconds: Int = PomodoroPhase.focus.defaultSeconds
    var isRunning: Bool = false
    var selectedTaskID: UUID?
    var completedFocusSessions: Int = 0

    private var tickTask: Task<Void, Never>?

    var displayTime: String {
        let minutes = remainingSeconds / 60
        let seconds = remainingSeconds % 60
        return String(format: "%02d:%02d", minutes, seconds)
    }

    func selectTask(_ id: UUID?) {
        selectedTaskID = id
    }

    func toggle(home: HomeViewModel) {
        if isRunning {
            pause()
        } else {
            start(home: home)
        }
    }

    func start(home: HomeViewModel) {
        guard selectedTaskID != nil || phase == .shortBreak else { return }
        if let id = selectedTaskID,
           let item = home.studyItems.first(where: { $0.id == id }),
           item.column == .todo {
            home.move(item, to: .doing)
        }

        isRunning = true
        tickTask?.cancel()
        tickTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled else { break }
                await MainActor.run {
                    self?.tick(home: home)
                }
            }
        }
    }

    func pause() {
        isRunning = false
        tickTask?.cancel()
        tickTask = nil
    }

    func reset() {
        pause()
        remainingSeconds = phase.defaultSeconds
    }

    func skip(home: HomeViewModel) {
        pause()
        completePhase(home: home)
    }

    private func tick(home: HomeViewModel) {
        guard isRunning else { return }
        guard remainingSeconds > 0 else {
            completePhase(home: home)
            return
        }
        remainingSeconds -= 1
    }

    private func completePhase(home: HomeViewModel) {
        pause()
        switch phase {
        case .focus:
            completedFocusSessions += 1
            if let id = selectedTaskID,
               let item = home.studyItems.first(where: { $0.id == id }) {
                home.move(item, to: .done)
            }
            phase = .shortBreak
            remainingSeconds = PomodoroPhase.shortBreak.defaultSeconds
        case .shortBreak:
            phase = .focus
            remainingSeconds = PomodoroPhase.focus.defaultSeconds
        }
    }

    }