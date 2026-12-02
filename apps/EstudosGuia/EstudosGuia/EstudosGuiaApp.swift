import SwiftUI

@main
struct EstudosGuiaApp: App {
    var body: some Scene {
        WindowGroup {
            HomeView()
                .frame(minWidth: 1040, minHeight: 740)
        }
        .windowStyle(.hiddenTitleBar)
        .defaultSize(width: 1120, height: 860)
        .commands {
            CommandGroup(replacing: .newItem) {}
        }
    }
}