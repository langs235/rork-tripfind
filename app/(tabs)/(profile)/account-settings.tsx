import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Image, Switch } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, User, Mail, Phone, MapPin, Lock, Plane, Download, UserX, Trash2, ChevronDown, Check, X } from "lucide-react-native";
import { useState } from "react";

const PREFERRED_ACTIVITIES = [
  { id: "hiking", label: "Hiking", selected: true },
  { id: "photography", label: "Photography", selected: true },
  { id: "food", label: "Food Tours", selected: true },
  { id: "nightlife", label: "Nightlife", selected: false },
  { id: "museums", label: "Museums", selected: true },
];

export default function AccountSettingsScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("Sarah Chen");
  const [username, setUsername] = useState("sarahchen");
  const [bio, setBio] = useState("Adventure seeker | Travel photographer | Exploring the world one city at a time ✈️");
  const [email] = useState("sarah.chen@email.com");
  const [phone] = useState("+1 (555) 123-4567");
  const [location, setLocation] = useState("San Francisco, CA");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [travelStyle] = useState("Adventure & Outdoor");
  const [budgetRange] = useState("$500 - $1500");

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#666" />
            <Text style={styles.backText}>Back to Settings</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Account Settings</Text>
          <Text style={styles.subtitle}>Manage your personal information and account details</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EEF2FF" }]}>
              <User size={18} color="#6B4EFF" />
            </View>
            <Text style={styles.sectionTitle}>Profile Information</Text>
          </View>

          <View style={styles.avatarRow}>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop" }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.changeAvatarButton}>
              <Text style={styles.changeAvatarText}>Change Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              placeholder="Write something about yourself"
              multiline
              numberOfLines={3}
            />
            <Text style={styles.charCount}>{bio.length} characters remaining</Text>
          </View>

          <TouchableOpacity style={styles.saveButton}>
            <Check size={16} color="#fff" />
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#ECFDF5" }]}>
              <Mail size={18} color="#10B981" />
            </View>
            <Text style={styles.sectionTitle}>Contact Information</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.flexInput]}
                value={email}
                editable={false}
              />
              <View style={styles.verifiedBadge}>
                <Check size={12} color="#fff" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
              <TouchableOpacity style={styles.changeButton}>
                <Text style={styles.changeButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.flexInput]}
                value={phone}
                editable={false}
              />
              <View style={styles.connectedBadge}>
                <Text style={styles.connectedText}>Connected</Text>
              </View>
              <TouchableOpacity style={styles.verifyButton}>
                <Text style={styles.verifyButtonText}>Verify</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Location</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.flexInput]}
                value={location}
                onChangeText={setLocation}
                placeholder="Enter your location"
              />
              <TouchableOpacity style={styles.detectButton}>
                <MapPin size={14} color="#6B4EFF" />
                <Text style={styles.detectButtonText}>Detect</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEF3C7" }]}>
              <Lock size={18} color="#F59E0B" />
            </View>
            <Text style={styles.sectionTitle}>Password & Security</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Current Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter current password"
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>New Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              secureTextEntry
            />
            <View style={styles.passwordRequirements}>
              <View style={styles.requirementRow}>
                <Check size={12} color="#10B981" />
                <Text style={styles.requirementText}>At least 8 characters</Text>
              </View>
              <View style={styles.requirementRow}>
                <Check size={12} color="#10B981" />
                <Text style={styles.requirementText}>One uppercase letter</Text>
              </View>
              <View style={styles.requirementRow}>
                <X size={12} color="#EF4444" />
                <Text style={styles.requirementTextInvalid}>One number or symbol</Text>
              </View>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              secureTextEntry
            />
          </View>

          <View style={styles.twoFactorRow}>
            <View style={styles.twoFactorInfo}>
              <Text style={styles.twoFactorTitle}>Two-Factor Authentication</Text>
              <Text style={styles.twoFactorDesc}>Add an extra layer of security to your account</Text>
            </View>
            <Switch
              value={twoFactorEnabled}
              onValueChange={setTwoFactorEnabled}
              trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity style={styles.updatePasswordButton}>
            <Lock size={16} color="#fff" />
            <Text style={styles.updatePasswordText}>Update Password</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#EDE9FE" }]}>
              <Plane size={18} color="#8B5CF6" />
            </View>
            <Text style={styles.sectionTitle}>Travel Preferences</Text>
          </View>

          <View style={styles.preferenceRow}>
            <View style={styles.preferenceItem}>
              <Text style={styles.preferenceLabel}>Travel Style</Text>
              <TouchableOpacity style={styles.dropdown}>
                <Text style={styles.dropdownText}>{travelStyle}</Text>
                <ChevronDown size={16} color="#666" />
              </TouchableOpacity>
            </View>
            <View style={styles.preferenceItem}>
              <Text style={styles.preferenceLabel}>Budget Range</Text>
              <TouchableOpacity style={styles.dropdown}>
                <Text style={styles.dropdownText}>{budgetRange}</Text>
                <ChevronDown size={16} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.activitiesLabel}>Preferred Activities</Text>
          <View style={styles.activitiesTags}>
            {PREFERRED_ACTIVITIES.filter(a => a.selected).map((activity) => (
              <View key={activity.id} style={styles.activityTag}>
                <Text style={styles.activityTagText}>{activity.label}</Text>
                <X size={12} color="#6B4EFF" />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#FEE2E2" }]}>
              <UserX size={18} color="#EF4444" />
            </View>
            <Text style={styles.sectionTitle}>Account Actions</Text>
          </View>

          <TouchableOpacity style={styles.actionRow}>
            <Download size={18} color="#333" />
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Download My Data</Text>
              <Text style={styles.actionDesc}>Export all your travel data</Text>
            </View>
            <ChevronDown size={18} color="#666" style={{ transform: [{ rotate: "-90deg" }] }} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionRow}>
            <UserX size={18} color="#F59E0B" />
            <View style={styles.actionInfo}>
              <Text style={[styles.actionTitle, { color: "#F59E0B" }]}>Deactivate Account</Text>
              <Text style={styles.actionDesc}>Temporarily deactivate your account</Text>
            </View>
            <ChevronDown size={18} color="#666" style={{ transform: [{ rotate: "-90deg" }] }} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionRow, styles.deleteRow]}>
            <Trash2 size={18} color="#EF4444" />
            <View style={styles.actionInfo}>
              <Text style={[styles.actionTitle, { color: "#EF4444" }]}>Delete Account</Text>
              <Text style={styles.actionDesc}>Permanently delete your account</Text>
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
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  changeAvatarButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  changeAvatarText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1A1A1A",
    backgroundColor: "#FAFAFA",
  },
  bioInput: {
    height: 80,
    textAlignVertical: "top",
  },
  charCount: {
    fontSize: 11,
    color: "#999",
    marginTop: 4,
    textAlign: "right",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6B4EFF",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  flexInput: {
    flex: 1,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#10B981",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  verifiedText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "500",
  },
  changeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#6B4EFF",
  },
  changeButtonText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  connectedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
  },
  connectedText: {
    fontSize: 11,
    color: "#F59E0B",
    fontWeight: "500",
  },
  verifyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#6B4EFF",
  },
  verifyButtonText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500",
  },
  detectButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#6B4EFF",
    gap: 4,
  },
  detectButtonText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  passwordRequirements: {
    marginTop: 8,
    gap: 4,
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  requirementText: {
    fontSize: 12,
    color: "#10B981",
  },
  requirementTextInvalid: {
    fontSize: 12,
    color: "#EF4444",
  },
  twoFactorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    marginTop: 8,
    marginBottom: 16,
  },
  twoFactorInfo: {
    flex: 1,
  },
  twoFactorTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  twoFactorDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  updatePasswordButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F59E0B",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  updatePasswordText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  preferenceRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  preferenceItem: {
    flex: 1,
  },
  preferenceLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
    marginBottom: 8,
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
  activitiesLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#666",
    marginBottom: 8,
  },
  activitiesTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  activityTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  activityTagText: {
    fontSize: 13,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    gap: 12,
  },
  deleteRow: {
    borderBottomWidth: 0,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1A1A1A",
  },
  actionDesc: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  bottomPadding: {
    height: 40,
  },
});
