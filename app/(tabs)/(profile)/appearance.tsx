import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Sun, Moon, Battery, Eye, Clock, Sparkles, ChevronDown } from "lucide-react-native";
import { useState } from "react";

export default function AppearanceScreen() {
  const router = useRouter();
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [automaticSchedule, setAutomaticSchedule] = useState(false);
  const [useSystemSettings, setUseSystemSettings] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [trueBlack, setTrueBlack] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark'>('light');

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={18} color="#6B4EFF" />
          <Text style={styles.backText}>Back to Settings</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Appearance</Text>
        <Text style={styles.subtitle}>Customize how TripFind looks on your device</Text>
      </View>

      {/* Dark Mode Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Dark Mode</Text>
            <Text style={styles.sectionSubtitle}>Switch between light and dark themes</Text>
          </View>
          <Switch
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.themePreviewRow}>
          <TouchableOpacity
            style={[styles.themePreview, selectedTheme === 'light' && styles.themePreviewSelected]}
            onPress={() => setSelectedTheme('light')}
            activeOpacity={0.7}
          >
            <View style={styles.lightPreviewContent}>
              <View style={styles.lightPreviewHeader}>
                <View style={styles.lightPreviewDot} />
                <View style={styles.lightPreviewLines}>
                  <View style={styles.lightPreviewLine} />
                  <View style={[styles.lightPreviewLine, styles.lightPreviewLineShort]} />
                </View>
              </View>
              <View style={styles.lightPreviewBody}>
                <View style={styles.lightPreviewCard} />
                <View style={styles.lightPreviewCard} />
              </View>
            </View>
            <Text style={styles.themeLabel}>Light Mode</Text>
            <Text style={styles.themeDescription}>Classic, bright theme</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.themePreview, styles.darkThemePreview, selectedTheme === 'dark' && styles.themePreviewSelected]}
            onPress={() => setSelectedTheme('dark')}
            activeOpacity={0.7}
          >
            <View style={styles.darkPreviewContent}>
              <View style={styles.darkPreviewHeader}>
                <View style={styles.darkPreviewDot} />
                <View style={styles.darkPreviewLines}>
                  <View style={styles.darkPreviewLine} />
                  <View style={[styles.darkPreviewLine, styles.darkPreviewLineShort]} />
                </View>
              </View>
              <View style={styles.darkPreviewBody}>
                <View style={styles.darkPreviewCard} />
                <View style={styles.darkPreviewCard} />
              </View>
            </View>
            <Text style={styles.darkThemeLabel}>Dark Mode</Text>
            <Text style={styles.darkThemeDescription}>Easy on the eyes</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Automatic Schedule Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Automatic Schedule</Text>
            <Text style={styles.sectionSubtitle}>Switch theme based on time of day</Text>
          </View>
          <Switch
            value={automaticSchedule}
            onValueChange={setAutomaticSchedule}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.scheduleRow}>
          <View style={styles.scheduleItem}>
            <View style={[styles.scheduleIcon, { backgroundColor: "#FEF3C7" }]}>
              <Sun size={16} color="#F59E0B" />
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleLabel}>Light Mode Starts</Text>
              <Text style={styles.scheduleSubLabel}>Sunrise or custom time</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.timeSelector}>
            <Text style={styles.timeText}>6:00 AM</Text>
            <ChevronDown size={16} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.scheduleRow}>
          <View style={styles.scheduleItem}>
            <View style={[styles.scheduleIcon, { backgroundColor: "#EDE9FE" }]}>
              <Moon size={16} color="#6B4EFF" />
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleLabel}>Dark Mode Starts</Text>
              <Text style={styles.scheduleSubLabel}>Sunset or custom time</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.timeSelector}>
            <Text style={styles.timeText}>6:00 PM</Text>
            <ChevronDown size={16} color="#666" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Benefits of Dark Mode */}
      <View style={styles.benefitsCard}>
        <View style={styles.benefitsHeader}>
          <View style={styles.benefitsIconContainer}>
            <Moon size={18} color="#6B4EFF" />
          </View>
          <View>
            <Text style={styles.benefitsTitle}>Benefits of Dark Mode</Text>
            <Text style={styles.benefitsSubtitle}>Dark mode offers several advantages for your travel planning experience</Text>
          </View>
        </View>

        <View style={styles.benefitsGrid}>
          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: "#FEE2E2" }]}>
              <Battery size={14} color="#EF4444" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Battery Saving</Text>
              <Text style={styles.benefitDescription}>Conserves energy on OLED screens</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: "#DBEAFE" }]}>
              <Eye size={14} color="#3B82F6" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Reduced Eye Strain</Text>
              <Text style={styles.benefitDescription}>Easier on eyes in low light</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: "#EDE9FE" }]}>
              <Clock size={14} color="#6B4EFF" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Better at Night</Text>
              <Text style={styles.benefitDescription}>Perfect for late-night planning</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: "#FCE7F3" }]}>
              <Sparkles size={14} color="#EC4899" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Modern Look</Text>
              <Text style={styles.benefitDescription}>Sleek and contemporary design</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Additional Appearance Settings */}
      <View style={styles.section}>
        <Text style={styles.additionalTitle}>Additional Appearance Settings</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Use System Settings</Text>
            <Text style={styles.settingDescription}>Follow device theme preferences</Text>
          </View>
          <Switch
            value={useSystemSettings}
            onValueChange={setUseSystemSettings}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>High Contrast</Text>
            <Text style={styles.settingDescription}>Increase color contrast for better visibility</Text>
          </View>
          <Switch
            value={highContrast}
            onValueChange={setHighContrast}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>

        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View>
            <Text style={styles.settingLabel}>True Black (OLED)</Text>
            <Text style={styles.settingDescription}>Use pure black background for OLED displays</Text>
          </View>
          <Switch
            value={trueBlack}
            onValueChange={setTrueBlack}
            trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
            thumbColor="#fff"
          />
        </View>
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
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  backText: {
    fontSize: 14,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#888",
  },
  themePreviewRow: {
    flexDirection: "row",
    gap: 12,
  },
  themePreview: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  themePreviewSelected: {
    borderColor: "#6B4EFF",
  },
  darkThemePreview: {
    backgroundColor: "#1F2937",
  },
  lightPreviewContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    height: 70,
  },
  lightPreviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  lightPreviewDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#6B4EFF",
  },
  lightPreviewLines: {
    flex: 1,
    gap: 4,
  },
  lightPreviewLine: {
    height: 6,
    backgroundColor: "#E5E5E5",
    borderRadius: 3,
  },
  lightPreviewLineShort: {
    width: "60%",
  },
  lightPreviewBody: {
    flexDirection: "row",
    gap: 6,
  },
  lightPreviewCard: {
    flex: 1,
    height: 24,
    backgroundColor: "#F3F4F6",
    borderRadius: 4,
  },
  darkPreviewContent: {
    backgroundColor: "#374151",
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    height: 70,
  },
  darkPreviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  darkPreviewDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#6B4EFF",
  },
  darkPreviewLines: {
    flex: 1,
    gap: 4,
  },
  darkPreviewLine: {
    height: 6,
    backgroundColor: "#4B5563",
    borderRadius: 3,
  },
  darkPreviewLineShort: {
    width: "60%",
  },
  darkPreviewBody: {
    flexDirection: "row",
    gap: 6,
  },
  darkPreviewCard: {
    flex: 1,
    height: 24,
    backgroundColor: "#4B5563",
    borderRadius: 4,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A1A1A",
    textAlign: "center",
  },
  themeDescription: {
    fontSize: 11,
    color: "#888",
    textAlign: "center",
    marginTop: 2,
  },
  darkThemeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
  },
  darkThemeDescription: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 2,
  },
  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  scheduleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleInfo: {
    gap: 2,
  },
  scheduleLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  scheduleSubLabel: {
    fontSize: 11,
    color: "#888",
  },
  timeSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  benefitsCard: {
    backgroundColor: "#FAF5FF",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EDE9FE",
  },
  benefitsHeader: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  benefitsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center",
  },
  benefitsTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  benefitsSubtitle: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
    flex: 1,
  },
  benefitsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  benefitItem: {
    width: "47%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  benefitIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  benefitDescription: {
    fontSize: 10,
    color: "#888",
  },
  additionalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: "#888",
  },
  bottomPadding: {
    height: 40,
  },
});
