import SwiftUI

// MARK: - Trips View
struct TripsView: View {
    @Bindable var authVM: AuthViewModel
    @State private var activeCategory: TripCategory = .dreams
    @State private var appeared = false

    // Sample data
    private let sampleTrips: [TripCategory: [TripEntry]] = [
        .dreams: [
            TripEntry(id: "1", destinationName: "Barcelona", destinationCountry: "Spain", destinationEmoji: nil, category: .dreams, realityScore: nil, estimatedMinPrice: nil, estimatedMaxPrice: nil, photoURL: nil, logisticsSummary: nil, bestTripFormat: nil, tripRequestId: nil, realityCheckId: nil, checkedCategory: .doable),
            TripEntry(id: "2", destinationName: "Santorini", destinationCountry: "Greece", destinationEmoji: nil, category: .dreams, realityScore: nil, estimatedMinPrice: nil, estimatedMaxPrice: nil, photoURL: nil, logisticsSummary: nil, bestTripFormat: nil, tripRequestId: nil, realityCheckId: nil, checkedCategory: .ideas),
            TripEntry(id: "3", destinationName: "Bali", destinationCountry: "Indonesia", destinationEmoji: nil, category: .dreams, realityScore: nil, estimatedMinPrice: nil, estimatedMaxPrice: nil, photoURL: nil, logisticsSummary: nil, bestTripFormat: nil, tripRequestId: nil, realityCheckId: nil, checkedCategory: nil),
        ],
        .ideas: [
            TripEntry(id: "4", destinationName: "Prague", destinationCountry: "Czech Republic", destinationEmoji: nil, category: .ideas, realityScore: 45, estimatedMinPrice: 350, estimatedMaxPrice: 550, photoURL: nil, logisticsSummary: "AMS → PRG, 2h", bestTripFormat: "3-4d", tripRequestId: nil, realityCheckId: nil, checkedCategory: nil),
        ],
        .almost: [
            TripEntry(id: "5", destinationName: "Lisbon", destinationCountry: "Portugal", destinationEmoji: nil, category: .almost, realityScore: 72, estimatedMinPrice: 280, estimatedMaxPrice: 480, photoURL: nil, logisticsSummary: "LIS, 3h direct", bestTripFormat: "4-5d", tripRequestId: nil, realityCheckId: nil, checkedCategory: nil),
        ],
        .doable: [
            TripEntry(id: "6", destinationName: "Tokyo", destinationCountry: "Japan", destinationEmoji: nil, category: .doable, realityScore: 91, estimatedMinPrice: 800, estimatedMaxPrice: 1200, photoURL: nil, logisticsSummary: "NRT, 12h", bestTripFormat: "7-10d", tripRequestId: nil, realityCheckId: nil, checkedCategory: nil),
        ],
    ]

    private var displayedTrips: [TripEntry] {
        sampleTrips[activeCategory] ?? []
    }

    private var counts: [TripCategory: Int] {
        Dictionary(uniqueKeysWithValues: TripCategory.allCases.map { cat in
            (cat, sampleTrips[cat]?.count ?? 0)
        })
    }

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()

            // Animated orbs - color changes per category
            Circle()
                .fill(Color(hex: activeCategory.accentColor).opacity(0.15))
                .frame(width: 280, height: 280)
                .blur(radius: 80)
                .position(x: UIScreen.main.bounds.width - 40, y: -40)
                .allowsHitTesting(false)

            Circle()
                .fill(Color(hex: "00D4A0").opacity(0.08))
                .frame(width: 200, height: 200)
                .blur(radius: 60)
                .position(x: -20, y: 300)
                .allowsHitTesting(false)

