import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Switch } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, Bell, BellRing, Mail, Clock, Users, ChevronDown } from "lucide-react-native";
import { useState } from "react";

export default function NotificationPreferencesScreen() {
  const router = useRouter();
  
  const [allNotifications, setAllNotifications] = useState(true);
  const [smartNotifications, setSmartNotifications] = useState(true);
  
  const [pushEnabled, setPushEnabled] = useState(true);
  const [newMatches, setNewMatches] = useState(true);
  const [messages, setMessages] = useState(true);
  const [commentsLikes, setCommentsLikes] = useState(false);
  const [tripReminders, setTripReminders] = useState(true);
  
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [dealAlerts, setDealAlerts] = useState(false);
  const [productUpdates, setProductUpdates] = useState(false);
  
  const [newFollowers, setNewFollowers] = useState(true);
  const [friendRequests, setFriendRequests] = useState(true);
  const [sharedTrips, setSharedTrips] = useState(true);

  const [quietFrom] = useState("10:00 PM");
  const [quietTo] = useState("7:00 AM");
  const [frequency] = useState("Bundled (every 1 hour)");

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

        <View style={styles.mainToggleSection}>
          <View style={styles.mainToggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.mainToggleTitle}>All Notifications</Text>
              <Text style={styles.mainToggleDesc}>Turn all notifications on or off</Text>
            </View>
            <Switch
              value={allNotifications}
              onValueChange={setAllNotifications}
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
              value={smartNotifications}
              onValueChange={setSmartNotifications}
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
              value={newMatches}
              onValueChange={setNewMatches}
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
              value={messages}
              onValueChange={setMessages}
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
              value={commentsLikes}
              onValueChange={setCommentsLikes}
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
              value={tripReminders}
              onValueChange={setTripReminders}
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
              value={weeklyDigest}
              onValueChange={setWeeklyDigest}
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
              value={dealAlerts}
              onValueChange={setDealAlerts}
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
              value={productUpdates}
              onValueChange={setProductUpdates}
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
                  <Text style={styles.timeText}>{quietFrom}</Text>
                  <ChevronDown size={16} color="#666" />
                </TouchableOpacity>
              </View>
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>To:</Text>
                <TouchableOpacity style={styles.timeDropdown}>
                  <Text style={styles.timeText}>{quietTo}</Text>
                  <ChevronDown size={16} color="#666" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.timingColumn}>
              <Text style={styles.timingLabel}>Frequency</Text>
              <TouchableOpacity style={styles.frequencyDropdown}>
                <Text style={styles.frequencyText}>{frequency}</Text>
                <ChevronDown size={16} color="#666" />
              </TouchableOpacity>
              <View style={styles.radioGroup}>
                <View style={styles.radioRow}>
                  <View style={[styles.radio, styles.radioSelected]}>
                    <View style={styles.radioInner} />
                  </View>
                  <Text style={styles.radioLabel}>Daily summary</Text>
                </View>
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
              value={newFollowers}
              onValueChange={setNewFollowers}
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
              value={friendRequests}
              onValueChange={setFriendRequests}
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
              value={sharedTrips}
              onValueChange={setSharedTrips}
              trackColor={{ false: "#E5E5E5", true: "#10B981" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.resetButton}>
            <Text style={styles.resetButtonText}>Reset to Default</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.savePreferencesButton}>
            <Text style={styles.savePreferencesText}>Save Preferences</Text>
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
    lineHeight: 20,
  },
  mainToggleSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mainToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  mainToggleTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  mainToggleDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  smartNotificationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: 16,
  },
  smartToggleTitle: {
    fontSize: 15,
    fontWeight: "600",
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
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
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
  timingRow: {
    flexDirection: "row",
    gap: 16,
  },
  timingColumn: {
    flex: 1,
  },
  timingLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 13,
    color: "#888",
    width: 40,
  },
  timeDropdown: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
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
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  savePreferencesButton: {
    flex: 1,
    backgroundColor: "#6B4EFF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  savePreferencesText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  bottomPadding: {
    height: 40,
  },
});
