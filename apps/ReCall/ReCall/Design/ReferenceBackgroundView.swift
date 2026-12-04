import AppKit
import SwiftUI

/// Fundo da referência Liquid Glass: foto full-bleed + filtro + scrim.
struct ReferenceBackgroundView: View {
    var body: some View {
        ZStack {
            Theme.bg

            if let image = Bundle.main.url(forResource: "ReferenceBackground", withExtension: "jpg").flatMap({ NSImage(contentsOf: $0) }) {
                Image(nsImage: image)
                    .resizable()
                    .scaledToFill()
                    .saturation(0.8)
                    .brightness(-0.12)
                    .allowsHitTesting(false)
            } else {
                // Fallback se a asset não estiver no bundle
                LinearGradient(
                    colors: [
                        Color(hex: 0x0B1622),
                        Color(hex: 0x18302C),
                        Color(hex: 0x1A2838)
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            }

            LinearGradient(
                colors: [
                    Color(red: 4 / 255, green: 10 / 255, blue: 22 / 255).opacity(0.18),
                    Color.clear,
                    Color(red: 4 / 255, green: 10 / 255, blue: 22 / 255).opacity(0.55)
                ],
                startPoint: .top,
                endPoint: .bottom
            )
            .allowsHitTesting(false)
        }
        .clipped()
    }
}