            VStack(spacing: 0) {
                // Header
                HStack {
                    Text("Your Trips")
                        .font(.system(size: 26, weight: .black))
                        .tracking(-0.5)
                        .foregroundStyle(TripDesign.textPrimary)
                    Spacer()
                    Image(systemName: "ellipsis")
                        .font(.system(size: 20))
                        .foregroundStyle(TripDesign.textMuted)
                }
                .padding(.horizontal, 24)
                .padding(.top, 8)

                // Category tabs
                HStack(spacing: 0) {
                    ForEach(TripCategory.allCases) { cat in
                        Button {
                            withAnimation(.spring(response: 0.3)) {
                                activeCategory = cat
                            }
                        } label: {
                            VStack(spacing: 6) {
                                Text("\(counts[cat] ?? 0)")
                                    .font(.system(size: 18, weight: .black))
                                    .foregroundStyle(
                                        cat == activeCategory
                                        ? Color(hex: cat.accentColor)
                                        : Color.white.opacity(0.15)
                                    )
                                Text(cat.label)
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundStyle(
                                        cat == activeCategory
                                        ? Color(hex: cat.accentColor)
                                        : Color.white.opacity(0.3)
                                    )
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.bottom, 12)
                            .overlay(alignment: .bottom) {
                                Rectangle()
                                    .fill(Color(hex: cat.accentColor))
                                    .frame(height: 2)
                                    .opacity(cat == activeCategory ? 1 : 0)
                            }
                        }
                    }
                }
                .padding(.horizontal, 24)
                .padding(.top, 16)
                .overlay(alignment: .bottom) {
                    Rectangle()
                        .fill(TripDesign.border)
                        .frame(height: 1)
                }

                if displayedTrips.isEmpty {
                    emptyState
                        .frame(maxHeight: .infinity)
                } else {
                    ScrollView {
                        VStack(spacing: 10) {
                            ForEach(Array(displayedTrips.enumerated()), id: \.element.id) { index, trip in
                                if index == 0 {
                                    HeroTripCard(entry: trip, category: activeCategory)
                                } else {
                                    CompactTripCard(entry: trip, category: activeCategory)
                                }
                            }
                        }
                        .padding(.horizontal, 18)
                        .padding(.top, 14)
                        .padding(.bottom, 100)
                    }
                }
            }
            .safeAreaInset(edge: .top) { Color.clear.frame(height: 54) }
        }
        .opacity(appeared ? 1 : 0)
        .task {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) { appeared = true }
        }
    }

    private var emptyState: some View {
        VStack(spacing: 12) {
            Image(systemName: activeCategory == .dreams ? "bookmark" : "sparkles")
                .font(.system(size: 48))
                .foregroundStyle(TripDesign.accent.opacity(0.4))
            Text(activeCategory == .dreams ? "No saved trips yet" : "Nothing here yet")
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(TripDesign.textSecondary)
            Text(activeCategory == .dreams
                 ? "Drop a trip in the Find tab\nto start your collection"
                 : "Run a Reality Check on your\nDreams to see them here")
                .font(.system(size: 14))
                .foregroundStyle(TripDesign.textMuted)
                .multilineTextAlignment(.center)
            Button {} label: {
                Text(activeCategory == .dreams ? "Go to Find" : "Go to Dreams")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 24)
                    .padding(.vertical, 12)
                    .background(TripDesign.accent)
                    .clipShape(Capsule())
            }
            .padding(.top, 4)
        }
        .padding(.bottom, 60)
    }
}

// MARK: - Hero Trip Card
struct HeroTripCard: View {
    let entry: TripEntry
    let category: TripCategory
    @State private var glowOpacity: Double = 0.5

    private let gradient = LinearGradient(
        colors: [Color.black.opacity(0.92), Color.black.opacity(0.3), .clear],
        startPoint: .bottom,
        endPoint: .top
    )

    var body: some View {
        Button {} label: {
            ZStack(alignment: .bottom) {
                // Fallback gradient
                Rectangle()
                    .fill(
                        LinearGradient(
                            colors: fallbackGradient(for: entry.destinationCountry),
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )

                // Dark overlay
                Rectangle().fill(gradient)

                // Category tint
                if category != .dreams, let tint = catTint(for: category) {
                    Rectangle().fill(tint)
                }

                // Doable glow border
                if category == .doable {
                    RoundedRectangle(cornerRadius: 26)
                        .stroke(Color(hex: "00D4A0").opacity(glowOpacity), lineWidth: 1.5)
                }

                // Content
                VStack(alignment: .leading, spacing: 0) {
                    HStack {
                        StatusPill(category: category)
                        Spacer()
                        ScorePill(score: entry.realityScore, category: category)
                    }
                    .padding(.horizontal, 16)
                    .padding(.top, 14)

                    Spacer()

                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 4) {
                            Image(systemName: "location")
                                .font(.system(size: 11))
                                .foregroundStyle(.white.opacity(0.45))
                            Text(entry.destinationCountry.uppercased())
                                .font(.system(size: 11, weight: .semibold))
                                .kerning(1)
                                .foregroundStyle(.white.opacity(0.5))
                        }
                        Text(entry.destinationName)
                            .font(.system(size: 28, weight: .black))
                            .tracking(-1)
                            .foregroundStyle(.white)

                        HStack {
                            TripStatRow(entry: entry, category: category)
                            Spacer()
                            ctaButton
                        }
                        .padding(.top, 4)
                    }
                    .padding(16)
                }
            }
            .frame(height: 220)
            .clipShape(RoundedRectangle(cornerRadius: 26))
        }
        .task {
            guard category == .doable else { return }
            while !Task.isCancelled {
                withAnimation(.easeInOut(duration: 1.5)) { glowOpacity = 1 }
                try? await Task.sleep(for: .seconds(1.5))
                withAnimation(.easeInOut(duration: 1.5)) { glowOpacity = 0.5 }
                try? await Task.sleep(for: .seconds(1.5))
            }
        }
    }

    private var ctaButton: some View {
        let conf = heroCTA(for: category)
        return Button {} label: {
            HStack(spacing: 4) {
                if category == .dreams {
                    Image(systemName: "sparkles").font(.system(size: 11))
                }
                Text(conf.label)
                    .font(.system(size: 12, weight: category == .doable ? .black : .bold))
            }
            .foregroundStyle(Color(hex: conf.colorHex))
            .padding(.horizontal, 17)
            .padding(.vertical, 9)
            .background(Color(hex: conf.bgHex))
            .clipShape(Capsule())
            .overlay(
                conf.borderHex.map { Capsule().stroke(Color(hex: $0), lineWidth: 1) }
            )
        }
    }

    private func heroCTA(for cat: TripCategory) -> (label: String, bgHex: String, borderHex: String?, colorHex: String) {
        switch cat {
        case .dreams: return ("Check it", "6C63FF33", "6C63FF66", "A78BFA")
        case .ideas: return ("Plan anyway", "FF950026", "FF950059", "FF9500")
        case .almost: return ("Plan", "6C63FF", nil, "FFFFFF")
        case .doable: return ("Go →", "00D4A0", nil, "000000")
        }
    }

    private func catTint(for cat: TripCategory) -> Color? {
        switch cat {
        case .dreams: return nil
        case .ideas: return Color(hex: "FF9500").opacity(0.12)
        case .almost: return Color(hex: "A78BFA").opacity(0.12)
        case .doable: return Color(hex: "00D4A0").opacity(0.12)
        }
    }
}

