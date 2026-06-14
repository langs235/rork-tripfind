import SwiftUI

// MARK: - Landing View
struct LandingView: View {
    @Bindable var authVM: AuthViewModel
    @State private var showLogin = false
    @State private var showRegister = false

    var body: some View {
        NavigationStack {
            ZStack {
                TripDesign.background.ignoresSafeArea()
                OrbsBackground()
                GridOverlay()

                VStack(spacing: 0) {
                    Spacer()

                    // Hero
                    VStack(spacing: 8) {
                        Text("✦ TRIPFIND")
                            .font(.system(size: 13, weight: .black))
                            .kerning(5)
                            .foregroundStyle(TripDesign.accent)

                        Rectangle()
                            .fill(TripDesign.accent)
                            .frame(width: 80, height: 1)
                            .padding(.top, 4)

                        Text("Swipe. Explore.")
                            .font(.system(size: 36, weight: .black, design: .default))
                            .tracking(-1.5)
                            .foregroundStyle(TripDesign.textPrimary)
                            .padding(.top, 24)

                        Text("Travel Smarter.")
                            .font(.system(size: 36, weight: .black, design: .default))
                            .tracking(-1.5)
                            .foregroundStyle(TripDesign.accent)
                            .shadow(color: TripDesign.accent.opacity(0.6), radius: 18)

                        Text("Upload a photo or paste a link — we'll tell you if your trip idea works.")
                            .font(.system(size: 15))
                            .foregroundStyle(TripDesign.textMuted)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, 32)
                            .padding(.top, 12)
                    }

                    Spacer()

                    // Feature cards
                    VStack(spacing: 12) {
                        FeatureRow(icon: "sparkles", title: "AI Detection", subtitle: "Find destinations from photos & reels")
                        FeatureRow(icon: "chart.bar", title: "Reality Checks", subtitle: "Know if your trip is dream, idea, or doable")
                        FeatureRow(icon: "airplane", title: "Smart Planning", subtitle: "Get complete bundles with real prices")
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 32)

                    // Buttons
                    VStack(spacing: 12) {
                        Button {
                            showRegister = true
                        } label: {
                            Text("Get Started Free")
                                .font(.system(size: 16, weight: .semibold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 16)
                                .background(TripDesign.accent)
                                .foregroundStyle(.white)
                                .clipShape(RoundedRectangle(cornerRadius: 14))
                        }

                        Button {
                            showLogin = true
                        } label: {
                            Text("I already have an account")
                                .font(.system(size: 15, weight: .medium))
                                .foregroundStyle(TripDesign.textSecondary)
                        }
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 48)
                }
            }
            .navigationDestination(isPresented: $showLogin) {
                LoginView(authVM: authVM)
            }
            .navigationDestination(isPresented: $showRegister) {
                RegisterView(authVM: authVM)
            }
            .navigationBarHidden(true)
        }
    }
}

// MARK: - Feature Row
private struct FeatureRow: View {
    let icon: String
    let title: String
    let subtitle: String

    var body: some View {
        HStack(spacing: 14) {
            Circle()
                .fill(TripDesign.accent.opacity(0.12))
                .frame(width: 44, height: 44)
                .overlay(
                    Image(systemName: icon)
                        .font(.system(size: 18))
                        .foregroundStyle(TripDesign.accent)
                )

            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(TripDesign.textPrimary)
                Text(subtitle)
                    .font(.system(size: 13))
                    .foregroundStyle(TripDesign.textSecondary)
            }
            Spacer()
        }
        .padding(14)
        .background(TripDesign.cardBg)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(TripDesign.cardBorder, lineWidth: 1))
    }
}
