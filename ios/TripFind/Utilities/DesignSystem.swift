import SwiftUI

/// TripFind design tokens — dark-first with purple/green/amber accents.
enum TripDesign {
    // MARK: - Background
    static let background = Color(hex: "07070D")
    static let surface = Color(hex: "141420")
    static let surfaceRaised = Color.white.opacity(0.07)
    static let cardBg = Color.white.opacity(0.04)
    static let cardBorder = Color.white.opacity(0.08)

    // MARK: - Accent colors
    static let accent = Color(hex: "6C63FF")
    static let accentDark = Color(hex: "4F46E5")
    static let accentLight = Color(hex: "A78BFA")
    static let success = Color(hex: "00D4A0")
    static let warning = Color(hex: "FF9500")
    static let almost = Color(hex: "A78BFA")
    static let danger = Color(hex: "FF5050")

    // MARK: - Text
    static let textPrimary = Color.white
    static let textSecondary = Color.white.opacity(0.55)
    static let textMuted = Color.white.opacity(0.25)

    // MARK: - Borders
    static let border = Color.white.opacity(0.07)
    static let borderAccent = Color(hex: "6C63FF").opacity(0.3)

    // MARK: - Chips
    static let chipBg = Color.white.opacity(0.05)
    static let chipBorder = Color.white.opacity(0.08)
    static let chipText = Color.white.opacity(0.55)

    // MARK: - Tab bar
    static let tabBarBg = Color(hex: "07070D").opacity(0.92)
    static let tabBarBorder = Color.white.opacity(0.05)
    static let tabIconInactive = Color.white.opacity(0.3)
    static let tabIconActive = Color(hex: "6C63FF")

    // MARK: - Orbs
    static let orb1 = Color(hex: "6C63FF").opacity(0.5)
    static let orb2 = Color(hex: "00D4A0").opacity(0.3)
    static let orb3 = Color(hex: "FF6496").opacity(0.2)

    // MARK: - Grid
    static let grid = Color(hex: "6C63FF").opacity(0.04)

    // MARK: - Category colors
    static let catDreams = Color(hex: "6C63FF")
    static let catIdeas = Color(hex: "FF9500")
    static let catAlmost = Color(hex: "A78BFA")
    static let catDoable = Color(hex: "00D4A0")

    // MARK: - Sheet
    static let sheetBg = Color(hex: "141420")
    static let sheetHandle = Color.white.opacity(0.15)

    // MARK: - Input
    static let inputBg = Color(hex: "1E1E2E")
    static let inputBorder = Color.white.opacity(0.08)
}

// MARK: - Hex Color Extension
extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 6:
            (a, r, g, b) = (255, (int >> 16) & 0xFF, (int >> 8) & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = ((int >> 24) & 0xFF, (int >> 16) & 0xFF, (int >> 8) & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}
