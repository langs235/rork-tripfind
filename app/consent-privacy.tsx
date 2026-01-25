import { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import {
  ArrowLeft,
  Shield,
  Database,
  BarChart3,
  Target,
  MapPin,
  Bell,
  Check,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";

const CONSENT_STORAGE_KEY = "tripfind_gdpr_consent";

interface ConsentSettings {
  essentialCookies: boolean;
  analyticsCookies: boolean;
  marketingCookies: boolean;
  personalizedAds: boolean;
  locationTracking: boolean;
  pushNotifications: boolean;
  dataSharing: boolean;
  consentVersion: string;
  consentDate: string;
}

const DEFAULT_CONSENT: ConsentSettings = {
  essentialCookies: true,
  analyticsCookies: false,
  marketingCookies: false,
  personalizedAds: false,
  locationTracking: false,
  pushNotifications: false,
  dataSharing: false,
  consentVersion: "1.0",
  consentDate: "",
};

interface ConsentCategory {
  id: keyof ConsentSettings;
  title: string;
  description: string;
  details: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  required: boolean;
}

const CONSENT_CATEGORIES: ConsentCategory[] = [
  {
    id: "essentialCookies",
    title: "Essential Services",
    description: "Required for basic app functionality",
    details:
      "These are necessary for the app to function properly. They include authentication, security features, and core functionality. Without these, you won't be able to use the app.",
    icon: <Shield size={20} color="#10B981" />,
    color: "#10B981",
    bgColor: "#ECFDF5",
    required: true,
  },
  {
    id: "analyticsCookies",
    title: "Analytics & Performance",
    description: "Help us improve your experience",
    details:
      "We collect anonymous usage data to understand how people use our app. This helps us identify issues, improve features, and provide a better experience. No personal data is shared.",
    icon: <BarChart3 size={20} color="#3B82F6" />,
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    required: false,
  },
  {
    id: "personalizedAds",
    title: "Personalized Content",
    description: "Tailored recommendations and ads",
    details:
      "Allow us to show you personalized travel recommendations, deals, and advertisements based on your interests and browsing behavior. You can opt out anytime.",
    icon: <Target size={20} color="#8B5CF6" />,
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
    required: false,
  },
  {
    id: "locationTracking",
    title: "Location Services",
    description: "Enable location-based features",
    details:
      "Access your location to provide nearby recommendations, local weather, and navigation features. Your location data is only used when you're actively using the app.",
    icon: <MapPin size={20} color="#F59E0B" />,
    color: "#F59E0B",
    bgColor: "#FFFBEB",
    required: false,
  },
  {
    id: "pushNotifications",
    title: "Push Notifications",
    description: "Receive alerts and updates",
    details:
      "Get notified about trip reminders, price drops, messages from travel buddies, and important updates. You can customize which notifications you receive in settings.",
    icon: <Bell size={20} color="#EC4899" />,
    color: "#EC4899",
    bgColor: "#FDF2F8",
    required: false,
  },
  {
    id: "dataSharing",
    title: "Third-Party Sharing",
    description: "Share data with trusted partners",
    details:
      "Share anonymized data with our trusted travel partners to provide better deals and integrated booking experiences. Personal information is never sold.",
    icon: <Database size={20} color="#6366F1" />,
    color: "#6366F1",
    bgColor: "#EEF2FF",
    required: false,
  },
];

export default function ConsentPrivacyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [consent, setConsent] = useState<ConsentSettings>(DEFAULT_CONSENT);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadConsent();
  }, []);

  const loadConsent = async () => {
    try {
      console.log("[ConsentPrivacy] Loading consent settings...");
      const stored = await AsyncStorage.getItem(CONSENT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setConsent({ ...DEFAULT_CONSENT, ...parsed });
        console.log("[ConsentPrivacy] Consent loaded:", parsed);
      }
    } catch (error) {
      console.error("[ConsentPrivacy] Error loading consent:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = useCallback(
    (categoryId: keyof ConsentSettings, value: boolean) => {
      const category = CONSENT_CATEGORIES.find((c) => c.id === categoryId);
      if (category?.required) return;

      setConsent((prev) => ({ ...prev, [categoryId]: value }));
      setHasChanges(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    []
  );

  const handleAcceptAll = useCallback(() => {
    setConsent((prev) => ({
      ...prev,
      analyticsCookies: true,
      marketingCookies: true,
      personalizedAds: true,
      locationTracking: true,
      pushNotifications: true,
      dataSharing: true,
    }));
    setHasChanges(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const handleRejectOptional = useCallback(() => {
    setConsent((prev) => ({
      ...prev,
      analyticsCookies: false,
      marketingCookies: false,
      personalizedAds: false,
      locationTracking: false,
      pushNotifications: false,
      dataSharing: false,
    }));
    setHasChanges(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const handleSaveConsent = useCallback(async () => {
    setIsSaving(true);
    try {
      const consentToSave: ConsentSettings = {
        ...consent,
        consentVersion: "1.0",
        consentDate: new Date().toISOString(),
      };

      await AsyncStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify(consentToSave)
      );

      console.log("[ConsentPrivacy] Consent saved:", consentToSave);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setHasChanges(false);

      Alert.alert(
        "Preferences Saved",
        "Your privacy preferences have been updated successfully.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      console.error("[ConsentPrivacy] Error saving consent:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save preferences. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [consent, router]);

  const toggleExpanded = useCallback((categoryId: string) => {
    setExpandedCategory((prev) => (prev === categoryId ? null : categoryId));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={styles.loadingText}>Loading preferences...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={20} color="#666" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Privacy & Consent</Text>
            <Text style={styles.subtitle}>
              Manage how your data is collected and used
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View style={styles.gdprBanner}>
            <View style={styles.gdprIcon}>
              <Shield size={24} color="#6B4EFF" />
            </View>
            <View style={styles.gdprContent}>
              <Text style={styles.gdprTitle}>Your Privacy Matters</Text>
              <Text style={styles.gdprText}>
                We comply with GDPR, CCPA, and other privacy regulations. You
                have full control over your data.
              </Text>
            </View>
          </View>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.acceptAllButton}
              onPress={handleAcceptAll}
            >
              <Check size={16} color="#fff" />
              <Text style={styles.acceptAllText}>Accept All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={handleRejectOptional}
            >
              <Text style={styles.rejectText}>Essential Only</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoriesContainer}>
            {CONSENT_CATEGORIES.map((category) => {
              const isExpanded = expandedCategory === category.id;
              const isEnabled = consent[category.id] as boolean;

              return (
                <View key={category.id} style={styles.categoryCard}>
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => toggleExpanded(category.id)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.categoryIcon,
                        { backgroundColor: category.bgColor },
                      ]}
                    >
                      {category.icon}
                    </View>
                    <View style={styles.categoryInfo}>
                      <View style={styles.categoryTitleRow}>
                        <Text style={styles.categoryTitle}>
                          {category.title}
                        </Text>
                        {category.required && (
                          <View style={styles.requiredBadge}>
                            <Text style={styles.requiredText}>Required</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.categoryDescription}>
                        {category.description}
                      </Text>
                    </View>
                    <View style={styles.categoryActions}>
                      <Switch
                        value={isEnabled}
                        onValueChange={(value) =>
                          handleToggle(category.id, value)
                        }
                        trackColor={{ false: "#E5E5E5", true: category.color }}
                        thumbColor="#fff"
                        disabled={category.required}
                      />
                      {isExpanded ? (
                        <ChevronUp size={18} color="#888" />
                      ) : (
                        <ChevronDown size={18} color="#888" />
                      )}
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.categoryDetails}>
                      <View style={styles.detailsRow}>
                        <Info size={14} color="#888" />
                        <Text style={styles.detailsText}>
                          {category.details}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.legalSection}>
            <Text style={styles.legalTitle}>Your Rights</Text>
            <View style={styles.legalItem}>
              <Text style={styles.legalBullet}>•</Text>
              <Text style={styles.legalText}>
                Access and download your personal data
              </Text>
            </View>
            <View style={styles.legalItem}>
              <Text style={styles.legalBullet}>•</Text>
              <Text style={styles.legalText}>
                Request correction of inaccurate data
              </Text>
            </View>
            <View style={styles.legalItem}>
              <Text style={styles.legalBullet}>•</Text>
              <Text style={styles.legalText}>
                Request deletion of your account and data
              </Text>
            </View>
            <View style={styles.legalItem}>
              <Text style={styles.legalBullet}>•</Text>
              <Text style={styles.legalText}>
                Withdraw consent at any time
              </Text>
            </View>
            <View style={styles.legalItem}>
              <Text style={styles.legalBullet}>•</Text>
              <Text style={styles.legalText}>
                Lodge a complaint with a supervisory authority
              </Text>
            </View>

            <TouchableOpacity style={styles.policyLink}>
              <Text style={styles.policyLinkText}>Read Full Privacy Policy</Text>
            </TouchableOpacity>
          </View>

          {consent.consentDate && (
            <View style={styles.lastUpdated}>
              <Text style={styles.lastUpdatedText}>
                Last updated:{" "}
                {new Date(consent.consentDate).toLocaleDateString()}
              </Text>
            </View>
          )}
        </ScrollView>

        {hasChanges && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                loadConsent();
                setHasChanges(false);
              }}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, isSaving && styles.saveButtonLoading]}
              onPress={handleSaveConsent}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Check size={18} color="#fff" />
                  <Text style={styles.saveButtonText}>Save Preferences</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  gdprBanner: {
    flexDirection: "row",
    backgroundColor: "#EEF2FF",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: "flex-start",
  },
  gdprIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  gdprContent: {
    flex: 1,
  },
  gdprTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  gdprText: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  acceptAllButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  acceptAllText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
  },
  rejectButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  rejectText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#666",
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  requiredBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  requiredText: {
    fontSize: 10,
    fontWeight: "600" as const,
    color: "#F59E0B",
  },
  categoryDescription: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  categoryActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryDetails: {
    padding: 14,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    marginTop: 0,
  },
  detailsRow: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 12,
  },
  detailsText: {
    flex: 1,
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  legalSection: {
    margin: 16,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  legalTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginBottom: 12,
  },
  legalItem: {
    flexDirection: "row",
    marginBottom: 8,
  },
  legalBullet: {
    fontSize: 14,
    color: "#6B4EFF",
    marginRight: 8,
    fontWeight: "600" as const,
  },
  legalText: {
    flex: 1,
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  policyLink: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  policyLinkText: {
    fontSize: 14,
    color: "#6B4EFF",
    fontWeight: "500" as const,
  },
  lastUpdated: {
    alignItems: "center",
    paddingVertical: 16,
  },
  lastUpdatedText: {
    fontSize: 12,
    color: "#999",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "600" as const,
  },
  saveButton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#6B4EFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveButtonLoading: {
    opacity: 0.8,
  },
  saveButtonText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600" as const,
  },
});
