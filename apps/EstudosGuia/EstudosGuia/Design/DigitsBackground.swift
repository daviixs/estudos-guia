import SwiftUI

/// Kyoto dusk `digits` texture — 16px monospaced cells over the gradient.
struct DigitsBackground: View {
    var seed: UInt64 = 42

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: true)) { _ in
            Canvas { context, size in
                let cell = Theme.digitsCell
                let cols = Int(ceil(size.width / cell))
                let rows = Int(ceil(size.height / cell))
                var rng = SeededGenerator(seed: seed)

                for row in 0..<rows {
                    for col in 0..<cols {
                        let digit = Int.random(in: 0...9, using: &rng)
                        let y = CGFloat(row) * cell
                        let progress = min(1, max(0, y / max(size.height, 1)))
                        // Stronger digits toward the warm bottom of Kyoto dusk
                        let opacity = 0.04 + progress * 0.22
                        let point = CGPoint(x: CGFloat(col) * cell + 2, y: y + 12)
                        context.draw(
                            Text(String(digit))
                                .font(.system(size: 10, weight: .regular, design: .monospaced))
                                .foregroundColor(Color.white.opacity(opacity)),
                            at: point,
                            anchor: .topLeading
                        )
                    }
                }
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

private struct SeededGenerator: RandomNumberGenerator {
    private var state: UInt64

    init(seed: UInt64) {
        self.state = seed == 0 ? 0x4d595df4d0f33173 : seed
    }

    mutating func next() -> UInt64 {
        state &+= 0x9E3779B97F4A7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58476D1CE4E5B9
        z = (z ^ (z >> 27)) &* 0x94D049BB133111EB
        return z ^ (z >> 31)
    }
}