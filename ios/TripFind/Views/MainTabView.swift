import SwiftUI

// MARK: - Main Tab View
struct MainTabView: View {
    @Bindable var authVM: AuthViewModel

    var body: some View {
        TabView {
            FindView(authVM: authVM)
                .tabItem {
                    Image(systemName: "bolt")
                        .environment(\.symbolVariants, .none)
                    Text("Find")
                }

            TripsView(authVM: authVM)
                .tabItem {
                    Image(systemName: "map")
                        .environment(\.symbolVariants, .none)
                    Text("Trips")
                }

            HubView(authVM: authVM)
                .tabItem {
                    Image(systemName: "person.2")
                        .environment(\.symbolVariants, .none)
                    Text("Hub")
                }
        }
        .tint(TripDesign.tabIconActive)
        .onAppear {
            let appearance = UITabBarAppearance()
            appearance.configureWithTransparentBackground()
            appearance.backgroundColor = UIColor(red: 7/255, green: 7/255, blue: 13/255, alpha: 0.92)
            appearance.stackedLayoutAppearance.selected.iconColor = UIColor(TripDesign.tabIconActive)
            appearance.stackedLayoutAppearance.selected.titleTextAttributes = [
                .foregroundColor: UIColor(TripDesign.tabIconActive),
                .font: UIFont.systemFont(ofSize: 10, weight: .semibold)
            ]
            appearance.stackedLayoutAppearance.normal.iconColor = UIColor(TripDesign.tabIconInactive)
            appearance.stackedLayoutAppearance.normal.titleTextAttributes = [
                .foregroundColor: UIColor(TripDesign.tabIconInactive),
                .font: UIFont.systemFont(ofSize: 10, weight: .semibold)
            ]
            UITabBar.appearance().standardAppearance = appearance
            UITabBar.appearance().scrollEdgeAppearance = appearance
        }
    }
}
