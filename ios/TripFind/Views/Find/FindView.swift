import SwiftUI

// MARK: - Find View
struct FindView: View {
    @Bindable var authVM: AuthViewModel
    @State private var appeared = false
    @State private var showLinkSheet = false
    @State private var linkInput = ""
    @State private var isUploading = false

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()
            OrbsBackground()
            GridOverlay()

            VStack(spacing: 0) {
                // Header
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("✦  TRIPFIND")
                            .font(.system(size: 11, weight: .black))
                            .kerning(4)
                            .foregroundStyle(TripDesign.accent)
                        Rectangle()
                            .fill(TripDesign.accent)
                            .frame(width: 80, height: 1)
                    }

                    Spacer()

                    // Credits pill
                    Button {} label: {
                        HStack(spacing: 7) {
                            PulsingRing()
                            Text("3")
                                .font(.system(size: 13, weight: .bold))
                                .foregroundStyle(TripDesign.textPrimary) +
                            Text(" free checks")
                                .font(.system(size: 13, weight: .medium))
                                .foregroundStyle(TripDesign.textSecondary)
                        }
                        .padding(.horizontal, 14)
                        .padding(.vertical, 6)
                        .background(TripDesign.accent.opacity(0.12))
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(TripDesign.borderAccent, lineWidth: 1))
                    }
                }
                .padding(.horizontal, 24)
                .padding(.top, 8)

                // Hero
                VStack(alignment: .leading, spacing: 4) {
                    Text("Drop a trip.")
                        .font(.system(size: 36, weight: .black))
                        .tracking(-1.5)
                    Text("We'll tell you")
                        .font(.system(size: 36, weight: .black))
                        .tracking(-1.5)
                        .foregroundStyle(TripDesign.accent)
                        .shadow(color: TripDesign.accent.opacity(0.6), radius: 18)
                    Text("if it works.")
                        .font(.system(size: 36, weight: .black))
                        .tracking(-1.5)
                }
                .foregroundStyle(TripDesign.textPrimary)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 24)
                .padding(.top, 26)

                Text("Upload, paste a link, or get inspired.")
                    .font(.system(size: 15))
                    .foregroundStyle(TripDesign.textMuted)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 24)
                    .padding(.top, 10)

                // Action cards
                VStack(spacing: 10) {
                    // Card 1 — gradient primary
                    Button {
                        handleUpload()
                    } label: {
                        HStack(spacing: 14) {
                            Circle()
                                .fill(.white.opacity(0.12))
                                .frame(width: 46, height: 46)
                                .overlay(Image(systemName: "camera").font(.system(size: 20)).foregroundStyle(.white))

                            VStack(alignment: .leading, spacing: 2) {
                                Text("Upload a photo or video")
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundStyle(.white)
                                Text("From camera roll or files")
                                    .font(.system(size: 12))
                                    .foregroundStyle(.white.opacity(0.65))
                            }
                            Spacer()
                            Image(systemName: "arrow.forward")
                                .font(.system(size: 14))
                                .foregroundStyle(.white.opacity(0.8))
                                .frame(width: 30, height: 30)
                                .background(.white.opacity(0.12))
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                        .padding(18)
                        .background(
                            LinearGradient(
                                colors: [TripDesign.accent, TripDesign.accentDark],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .clipShape(RoundedRectangle(cornerRadius: 20))
                        .shadow(color: TripDesign.accent.opacity(0.45), radius: 12, y: 6)
                    }

                    // Card 2 — glass
                    Button {
                        showLinkSheet = true
                    } label: {
                        HStack(spacing: 14) {
                            Circle()
                                .fill(TripDesign.surfaceRaised)
                                .frame(width: 46, height: 46)
                                .overlay(Image(systemName: "link").font(.system(size: 20)).foregroundStyle(.white.opacity(0.7)))

                            VStack(alignment: .leading, spacing: 2) {
                                Text("Paste a TikTok or Reel")
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundStyle(TripDesign.textPrimary)
                                Text("Drop any travel link here")
                                    .font(.system(size: 12))
                                    .foregroundStyle(TripDesign.textSecondary)
                            }
                            Spacer()
                            Image(systemName: "arrow.forward")
                                .font(.system(size: 14))
                                .foregroundStyle(.white.opacity(0.7))
                                .frame(width: 30, height: 30)
                                .background(TripDesign.surfaceRaised)
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                        .padding(18)
                        .background(TripDesign.cardBg)
                        .clipShape(RoundedRectangle(cornerRadius: 20))
                        .overlay(RoundedRectangle(cornerRadius: 20).stroke(TripDesign.cardBorder, lineWidth: 1))
                    }
                }
                .padding(.horizontal, 20)
                .padding(.top, 18)

                // Divider + Inspire
                HStack(spacing: 12) {
                    Rectangle().fill(TripDesign.border).frame(height: 1)
                    Button {} label: {
                        HStack(spacing: 6) {
                            Text("BROWSE INSPIRE")
                                .font(.system(size: 12, weight: .semibold))
                                .kerning(1)
                                .textCase(.uppercase)
                                .foregroundStyle(TripDesign.textMuted)
                            Image(systemName: "sparkles")
                                .font(.system(size: 12))
                                .foregroundStyle(TripDesign.textMuted)
                        }
                    }
                    Rectangle().fill(TripDesign.border).frame(height: 1)
                }
                .padding(.horizontal, 24)
                .padding(.top, 16)

                // Recent destinations
                VStack(alignment: .leading, spacing: 8) {
                    Text("RECENT")
                        .font(.system(size: 10, weight: .bold))
                        .kerning(2)
                        .foregroundStyle(TripDesign.textMuted)

                    HStack(spacing: 8) {
                        ForEach(["🇭🇷 Croatia", "🇯🇵 Japan", "🇮🇹 Italy", "🇲🇪 Montenegro"], id: \.self) { dest in
                            Text(dest)
                                .font(.system(size: 12, weight: .medium))
                                .foregroundStyle(TripDesign.chipText)
                                .padding(.horizontal, 13)
                                .padding(.vertical, 6)
                                .background(TripDesign.chipBg)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(TripDesign.chipBorder, lineWidth: 1))
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 24)
                .padding(.top, 20)

                Spacer()
            }
        }
        .sheet(isPresented: $showLinkSheet) {
            LinkSheetView(linkInput: $linkInput, onSubmit: { handleLinkSubmit() })
                .presentationDetents([.height(320)])
                .presentationDragIndicator(.visible)
        }
        .opacity(appeared ? 1 : 0)
        .task {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) { appeared = true }
        }
    }

    private func handleUpload() {}
    private func handleLinkSubmit() { showLinkSheet = false }
}

