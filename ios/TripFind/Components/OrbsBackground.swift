import SwiftUI

/// Animated floating gradient orbs — the signature TripFind background effect.
struct OrbsBackground: View {
    let color1: Color
    let color2: Color
    let color3: Color

    @State private var phase1 = 0.0
    @State private var phase2 = 0.0
    @State private var phase3 = 0.0

    init(
        color1: Color = TripDesign.orb1,
        color2: Color = TripDesign.orb2,
        color3: Color = TripDesign.orb3
    ) {
        self.color1 = color1
        self.color2 = color2
        self.color3 = color3
    }

    var body: some View {
        ZStack {
            // Orb 1 — top left, large
            Circle()
                .fill(color1)
                .frame(width: 320, height: 320)
                .blur(radius: 80)
                .offset(x: -60 + sin(phase1) * 30, y: -80 + cos(phase1 * 1.3) * 25)
                .opacity(0.6 + sin(phase1 * 0.7) * 0.2)

            // Orb 2 — top right, medium
            Circle()
                .fill(color2)
                .frame(width: 240, height: 240)
                .blur(radius: 60)
                .offset(x: 80 + cos(phase2) * 25, y: 40 + sin(phase2 * 1.1) * 30)
                .opacity(0.5 + cos(phase2 * 0.6) * 0.15)

            // Orb 3 — bottom, smaller
            Circle()
                .fill(color3)
                .frame(width: 180, height: 180)
                .blur(radius: 50)
                .offset(x: -20 + sin(phase3 * 1.2) * 40, y: 200 + cos(phase3) * 30)
                .opacity(0.4 + sin(phase3 * 0.8) * 0.15)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .allowsHitTesting(false)
        .task {
            withAnimation(.linear(duration: 0)) {
                // Start animations
            }
            // Use timer-based approach for continuous animation
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(0.016))
                withAnimation(.linear(duration: 0.016)) {
                    phase1 += 0.005
                    phase2 += 0.004
                    phase3 += 0.006
                }
            }
        }
    }
}

/// Subtle dot-grid overlay — matches the Expo app's SVG grid.
struct GridOverlay: View {
    var body: some View {
        Canvas { context, size in
            let spacing: CGFloat = 40
            let dotSize: CGFloat = 1

            var x: CGFloat = 0
            while x < size.width {
                var y: CGFloat = 0
                while y < size.height {
                    let point = CGRect(x: x, y: y, width: dotSize, height: dotSize)
                    context.fill(Path(ellipseIn: point), with: .color(TripDesign.grid))
                    y += spacing
                }
                x += spacing
            }
        }
        .allowsHitTesting(false)
    }
}

/// Shine/shimmer effect that sweeps across a card.
struct ShineEffect: View {
    @State private var offset: CGFloat = -200

    var body: some View {
        GeometryReader { geo in
            LinearGradient(
                colors: [.clear, .white.opacity(0.15), .clear],
                startPoint: .leading,
                endPoint: .trailing
            )
            .frame(width: geo.size.width * 0.6)
            .offset(x: offset)
            .allowsHitTesting(false)
            .task {
                while !Task.isCancelled {
                    withAnimation(.linear(duration: 1.6)) {
                        offset = geo.size.width * 1.6
                    }
                    try? await Task.sleep(for: .seconds(1.6))
                    offset = -geo.size.width * 0.6
                }
            }
        }
    }
}
