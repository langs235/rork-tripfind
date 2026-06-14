import Foundation

// MARK: - Trip Category
enum TripCategory: String, CaseIterable, Identifiable {
    case dreams
    case ideas
    case almost
    case doable

    var id: String { rawValue }

    var label: String {
        switch self {
        case .dreams: "Dreams"
        case .ideas: "Ideas"
        case .almost: "Almost"
        case .doable: "Doable"
        }
    }

    var accentColor: String {
        switch self {
        case .dreams: "6C63FF"
        case .ideas: "FF9500"
        case .almost: "A78BFA"
        case .doable: "00D4A0"
        }
    }

    var statusIcon: String {
        switch self {
        case .dreams: "bookmark"
        case .ideas: "lightbulb"
        case .almost: "bolt"
        case .doable: "checkmark"
        }
    }

    var statusText: String {
        switch self {
        case .dreams: "Dream"
        case .ideas: "Idea"
        case .almost: "Almost"
        case .doable: "Doable"
        }
    }
}

// MARK: - Trip Entry
struct TripEntry: Identifiable, Equatable {
    let id: String
    let destinationName: String
    let destinationCountry: String
    let destinationEmoji: String?
    let category: TripCategory
    let realityScore: Int?
    let estimatedMinPrice: Int?
    let estimatedMaxPrice: Int?
    let photoURL: String?
    let logisticsSummary: String?
    let bestTripFormat: String?
    let tripRequestId: String?
    let realityCheckId: String?
    let checkedCategory: TripCategory?

    var priceRange: String? {
        guard let min = estimatedMinPrice, let max = estimatedMaxPrice else { return nil }
        return "€\(min)–\(max)"
    }

    var daysText: String? {
        guard let fmt = bestTripFormat else { return nil }
        if let match = try? /(\d+(?:-\d+)?)\s*d/.firstMatch(in: fmt.lowercased()) {
            return "\(match.1)d"
        }
        if fmt.lowercased().contains("weekend") { return "2-3d" }
        return nil
    }

    var logisticsShort: String? {
        logisticsSummary.map { String($0.prefix(26)) }
    }
}

// MARK: - User
struct TripUser: Identifiable, Equatable {
    let id: String
    let email: String
    let fullName: String
    let avatarUrl: String
    let bio: String
    let location: String
}

// MARK: - Travel Style
struct TravelStyle: Identifiable {
    let id: String
    let iconName: String
    let iconColor: String
    let title: String
    let description: String
    let tags: [String]

    static let all: [TravelStyle] = [
        .init(id: "adventure", iconName: "mountain.2", iconColor: "EF4444", title: "Adventure", description: "Hiking, extreme sports, off-the-beaten-path experiences", tags: ["Hiking", "Extreme Sports", "Wildlife"]),
        .init(id: "relaxation", iconName: "water.waves", iconColor: "3B82F6", title: "Relaxation", description: "Beach resorts, spas, peaceful getaways", tags: ["Beach", "Spa", "Wellness"]),
        .init(id: "culture", iconName: "building.columns", iconColor: "F59E0B", title: "Culture", description: "Museums, historical sites, local traditions", tags: ["Museums", "History", "Art"]),
        .init(id: "nightlife", iconName: "moon", iconColor: "8B5CF6", title: "Nightlife", description: "Clubs, bars, vibrant evening scenes", tags: ["Clubs", "Bars", "Live Music"]),
        .init(id: "foodie", iconName: "fork.knife", iconColor: "EC4899", title: "Foodie", description: "Street food, fine dining, culinary experiences", tags: ["Street Food", "Fine Dining", "Local Cuisine"]),
        .init(id: "nature", iconName: "leaf", iconColor: "10B981", title: "Nature", description: "National parks, wildlife, scenic landscapes", tags: ["Parks", "Wildlife", "Scenic Views"]),
        .init(id: "romance", iconName: "heart", iconColor: "F43F5E", title: "Romance", description: "Couples retreats, intimate settings, sunset views", tags: ["Couples", "Intimate", "Sunset"]),
        .init(id: "urban", iconName: "building.2", iconColor: "6366F1", title: "Urban", description: "City life, shopping, modern architecture", tags: ["Shopping", "Architecture", "City Life"]),
        .init(id: "luxury", iconName: "crown", iconColor: "D97706", title: "Luxury", description: "5-star resorts, premium experiences, exclusivity", tags: ["5-Star", "Premium", "Exclusive"]),
        .init(id: "photography", iconName: "camera", iconColor: "0EA5E9", title: "Photography", description: "Scenic spots, unique landscapes, Instagram spots", tags: ["Scenic", "Landscapes", "Instagram"]),
        .init(id: "beach", iconName: "beach.umbrella", iconColor: "14B8A6", title: "Beach", description: "Tropical beaches, island hopping, water sports", tags: ["Tropical", "Islands", "Water Sports"]),
        .init(id: "shopping", iconName: "bag", iconColor: "F97316", title: "Shopping", description: "Markets, boutiques, outlet shopping", tags: ["Markets", "Boutiques", "Outlets"]),
    ]
}

