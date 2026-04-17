import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, Eye, FileText, MessageSquare, Compass, Database, UserX, ChevronDown, AlertCircle, X, Check, Shield, Sparkles } from "lucide-react-native";
import { useState, useCallback, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { supabase } from "@/lib/supabase";

const savePrivacySettings = async (settings: Record<string, unknown>) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const { error } = await supabase
    .from('user_privacy_settings')
    .upsert({ user_id: user.id, ...settings, updated_at: new Date().toISOString() });
  if (error) throw error;
  return { success: true };
};

export default function PrivacySecurityScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [publicProfile, setPublicProfile] = useState(true);
  const [showTravelStats, setShowTravelStats] = useState(true);
  const [showEmailAddress, setShowEmailAddress] = useState(false);
  
  const [privateAccount, setPrivateAccount] = useState(false);
  const [hideLikeCount, setHideLikeCount] = useState(false);
  const [showActivityStatus, setShowActivityStatus] = useState(true);
  const [shareLocationInPosts, setShareLocationInPosts] = useState(true);
  
  const [whoCanMessage, setWhoCanMessage] = useState("People you follow");
  const [whoCanComment, setWhoCanComment] = useState("Everyone");
  const [whoCanTagYou, setWhoCanTagYou] = useState("Everyone");
  
  const [showInDiscover, setShowInDiscover] = useState(true);
  const [shareTravelPreferences, setShareTravelPreferences] = useState(true);
  const [showInSearchResults, setShowInSearchResults] = useState(true);
  
  const [personalizedAds, setPersonalizedAds] = useState(true);
  const [analyticsInsights, setAnalyticsInsights] = useState(true);
  const [locationServices, setLocationServices] = useState(true);
  
  const [personalizedRecommendations, setPersonalizedRecommendations] = useState(true);
  const [aiPersonalization, setAiPersonalization] = useState(true);
  const [behavioralTracking, setBehavioralTracking] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from('user_privacy_settings').select('*').eq('user_id', user.id).single().then(({ data }) => {
        if (!data) return;
        setPublicProfile(data.public_profile);
        setShowTravelStats(data.show_travel_stats);
        setShowEmailAddress(data.show_email_address);
        setPrivateAccount(data.private_account);
        setHideLikeCount(data.hide_like_count);
        setShowActivityStatus(data.show_activity_status);
        setShareLocationInPosts(data.share_location_in_posts);
        setShowInDiscover(data.show_in_discover);
        setShareTravelPreferences(data.share_travel_preferences);
        setShowInSearchResults(data.show_in_search_results);
        setPersonalizedAds(data.personalized_ads);
        setAnalyticsInsights(data.analytics_insights);
        setLocationServices(data.location_services);
        setPersonalizedRecommendations(data.personalized_recommendations);
        setAiPersonalization(data.ai_personalization);
        setBehavioralTracking(data.behavioral_tracking);
      });
    });
  }, []);

  const [hasChanges, setHasChanges] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = useCallback((message: string) => {
    setErrorMessage(message);
    setSuccessMessage(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => setErrorMessage(null), 4000);
  }, []);

  const showSuccess = useCallback((message: string) => {
    setSuccessMessage(message);
    setErrorMessage(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    successTimeoutRef.current = setTimeout(() => setSuccessMessage(null), 3000);
  }, []);

  const saveMutation = useMutation({
    mutationFn: savePrivacySettings,
    onSuccess: () => {
      console.log('[PrivacySecurity] Settings saved successfully');
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['privacy-settings'] });
      setHasChanges(false);
      showSuccess('Privacy settings saved successfully');
    },
    onError: (error) => {
      console.error('[PrivacySecurity] Save error:', error);
      showError('Failed to save settings. Please try again.');
    },
  });

  const handleToggleChange = useCallback(<T extends boolean>(setter: (value: T) => void) => {
    return (value: T) => {
      setter(value);
      setHasChanges(true);
    };
  }, []);

  const handleSaveSettings = useCallback(() => {
    const settings = {
      public_profile: publicProfile,
      show_travel_stats: showTravelStats,
      show_email_address: showEmailAddress,
      private_account: privateAccount,
      hide_like_count: hideLikeCount,
      show_activity_status: showActivityStatus,
      share_location_in_posts: shareLocationInPosts,
      show_in_discover: showInDiscover,
      share_travel_preferences: shareTravelPreferences,
      show_in_search_results: showInSearchResults,
      personalized_ads: personalizedAds,
      analytics_insights: analyticsInsights,
      location_services: locationServices,
      personalized_recommendations: personalizedRecommendations,
      ai_personalization: aiPersonalization,
      behavioral_tracking: behavioralTracking,
    };
    saveMutation.mutate(settings);
  }, [
    publicProfile, showTravelStats, showEmailAddress, privateAccount,
    hideLikeCount, showActivityStatus, shareLocationInPosts,
    showInDiscover, shareTravelPreferences,
    showInSearchResults, personalizedAds, analyticsInsights, locationServices,
    personalizedRecommendations, aiPersonalization, behavioralTracking, saveMutation
  ]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      
      {errorMessage && (
        <View style={styles.errorToast}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.toastText}>{errorMessage}</Text>
          <TouchableOpacity onPress={() => setErrorMessage(null)}>
            <X size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
      
      {successMessage && (
        <View style={styles.successToast}>
          <Check size={16} color="#fff" />
          <Text style={styles.toastText}>{successMessage}</Text>
          <TouchableOpacity onPress={() => setSuccessMessage(null)}>
            <X size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#666" />
            <Text style={styles.backText}>Back to Settings</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Privacy & Security</Text>
          <Text style={styles.subtitle}>Control who can see your information and activity</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EEF2FF" }]}>
              <Eye size={18} color="#6B4EFF" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Profile Visibility</Text>
              <Text style={styles.sectionSubtitle}>Control who can see your profile</Text>
            </View>
            <TouchableOpacity style={styles.everyoneTag}>
              <Text style={styles.everyoneTagText}>Everyone</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Public Profile</Text>
              <Text style={styles.toggleDesc}>Anyone can view your profile</Text>
            </View>
            <Switch
              value={publicProfile}
              onValueChange={handleToggleChange(setPublicProfile)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Show Travel Stats</Text>
              <Text style={styles.toggleDesc}>Display your destinations and trip count</Text>
            </View>
            <Switch
              value={showTravelStats}
              onValueChange={handleToggleChange(setShowTravelStats)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Show Email Address</Text>
              <Text style={styles.toggleDesc}>Display email on your public profile</Text>
            </View>
            <Switch
              value={showEmailAddress}
              onValueChange={handleToggleChange(setShowEmailAddress)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#ECFDF5" }]}>
              <FileText size={18} color="#10B981" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Activity & Posts</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Private Account</Text>
              <Text style={styles.toggleDesc}>Only approved followers can see your posts</Text>
            </View>
            <Switch
              value={privateAccount}
              onValueChange={handleToggleChange(setPrivateAccount)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Hide Like Count</Text>
              <Text style={styles.toggleDesc}>Hide like counts on your posts</Text>
            </View>
            <Switch
              value={hideLikeCount}
              onValueChange={handleToggleChange(setHideLikeCount)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Show Activity Status</Text>
              <Text style={styles.toggleDesc}>Let others see when you're active</Text>
            </View>
            <Switch
              value={showActivityStatus}
              onValueChange={handleToggleChange(setShowActivityStatus)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Share Location in Posts</Text>
              <Text style={styles.toggleDesc}>Add location data to your travel posts</Text>
            </View>
            <Switch
              value={shareLocationInPosts}
              onValueChange={handleToggleChange(setShareLocationInPosts)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEF3C7" }]}>
              <MessageSquare size={18} color="#F59E0B" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Interactions</Text>
              <Text style={styles.sectionSubtitle}>Control who can interact with you</Text>
            </View>
          </View>

          <View style={styles.dropdownRow}>
            <Text style={styles.dropdownLabel}>Who can message you</Text>
            <Text style={styles.dropdownDesc}>Control who can send you messages</Text>
            <TouchableOpacity style={styles.dropdown}>
              <Text style={styles.dropdownText}>{whoCanMessage}</Text>
              <ChevronDown size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.dropdownRow}>
            <Text style={styles.dropdownLabel}>Who can comment</Text>
            <Text style={styles.dropdownDesc}>Control who can comment on your posts</Text>
            <TouchableOpacity style={styles.dropdown}>
              <Text style={styles.dropdownText}>{whoCanComment}</Text>
              <ChevronDown size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={[styles.dropdownRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.dropdownLabel}>Who can tag you</Text>
            <Text style={styles.dropdownDesc}>Control who can tag you in posts</Text>
            <TouchableOpacity style={styles.dropdown}>
              <Text style={styles.dropdownText}>{whoCanTagYou}</Text>
              <ChevronDown size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EDE9FE" }]}>
              <Compass size={18} color="#8B5CF6" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Discovery & Matching</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Show in Discover</Text>
              <Text style={styles.toggleDesc}>Appear in discovery recommendations</Text>
            </View>
            <Switch
              value={showInDiscover}
              onValueChange={handleToggleChange(setShowInDiscover)}
              trackColor={{ false: "#E5E5E5", true: "#8B5CF6" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Share Travel Preferences</Text>
              <Text style={styles.toggleDesc}>Share for better trip matches</Text>
            </View>
            <Switch
              value={shareTravelPreferences}
              onValueChange={handleToggleChange(setShareTravelPreferences)}
              trackColor={{ false: "#E5E5E5", true: "#8B5CF6" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Show in Search Results</Text>
              <Text style={styles.toggleDesc}>Allow others to find you via search</Text>
            </View>
            <Switch
              value={showInSearchResults}
              onValueChange={handleToggleChange(setShowInSearchResults)}
              trackColor={{ false: "#E5E5E5", true: "#8B5CF6" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FDF4FF" }]}>
              <Sparkles size={18} color="#A855F7" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Personalization</Text>
              <Text style={styles.sectionSubtitle}>Control how we personalize your experience</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Personalized Recommendations</Text>
              <Text style={styles.toggleDesc}>Get trip suggestions based on your preferences</Text>
            </View>
            <Switch
              value={personalizedRecommendations}
              onValueChange={handleToggleChange(setPersonalizedRecommendations)}
              trackColor={{ false: "#E5E5E5", true: "#A855F7" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>AI-Powered Features</Text>
              <Text style={styles.toggleDesc}>Use AI to enhance your travel planning</Text>
            </View>
            <Switch
              value={aiPersonalization}
              onValueChange={handleToggleChange(setAiPersonalization)}
              trackColor={{ false: "#E5E5E5", true: "#A855F7" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Behavioral Tracking</Text>
              <Text style={styles.toggleDesc}>Track browsing to improve recommendations</Text>
            </View>
            <Switch
              value={behavioralTracking}
              onValueChange={handleToggleChange(setBehavioralTracking)}
              trackColor={{ false: "#E5E5E5", true: "#A855F7" }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity 
            style={styles.optOutAllButton}
            onPress={() => {
              setPersonalizedRecommendations(false);
              setAiPersonalization(false);
              setBehavioralTracking(false);
              setHasChanges(true);
              Alert.alert(
                "Personalization Disabled",
                "All personalization features have been turned off. You will see generic recommendations.",
                [{ text: "OK" }]
              );
            }}
          >
            <Text style={styles.optOutAllText}>Opt Out of All Personalization</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#DBEAFE" }]}>
              <Database size={18} color="#3B82F6" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Data & Privacy</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Personalized Ads</Text>
              <Text style={styles.toggleDesc}>Show ads based on your activity</Text>
            </View>
            <Switch
              value={personalizedAds}
              onValueChange={handleToggleChange(setPersonalizedAds)}
              trackColor={{ false: "#E5E5E5", true: "#3B82F6" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Analytics & Insights</Text>
              <Text style={styles.toggleDesc}>Help improve TripFind with usage data</Text>
            </View>
            <Switch
              value={analyticsInsights}
              onValueChange={handleToggleChange(setAnalyticsInsights)}
              trackColor={{ false: "#E5E5E5", true: "#3B82F6" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Location Services</Text>
              <Text style={styles.toggleDesc}>Allow TripFind to access your location</Text>
            </View>
            <Switch
              value={locationServices}
              onValueChange={handleToggleChange(setLocationServices)}
              trackColor={{ false: "#E5E5E5", true: "#3B82F6" }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity 
            style={styles.manageConsentButton}
            onPress={() => router.push('/consent-privacy')}
          >
            <Shield size={16} color="#6B4EFF" />
            <Text style={styles.manageConsentText}>Manage GDPR Consent</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEE2E2" }]}>
              <UserX size={18} color="#EF4444" />
            </View>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Blocked Accounts</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.manageBlockedRow}>
            <Text style={styles.manageBlockedText}>Manage blocked accounts</Text>
            <View style={styles.blockedCount}>
              <Text style={styles.blockedCountText}>3</Text>
            </View>
            <ChevronDown size={18} color="#666" style={{ transform: [{ rotate: "-90deg" }] }} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
      
      {hasChanges && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => router.back()}
            disabled={saveMutation.isPending}
          >
            <Text style={styles.cancelButtonText}>Discard</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.saveButton, saveMutation.isPending && styles.saveButtonLoading]}
            onPress={handleSaveSettings}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Check size={18} color="#fff" />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  backText: {
    fontSize: 14,
    color: "#666",
  },
  title: {
    fontSize: 28,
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
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitleRow: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  everyoneTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  everyoneTagText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  toggleInfo: {
    flex: 1,
    paddingRight: 16,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  toggleDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  dropdownRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  dropdownDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
    marginBottom: 10,
  },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#FAFAFA",
  },
  dropdownText: {
    fontSize: 14,
    color: "#1A1A1A",
  },
  manageBlockedRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  manageBlockedText: {
    flex: 1,
    fontSize: 14,
    color: "#1A1A1A",
    fontWeight: "500",
  },
  blockedCount: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  blockedCountText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "600",
  },
  optOutAllButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#FAFAFA",
    alignItems: "center",
  },
  optOutAllText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500" as const,
  },
  manageConsentButton: {
    flexDirection: "row" as const,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#6B4EFF",
    backgroundColor: "#EEF2FF",
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: 8,
  },
  manageConsentText: {
    fontSize: 14,
    color: "#6B4EFF",
    fontWeight: "600" as const,
  },
  bottomPadding: {
    height: 100,
  },
  errorToast: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: "#EF4444",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  successToast: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: "#10B981",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  toastText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500" as const,
    flex: 1,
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
