import SwiftUI

/// Flip-disk matrix clock with Kyoto dusk peach/ember digits.
struct FlipDiskMatrix: View {
    let text: String
    var diskSize: CGFloat = 10
    var gap: CGFloat = 2.2
    var onColor: Color = Theme.peach
    var offColor: Color = Color.white.opacity(0.10)

    private let rows = 7
    private let colsPerGlyph = 5
    private let glyphGapCols = 1

    private var glyphs: [Character] {
        Array(
            text
                .uppercased()
                .folding(options: .diacriticInsensitive, locale: .current)
        )
    }

    private var totalCols: Int {
        guard !glyphs.isEmpty else { return 0 }
        return glyphs.count * colsPerGlyph + (glyphs.count - 1) * glyphGapCols
    }

    var body: some View {
        let board = matrixBits()
        VStack(spacing: gap) {
            ForEach(0..<rows, id: \.self) { row in
                HStack(spacing: gap) {
                    ForEach(0..<totalCols, id: \.self) { col in
                        FlipDisk(
                            isOn: board[row][col],
                            size: diskSize,
                            onColor: onColor,
                            offColor: offColor
                        )
                    }
                }
            }
        }
        .padding(18)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Theme.panelFill)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(Theme.panelBorder, lineWidth: 1)
        )
        .accessibilityLabel(text)
    }

    private func matrixBits() -> [[Bool]] {
        var grid = Array(repeating: Array(repeating: false, count: totalCols), count: rows)
        var cursor = 0
        for (index, character) in glyphs.enumerated() {
            let pattern = DotMatrixFont.pattern(for: character)
            for row in 0..<rows {
                for col in 0..<colsPerGlyph {
                    let on = pattern[row] & (1 << (colsPerGlyph - 1 - col)) != 0
                    grid[row][cursor + col] = on
                }
            }
            cursor += colsPerGlyph
            if index < glyphs.count - 1 {
                cursor += glyphGapCols
            }
        }
        return grid
    }
}

private struct FlipDisk: View {
    let isOn: Bool
    var size: CGFloat
    var onColor: Color
    var offColor: Color

    var body: some View {
        ZStack {
            Circle()
                .fill(Color.black.opacity(0.35))
                .frame(width: size + 1.5, height: size + 1.5)

            Circle()
                .fill(isOn ? onColor : offColor)
                .frame(width: size, height: size)
                .overlay(
                    Circle()
                        .stroke(Color.white.opacity(isOn ? 0.35 : 0.08), lineWidth: 0.6)
                )
                .shadow(color: isOn ? Theme.ember.opacity(0.40) : .clear, radius: isOn ? 4 : 0)
                .rotation3DEffect(
                    .degrees(isOn ? 0 : 180),
                    axis: (x: 1, y: 0, z: 0),
                    perspective: 0.45
                )
        }
        .animation(.spring(response: 0.38, dampingFraction: 0.72), value: isOn)
    }
}