import SwiftUI

// MARK: - Hub View
struct HubView: View {
    @Bindable var authVM: AuthViewModel
    @State private var appeared = false

    private let sampleFriends: [FriendData] = [
        FriendData(id: "1", friendshipId: "f1", userId: "u1", username: "alex", displayName: "Alex"),
        FriendData(id: "2", friendshipId: "f2", userId: "u2", username: "maya", displayName: "Maya"),
        FriendData(id: "3", friendshipId: "f3", userId: "u3", username: "jordan", displayName: "Jordan"),
        FriendData(id: "4", friendshipId: "f4", userId: "u4", username: "luna", displayName: "Luna"),
    ]

    private let sampleHubTrips: [HubTrip] = [
        HubTrip(id: "t1", destinationName: "Tokyo", destinationCountry: "Japan", category: "doable", estimatedMinPrice: 800, estimatedMaxPrice: 1200, bestTripFormat: "7-10d", createdAt: Date().ISO8601Format()),
        HubTrip(id: "t2", destinationName: "Lisbon", destinationCountry: "Portugal", category: "almost", estimatedMinPrice: 280, estimatedMaxPrice: 480, bestTripFormat: "4-5d", createdAt: Date().ISO8601Format()),
    ]

    private let stats = HubStats(trips: 4, friends: 12, groups: 2)

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()

            // Ambient orbs
            Circle()
                .fill(TripDesign.accent.opacity(0.10))
                .frame(width: 200, height: 200)
                .blur(radius: 60)
                .position(x: UIScreen.main.bounds.width - 30, y: -30)
                .allowsHitTesting(false)

            Circle()
                .fill(Color(hex: "00D4A0").opacity(0.06))
                .frame(width: 220, height: 220)
                .blur(radius: 60)
                .position(x: -40, y: 200)
                .allowsHitTesting(false)

