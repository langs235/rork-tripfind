import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, Eye, FileText, MessageSquare, Compass, Database, UserX, ChevronDown } from "lucide-react-native";
import { useState } from "react";

export default function PrivacySecurityScreen() {
  const router = useRouter();
  
  const [publicProfile, setPublicProfile] = useState(true);
  const [showTravelStats, setShowTravelStats] = useState(true);
  const [showEmailAddress, setShowEmailAddress] = useState(false);
  
  const [privateAccount, setPrivateAccount] = useState(false);
  const [hideLikeCount, setHideLikeCount] = useState(false);
  const [showActivityStatus, setShowActivityStatus] = useState(true);
  const [shareLocationInPosts, setShareLocationInPosts] = useState(true);
  
  const [whoCanMessage] = useState("People you follow");
  const [whoCanComment] = useState("Everyone");
  const [whoCanTagYou] = useState("Everyone");
  
  const [showInDiscover, setShowInDiscover] = useState(true);
  const [shareTravelPreferences, setShareTravelPreferences] = useState(true);
  const [showInSearchResults, setShowInSearchResults] = useState(true);
  
  const [personalizedAds, setPersonalizedAds] = useState(true);
  const [analyticsInsights, setAnalyticsInsights] = useState(true);
  const [locationServices, setLocationServices] = useState(true);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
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
              onValueChange={setPublicProfile}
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
              onValueChange={setShowTravelStats}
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
              onValueChange={setShowEmailAddress}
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
              onValueChange={setPrivateAccount}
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
              onValueChange={setHideLikeCount}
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
              onValueChange={setShowActivityStatus}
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
              onValueChange={setShareLocationInPosts}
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
              onValueChange={setShowInDiscover}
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
              onValueChange={setShareTravelPreferences}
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
              onValueChange={setShowInSearchResults}
              trackColor={{ false: "#E5E5E5", true: "#8B5CF6" }}
              thumbColor="#fff"
            />
          </View>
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
              onValueChange={setPersonalizedAds}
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
              onValueChange={setAnalyticsInsights}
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
              onValueChange={setLocationServices}
              trackColor={{ false: "#E5E5E5", true: "#3B82F6" }}
              thumbColor="#fff"
            />
          </View>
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
  bottomPadding: {
    height: 40,
  },
});