// MARK: - Pulsing Ring
struct PulsingRing: View {
    @State private var pulseScale: CGFloat = 1
    @State private var pulseOpacity: Double = 0.5

    var body: some View {
        ZStack {
            Circle()
                .stroke(TripDesign.accent.opacity(0.4), lineWidth: 1.5)
                .frame(width: 16, height: 16)

            Circle()
                .stroke(TripDesign.accent.opacity(0.2), lineWidth: 1)
                .frame(width: 22, height: 22)
                .scaleEffect(pulseScale)
                .opacity(pulseOpacity)

            Circle()
                .fill(TripDesign.accent)
                .frame(width: 6, height: 6)
        }
        .task {
            while !Task.isCancelled {
                withAnimation(.easeInOut(duration: 1.2)) {
                    pulseScale = 1.4
                    pulseOpacity = 0
                }
                try? await Task.sleep(for: .seconds(1.2))
                pulseScale = 1
                pulseOpacity = 0.5
            }
        }
    }
}

// MARK: - Link Sheet
private struct LinkSheetView: View {
    @Binding var linkInput: String
    let onSubmit: () -> Void
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(spacing: 0) {
            Capsule()
                .fill(TripDesign.sheetHandle)
                .frame(width: 36, height: 4)
                .padding(.top, 12)

            HStack {
                Text("Paste a link")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundStyle(TripDesign.textPrimary)
                Spacer()
                Button { dismiss() } label: {
                    Image(systemName: "xmark")
                        .font(.system(size: 16))
                        .foregroundStyle(TripDesign.textSecondary)
                        .frame(width: 36, height: 36)
                        .background(TripDesign.inputBg)
                        .clipShape(Circle())
                }
            }
            .padding(.top, 8)
            .padding(.horizontal, 20)

            Text("Paste a TikTok or Instagram Reels link. We'll detect the destination.")
                .font(.system(size: 14))
                .foregroundStyle(TripDesign.textSecondary)
                .padding(.top, 8)
                .padding(.horizontal, 20)

            TextField("https://tiktok.com/...", text: $linkInput)
                .keyboardType(.URL)
                .autocapitalization(.none)
                .font(.system(size: 15))
                .foregroundStyle(TripDesign.textPrimary)
                .padding(14)
                .background(TripDesign.inputBg)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                .padding(.horizontal, 20)
                .padding(.top, 16)

            Button {
                onSubmit()
            } label: {
                HStack(spacing: 8) {
                    Text("Check this trip")
                        .font(.system(size: 16, weight: .semibold))
                    Image(systemName: "arrow.forward")
                        .font(.system(size: 16))
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 16)
                .background(linkInput.trimmingCharacters(in: .whitespaces).isEmpty ? TripDesign.accent.opacity(0.4) : TripDesign.accent)
                .foregroundStyle(.white)
                .clipShape(RoundedRectangle(cornerRadius: 14))
            }
            .disabled(linkInput.trimmingCharacters(in: .whitespaces).isEmpty)
            .padding(.horizontal, 20)
            .padding(.top, 16)

            Spacer()
        }
        .background(TripDesign.sheetBg)
    }
}
