import SwiftUI

// MARK: - Login View
struct LoginView: View {
    @Bindable var authVM: AuthViewModel
    @Environment(\.dismiss) private var dismiss

    @State private var email = ""
    @State private var password = ""
    @State private var showPassword = false
    @State private var isLoggingIn = false
    @State private var localError = ""

    // Animations
    @State private var appeared = false
    @State private var shakeOffset: CGFloat = 0

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()
            OrbsBackground()
            GridOverlay()

            ScrollView {
                VStack(spacing: 0) {
                    // Back button
                    HStack {
                        Button {
                            dismiss()
                        } label: {
                            Image(systemName: "chevron.left")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundStyle(TripDesign.textSecondary)
                                .frame(width: 40, height: 40)
                                .background(TripDesign.surfaceRaised)
                                .clipShape(Circle())
                        }
                        Spacer()
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)

                    // Brand
                    VStack(spacing: 8) {
                        Text("✦ TRIPFIND")
                            .font(.system(size: 13, weight: .black))
                            .kerning(5)
                            .foregroundStyle(TripDesign.accent)
                            .padding(.top, 40)

                        Rectangle()
                            .fill(TripDesign.accent)
                            .frame(width: 80, height: 1)
                    }

                    Text("Welcome back")
                        .font(.system(size: 32, weight: .black))
                        .tracking(-1)
                        .foregroundStyle(TripDesign.textPrimary)
                        .padding(.top, 32)

                    Text("Sign in to access your trips")
                        .font(.system(size: 15))
                        .foregroundStyle(TripDesign.textSecondary)
                        .padding(.top, 6)

                    // Social buttons
                    HStack(spacing: 14) {
                        SocialButton(icon: "g.circle.fill", label: "Google")
                        SocialButton(icon: "apple.logo", label: "Apple")
                    }
                    .padding(.top, 32)
                    .padding(.horizontal, 24)

                    // Divider
                    HStack(spacing: 12) {
                        Rectangle().fill(TripDesign.border).frame(height: 1)
                        Text("or")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(TripDesign.textMuted)
                        Rectangle().fill(TripDesign.border).frame(height: 1)
                    }
                    .padding(.horizontal, 24)
                    .padding(.vertical, 24)

                    // Email field
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Email")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(TripDesign.textSecondary)
                        TextField("you@example.com", text: $email)
                            .keyboardType(.emailAddress)
                            .textContentType(.emailAddress)
                            .autocapitalization(.none)
                            .font(.system(size: 16))
                            .foregroundStyle(TripDesign.textPrimary)
                            .padding(14)
                            .background(TripDesign.inputBg)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                    }
                    .padding(.horizontal, 24)

                    // Password field
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Password")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(TripDesign.textSecondary)
                        HStack {
                            if showPassword {
                                TextField("Your password", text: $password)
                            } else {
                                SecureField("Your password", text: $password)
                            }
                            Button {
                                showPassword.toggle()
                            } label: {
                                Image(systemName: showPassword ? "eye.slash" : "eye")
                                    .font(.system(size: 16))
                                    .foregroundStyle(TripDesign.textMuted)
                            }
                        }
                        .font(.system(size: 16))
                        .foregroundStyle(TripDesign.textPrimary)
                        .padding(14)
                        .background(TripDesign.inputBg)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)

                    // Error
                    if !(localError.isEmpty && authVM.error.isEmpty) {
                        Text(localError.isEmpty ? authVM.error : localError)
                            .font(.system(size: 13))
                            .foregroundStyle(TripDesign.danger)
                            .padding(.top, 12)
                            .padding(.horizontal, 24)
                    }

                    // Forgot password
                    HStack {
                        Spacer()
                        Button("Forgot password?") {}
                            .font(.system(size: 13, weight: .medium))
                            .foregroundStyle(TripDesign.accentLight)
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 10)

                    // Submit
                    Button {
                        Task { await handleLogin() }
                    } label: {
                        Group {
                            if isLoggingIn {
                                ProgressView().tint(.white)
                            } else {
                                Text("Sign in")
                                    .font(.system(size: 16, weight: .semibold))
                            }
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .background(isFormValid ? TripDesign.accent : TripDesign.accent.opacity(0.4))
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                    .disabled(!isFormValid || isLoggingIn)
                    .padding(.horizontal, 24)
                    .padding(.top, 24)

                    Spacer().frame(height: 48)
                }
                .offset(x: shakeOffset)
            }
        }
        .navigationBarHidden(true)
        .opacity(appeared ? 1 : 0)
        .offset(y: appeared ? 0 : 20)
        .task {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) {
                appeared = true
            }
        }
    }

    private var isFormValid: Bool {
        email.trimmingCharacters(in: .whitespaces).contains("@") && password.count >= 6
    }

    private func handleLogin() async {
        localError = ""
        isLoggingIn = true
        let success = await authVM.login(email: email.trimmingCharacters(in: .whitespaces), password: password)
        isLoggingIn = false
        if !success {
            withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) {
                shakeOffset = -8
            }
            Task {
                try? await Task.sleep(for: .seconds(0.06))
                withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) { shakeOffset = 8 }
                try? await Task.sleep(for: .seconds(0.06))
                withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) { shakeOffset = -6 }
                try? await Task.sleep(for: .seconds(0.06))
                withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) { shakeOffset = 6 }
                try? await Task.sleep(for: .seconds(0.06))
                withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) { shakeOffset = -3 }
                try? await Task.sleep(for: .seconds(0.06))
                withAnimation(.spring(response: 0.3, dampingFraction: 0.6)) { shakeOffset = 0 }
            }
        }
    }
}

