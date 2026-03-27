import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert, Platform, Share } from "react-native";
import { useRouter } from "expo-router";
import { User, Bell, Shield, Settings as SettingsIcon, HelpCircle, Info, Crown, Share2, Star, ChevronRight, LogOut } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";

const SETTINGS_CARDS = [
  {
    id: "account",
    title: "Account Settings",
    description: "Update your profile, email, and password",
    icon: User,
    iconBg: "#6B4EFF",
    route: "/(tabs)/profile/account-settings",
    linkText: "Manage account",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Control what notifications you receive",
    icon: Bell,
    iconBg: "#F59E0B",
    route: "/(tabs)/profile/notification-preferences",
    linkText: "Configure alerts",
  },
  {
    id: "privacy",
    title: "Privacy & Security",
    description: "Manage your privacy and data settings",
    icon: Shield,
    iconBg: "#10B981",
    route: "/(tabs)/profile/privacy-security",
    linkText: "Privacy controls",
  },
  {
    id: "preferences",
    title: "App Preferences",
    description: "Customize your app experience",
    icon: SettingsIcon,
    iconBg: "#8B5CF6",
    route: "/(tabs)/profile/accessibility",
    linkText: "Personalize app",
  },
  {
    id: "help",
    title: "Help & Support",
    description: "Get help and contact support",
    icon: HelpCircle,
    iconBg: "#EF4444",
    route: null,
    linkText: "Get assistance",
  },
  {
    id: "about",
    title: "About TripFind",
    description: "App info, terms, and legal info",
    icon: Info,
    iconBg: "#3B82F6",
    route: null,
    linkText: "Learn more",
  },
];

const QUICK_ACTIONS = [
  { id: "upgrade", title: "Upgrade to Premium", icon: Crown, color: "#F59E0B", route: "/subscription" },
  { id: "share", title: "Share App", icon: Share2, color: "#6B4EFF", route: null },
  { id: "rate", title: "Rate Us", icon: Star, color: "#EF4444", route: null },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleCardPress = (route: string | null, id: string) => {
    if (route) {
      router.push(route as any);
      return;
    }
    if (id === 'help') {
      Alert.alert('Help & Support', 'For help and support, please email us at support@tripfind.app', [
        { text: 'OK' },
      ]);
      return;
    }
    if (id === 'about') {
      Alert.alert('About TripFind', 'TripFind v1.0.0\n\nTurn inspiration into trips with AI-powered travel planning.\n\n© 2024 TripFind. All rights reserved.', [
        { text: 'OK' },
      ]);
      return;
    }
  };

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.route) {
      router.push(action.route as any);
      return;
    }
    if (action.id === 'share') {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'Share TripFind with your friends!');
      } else {
        void Share.share({
          message: 'Check out TripFind — turn inspiration into trips! https://tripfind.app',
          title: 'TripFind',
        });
      }
      return;
    }
    if (action.id === 'rate') {
      Alert.alert('Rate TripFind', 'Thank you for using TripFind! Rating will be available once the app is published to the App Store.', [
        { text: 'OK' },
      ]);
      return;
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/(auth)/register");
          }
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your account and app preferences</Text>
      </View>

      <View style={styles.cardsGrid}>
        {SETTINGS_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <TouchableOpacity
              key={card.id}
              style={styles.card}
              onPress={() => handleCardPress(card.route, card.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: card.iconBg }]}>
                <IconComponent size={20} color="#fff" />
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardDescription} numberOfLines={2}>{card.description}</Text>
              <View style={styles.cardLink}>
                <Text style={styles.cardLinkText}>{card.linkText}</Text>
                <ChevronRight size={14} color="#6B4EFF" />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.quickActionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsRow}>
          {QUICK_ACTIONS.map((action) => {
            const IconComponent = action.icon;
            return (
              <TouchableOpacity 
                key={action.id} 
                style={styles.quickActionButton} 
                activeOpacity={0.7}
                onPress={() => handleQuickAction(action)}
              >
                <IconComponent size={20} color={action.color} />
                <Text style={styles.quickActionText}>{action.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.logoutSection}>
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    padding: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  cardsGrid: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: "#888",
    lineHeight: 16,
    marginBottom: 12,
  },
  cardLink: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
  },
  cardLinkText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500" as const,
  },
  quickActionsSection: {
    padding: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 16,
  },
  quickActionsRow: {
    flexDirection: "row" as const,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center" as const,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "500" as const,
    color: "#333",
    textAlign: "center" as const,
  },
  logoutSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  logoutButton: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: 10,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#EF4444",
  },
  bottomPadding: {
    height: 40,
  },
});
