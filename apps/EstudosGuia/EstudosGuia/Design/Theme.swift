import SwiftUI

enum Theme {
    // Kyoto dusk stops
    static let midnight = Color(hex: 0x0A1633)
    static let royal = Color(hex: 0x1E3D6E)
    static let slate = Color(hex: 0x8294A8)
    static let peach = Color(hex: 0xEBAE7E)
    static let ember = Color(hex: 0xE66C27)

    static let textPrimary = Color.white.opacity(0.92)
    static let textSecondary = slate
    static let panelFill = midnight.opacity(0.62)
    static let panelBorder = Color.white.opacity(0.14)
    static let hairline = Color.white.opacity(0.10)

    static let kyotoDusk = LinearGradient(
        colors: [midnight, royal, slate.opacity(0.85), peach, ember],
        startPoint: .top,
        endPoint: .bottom
    )

    static let panelTitle = Font.system(size: 18, weight: .semibold, design: .default)
    static let metricFont = Font.system(size: 13, weight: .medium, design: .monospaced)
    static let metaFont = Font.system(size: 11, weight: .regular, design: .monospaced)
    static let bodyFont = Font.system(size: 13, weight: .regular, design: .default)

    static let digitsCell: CGFloat = 16
    static let panelRadius: CGFloat = 20
    static let gutter: CGFloat = 14
}

extension Color {
    init(hex: UInt32, opacity: Double = 1) {
        let r = Double((hex >> 16) & 0xFF) / 255
        let g = Double((hex >> 8) & 0xFF) / 255
        let b = Double(hex & 0xFF) / 255
        self.init(.sRGB, red: r, green: g, blue: b, opacity: opacity)
    }
}

enum GlassTint {
    case standard
    case warm
    case deep
}

struct GlassPanel<Content: View>: View {
    var title: String?
    var tint: GlassTint = .standard
    @ViewBuilder var content: () -> Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            if let title {
                Text(title)
                    .font(Theme.panelTitle)
                    .foregroundStyle(Theme.textPrimary)
            }
            content()
        }
        .padding(16)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(
            RoundedRectangle(cornerRadius: Theme.panelRadius, style: .continuous)
                .fill(Theme.panelFill)
        )
        .overlay(
            RoundedRectangle(cornerRadius: Theme.panelRadius, style: .continuous)
                .stroke(Theme.panelBorder, lineWidth: 1)
        )
    }
}