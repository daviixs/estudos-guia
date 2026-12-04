import SwiftUI

@main
struct EstudosGuiaApp: App {
    init() {
        AppFonts.registerIfNeeded()
    }

    var body: some Scene {
        WindowGroup {
            ZStack {
                ReferenceBackgroundView()
                    .ignoresSafeArea()
                    .allowsHitTesting(false)

                HomeView()
                    .frame(minWidth: 1040, minHeight: 740)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Theme.bg)
            .preferredColorScheme(.dark)
        }
        .windowStyle(.hiddenTitleBar)
        .defaultSize(width: 1120, height: 860)
        .commands {
            CommandGroup(replacing: .newItem) {}
        }
    }
}
