import SwiftUI

/// Título/métrica no estilo da referência (Manrope), mantendo a API antiga.
struct DotMatrixText: View {
    let text: String
    var dot: CGFloat = 3.2
    var gap: CGFloat = 1.4
    var lit: Color = Theme.text
    var dim: Color = Color.white.opacity(0.10)
    var glow: Bool = true

    private var size: CGFloat {
        // Aproxima hierarquia antiga (dot maior = título maior)
        min(34, max(12, dot * 5.2))
    }

    private var weightName: String {
        if size >= 26 { return AppFonts.bold }
        if size >= 18 { return AppFonts.semiBold }
        return AppFonts.semiBold
    }

    var body: some View {
        Text(text)
            .font(.custom(weightName, size: size))
            .foregroundStyle(lit)
            .tracking(size >= 22 ? -0.6 : -0.2)
            .lineLimit(2)
            .minimumScaleFactor(0.75)
            .accessibilityLabel(text)
    }
}
