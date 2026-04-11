import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, TextInput, Switch, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "expo-router";
import { Camera, Upload, Check, ChevronLeft, Plus, X, ChevronDown, AlertCircle } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import * as Haptics from "expo-haptics";

const TRAVELER_TYPES = [
  { id: "adventurer", label: "Adventure Seeker", selected: false },
  { id: "cultural", label: "Cultural Explorer", selected: false },
  { id: "luxury", label: "Luxury Traveler", selected: false },
  { id: "budget", label: "Budget Backpacker", selected: false },
  { id: "nature", label: "Nature Lover", selected: false },
  { id: "digital", label: "Digital Nomad", selected: false },
];

const INTERESTS = [
  { id: "adventure", label: "Adventure", selected: false, color: "#6B4EFF" },
  { id: "nature", label: "Nature", selected: false, color: "#10B981" },
  { id: "photography", label: "Photography", selected: false, color: "#3B82F6" },
  { id: "food", label: "Food", selected: false, color: "#F59E0B" },
  { id: "culture", label: "Culture", selected: false, color: "#EC4899" },
  { id: "beaches", label: "Beaches", selected: false, color: "#06B6D4" },
  { id: "museums", label: "Museums", selected: false, color: "#8B5CF6" },
  { id: "nightlife", label: "Nightlife", selected: false, color: "#EF4444" },
  { id: "shopping", label: "Shopping", selected: false, color: "#F97316" },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const nameParts = (user?.fullName ?? '').trim().split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] ?? '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' '));
  const username = user?.email?.split('@')[0] ?? '';
  const email = user?.email ?? '';
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [location, setLocation] = useState(user?.location ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');

  const [travelerTypes, setTravelerTypes] = useState(TRAVELER_TYPES);
  const [interests, setInterests] = useState(INTERESTS);

  const [publicProfile, setPublicProfile] = useState(true);
  const [showTravelHistory, setShowTravelHistory] = useState(true);
  const [messageRequests, setMessageRequests] = useState(true);

  const emailVerified = true;
  const phoneVerified = false;

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = useCallback((message: string) => {
    setErrorMessage(message);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => setErrorMessage(null), 4000);
  }, []);

  const handleFieldChange = useCallback((setter: (value: string) => void) => {
    return (value: string) => {
      setter(value);
      setHasChanges(true);
    };
  }, []);

  const handleSaveProfile = useCallback(async () => {
    if (!firstName.trim()) {
      showError('Please enter your first name.');
      return;
    }
    setIsSaving(true);
    try {
      await updateUser({
        fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        bio: bio.trim(),
        location: location.trim(),
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setHasChanges(false);
      router.back();
    } catch {
      showError('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [firstName, lastName, bio, location, updateUser, showError, router]);

  const toggleTravelerType = useCallback((id: string) => {
    setTravelerTypes(prev => prev.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
    setHasChanges(true);
  }, []);

  const toggleInterest = useCallback((id: string) => {
    setInterests(prev => prev.map(i => i.id === id ? { ...i, selected: !i.selected } : i));
    setHasChanges(true);
  }, []);

  const handleToggleChange = useCallback((setter: (value: boolean) => void) => {
    return (value: boolean) => {
      setter(value);
      setHasChanges(true);
    };
  }, []);

  const avatarUrl = user?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'T')}&background=6B4EFF&color=fff&size=150`;

  return (
    <View style={styles.mainContainer}>
      {errorMessage && (
        <View style={styles.errorToast}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
          <TouchableOpacity onPress={() => setErrorMessage(null)}>
            <X size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ChevronLeft size={24} color="#333" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.title}>Edit Profile</Text>
              <Text style={styles.subtitle}>Update your profile information and preferences</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Photo</Text>
            <View style={styles.photoSection}>
              <View style={styles.avatarContainer}>
                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                <TouchableOpacity style={styles.cameraButton}>
                  <Camera size={16} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={styles.photoInfo}>
                <Text style={styles.photoHint}>JPG, GIF or PNG. Max size 1MB</Text>
                <TouchableOpacity style={styles.uploadPhotoButton}>
                  <Upload size={14} color="#6B4EFF" />
                  <Text style={styles.uploadPhotoText}>Upload New Photo</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.fieldLabel}>Cover Photo</Text>
            <TouchableOpacity style={styles.coverPhotoButton}>
              <LinearGradient
                colors={["#667eea", "#764ba2"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.coverGradient}
              />
              <View style={styles.coverButtonContent}>
                <Camera size={16} color="#fff" />
                <Text style={styles.coverButtonText}>Change Cover</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.verificationSection}>
              <Text style={styles.fieldLabel}>Verification</Text>
              <View style={styles.verificationItem}>
                <View style={[styles.verificationBadge, emailVerified && styles.verifiedBadge]}>
                  {emailVerified && <Check size={12} color="#10B981" />}
                  <Text style={[styles.verificationText, emailVerified && styles.verifiedText]}>
                    Email Verified
                  </Text>
                </View>
                {emailVerified && <Check size={16} color="#10B981" />}
              </View>
              <View style={styles.verificationItem}>
                <View style={[styles.verificationBadge, !phoneVerified && styles.unverifiedBadge]}>
                  <Text style={styles.unverifiedText}>Phone Number</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.verifyLink}>Verify</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            <View style={styles.formRow}>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>First Name</Text>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={handleFieldChange(setFirstName)}
                  placeholder="First name"
                />
              </View>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={handleFieldChange(setLastName)}
                  placeholder="Last name"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>Username</Text>
                <TextInput
                  style={[styles.input, { color: '#999' }]}
                  value={username}
                  editable={false}
                  placeholder="@username"
                />
              </View>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={[styles.input, { color: '#999' }]}
                  value={email}
                  editable={false}
                  placeholder="Email"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={handleFieldChange(setPhone)}
                  placeholder="Phone"
                  keyboardType="phone-pad"
                />
              </View>
              <View style={styles.formFieldHalf}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <TouchableOpacity style={styles.dateInput}>
                  <Text style={[styles.dateText, !dateOfBirth && { color: '#aaa' }]}>
                    {dateOfBirth || 'DD/MM/YYYY'}
                  </Text>
                  <ChevronDown size={16} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formField}>
              <Text style={styles.fieldLabel}>Location</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={handleFieldChange(setLocation)}
                placeholder="City, Country"
              />
            </View>

            <View style={styles.formField}>
              <Text style={styles.fieldLabel}>Bio</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={bio}
                onChangeText={handleFieldChange(setBio)}
                placeholder="Tell us about yourself..."
                multiline
                numberOfLines={4}
              />
              <Text style={styles.charCount}>{bio.length} characters</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Travel Interests</Text>
            <Text style={styles.sectionSubtitle}>What type of traveler are you?</Text>
            <View style={styles.tagsContainer}>
              {travelerTypes.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.typeTag, type.selected && styles.selectedTypeTag]}
                  onPress={() => toggleTravelerType(type.id)}
                >
                  <Text style={[styles.typeTagText, type.selected && styles.selectedTypeTagText]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionSubtitle}>Interests & Activities</Text>
            <View style={styles.tagsContainer}>
              {interests.map((interest) => (
                <TouchableOpacity
                  key={interest.id}
                  style={[
                    styles.interestTag,
                    interest.selected && { backgroundColor: interest.color + "20", borderColor: interest.color },
                  ]}
                  onPress={() => toggleInterest(interest.id)}
                >
                  <Text style={[styles.interestTagText, interest.selected && { color: interest.color }]}>
                    {interest.label}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.addInterestButton}>
                <Plus size={14} color="#6B4EFF" />
                <Text style={styles.addInterestText}>Add Interest</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy & Settings</Text>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Public Profile</Text>
                <Text style={styles.settingDescription}>Allow others to find and view your profile</Text>
              </View>
              <Switch
                value={publicProfile}
                onValueChange={handleToggleChange(setPublicProfile)}
                trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
                thumbColor="#fff"
              />
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Show Travel History</Text>
                <Text style={styles.settingDescription}>Display your past trips on your profile</Text>
              </View>
              <Switch
                value={showTravelHistory}
                onValueChange={handleToggleChange(setShowTravelHistory)}
                trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
                thumbColor="#fff"
              />
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Message Requests</Text>
                <Text style={styles.settingDescription}>Allow others to send you messages</Text>
              </View>
              <Switch
                value={messageRequests}
                onValueChange={handleToggleChange(setMessageRequests)}
                trackColor={{ false: "#E5E5E5", true: "#6B4EFF" }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={isSaving}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled, isSaving && styles.saveButtonLoading]}
          onPress={() => void handleSaveProfile()}
          disabled={!hasChanges || isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Check size={18} color="#fff" />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#F8F9FA" },
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    gap: 12,
  },
  headerContent: { flex: 1 },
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
  errorToastText: { color: "#fff", fontSize: 14, fontWeight: "500" as const, flex: 1 },
  backButton: { padding: 4 },
  title: { fontSize: 20, fontWeight: "700", color: "#1A1A1A" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 2 },
  section: { backgroundColor: "#fff", padding: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#1A1A1A", marginBottom: 16 },
  sectionSubtitle: { fontSize: 13, color: "#666", marginBottom: 12, marginTop: 16 },
  photoSection: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  avatarContainer: { position: "relative" },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#6B4EFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  photoInfo: { marginLeft: 16 },
  photoHint: { fontSize: 12, color: "#999", marginBottom: 8 },
  uploadPhotoButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6B4EFF",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  uploadPhotoText: { fontSize: 13, color: "#6B4EFF", fontWeight: "500" },
  fieldLabel: { fontSize: 13, color: "#666", marginBottom: 8 },
  coverPhotoButton: { height: 60, borderRadius: 12, overflow: "hidden", marginBottom: 16 },
  coverGradient: { ...StyleSheet.absoluteFillObject },
  coverButtonContent: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  coverButtonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  verificationSection: { marginTop: 8 },
  verificationItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  verificationBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  verifiedBadge: { backgroundColor: "#D1FAE5" },
  unverifiedBadge: { backgroundColor: "#F3F4F6" },
  verificationText: { fontSize: 13, color: "#666" },
  verifiedText: { color: "#10B981", fontWeight: "500" },
  unverifiedText: { fontSize: 13, color: "#666" },
  verifyLink: { fontSize: 13, color: "#6B4EFF", fontWeight: "500" },
  formRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  formFieldHalf: { flex: 1 },
  formField: { marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#333",
    backgroundColor: "#fff",
  },
  bioInput: { height: 100, textAlignVertical: "top" },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dateText: { fontSize: 14, color: "#333" },
  charCount: { fontSize: 11, color: "#999", textAlign: "right" as const, marginTop: 4 },
  tagsContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#fff",
  },
  selectedTypeTag: { borderColor: "#6B4EFF", backgroundColor: "#F5F3FF" },
  typeTagText: { fontSize: 13, color: "#666", fontWeight: "500" },
  selectedTypeTagText: { color: "#6B4EFF" },
  interestTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#fff",
  },
  interestTagText: { fontSize: 13, color: "#666", fontWeight: "500" },
  addInterestButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#6B4EFF",
    borderStyle: "dashed",
    gap: 4,
  },
  addInterestText: { fontSize: 13, color: "#6B4EFF", fontWeight: "500" },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingInfo: { flex: 1, marginRight: 16 },
  settingLabel: { fontSize: 15, fontWeight: "500", color: "#1A1A1A" },
  settingDescription: { fontSize: 12, color: "#666", marginTop: 2 },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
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
  cancelButtonText: { fontSize: 15, color: "#666", fontWeight: "600" as const },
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
  saveButtonDisabled: { backgroundColor: "#C4B5FD" },
  saveButtonLoading: { opacity: 0.8 },
  saveButtonText: { fontSize: 15, color: "#fff", fontWeight: "600" as const },
});
