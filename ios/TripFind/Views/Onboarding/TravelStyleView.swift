import SwiftUI

// MARK: - Onboarding View
struct OnboardingView: View {
    @Bindable var authVM: AuthViewModel
    @State private var currentStep = 0
    @State private var selectedStyles: Set<String> = []
    @State private var appeared = false

    private let totalSteps = 6

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()
            OrbsBackground(color1: TripDesign.accent.opacity(0.3), color2: TripDesign.accent.opacity(0.15), color3: Color(hex: "00D4A0").opacity(0.1))
            GridOverlay()

            VStack(spacing: 0) {
                // Top bar
                HStack {
                    Button {
                        if currentStep > 0 { currentStep -= 1 }
                    } label: {
                        Image(systemName: currentStep > 0 ? "chevron.left" : "xmark")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundStyle(TripDesign.textSecondary)
                            .frame(width: 40, height: 40)
                            .background(TripDesign.surfaceRaised)
                            .clipShape(Circle())
                    }

                    Spacer()

                    // Progress dots
                    HStack(spacing: 6) {
                        ForEach(0..<totalSteps, id: \.self) { i in
                            Circle()
                                .fill(i == currentStep ? TripDesign.accent : TripDesign.border)
                                .frame(width: i == currentStep ? 8 : 6, height: i == currentStep ? 8 : 6)
                        }
                    }

                    Spacer()

                    Button {
                        skipOnboarding()
                    } label: {
                        Text("Skip")
                            .font(.system(size: 14, weight: .medium))
                            .foregroundStyle(TripDesign.textMuted)
                    }
                }
                .padding(.horizontal, 24)
                .padding(.top, 8)

                // Content
                Group {
                    switch currentStep {
                    case 0: TravelStyleStep(selectedStyles: $selectedStyles)
                    case 1: BudgetStep()
                    case 2: TripTypeStep()
                    case 3: MobilityStep()
                    case 4: OvernightStep()
                    case 5: CompleteStep()
                    default: EmptyView()
                    }
                }

                Spacer()

                // Bottom
                VStack(spacing: 8) {
                    Text("✦ TRIPFIND")
                        .font(.system(size: 11, weight: .black))
                        .kerning(4)
                        .foregroundStyle(TripDesign.accent.opacity(0.3))

                    Button {
                        if currentStep < totalSteps - 1 {
                            withAnimation(.spring(response: 0.4)) { currentStep += 1 }
                        } else {
                            skipOnboarding()
                        }
                    } label: {
                        Text(currentStep < totalSteps - 1 ? "Continue" : "Start Exploring")
                            .font(.system(size: 16, weight: .semibold))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 16)
                            .background(
                                LinearGradient(
                                    colors: [TripDesign.accent, TripDesign.accentDark],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                            )
                            .foregroundStyle(.white)
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                    .padding(.horizontal, 24)

                    if currentStep < totalSteps - 1 {
                        Button("Skip for now") { skipOnboarding() }
                            .font(.system(size: 13, weight: .medium))
                            .foregroundStyle(TripDesign.textMuted)
                            .padding(.bottom, 8)
                    }
                }
                .padding(.bottom, 32)
            }
        }
        .opacity(appeared ? 1 : 0)
        .task {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) { appeared = true }
        }
    }

    private func skipOnboarding() {
        authVM.completeOnboarding()
    }
}

// MARK: - Step 1: Travel Style
struct TravelStyleStep: View {
    @Binding var selectedStyles: Set<String>

    private let columns = [GridItem(.flexible()), GridItem(.flexible())]

    var body: some View {
        VStack(spacing: 0) {
            Text("What's your\ntravel style?")
                .font(.system(size: 30, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
                .multilineTextAlignment(.center)
                .padding(.top, 32)

            Text("Pick the styles that match you best")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .padding(.top, 8)

            LazyVGrid(columns: columns, spacing: 10) {
                ForEach(TravelStyle.all) { style in
                    let isSelected = selectedStyles.contains(style.id)
                    Button {
                        withAnimation(.spring(response: 0.3)) {
                            if isSelected { selectedStyles.remove(style.id) }
                            else { selectedStyles.insert(style.id) }
                        }
                    } label: {
                        HStack(spacing: 10) {
                            Circle()
                                .fill(Color(hex: style.iconColor).opacity(0.2))
                                .frame(width: 36, height: 36)
                                .overlay(
                                    Image(systemName: style.iconName)
                                        .font(.system(size: 16))
                                        .foregroundStyle(Color(hex: style.iconColor))
                                )

                            VStack(alignment: .leading, spacing: 1) {
                                Text(style.title)
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(TripDesign.textPrimary)
                                Text(style.tags.prefix(3).joined(separator: " · "))
                                    .font(.system(size: 10))
                                    .foregroundStyle(TripDesign.textMuted)
                                    .lineLimit(1)
                            }

                            Spacer()

                            if isSelected {
                                Image(systemName: "checkmark.circle.fill")
                                    .font(.system(size: 18))
                                    .foregroundStyle(TripDesign.accent)
                            }
                        }
                        .padding(10)
                        .background(
                            isSelected ? TripDesign.accent.opacity(0.1) : TripDesign.cardBg
                        )
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .overlay(
                            RoundedRectangle(cornerRadius: 14)
                                .stroke(
                                    isSelected ? TripDesign.accent.opacity(0.4) : TripDesign.cardBorder,
                                    lineWidth: isSelected ? 1.5 : 1
                                )
                        )
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.top, 20)
        }
    }
}

// MARK: - Placeholder steps
struct BudgetStep: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("What's your budget?")
                .font(.system(size: 28, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
                .padding(.top, 40)
            Text("This helps us find trips that match your spending comfort.")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 32)
        }
    }
}

struct TripTypeStep: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("How do you travel?")
                .font(.system(size: 28, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
                .padding(.top, 40)
            Text("Solo, with a partner, friends, or family?")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .padding(.horizontal, 32)
        }
    }
}

struct MobilityStep: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("Your mobility level")
                .font(.system(size: 28, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
                .padding(.top, 40)
            Text("How much walking can you handle per day?")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .padding(.horizontal, 32)
        }
    }
}

struct OvernightStep: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("Overnight travel?")
                .font(.system(size: 28, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
                .padding(.top, 40)
            Text("Are you comfortable with red-eye flights or overnight buses?")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 32)
        }
    }
}

struct CompleteStep: View {
    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "checkmark.seal.fill")
                .font(.system(size: 64))
                .foregroundStyle(TripDesign.accent)
                .padding(.top, 40)
            Text("You're all set!")
                .font(.system(size: 28, weight: .black))
                .tracking(-1)
                .foregroundStyle(TripDesign.textPrimary)
            Text("We'll use your preferences to find the perfect trips for you.")
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 32)
        }
    }
}
