import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, Bell, BellRing, Mail, Clock, Users, ChevronDown, Check } from "lucide-react-native";
import { useCallback } from "react";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import * as Haptics from "expo-haptics";

export default function NotificationPreferencesScreen() {
  const router = useRouter();
  const { notificationSettings, updateNotificationSettings, isSaving, isLoading } = useAppSettings();

  const handleToggle = useCallback(async (key: keyof typeof notificationSettings, value: boolean) => {
    console.log(`[NotificationPreferences] Toggling ${key} to ${value}`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateNotificationSettings({ [key]: value });
  }, [updateNotificationSettings]);

  const handleResetToDefault = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateNotificationSettings({
      allNotifications: true,
      smartNotifications: true,
      pushEnabled: true,
      newMatches: true,
      messages: true,
      commentsLikes: false,
      tripReminders: true,
      emailEnabled: true,
      weeklyDigest: true,
      dealAlerts: false,
      productUpdates: false,
      newFollowers: true,
      friendRequests: true,
      sharedTrips: true,
      quietHoursFrom: '10:00 PM',
      quietHoursTo: '7:00 AM',
      frequency: 'hourly',
    });
  }, [updateNotificationSettings]);

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6B4EFF" />
          <Text style={styles.loadingText}>Loading preferences...</Text>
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
            <ArrowLeft size={20} color="#666" />
            <Text style={styles.backText}>Back to Settings</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Notification Preferences</Text>
          <Text style={styles.subtitle}>Customize how and when you want to be notified about travel updates</Text>
        </View>

        {isSaving && (
          <View style={styles.savingBanner}>
            <ActivityIndicator size="small" color="#6B4EFF" />
            <Text style={styles.savingText}>Saving...</Text>
          </View>
        )}

        <View style={styles.mainToggleSection}>
          <View style={styles.mainToggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.mainToggleTitle}>All Notifications</Text>
              <Text style={styles.mainToggleDesc}>Turn all notifications on or off</Text>
            </View>
            <Switch
              value={notificationSettings.allNotifications}
              onValueChange={(value) => handleToggle('allNotifications', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.smartNotificationRow, { backgroundColor: "#EEF2FF" }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.smartToggleTitle}>Smart Notifications</Text>
              <Text style={styles.smartToggleDesc}>We'll only send you essential notifications based on your travel preferences and activity patterns</Text>
            </View>
            <Switch
              value={notificationSettings.smartNotifications}
              onValueChange={(value) => handleToggle('smartNotifications', value)}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#ECFDF5" }]}>
              <BellRing size={18} color="#10B981" />
            </View>
            <Text style={styles.sectionTitle}>Push Notifications</Text>
            <Text style={styles.sectionSubtitle}>Real-time alerts on your device</Text>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>New Matches</Text>
              <Text style={styles.toggleDesc}>When someone matches your travel style</Text>
            </View>
            <Switch
              value={notificationSettings.newMatches}
              onValueChange={(value) => handleToggle('newMatches', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Messages</Text>
              <Text style={styles.toggleDesc}>New messages from travel buddies</Text>
            </View>
            <Switch
              value={notificationSettings.messages}
              onValueChange={(value) => handleToggle('messages', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Comments & Likes</Text>
              <Text style={styles.toggleDesc}>Activity on your posts and reviews</Text>
            </View>
            <Switch
              value={notificationSettings.commentsLikes}
              onValueChange={(value) => handleToggle('commentsLikes', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Trip Reminders</Text>
              <Text style={styles.toggleDesc}>Upcoming trips and booking deadlines</Text>
            </View>
            <Switch
              value={notificationSettings.tripReminders}
              onValueChange={(value) => handleToggle('tripReminders', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEF3C7" }]}>
              <Mail size={18} color="#F59E0B" />
            </View>
            <Text style={styles.sectionTitle}>Email Notifications</Text>
            <Text style={styles.sectionSubtitle}>Receive summaries and important updates</Text>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Weekly Travel Digest</Text>
              <Text style={styles.toggleDesc}>Summary of trending destinations and your activity</Text>
            </View>
            <Switch
              value={notificationSettings.weeklyDigest}
              onValueChange={(value) => handleToggle('weeklyDigest', value)}
              trackColor={{ false: "#E5E5E5", true: "#F59E0B" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Deal Alerts</Text>
              <Text style={styles.toggleDesc}>Special offers for your saved destinations</Text>
            </View>
            <Switch
              value={notificationSettings.dealAlerts}
              onValueChange={(value) => handleToggle('dealAlerts', value)}
              trackColor={{ false: "#E5E5E5", true: "#F59E0B" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Product Updates</Text>
              <Text style={styles.toggleDesc}>New features and app improvements</Text>
            </View>
            <Switch
              value={notificationSettings.productUpdates}
              onValueChange={(value) => handleToggle('productUpdates', value)}
              trackColor={{ false: "#E5E5E5", true: "#F59E0B" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EDE9FE" }]}>
              <Clock size={18} color="#8B5CF6" />
            </View>
            <Text style={styles.sectionTitle}>Alert Timing</Text>
            <Text style={styles.sectionSubtitle}>Choose when you want to receive notifications</Text>
          </View>

          <View style={styles.timingRow}>
            <View style={styles.timingColumn}>
              <Text style={styles.timingLabel}>Quiet Hours</Text>
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>From:</Text>
                <TouchableOpacity style={styles.timeDropdown}>
                  <Text style={styles.timeText}>{notificationSettings.quietHoursFrom}</Text>
                  <ChevronDown size={16} color="#666" />
                </TouchableOpacity>
              </View>
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>To:</Text>
                <TouchableOpacity style={styles.timeDropdown}>
                  <Text style={styles.timeText}>{notificationSettings.quietHoursTo}</Text>
                  <ChevronDown size={16} color="#666" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.timingColumn}>
              <Text style={styles.timingLabel}>Frequency</Text>
              <TouchableOpacity style={styles.frequencyDropdown}>
                <Text style={styles.frequencyText}>
                  {notificationSettings.frequency === 'instant' ? 'Instant' : 
                   notificationSettings.frequency === 'hourly' ? 'Bundled (every 1 hour)' : 'Daily summary'}
                </Text>
                <ChevronDown size={16} color="#666" />
              </TouchableOpacity>
              <View style={styles.radioGroup}>
                <TouchableOpacity 
                  style={styles.radioRow}
                  onPress={() => handleToggle('frequency', 'daily' as any)}
                >
                  <View style={[styles.radio, notificationSettings.frequency === 'daily' && styles.radioSelected]}>
                    {notificationSettings.frequency === 'daily' && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>Daily summary</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#ECFDF5" }]}>
              <Users size={18} color="#10B981" />
            </View>
            <Text style={styles.sectionTitle}>Social Activity</Text>
            <Text style={styles.sectionSubtitle}>Notifications about your travel community</Text>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>New Followers</Text>
              <Text style={styles.toggleDesc}>When someone starts to follow you</Text>
            </View>
            <Switch
              value={notificationSettings.newFollowers}
              onValueChange={(value) => handleToggle('newFollowers', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Friend Requests</Text>
              <Text style={styles.toggleDesc}>New travel buddy requests</Text>
            </View>
            <Switch
              value={notificationSettings.friendRequests}
              onValueChange={(value) => handleToggle('friendRequests', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Shared Trips</Text>
              <Text style={styles.toggleDesc}>When someone shares a trip with you</Text>
            </View>
            <Switch
              value={notificationSettings.sharedTrips}
              onValueChange={(value) => handleToggle('sharedTrips', value)}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetToDefault}>
            <Text style={styles.resetButtonText}>Reset to Default</Text>
          </TouchableOpacity>
          <View style={styles.autoSaveIndicator}>
            <Check size={14} color="#10B981" />
            <Text style={styles.autoSaveText}>Changes saved automatically</Text>
          </View>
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
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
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
  mainToggleSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden" as const,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mainToggleRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  mainToggleTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  mainToggleDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  smartNotificationRow: {
    flexDirection: "row" as const,
    alignItems: "flex-start" as const,
    justifyContent: "space-between" as const,
    padding: 16,
  },
  smartToggleTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#6B4EFF",
  },
  smartToggleDesc: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    lineHeight: 16,
    paddingRight: 48,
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
    marginBottom: 16,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  toggleRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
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
    fontWeight: "500" as const,
    color: "#1A1A1A",
  },
  toggleDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  timingRow: {
    flexDirection: "row" as const,
    gap: 16,
  },
  timingColumn: {
    flex: 1,
  },
  timingLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#666",
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 13,
    color: "#888",
    width: 40,
  },
  timeDropdown: {
    flex: 1,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FAFAFA",
  },
  timeText: {
    fontSize: 13,
    color: "#1A1A1A",
  },
  frequencyDropdown: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FAFAFA",
    marginBottom: 12,
  },
  frequencyText: {
    fontSize: 13,
    color: "#1A1A1A",
  },
  radioGroup: {
    gap: 8,
  },
  radioRow: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  radioSelected: {
    borderColor: "#6B4EFF",
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6B4EFF",
  },
  radioLabel: {
    fontSize: 13,
    color: "#666",
  },
  bottomActions: {
    paddingHorizontal: 16,
    gap: 12,
  },
  resetButton: {
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center" as const,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#666",
  },
  autoSaveIndicator: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: 6,
    paddingVertical: 8,
  },
  autoSaveText: {
    fontSize: 12,
    color: "#10B981",
  },
  bottomPadding: {
    height: 40,
  },
});