// MARK: - Register View
struct RegisterView: View {
    @Bindable var authVM: AuthViewModel
    @Environment(\.dismiss) private var dismiss

    @State private var fullName = ""
    @State private var email = ""
    @State private var password = ""
    @State private var showPassword = false
    @State private var isRegistering = false
    @State private var appeared = false

    var body: some View {
        ZStack {
            TripDesign.background.ignoresSafeArea()
            OrbsBackground()
            GridOverlay()

            ScrollView {
                VStack(spacing: 0) {
                    HStack {
                        Button { dismiss() } label: {
                            Image(systemName: "chevron.left")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundStyle(TripDesign.textSecondary)
                                .frame(width: 40, height: 40)
                                .background(TripDesign.surfaceRaised)
                                .clipShape(Circle())
                        }
                        Spacer()
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)

                    VStack(spacing: 8) {
                        Text("✦ TRIPFIND")
                            .font(.system(size: 13, weight: .black))
                            .kerning(5)
                            .foregroundStyle(TripDesign.accent)
                            .padding(.top, 40)
                        Rectangle().fill(TripDesign.accent).frame(width: 80, height: 1)
                    }

                    Text("Create account")
                        .font(.system(size: 32, weight: .black))
                        .tracking(-1)
                        .foregroundStyle(TripDesign.textPrimary)
                        .padding(.top, 32)

                    // Name
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Full Name").font(.system(size: 12, weight: .medium)).foregroundStyle(TripDesign.textSecondary)
                        TextField("Your name", text: $fullName)
                            .textContentType(.name)
                            .font(.system(size: 16))
                            .foregroundStyle(TripDesign.textPrimary)
                            .padding(14)
                            .background(TripDesign.inputBg)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 24)

                    // Email
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Email").font(.system(size: 12, weight: .medium)).foregroundStyle(TripDesign.textSecondary)
                        TextField("you@example.com", text: $email)
                            .keyboardType(.emailAddress)
                            .textContentType(.emailAddress)
                            .autocapitalization(.none)
                            .font(.system(size: 16))
                            .foregroundStyle(TripDesign.textPrimary)
                            .padding(14)
                            .background(TripDesign.inputBg)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)

                    // Password
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Password").font(.system(size: 12, weight: .medium)).foregroundStyle(TripDesign.textSecondary)
                        HStack {
                            if showPassword { TextField("Min 6 characters", text: $password) }
                            else { SecureField("Min 6 characters", text: $password) }
                            Button { showPassword.toggle() } label: {
                                Image(systemName: showPassword ? "eye.slash" : "eye")
                                    .font(.system(size: 16)).foregroundStyle(TripDesign.textMuted)
                            }
                        }
                        .font(.system(size: 16))
                        .foregroundStyle(TripDesign.textPrimary)
                        .padding(14)
                        .background(TripDesign.inputBg)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(TripDesign.inputBorder, lineWidth: 1))
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 16)

                    if !authVM.error.isEmpty {
                        Text(authVM.error)
                            .font(.system(size: 13))
                            .foregroundStyle(TripDesign.danger)
                            .padding(.top, 12)
                    }

                    Button {
                        Task { await handleRegister() }
                    } label: {
                        Group {
                            if isRegistering { ProgressView().tint(.white) }
                            else { Text("Create Account").font(.system(size: 16, weight: .semibold)) }
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .background(isValid ? TripDesign.accent : TripDesign.accent.opacity(0.4))
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                    .disabled(!isValid || isRegistering)
                    .padding(.horizontal, 24)
                    .padding(.top, 24)

                    Spacer().frame(height: 48)
                }
            }
        }
        .navigationBarHidden(true)
        .opacity(appeared ? 1 : 0)
        .offset(y: appeared ? 0 : 20)
        .task { withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) { appeared = true } }
    }

    private var isValid: Bool {
        !fullName.trimmingCharacters(in: .whitespaces).isEmpty &&
        email.trimmingCharacters(in: .whitespaces).contains("@") &&
        password.count >= 6
    }

    private func handleRegister() async {
        isRegistering = true
        _ = await authVM.register(email: email.trimmingCharacters(in: .whitespaces), password: password, fullName: fullName.trimmingCharacters(in: .whitespaces))
        isRegistering = false
    }
}

// MARK: - Social Button
private struct SocialButton: View {
    let icon: String
    let label: String

    var body: some View {
        Button {} label: {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 18))
                Text(label)
                    .font(.system(size: 15, weight: .medium))
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .background(TripDesign.cardBg)
            .foregroundStyle(TripDesign.textPrimary)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(TripDesign.cardBorder, lineWidth: 1))
        }
    }
}
