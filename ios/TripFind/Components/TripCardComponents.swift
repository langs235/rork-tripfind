import SwiftUI

// MARK: - Status Pill
struct StatusPill: View {
    let category: TripCategory

    private var config: (bg: Color, border: Color, fg: Color, icon: String, text: String) {
        switch category {
        case .dreams:
            return (.white.opacity(0.12), .white.opacity(0.2), .white.opacity(0.85), "bookmark", "Dream")
        case .ideas:
            return (Color(hex: "FF9500").opacity(0.2), Color(hex: "FF9500").opacity(0.35), Color(hex: "FF9500"), "lightbulb", "Idea")
        case .almost:
            return (Color(hex: "A78BFA").opacity(0.2), Color(hex: "A78BFA").opacity(0.35), Color(hex: "A78BFA"), "bolt", "Almost")
        case .doable:
            return (Color(hex: "00D4A0").opacity(0.2), Color(hex: "00D4A0").opacity(0.35), Color(hex: "00D4A0"), "checkmark", "Doable")
        }
    }

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: config.icon)
                .font(.system(size: 10, weight: .semibold))
            Text(config.text)
                .font(.system(size: 11, weight: .bold))
        }
        .foregroundStyle(config.fg)
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(config.bg)
        .clipShape(Capsule())
        .overlay(Capsule().stroke(config.border, lineWidth: 1))
    }
}

// MARK: - Score Pill
struct ScorePill: View {
    let score: Int?
    let category: TripCategory

    var body: some View {
        if let score, category != .dreams {
            let color = Color(hex: category.accentColor)
            HStack(spacing: 4) {
                Image(systemName: category == .doable ? "star.fill" : "chart.bar")
                    .font(.system(size: 10, weight: .semibold))
                Text("\(score)/100")
                    .font(.system(size: 11, weight: .bold))
            }
            .foregroundStyle(color)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(color.opacity(0.15))
            .clipShape(Capsule())
            .overlay(Capsule().stroke(color.opacity(0.3), lineWidth: 1))
        }
    }
}

// MARK: - Stat Row
struct TripStatRow: View {
    let entry: TripEntry
    let category: TripCategory
    var compact: Bool = false

    var body: some View {
        if category == .dreams {
            if let checked = entry.checkedCategory {
                let color = Color(hex: checked.accentColor)
                HStack(spacing: 4) {
                    Image(systemName: "checkmark.circle")
                        .font(.system(size: compact ? 9 : 11))
                    Text("Checked · \(checked.statusText)\(entry.realityScore.map { " \($0)/100" } ?? "")")
                        .font(.system(size: compact ? 10 : 11, weight: .medium))
                }
                .foregroundStyle(color)
            } else {
                Text("Not checked yet")
                    .font(.system(size: compact ? 10 : 11))
                    .foregroundStyle(.white.opacity(0.35))
            }
        } else {
            HStack(spacing: 4) {
                if let price = entry.priceRange {
                    HStack(spacing: 3) {
                        Image(systemName: "eurosign")
                            .font(.system(size: compact ? 9 : 11))
                        Text(price)
                    }
                    .font(.system(size: compact ? 10 : 11))
                }
                if entry.priceRange != nil && entry.daysText != nil {
                    Text("·").opacity(0.3)
                }
                if let days = entry.daysText {
                    HStack(spacing: 3) {
                        Image(systemName: "calendar")
                            .font(.system(size: compact ? 9 : 11))
                        Text(days)
                    }
                    .font(.system(size: compact ? 10 : 11))
                }
                if (entry.priceRange != nil || entry.daysText != nil), let logi = entry.logisticsShort {
                    Text("·").opacity(0.3)
                    HStack(spacing: 3) {
                        Image(systemName: "airplane")
                            .font(.system(size: compact ? 9 : 11))
                        Text(logi)
                            .lineLimit(1)
                    }
                    .font(.system(size: compact ? 10 : 11))
                }
            }
            .foregroundStyle(.white.opacity(0.55))
            .font(.system(size: compact ? 10 : 11))
        }
    }
}

// MARK: - Country → Fallback Gradient
func fallbackGradient(for country: String?) -> [Color] {
    guard let c = country?.lowercased() else { return [Color(hex: "0f0f1a"), Color(hex: "1a1a3a")] }
    if /mont|serb|croat|bosn|alban|bulg/.contains(c) { return [Color(hex: "061a2e"), Color(hex: "0d3d35")] }
    if /japan|korea|china|taiwan|thai|vietnam|indon|philipp/.contains(c) { return [Color(hex: "1a0a28"), Color(hex: "3d1060")] }
    if /ital|franc|spain|portug|greec|turk|moroc/.contains(c) { return [Color(hex: "0a1a0a"), Color(hex: "1a3a10")] }
    return [Color(hex: "0f0f1a"), Color(hex: "1a1a3a")]
}
