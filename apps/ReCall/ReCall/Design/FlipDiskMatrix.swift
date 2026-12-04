import SwiftUI

/// Flip-disk matrix clock (acento azul do tema).
struct FlipDiskMatrix: View {
    let text: String
    var diskSize: CGFloat = 10
    var gap: CGFloat = 2.2
    var onColor: Color = Theme.accent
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
                .shadow(color: isOn ? Theme.accent.opacity(0.40) : .clear, radius: isOn ? 4 : 0)
                .rotation3DEffect(
                    .degrees(isOn ? 0 : 180),
                    axis: (x: 1, y: 0, z: 0),
                    perspective: 0.45
                )
        }
        .animation(.spring(response: 0.38, dampingFraction: 0.72), value: isOn)
    }
}

enum DotMatrixFont {
    /// 5×7 bit patterns (MSB = left column) — usado pelo Flip Disk.
    static func pattern(for character: Character) -> [UInt8] {
        switch character {
        case "0": return [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110]
        case "1": return [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110]
        case "2": return [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111]
        case "3": return [0b01110, 0b10001, 0b00001, 0b00110, 0b00001, 0b10001, 0b01110]
        case "4": return [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010]
        case "5": return [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110]
        case "6": return [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110]
        case "7": return [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000]
        case "8": return [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110]
        case "9": return [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100]
        case "A": return [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001]
        case "B": return [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110]
        case "C": return [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110]
        case "D": return [0b11110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b11110]
        case "E": return [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111]
        case "F": return [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000]
        case "G": return [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01110]
        case "H": return [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001]
        case "I": return [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110]
        case "J": return [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100]
        case "K": return [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001]
        case "L": return [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111]
        case "M": return [0b10001, 0b11011, 0b10101, 0b10001, 0b10001, 0b10001, 0b10001]
        case "N": return [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001]
        case "O": return [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110]
        case "P": return [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000]
        case "Q": return [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101]
        case "R": return [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001]
        case "S": return [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110]
        case "T": return [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100]
        case "U": return [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110]
        case "V": return [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100]
        case "W": return [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b10101, 0b01010]
        case "X": return [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001]
        case "Y": return [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100]
        case "Z": return [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111]
        case "%": return [0b11001, 0b11010, 0b00010, 0b00100, 0b01000, 0b01011, 0b10011]
        case "-": return [0b00000, 0b00000, 0b00000, 0b01110, 0b00000, 0b00000, 0b00000]
        case ".": return [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00110, 0b00110]
        case ":": return [0b00000, 0b00110, 0b00110, 0b00000, 0b00110, 0b00110, 0b00000]
        case "/": return [0b00001, 0b00010, 0b00010, 0b00100, 0b01000, 0b01000, 0b10000]
        case " ": return [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000]
        default: return [0b01110, 0b10001, 0b00010, 0b00100, 0b00100, 0b00000, 0b00100]
        }
    }
}