// MARK: - Compact Trip Card
struct CompactTripCard: View {
    let entry: TripEntry
    let category: TripCategory

    var body: some View {
        Button {} label: {
            ZStack(alignment: .leading) {
                Rectangle()
                    .fill(
                        LinearGradient(
                            colors: fallbackGradient(for: entry.destinationCountry),
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )

                Rectangle()
                    .fill(LinearGradient(colors: [.black.opacity(0.88), .black.opacity(0.55), .black.opacity(0.15)], startPoint: .leading, endPoint: .trailing))

                if let tint = compactTint(for: category) {
                    Rectangle().fill(tint)
                }

                // Accent bar
                Rectangle()
                    .fill(Color(hex: category.accentColor))
                    .frame(width: 3)
                    .padding(.vertical, 12)
                    .clipShape(RoundedRectangle(cornerRadius: 2))

                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 4) {
                            Image(systemName: "location")
                                .font(.system(size: 9))
                                .foregroundStyle(.white.opacity(0.35))
                            Text(entry.destinationCountry.uppercased())
                                .font(.system(size: 10, weight: .semibold))
                                .kerning(1)
                                .foregroundStyle(.white.opacity(0.4))
                        }
                        Text(entry.destinationName)
                            .font(.system(size: 18, weight: .black))
                            .tracking(-0.5)
                            .foregroundStyle(.white)
                            .lineLimit(1)
                        TripStatRow(entry: entry, category: category, compact: true)
                    }
                    .padding(.leading, 8)

                    Spacer()

                    VStack(alignment: .trailing, spacing: 4) {
                        if let score = entry.realityScore, category != .dreams {
                            Text("\(score)")
                                .font(.system(size: 20, weight: .black))
                                .foregroundStyle(Color(hex: category.accentColor))
                            Text("SCORE")
                                .font(.system(size: 9, weight: .semibold))
                                .kerning(1)
                                .foregroundStyle(Color(hex: category.accentColor).opacity(0.6))
                        }

                        let cta = compactCTA(for: category)
                        Button {} label: {
                            HStack(spacing: 4) {
                                if category == .dreams {
                                    Image(systemName: "sparkles").font(.system(size: 10))
                                }
                                Text(cta.label)
                                    .font(.system(size: 11, weight: .bold))
                            }
                            .foregroundStyle(Color(hex: cta.colorHex))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Color(hex: cta.bgHex))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Color(hex: cta.borderHex), lineWidth: 1))
                        }
                    }
                }
                .padding(14)
            }
            .frame(height: 100)
            .clipShape(RoundedRectangle(cornerRadius: 18))
        }
    }

    private func compactTint(for cat: TripCategory) -> Color? {
        switch cat {
        case .dreams: return nil
        case .ideas: return Color(hex: "FF9500").opacity(0.10)
        case .almost: return Color(hex: "A78BFA").opacity(0.10)
        case .doable: return Color(hex: "00D4A0").opacity(0.10)
        }
    }

    private func compactCTA(for cat: TripCategory) -> (label: String, bgHex: String, borderHex: String, colorHex: String) {
        switch cat {
        case .dreams: return ("Check", "6C63FF26", "6C63FF4D", "A78BFA")
        case .ideas: return ("Plan", "FF95001F", "FF950040", "FF9500")
        case .almost: return ("Plan", "6C63FF33", "6C63FF59", "A78BFA")
        case .doable: return ("Go →", "00D4A026", "00D4A04D", "00D4A0")
        }
    }
}
