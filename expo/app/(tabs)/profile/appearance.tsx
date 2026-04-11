import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch, ActivityIndicator, Modal, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Sun, Moon, Battery, Eye, Clock, Sparkles, ChevronDown, Check, DollarSign } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { useAppSettings, ThemeMode } from "@/contexts/AppSettingsContext";
import { CURRENCY_OPTIONS } from "@/lib/currency";
import * as Haptics from "expo-haptics";

export default function AppearanceScreen() {
  const router = useRouter();
  const { appSettings, updateAppSettings, isSaving, isLoading, colors, isDarkMode } = useAppSettings();
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);
  const selectedCurrency = CURRENCY_OPTIONS.find(c => c.code === (appSettings.currency ?? 'EUR'));

  const handleThemeChange = useCallback(async (theme: ThemeMode) => {
    console.log(`[Appearance] Changing theme to ${theme}`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateAppSettings({ theme, useSystemTheme: false });
  }, [updateAppSettings]);

  const handleToggle = useCallback(async (key: keyof typeof appSettings, value: boolean) => {
    console.log(`[Appearance] Toggling ${key} to ${value}`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateAppSettings({ [key]: value });
  }, [updateAppSettings]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  const isDarkSelected = appSettings.theme === 'dark' && !appSettings.useSystemTheme;
  const isLightSelected = appSettings.theme === 'light' && !appSettings.useSystemTheme;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={18} color={colors.primary} />
          <Text style={styles.backText}>Back to Settings</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Appearance</Text>
        <Text style={styles.subtitle}>Customize how TripFind looks on your device</Text>
      </View>

      {isSaving && (
        <View style={styles.savingBanner}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.savingText}>Saving...</Text>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Dark Mode</Text>
            <Text style={styles.sectionSubtitle}>Switch between light and dark themes</Text>
          </View>
          <Switch
            value={appSettings.theme === 'dark'}
            onValueChange={(value) => handleThemeChange(value ? 'dark' : 'light')}
            trackColor={{ false: colors.backgroundSecondary, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.themePreviewRow}>
          <TouchableOpacity
            style={[styles.themePreview, isLightSelected && styles.themePreviewSelected]}
            onPress={() => handleThemeChange('light')}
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
            {isLightSelected && (
              <View style={styles.selectedBadge}>
                <Check size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.themePreview, styles.darkThemePreview, isDarkSelected && styles.themePreviewSelected]}
            onPress={() => handleThemeChange('dark')}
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
            {isDarkSelected && (
              <View style={styles.selectedBadge}>
                <Check size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Automatic Schedule</Text>
            <Text style={styles.sectionSubtitle}>Switch theme based on time of day</Text>
          </View>
          <Switch
            value={appSettings.automaticSchedule}
            onValueChange={(value) => handleToggle('automaticSchedule', value)}
            trackColor={{ false: colors.backgroundSecondary, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.scheduleRow}>
          <View style={styles.scheduleItem}>
            <View style={[styles.scheduleIcon, { backgroundColor: isDarkMode ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }]}>
              <Sun size={16} color="#F59E0B" />
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleLabel}>Light Mode Starts</Text>
              <Text style={styles.scheduleSubLabel}>Sunrise or custom time</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.timeSelector}>
            <Text style={styles.timeText}>{appSettings.lightModeStartTime}</Text>
            <ChevronDown size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        <View style={styles.scheduleRow}>
          <View style={styles.scheduleItem}>
            <View style={[styles.scheduleIcon, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#EDE9FE' }]}>
              <Moon size={16} color={colors.primary} />
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleLabel}>Dark Mode Starts</Text>
              <Text style={styles.scheduleSubLabel}>Sunset or custom time</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.timeSelector}>
            <Text style={styles.timeText}>{appSettings.darkModeStartTime}</Text>
            <ChevronDown size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.benefitsCard}>
        <View style={styles.benefitsHeader}>
          <View style={styles.benefitsIconContainer}>
            <Moon size={18} color={colors.primary} />
          </View>
          <View style={styles.benefitsTextContainer}>
            <Text style={styles.benefitsTitle}>Benefits of Dark Mode</Text>
            <Text style={styles.benefitsSubtitle}>Dark mode offers several advantages for your travel planning experience</Text>
          </View>
        </View>

        <View style={styles.benefitsGrid}>
          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: isDarkMode ? 'rgba(239,68,68,0.2)' : '#FEE2E2' }]}>
              <Battery size={14} color="#EF4444" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Battery Saving</Text>
              <Text style={styles.benefitDescription}>Conserves energy on OLED screens</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: isDarkMode ? 'rgba(59,130,246,0.2)' : '#DBEAFE' }]}>
              <Eye size={14} color="#3B82F6" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Reduced Eye Strain</Text>
              <Text style={styles.benefitDescription}>Easier on eyes in low light</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#EDE9FE' }]}>
              <Clock size={14} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Better at Night</Text>
              <Text style={styles.benefitDescription}>Perfect for late-night planning</Text>
            </View>
          </View>

          <View style={styles.benefitItem}>
            <View style={[styles.benefitIcon, { backgroundColor: isDarkMode ? 'rgba(236,72,153,0.2)' : '#FCE7F3' }]}>
              <Sparkles size={14} color="#EC4899" />
            </View>
            <View>
              <Text style={styles.benefitLabel}>Modern Look</Text>
              <Text style={styles.benefitDescription}>Sleek and contemporary design</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.additionalTitle}>Additional Appearance Settings</Text>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Use System Settings</Text>
            <Text style={styles.settingDescription}>Follow device theme preferences</Text>
          </View>
          <Switch
            value={appSettings.useSystemTheme}
            onValueChange={(value) => handleToggle('useSystemTheme', value)}
            trackColor={{ false: colors.backgroundSecondary, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>High Contrast</Text>
            <Text style={styles.settingDescription}>Increase color contrast for better visibility</Text>
          </View>
          <Switch
            value={appSettings.highContrast}
            onValueChange={(value) => handleToggle('highContrast', value)}
            trackColor={{ false: colors.backgroundSecondary, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>

        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View>
            <Text style={styles.settingLabel}>True Black (OLED)</Text>
            <Text style={styles.settingDescription}>Use pure black background for OLED displays</Text>
          </View>
          <Switch
            value={appSettings.trueBlack}
            onValueChange={(value) => handleToggle('trueBlack', value)}
            trackColor={{ false: colors.backgroundSecondary, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Currency section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Currency</Text>
        <TouchableOpacity
          style={styles.currencyRow}
          onPress={() => setShowCurrencyModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.currencyLeft}>
            <DollarSign size={18} color={colors.primary} />
            <View>
              <Text style={styles.currencyLabel}>Display Currency</Text>
              <Text style={styles.currencyValue}>{selectedCurrency?.label} ({selectedCurrency?.symbol})</Text>
            </View>
          </View>
          <ChevronDown size={16} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Modal visible={showCurrencyModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCurrencyModal(false)}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Currency</Text>
            <FlatList
              data={CURRENCY_OPTIONS}
              keyExtractor={c => c.code}
              renderItem={({ item: c }) => (
                <TouchableOpacity
                  style={[styles.currencyOption, { borderColor: colors.border }]}
                  onPress={async () => {
                    await updateAppSettings({ currency: c.code });
                    setShowCurrencyModal(false);
                  }}
                >
                  <Text style={[styles.currencyOptionSymbol, { color: colors.primary }]}>{c.symbol}</Text>
                  <Text style={[styles.currencyOptionLabel, { color: colors.text }]}>{c.label}</Text>
                  <Text style={[styles.currencyOptionCode, { color: colors.textSecondary }]}>{c.code}</Text>
                  {(appSettings.currency ?? 'EUR') === c.code && (
                    <Check size={16} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.autoSaveContainer}>
        <Check size={14} color="#10B981" />
        <Text style={styles.autoSaveText}>Changes saved automatically</Text>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textTertiary,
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
    color: colors.primary,
    fontWeight: "500" as const,
  },
  title: {
    fontSize: 26,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  savingBanner: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#EEF2FF',
    paddingVertical: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    gap: 8,
  },
  savingText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "500" as const,
  },
  section: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.3 : 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: colors.text,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  themePreviewRow: {
    flexDirection: "row" as const,
    gap: 12,
  },
  themePreview: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative" as const,
  },
  themePreviewSelected: {
    borderColor: colors.primary,
  },
  darkThemePreview: {
    backgroundColor: "#1F2937",
  },
  selectedBadge: {
    position: "absolute" as const,
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  lightPreviewContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    height: 70,
  },
  lightPreviewHeader: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    marginBottom: 8,
  },
  lightPreviewDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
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
    flexDirection: "row" as const,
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
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    marginBottom: 8,
  },
  darkPreviewDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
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
    flexDirection: "row" as const,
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
    fontWeight: "600" as const,
    color: colors.text,
    textAlign: "center" as const,
  },
  themeDescription: {
    fontSize: 11,
    color: colors.textTertiary,
    textAlign: "center" as const,
    marginTop: 2,
  },
  darkThemeLabel: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#fff",
    textAlign: "center" as const,
  },
  darkThemeDescription: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center" as const,
    marginTop: 2,
  },
  scheduleRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  scheduleItem: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
  },
  scheduleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  scheduleInfo: {
    gap: 2,
  },
  scheduleLabel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: colors.text,
  },
  scheduleSubLabel: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  timeSelector: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: colors.text,
  },
  benefitsCard: {
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.1)' : '#FAF5FF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: isDarkMode ? 'rgba(107,78,255,0.3)' : '#EDE9FE',
  },
  benefitsHeader: {
    flexDirection: "row" as const,
    gap: 12,
    marginBottom: 16,
  },
  benefitsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#EDE9FE',
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  benefitsTextContainer: {
    flex: 1,
  },
  benefitsTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: colors.text,
    marginBottom: 2,
  },
  benefitsSubtitle: {
    fontSize: 12,
    color: colors.textTertiary,
    lineHeight: 16,
  },
  benefitsGrid: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: 12,
  },
  benefitItem: {
    width: "47%",
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
  },
  benefitIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  benefitLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.text,
  },
  benefitDescription: {
    fontSize: 10,
    color: colors.textTertiary,
  },
  additionalTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: colors.text,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: colors.text,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: colors.textTertiary,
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
  currencyRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: 10,
    marginTop: 8,
  },
  currencyLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
  },
  currencyLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.text,
    marginBottom: 2,
  },
  currencyValue: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end' as const,
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    marginBottom: 16,
    textAlign: 'center' as const,
  },
  currencyOption: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  currencyOptionSymbol: {
    fontSize: 18,
    fontWeight: '700' as const,
    width: 28,
    textAlign: 'center' as const,
  },
  currencyOptionLabel: {
    flex: 1,
    fontSize: 15,
  },
  currencyOptionCode: {
    fontSize: 13,
    marginRight: 4,
  },
});
