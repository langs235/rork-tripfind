import SwiftUI

/// Root view that decides whether to show main tabs or auth/onboarding flow.
struct ContentView: View {
    @State private var authVM = AuthViewModel()

    var body: some View {
        Group {
            if authVM.isLoading {
                SplashView()
            } else if authVM.isLoggedIn {
                if authVM.hasCompletedOnboarding {
                    MainTabView(authVM: authVM)
                } else {
                    OnboardingView(authVM: authVM)
                }
            } else {
                LandingView(authVM: authVM)
            }
        }
    }
}

struct SplashView: View {
    @State private var scale: CGFloat = 0.8
    @State private var opacity: Double = 0
    @State private var ringScale: CGFloat = 0.5
    @State private var ringOpacity: Double = 0

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()

            // Animated orbs
            OrbsBackground()

            VStack(spacing: 20) {
                // Pulsing ring compass
                ZStack {
                    Circle()
                        .stroke(TripDesign.accent.opacity(0.2), lineWidth: 2)
                        .frame(width: 80, height: 80)
                        .scaleEffect(ringScale)
                        .opacity(ringOpacity)

                    Circle()
                        .fill(TripDesign.accent.opacity(0.15))
                        .frame(width: 64, height: 64)

                    Image(systemName: "safari")
                        .font(.system(size: 30, weight: .medium))
                        .foregroundStyle(TripDesign.accent)
                }
                .scaleEffect(scale)
                .opacity(opacity)

                Text("✦ TRIPFIND")
                    .font(.system(size: 13, weight: .black))
                    .kerning(4)
                    .foregroundStyle(TripDesign.accent)
                    .opacity(opacity)

                ProgressView()
                    .tint(TripDesign.accent.opacity(0.5))
                    .opacity(opacity * 0.5)
            }
        }
        .task {
            withAnimation(.spring(response: 0.6, dampingFraction: 0.7)) {
                scale = 1
                opacity = 1
            }
            withAnimation(.easeOut(duration: 0.8).delay(0.2)) {
                ringScale = 1.2
                ringOpacity = 0.6
            }
            // Pulsing loop
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(1.2))
                withAnimation(.easeInOut(duration: 1.2)) {
                    ringScale = 1.4
                    ringOpacity = 0
                }
                try? await Task.sleep(for: .seconds(1.2))
                ringScale = 0.5
                ringOpacity = 0.6
                withAnimation(.easeInOut(duration: 1.2)) {
                    ringScale = 1.2
                    ringOpacity = 0.6
                }
            }
        }
    }
}
