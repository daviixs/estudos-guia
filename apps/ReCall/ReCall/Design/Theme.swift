import AppKit
import CoreText
import SwiftUI

enum Theme {
    // Liquid Glass Insights (referência) — dark
    static let bg = Color(hex: 0x0B1622)
    static let text = Color(hex: 0xF1F5F3)
    static let muted = Color(hex: 0xF1F5F3).opacity(0.66)
    static let faint = Color(hex: 0xF1F5F3).opacity(0.44)
    /// Acento principal do app (azul da referência).
    static let accent = Color(hex: 0x338CED)
    static let accentDeep = Color(hex: 0x1B6FD4)
    static let accentSoft = Color(hex: 0x6AAEF5)
    static let mint = Color(hex: 0x6FE3C6)
    static let ring = Color(hex: 0x14283A)
    static let cat1 = accent
    static let cat2 = accentDeep
    static let cat3 = Color(hex: 0x4F9FE8)

    // Aliases legados → azul (nada de laranja/coral)
    static let midnight = bg
    static let royal = accent
    static let slate = muted
    static let peach = accent
    static let ember = accentDeep
    static let coral = accent

    static let textPrimary = text
    static let textSecondary = muted
    static let panelFill = Color(hex: 0x101E28).opacity(0.42)
    static let panelBorder = Color.white.opacity(0.10)
    static let edgeHighlight = Color.white.opacity(0.32)
    static let rim = Color.white.opacity(0.55)
    static let hairline = Color.white.opacity(0.08)
    static let chip = Color.white.opacity(0.08)
    static let goodInk = mint
    static let badInk = accentSoft

    static let brandMark = LinearGradient(
        colors: [accentSoft, accent, accentDeep],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    static let panelTitle = Font.custom(AppFonts.semiBold, size: 17)
    static let displayFont = Font.custom(AppFonts.bold, size: 28)
    static let metricFont = Font.custom(AppFonts.semiBold, size: 13)
    static let metaFont = Font.custom(AppFonts.medium, size: 11)
    static let bodyFont = Font.custom(AppFonts.regular, size: 13)
    static let navFont = Font.custom(AppFonts.semiBold, size: 13)
    static let brandFont = Font.custom(AppFonts.extraBold, size: 15)

    static let digitsCell: CGFloat = 16
    static let panelRadius: CGFloat = 28
    static let navPillRadius: CGFloat = 999
    static let gutter: CGFloat = 16
}

enum AppFonts {
    static let regular = "ManropeExtraLight-Regular"
    static let medium = "ManropeExtraLight-Medium"
    static let semiBold = "ManropeExtraLight-SemiBold"
    static let bold = "ManropeExtraLight-Bold"
    static let extraBold = "ManropeExtraLight-ExtraBold"

    static func registerIfNeeded() {
        let files = [
            "manrope-latin-400-normal",
            "manrope-latin-500-normal",
            "manrope-latin-600-normal",
            "manrope-latin-700-normal",
            "manrope-latin-800-normal"
        ]
        for name in files {
            let url =
                Bundle.main.url(forResource: name, withExtension: "ttf", subdirectory: "Fonts")
                ?? Bundle.main.url(forResource: name, withExtension: "ttf")
            guard let url else { continue }
            CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        }
    }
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

    var accent: Color? {
        switch self {
        case .standard: nil
        case .warm: Theme.accent.opacity(0.40)
        case .deep: Theme.accentDeep.opacity(0.55)
        }
    }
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
        .padding(22)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .liquidGlassCard(tint: tint, cornerRadius: Theme.panelRadius)
    }
}

extension View {
    /// Liquid Glass nativo no macOS 26+; material + rim no fallback.
    @ViewBuilder
    func liquidGlassCard(tint: GlassTint = .standard, cornerRadius: CGFloat = Theme.panelRadius) -> some View {
        if #available(macOS 26.0, *) {
            let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
            if let accent = tint.accent {
                self.glassEffect(.regular.tint(accent), in: shape)
            } else {
                self.glassEffect(.regular, in: shape)
            }
        } else {
            self.background {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(.ultraThinMaterial)
                    .overlay {
                        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                            .fill(
                                LinearGradient(
                                    colors: [
                                        Color.white.opacity(0.14),
                                        Color.clear,
                                        Theme.bg.opacity(0.28)
                                    ],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                    }
                    .overlay {
                        if let accent = tint.accent {
                            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                                .fill(accent.opacity(0.16))
                        }
                    }
                    .overlay {
                        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                            .strokeBorder(
                                LinearGradient(
                                    colors: [Theme.rim, Theme.panelBorder, Color.white.opacity(0.28)],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                ),
                                lineWidth: 1
                            )
                    }
                    .shadow(color: .black.opacity(0.45), radius: 28, y: 16)
            }
        }
    }

    @ViewBuilder
    func liquidGlassCapsule(tint: GlassTint = .standard) -> some View {
        if #available(macOS 26.0, *) {
            if let accent = tint.accent {
                self.glassEffect(.regular.tint(accent).interactive(), in: Capsule())
            } else {
                self.glassEffect(.regular.interactive(), in: Capsule())
            }
        } else {
            self.background {
                Capsule()
                    .fill(.ultraThinMaterial)
                    .overlay {
                        Capsule()
                            .strokeBorder(Theme.edgeHighlight.opacity(0.55), lineWidth: 1)
                    }
                    .shadow(color: .black.opacity(0.35), radius: 18, y: 10)
            }
        }
    }
}