// MARK: - Friend
struct FriendData: Identifiable, Equatable {
    let id: String
    let friendshipId: String
    let userId: String
    let username: String
    let displayName: String?
}

// MARK: - Hub Stats
struct HubStats: Equatable {
    let trips: Int
    let friends: Int
    let groups: Int
}

// MARK: - Hub Trip
struct HubTrip: Identifiable, Equatable {
    let id: String
    let destinationName: String
    let destinationCountry: String
    let category: String
    let estimatedMinPrice: Int?
    let estimatedMaxPrice: Int?
    let bestTripFormat: String?
    let createdAt: String
}

// MARK: - Flags
struct CountryFlags {
    private static let map: [String: String] = [
        "thailand": "🇹🇭", "japan": "🇯🇵", "france": "🇫🇷", "italy": "🇮🇹",
        "spain": "🇪🇸", "portugal": "🇵🇹", "greece": "🇬🇷", "turkey": "🇹🇷",
        "morocco": "🇲🇦", "indonesia": "🇮🇩", "bali": "🇮🇩", "vietnam": "🇻🇳",
        "mexico": "🇲🇽", "brazil": "🇧🇷", "argentina": "🇦🇷", "colombia": "🇨🇴",
        "usa": "🇺🇸", "united states": "🇺🇸", "uk": "🇬🇧", "united kingdom": "🇬🇧",
        "germany": "🇩🇪", "netherlands": "🇳🇱", "croatia": "🇭🇷", "montenegro": "🇲🇪",
        "serbia": "🇷🇸", "albania": "🇦🇱", "bulgaria": "🇧🇬", "romania": "🇷🇴",
        "iceland": "🇮🇸", "norway": "🇳🇴", "sweden": "🇸🇪", "ireland": "🇮🇪",
        "switzerland": "🇨🇭", "austria": "🇦🇹", "hungary": "🇭🇺", "poland": "🇵🇱",
        "czech republic": "🇨🇿", "australia": "🇦🇺", "new zealand": "🇳🇿",
        "canada": "🇨🇦", "south korea": "🇰🇷", "china": "🇨🇳", "india": "🇮🇳",
        "singapore": "🇸🇬", "malaysia": "🇲🇾", "philippines": "🇵🇭",
        "egypt": "🇪🇬", "south africa": "🇿🇦", "kenya": "🇰🇪", "uae": "🇦🇪",
        "maldives": "🇲🇻", "sri lanka": "🇱🇰", "peru": "🇵🇪", "costa rica": "🇨🇷",
    ]

    static func flag(for country: String?) -> String {
        guard let country else { return "🌍" }
        return map[country.lowercased().trimmingCharacters(in: .whitespaces)] ?? "🌍"
    }
}
