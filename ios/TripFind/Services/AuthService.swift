import Foundation
import Supabase

actor AuthService {
    static let shared = AuthService()

    private let client: SupabaseClient
    private let url = "https://tbxbmdlndvemiswbhygk.supabase.co"
    private let anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo"

    private init() {
        client = SupabaseClient(supabaseURL: URL(string: url)!, supabaseKey: anonKey)
    }

    var supabaseClient: SupabaseClient { client }
}

// MARK: - Auth View Model
@MainActor
@Observable
final class AuthViewModel {
    private(set) var isLoggedIn = false
    private(set) var isLoading = true
    private(set) var user: TripUser?
    private(set) var error: String = ""
    private(set) var hasCompletedOnboarding = false

    private let client: SupabaseClient

    init(client: SupabaseClient = AuthService.shared.supabaseClient) {
        self.client = client
        Task { await checkSession() }
    }

    func checkSession() async {
        isLoading = true
        do {
            let session = try await client.auth.session
            if let supabaseUser = session.user {
                isLoggedIn = true
                user = TripUser(
                    id: supabaseUser.id.uuidString,
                    email: supabaseUser.email ?? "",
                    fullName: supabaseUser.userMetadata["full_name"]?.stringValue ?? "",
                    avatarUrl: supabaseUser.userMetadata["avatar_url"]?.stringValue ?? "",
                    bio: supabaseUser.userMetadata["bio"]?.stringValue ?? "",
                    location: supabaseUser.userMetadata["location"]?.stringValue ?? ""
                )
                hasCompletedOnboarding = supabaseUser.userMetadata["onboarding_completed"]?.boolValue ?? false
            }
        } catch {
            isLoggedIn = false
            user = nil
        }
        isLoading = false
    }

    func login(email: String, password: String) async -> Bool {
        error = ""
        do {
            let authResponse = try await client.auth.signIn(email: email, password: password)
            if let supabaseUser = authResponse.user {
                isLoggedIn = true
                user = TripUser(
                    id: supabaseUser.id.uuidString,
                    email: supabaseUser.email ?? "",
                    fullName: supabaseUser.userMetadata["full_name"]?.stringValue ?? "",
                    avatarUrl: supabaseUser.userMetadata["avatar_url"]?.stringValue ?? "",
                    bio: supabaseUser.userMetadata["bio"]?.stringValue ?? "",
                    location: supabaseUser.userMetadata["location"]?.stringValue ?? ""
                )
                hasCompletedOnboarding = supabaseUser.userMetadata["onboarding_completed"]?.boolValue ?? false
                return true
            }
            return false
        } catch let authError as AuthError {
            error = authError.localizedDescription
            return false
        } catch {
            error = error.localizedDescription
            return false
        }
    }

    func register(email: String, password: String, fullName: String) async -> Bool {
        error = ""
        do {
            let authResponse = try await client.auth.signUp(
                email: email,
                password: password,
                data: ["full_name": .string(fullName)]
            )
            return authResponse.user != nil
        } catch let authError as AuthError {
            error = authError.localizedDescription
            return false
        } catch {
            error = error.localizedDescription
            return false
        }
    }

    func logout() async {
        do {
            try await client.auth.signOut()
        } catch {}
        isLoggedIn = false
        user = nil
        hasCompletedOnboarding = false
    }

    func completeOnboarding() {
        hasCompletedOnboarding = true
        Task {
            try? await client.auth.update(user: UserAttributes(data: ["onboarding_completed": .bool(true)]))
        }
    }
}
