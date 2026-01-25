import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, Type, Zap, Eye, Volume2, Hand, Check, Smartphone } from "lucide-react-native";
import { useCallback } from "react";
import { useAppSettings, TextSize } from "@/contexts/AppSettingsContext";
import * as Haptics from "expo-haptics";

const TEXT_SIZE_OPTIONS: { id: TextSize; label: string; preview: number }[] = [
  { id: 'small', label: 'Small', preview: 13 },
  { id: 'medium', label: 'Medium', preview: 15 },
  { id: 'large', label: 'Large', preview: 17 },
  { id: 'extra-large', label: 'Extra Large', preview: 20 },
];

export default function AccessibilityScreen() {
  const router = useRouter();
  const { appSettings, updateAppSettings, isSaving, isLoading } = useAppSettings();

  const handleTextSizeChange = useCallback(async (size: TextSize) => {
    console.log(`[Accessibility] Changing text size to ${size}`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateAppSettings({ textSize: size });
  }, [updateAppSettings]);

  const handleToggle = useCallback(async (key: keyof typeof appSettings, value: boolean) => {
    console.log(`[Accessibility] Toggling ${key} to ${value}`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateAppSettings({ [key]: value });
  }, [updateAppSettings]);

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6B4EFF" />
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={18} color="#6B4EFF" />
            <Text style={styles.backText}>Back to Settings</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Accessibility</Text>
          <Text style={styles.subtitle}>Customize your app experience for better accessibility</Text>
        </View>

        {isSaving && (
          <View style={styles.savingBanner}>
            <ActivityIndicator size="small" color="#6B4EFF" />
            <Text style={styles.savingText}>Saving...</Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EEF2FF" }]}>
              <Type size={18} color="#6B4EFF" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Text Size</Text>
              <Text style={styles.sectionSubtitle}>Adjust the size of text throughout the app</Text>
            </View>
          </View>

          <View style={styles.textSizeOptions}>
            {TEXT_SIZE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.textSizeOption,
                  appSettings.textSize === option.id && styles.textSizeOptionSelected,
                ]}
                onPress={() => handleTextSizeChange(option.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.textSizePreview, { fontSize: option.preview }]}>Aa</Text>
                <Text style={[
                  styles.textSizeLabel,
                  appSettings.textSize === option.id && styles.textSizeLabelSelected,
                ]}>{option.label}</Text>
                {appSettings.textSize === option.id && (
                  <View style={styles.selectedIndicator}>
                    <Check size={12} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Preview</Text>
            <Text style={[styles.previewTitle, { fontSize: 16 * (TEXT_SIZE_OPTIONS.find(o => o.id === appSettings.textSize)?.preview || 15) / 15 }]}>
              Trip to Paris
            </Text>
            <Text style={[styles.previewBody, { fontSize: 14 * (TEXT_SIZE_OPTIONS.find(o => o.id === appSettings.textSize)?.preview || 15) / 15 }]}>
              Experience the magic of the City of Light with our curated 7-day adventure through iconic landmarks and hidden gems.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEF3C7" }]}>
              <Zap size={18} color="#F59E0B" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Motion & Animations</Text>
              <Text style={styles.sectionSubtitle}>Control how animations behave in the app</Text>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Reduce Motion</Text>
              <Text style={styles.settingDesc}>Minimize animations and auto-playing effects throughout the app</Text>
            </View>
            <Switch
              value={appSettings.reducedMotion}
              onValueChange={(value) => handleToggle('reducedMotion', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          {appSettings.reducedMotion && (
            <View style={styles.infoCard}>
              <Text style={styles.infoCardTitle}>Reduced Motion Enabled</Text>
              <Text style={styles.infoCardDesc}>
                Animations will be minimized or disabled. Screen transitions will be instant, and auto-playing videos will be paused.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#ECFDF5" }]}>
              <Eye size={18} color="#10B981" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Visual Settings</Text>
              <Text style={styles.sectionSubtitle}>Adjust visual elements for better visibility</Text>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Bold Text</Text>
              <Text style={styles.settingDesc}>Make all text appear bolder for easier reading</Text>
            </View>
            <Switch
              value={appSettings.boldText}
              onValueChange={(value) => handleToggle('boldText', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>High Contrast</Text>
              <Text style={styles.settingDesc}>Increase color contrast for better visibility</Text>
            </View>
            <Switch
              value={appSettings.highContrast}
              onValueChange={(value) => handleToggle('highContrast', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.settingRow, styles.settingRowLast]}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Screen Reader Optimized</Text>
              <Text style={styles.settingDesc}>Optimize layout and labels for screen readers</Text>
            </View>
            <Switch
              value={appSettings.screenReaderOptimized}
              onValueChange={(value) => handleToggle('screenReaderOptimized', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EDE9FE" }]}>
              <Hand size={18} color="#8B5CF6" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Touch & Interaction</Text>
              <Text style={styles.sectionSubtitle}>Customize touch and haptic feedback</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.linkRow} activeOpacity={0.7}>
            <View style={styles.linkIcon}>
              <Volume2 size={18} color="#666" />
            </View>
            <View style={styles.linkInfo}>
              <Text style={styles.linkTitle}>Haptic Feedback</Text>
              <Text style={styles.linkDesc}>Vibration feedback for touch interactions</Text>
            </View>
            <Text style={styles.linkValue}>On</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.linkRow, styles.linkRowLast]} activeOpacity={0.7}>
            <View style={styles.linkIcon}>
              <Smartphone size={18} color="#666" />
            </View>
            <View style={styles.linkInfo}>
              <Text style={styles.linkTitle}>Touch Accommodations</Text>
              <Text style={styles.linkDesc}>Adjust touch sensitivity and hold duration</Text>
            </View>
            <Text style={styles.linkValue}>Default</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.autoSaveContainer}>
          <Check size={14} color="#10B981" />
          <Text style={styles.autoSaveText}>Changes saved automatically</Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#666",
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 6,
    marginBottom: 16,
  },
  backText: {
    fontSize: 14,
    color: "#6B4EFF",
    fontWeight: "500" as const,
  },
  title: {
    fontSize: 26,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  savingBanner: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: "#EEF2FF",
    paddingVertical: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    gap: 8,
  },
  savingText: {
    fontSize: 13,
    color: "#6B4EFF",
    fontWeight: "500" as const,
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
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    marginBottom: 16,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#888",
  },
  textSizeOptions: {
    flexDirection: "row" as const,
    gap: 10,
    marginBottom: 16,
  },
  textSizeOption: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 12,
    alignItems: "center" as const,
    borderWidth: 2,
    borderColor: "transparent",
  },
  textSizeOptionSelected: {
    borderColor: "#6B4EFF",
    backgroundColor: "#EEF2FF",
  },
  textSizePreview: {
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  textSizeLabel: {
    fontSize: 11,
    color: "#888",
    fontWeight: "500" as const,
  },
  textSizeLabelSelected: {
    color: "#6B4EFF",
  },
  selectedIndicator: {
    position: "absolute" as const,
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#6B4EFF",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  previewCard: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#6B4EFF",
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  previewTitle: {
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  previewBody: {
    color: "#666",
    lineHeight: 20,
  },
  settingRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingInfo: {
    flex: 1,
    paddingRight: 16,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 12,
    color: "#888",
    lineHeight: 16,
  },
  infoCard: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  infoCardTitle: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#92400E",
    marginBottom: 4,
  },
  infoCardDesc: {
    fontSize: 12,
    color: "#A16207",
    lineHeight: 16,
  },
  linkRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 12,
  },
  linkRowLast: {
    borderBottomWidth: 0,
  },
  linkIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  linkInfo: {
    flex: 1,
  },
  linkTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1A1A1A",
    marginBottom: 2,
  },
  linkDesc: {
    fontSize: 12,
    color: "#888",
  },
  linkValue: {
    fontSize: 13,
    color: "#6B4EFF",
    fontWeight: "500" as const,
  },
  autoSaveContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: 6,
    paddingVertical: 12,
    marginHorizontal: 16,
  },
  autoSaveText: {
    fontSize: 12,
    color: "#10B981",
  },
  bottomPadding: {
    height: 40,
  },
});
