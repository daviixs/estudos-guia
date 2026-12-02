import SwiftUI

/// LED / dot-matrix display for primary titles and metrics (Kyoto dusk).
struct DotMatrixText: View {
    let text: String
    var dot: CGFloat = 3.2
    var gap: CGFloat = 1.4
    var lit: Color = .white
    var dim: Color = Color.white.opacity(0.10)
    var glow: Bool = true

    private var normalized: String {
        text
            .uppercased()
            .folding(options: .diacriticInsensitive, locale: .current)
            .replacingOccurrences(of: "Ç", with: "C")
    }

    var body: some View {
        HStack(alignment: .center, spacing: gap * 2.2) {
            ForEach(Array(normalized.enumerated()), id: \.offset) { _, character in
                DotMatrixGlyph(
                    character: character,
                    dot: dot,
                    gap: gap,
                    lit: lit,
                    dim: dim,
                    glow: glow
                )
            }
        }
        .accessibilityLabel(text)
    }
}

private struct DotMatrixGlyph: View {
    let character: Character
    var dot: CGFloat
    var gap: CGFloat
    var lit: Color
    var dim: Color
    var glow: Bool

    private let cols = 5
    private let rows = 7

    var body: some View {
        let pattern = DotMatrixFont.pattern(for: character)
        Canvas { context, _ in
            for row in 0..<rows {
                for col in 0..<cols {
                    let on = pattern[row] & (1 << (cols - 1 - col)) != 0
                    let x = CGFloat(col) * (dot + gap)
                    let y = CGFloat(row) * (dot + gap)
                    let rect = CGRect(x: x, y: y, width: dot, height: dot)
                    let path = Path(ellipseIn: rect)
                    context.fill(path, with: .color(on ? lit : dim))
                    if on && glow {
                        context.fill(path, with: .color(lit.opacity(0.35)))
                    }
                }
            }
        }
        .frame(
            width: CGFloat(cols) * (dot + gap) - gap,
            height: CGFloat(rows) * (dot + gap) - gap
        )
    }
}

enum DotMatrixFont {
    /// 5×7 bit patterns (MSB = left column).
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