            ScrollView {
                VStack(spacing: 0) {
                    // Hero
                    heroSection
                        .padding(.top, 56)

                    // Stats band
                    statsBand
                        .padding(.horizontal, 22)
                        .padding(.top, 20)

                    // Friends section
                    friendsSection
                        .padding(.top, 22)
                        .padding(.horizontal, 22)

                    // My Trips section
                    tripsSection
                        .padding(.top, 22)
                        .padding(.horizontal, 22)

                    Spacer().frame(height: 100)
                }
            }
        }
        .opacity(appeared ? 1 : 0)
        .task {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) { appeared = true }
        }
    }

    // MARK: - Hero
    private var heroSection: some View {
        VStack(spacing: 0) {
            HStack(alignment: .top) {
                // Avatar + name
                HStack(spacing: 14) {
                    ZStack(alignment: .bottomTrailing) {
                        Circle()
                            .fill(TripDesign.accent.opacity(0.2))
                            .frame(width: 60, height: 60)
                            .overlay(Circle().stroke(TripDesign.accent.opacity(0.4), lineWidth: 2))

                        Text(initials)
                            .font(.system(size: 20, weight: .black))
                            .foregroundStyle(TripDesign.textPrimary)

                        Circle()
                            .fill(TripDesign.success)
                            .frame(width: 12, height: 12)
                            .overlay(Circle().stroke(TripDesign.background, lineWidth: 2))
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(greeting) ✦")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(TripDesign.accentLight.opacity(0.55))
                        Text(displayName)
                            .font(.system(size: 20, weight: .black))
                            .tracking(-0.5)
                            .foregroundStyle(TripDesign.textPrimary)
                        if !handle.isEmpty {
                            Text(handle)
                                .font(.system(size: 12, weight: .medium))
                                .foregroundStyle(TripDesign.accent.opacity(0.7))
                        }
                    }
                }

                Spacer()

                // Action buttons
                HStack(spacing: 8) {
                    Button {} label: {
                        Image(systemName: "gearshape")
                            .font(.system(size: 16))
                            .foregroundStyle(TripDesign.textSecondary)
                            .frame(width: 38, height: 38)
                            .background(TripDesign.surfaceRaised)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.border, lineWidth: 1))
                    }

                    Button {} label: {
                        Image(systemName: "bubble.left.and.bubble.right")
                            .font(.system(size: 16))
                            .foregroundStyle(TripDesign.accent)
                            .frame(width: 38, height: 38)
                            .background(TripDesign.accent.opacity(0.15))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.accent.opacity(0.3), lineWidth: 1))
                    }
                }
            }
            .padding(.horizontal, 22)

            // Bio
            Text(bioText)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(TripDesign.accentLight.opacity(0.5))
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 22)
                .padding(.top, 14)
        }
    }

    // MARK: - Stats Band
    private var statsBand: some View {
        HStack(spacing: 0) {
            statCell(label: "TRIPS", value: stats.trips)
            Rectangle().fill(TripDesign.borderAccent).frame(width: 1).padding(.vertical, 10)
            statCell(label: "FRIENDS", value: stats.friends)
            Rectangle().fill(TripDesign.borderAccent).frame(width: 1).padding(.vertical, 10)
            statCell(label: "GROUPS", value: stats.groups)
        }
        .background(
            RoundedRectangle(cornerRadius: 18)
                .stroke(TripDesign.borderAccent, lineWidth: 1)
        )
        .clipShape(RoundedRectangle(cornerRadius: 18))
    }

    private func statCell(label: String, value: Int) -> some View {
        VStack(spacing: 3) {
            Text("\(value)")
                .font(.system(size: 20, weight: .black))
                .tracking(-0.5)
                .foregroundStyle(TripDesign.textPrimary)
            Text(label)
                .font(.system(size: 10, weight: .medium))
                .kerning(0.4)
                .foregroundStyle(TripDesign.accentLight.opacity(0.45))
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 14)
    }

    // MARK: - Friends
    private var friendsSection: some View {
        VStack(spacing: 12) {
            HStack {
                Text("FRIENDS")
                    .font(.system(size: 10, weight: .bold))
                    .kerning(1.2)
                    .foregroundStyle(TripDesign.textPrimary.opacity(0.35))
                Spacer()
                Button {} label: {
                    HStack(spacing: 4) {
                        Image(systemName: "person.badge.plus").font(.system(size: 12))
                        Text("Add").font(.system(size: 12, weight: .semibold))
                    }
                    .foregroundStyle(TripDesign.accent)
                }
            }

            if sampleFriends.isEmpty {
                Text("Add friends to plan trips together")
                    .font(.system(size: 12))
                    .foregroundStyle(TripDesign.accentLight.opacity(0.4))
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(Array(sampleFriends.enumerated()), id: \.element.id) { i, friend in
                            friendCircle(friend: friend, index: i)
                        }

                        // Invite
                        VStack(spacing: 5) {
                            Circle()
                                .stroke(TripDesign.accent.opacity(0.25), style: StrokeStyle(lineWidth: 1.5, dash: [5, 3]))
                                .frame(width: 50, height: 50)
                                .overlay(Image(systemName: "plus").font(.system(size: 16)).foregroundStyle(TripDesign.accent.opacity(0.4)))
                            Text("invite")
                                .font(.system(size: 10))
                                .foregroundStyle(TripDesign.accent.opacity(0.35))
                        }
                        .frame(width: 60)
                    }
                }
            }
        }
    }

    private func friendCircle(friend: FriendData, index: Int) -> some View {
        let colors: [(bg: Color, border: Color, text: Color)] = [
            (Color(hex: "00D4A0").opacity(0.1), Color(hex: "00D4A0").opacity(0.25), Color(hex: "00D4A0")),
            (Color(hex: "FF9500").opacity(0.1), Color(hex: "FF9500").opacity(0.25), Color(hex: "FF9500")),
            (Color(hex: "A78BFA").opacity(0.1), Color(hex: "A78BFA").opacity(0.25), Color(hex: "A78BFA")),
            (TripDesign.accent.opacity(0.1), TripDesign.accent.opacity(0.25), TripDesign.accent),
        ]
        let c = colors[index % colors.count]

        return VStack(spacing: 5) {
            Circle()
                .fill(c.bg)
                .frame(width: 50, height: 50)
                .overlay(Circle().stroke(c.border, lineWidth: 1))
                .overlay(
                    Text(String((friend.displayName ?? friend.username).prefix(1)).uppercased())
                        .font(.system(size: 13, weight: .bold))
                        .foregroundStyle(c.text)
                )
            Text(friend.displayName ?? friend.username)
                .font(.system(size: 10))
                .foregroundStyle(TripDesign.accentLight.opacity(0.55))
                .lineLimit(1)
                .frame(maxWidth: 52)
        }
        .frame(width: 60)
    }

    // MARK: - My Trips
    private var tripsSection: some View {
        VStack(spacing: 12) {
            HStack {
                Text("MY TRIPS")
                    .font(.system(size: 10, weight: .bold))
                    .kerning(1.2)
                    .foregroundStyle(TripDesign.textPrimary.opacity(0.35))
                Spacer()
                Button {} label: {
                    HStack(spacing: 2) {
                        Text("see all").font(.system(size: 12, weight: .semibold))
                        Image(systemName: "chevron.right").font(.system(size: 11))
                    }
                    .foregroundStyle(TripDesign.accent)
                }
            }

            if sampleHubTrips.isEmpty {
                VStack(spacing: 8) {
                    Text("No trips yet — go find one")
                        .font(.system(size: 12))
                        .foregroundStyle(TripDesign.accentLight.opacity(0.4))
                    Button {} label: {
                        Text("Explore destinations →")
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(TripDesign.accentLight)
                            .padding(.horizontal, 16)
                            .padding(.vertical, 10)
                            .background(TripDesign.accent.opacity(0.1))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.accent.opacity(0.25), lineWidth: 1))
                    }
                }
                .padding(.vertical, 24)
            } else {
                VStack(spacing: 8) {
                    ForEach(sampleHubTrips) { trip in
                        hubTripRow(trip)
                    }
                }
            }
        }
    }

    private func hubTripRow(_ trip: HubTrip) -> some View {
        Button {} label: {
            HStack(spacing: 10) {
                // Accent stripe
                Rectangle()
                    .fill(catColor(trip.category))
                    .frame(width: 3)
                    .clipShape(RoundedRectangle(cornerRadius: 3))
                    .padding(.vertical, 12)

                Text(CountryFlags.flag(for: trip.destinationCountry))
                    .font(.system(size: 26))
                    .frame(width: 40)

                VStack(alignment: .leading, spacing: 3) {
                    Text(trip.destinationName)
                        .font(.system(size: 14, weight: .bold))
                        .foregroundStyle(TripDesign.textPrimary)

                    HStack(spacing: 6) {
                        Text(catLabel(trip.category))
                            .font(.system(size: 10, weight: .semibold))
                            .foregroundStyle(catColor(trip.category))
                            .padding(.horizontal, 7)
                            .padding(.vertical, 2)
                            .background(catColor(trip.category).opacity(0.1))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(catColor(trip.category).opacity(0.2), lineWidth: 1))

                        if let price = priceText(trip) {
                            Text(price)
                                .font(.system(size: 10))
                                .foregroundStyle(TripDesign.accentLight.opacity(0.4))
                        }
                    }
                }

                Spacer()

                VStack(alignment: .trailing, spacing: 6) {
                    Button {} label: {
                        Image(systemName: "square.and.arrow.up")
                            .font(.system(size: 11))
                            .foregroundStyle(TripDesign.accent.opacity(0.7))
                            .frame(width: 28, height: 28)
                            .background(TripDesign.accent.opacity(0.1))
                            .clipShape(RoundedRectangle(cornerRadius: 9))
                            .overlay(RoundedRectangle(cornerRadius: 9).stroke(TripDesign.accent.opacity(0.18), lineWidth: 1))
                    }
                    Text("today")
                        .font(.system(size: 9, weight: .medium))
                        .foregroundStyle(TripDesign.accentLight.opacity(0.3))
                }
            }
            .padding(12)
            .padding(.leading, 14)
            .background(TripDesign.cardBg)
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .overlay(RoundedRectangle(cornerRadius: 16).stroke(TripDesign.cardBorder, lineWidth: 1))
        }
    }

    private func catColor(_ cat: String) -> Color {
        switch cat {
        case "doable": return Color(hex: "00D4A0")
        case "almost": return Color(hex: "A78BFA")
        case "idea": return Color(hex: "FF9500")
        default: return TripDesign.accent.opacity(0.5)
        }
    }

    private func catLabel(_ cat: String) -> String {
        switch cat {
        case "doable": return "Doable"
        case "almost": return "Almost"
        case "idea": return "Ideas"
        default: return "Dream"
        }
    }

    private func priceText(_ trip: HubTrip) -> String? {
        guard let min = trip.estimatedMinPrice else { return nil }
        let max = trip.estimatedMaxPrice.map { "€\($0)" } ?? ""
        return "€\(min)–\(max)"
    }

    // MARK: - Helpers
    private var initials: String {
        let name = authVM.user?.fullName.trimmingCharacters(in: .whitespaces) ?? ""
        if name.isEmpty { return authVM.user?.email.prefix(1).uppercased() ?? "?" }
        let parts = name.split(separator: " ")
        if parts.count >= 2 { return String(parts[0].prefix(1) + parts[parts.count - 1].prefix(1)).uppercased() }
        return String(name.prefix(1)).uppercased()
    }

    private var greeting: String {
        let h = Calendar.current.component(.hour, from: Date())
        if h >= 5 && h < 12 { return "good morning" }
        if h >= 12 && h < 18 { return "good afternoon" }
        return "good evening"
    }

    private var displayName: String {
        authVM.user?.fullName.trimmingCharacters(in: .whitespaces).ifEmpty { authVM.user?.email.split(separator: "@").first.map(String.init) } ?? "Traveller"
    }

    private var handle: String {
        guard let email = authVM.user?.email else { return "" }
        let username = email.split(separator: "@").first.map(String.init) ?? ""
        return username.isEmpty ? "" : "@\(username)"
    }

    private var bioText: String {
        let loc = authVM.user?.location ?? "Traveller"
        return "\(loc) · \(stats.trips) trip\(stats.trips != 1 ? "s" : "") planned"
    }
}

private extension String {
    func ifEmpty(_ fallback: () -> String?) -> String? {
        isEmpty ? fallback() : self
    }
}
