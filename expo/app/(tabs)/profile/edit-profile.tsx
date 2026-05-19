import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput,
  Switch, ActivityIndicator, KeyboardAvoidingView, Platform, Animated,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import * as Haptics from "expo-haptics";

// ── Design tokens ──────────────────────────────────────────────────────────────
const C = {
  bg:          '#07070D',
  surface:     'rgba(255,255,255,0.05)',
  accent:      '#6C63FF',
  success:     '#00D4A0',
  textPrimary: '#FFFFFF',
  textSec:     'rgba(255,255,255,0.5)',
  textMuted:   'rgba(255,255,255,0.25)',
  border:      'rgba(255,255,255,0.08)',
} as const;

const TRAVELER_TYPES = [
  { id: 'adventurer', label: 'Adventure Seeker', selected: false },
  { id: 'cultural',   label: 'Cultural Explorer', selected: false },
  { id: 'luxury',     label: 'Luxury Traveler',   selected: false },
  { id: 'budget',     label: 'Budget Backpacker',  selected: false },
  { id: 'nature',     label: 'Nature Lover',       selected: false },
  { id: 'digital',    label: 'Digital Nomad',      selected: false },
];

const INTERESTS = [
  { id: 'adventure',   label: 'Adventure',    selected: false, color: '#6C63FF' },
  { id: 'nature',      label: 'Nature',        selected: false, color: '#00D4A0' },
  { id: 'photography', label: 'Photography',   selected: false, color: '#3B82F6' },
  { id: 'food',        label: 'Food',          selected: false, color: '#F59E0B' },
  { id: 'culture',     label: 'Culture',       selected: false, color: '#EC4899' },
  { id: 'beaches',     label: 'Beaches',       selected: false, color: '#06B6D4' },
  { id: 'museums',     label: 'Museums',       selected: false, color: '#8B5CF6' },
  { id: 'nightlife',   label: 'Nightlife',     selected: false, color: '#EF4444' },
  { id: 'shopping',    label: 'Shopping',      selected: false, color: '#F97316' },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const nameParts = (user?.fullName ?? '').trim().split(' ');
  const [firstName, setFirstName]   = useState(nameParts[0] ?? '');
  const [lastName, setLastName]     = useState(nameParts.slice(1).join(' '));
  const username = user?.email?.split('@')[0] ?? '';
  const email    = user?.email ?? '';
  const [phone, setPhone]           = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [location, setLocation]     = useState(user?.location ?? '');
  const [bio, setBio]               = useState(user?.bio ?? '');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [travelerTypes, setTravelerTypes] = useState(TRAVELER_TYPES);
  const [interests, setInterests]         = useState(INTERESTS);

  const [publicProfile,      setPublicProfile]      = useState(true);
  const [showTravelHistory,  setShowTravelHistory]  = useState(true);
  const [messageRequests,    setMessageRequests]    = useState(true);

  const emailVerified = true;

  const [hasChanges,    setHasChanges]    = useState(false);
  const [isSaving,      setIsSaving]      = useState(false);
  const [errorMessage,  setErrorMessage]  = useState<string | null>(null);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Orb animations ─────────────────────────────────────────────────────────
  const orb1Scale = useRef(new Animated.Value(1)).current;
  const orb2Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(orb1Scale, { toValue: 1.2, duration: 4000, useNativeDriver: true }),
      Animated.timing(orb1Scale, { toValue: 1,   duration: 4000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(orb2Scale, { toValue: 1.3, duration: 5000, useNativeDriver: true }),
      Animated.timing(orb2Scale, { toValue: 1,   duration: 5000, useNativeDriver: true }),
    ])).start();
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const showError = useCallback((message: string) => {
    setErrorMessage(message);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => setErrorMessage(null), 4000);
  }, []);

  const handleFieldChange = useCallback((setter: (value: string) => void) => {
    return (value: string) => { setter(value); setHasChanges(true); };
  }, []);

  const handleSaveProfile = useCallback(async () => {
    if (!firstName.trim()) { showError('Please enter your first name.'); return; }
    setIsSaving(true);
    try {
      await updateUser({
        fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        bio:      bio.trim(),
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
    return (value: boolean) => { setter(value); setHasChanges(true); };
  }, []);

  const initials = (firstName.charAt(0) || user?.fullName?.charAt(0) || 'T').toUpperCase();

  const inputStyle = (field: string) => [
    styles.input,
    focusedField === field && styles.inputFocused,
  ];

  // ── Section label ──────────────────────────────────────────────────────────
  const SectionLabel = ({ label }: { label: string }) => (
    <Text style={styles.sectionLabel}>{label}</Text>
  );

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Scale }] }]}>
          <LinearGradient
            colors={['rgba(108,99,255,0.25)', 'transparent']}
            style={styles.orb1Inner}
          />
        </Animated.View>
        <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Scale }] }]}>
          <LinearGradient
            colors={['rgba(0,212,160,0.12)', 'transparent']}
            style={styles.orb2Inner}
          />
        </Animated.View>
      </View>

      {/* Error toast */}
      {errorMessage && (
        <View style={styles.errorToast}>
          <Ionicons name="alert-circle-outline" size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
          <TouchableOpacity onPress={() => setErrorMessage(null)}>
            <Ionicons name="close" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Custom header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" size={18} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Profile Photo ──────────────────────────────────────────────── */}
          <SectionLabel label="PROFILE PHOTO" />
          <View style={styles.photoRow}>
            <View style={styles.avatarWrap}>
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarInitial}>{initials}</Text>
              </LinearGradient>
              <View style={styles.cameraOverlay}>
                <Ionicons name="camera-outline" size={13} color="#fff" />
              </View>
            </View>
            <View style={styles.photoRight}>
              <Text style={styles.photoHint}>JPG, GIF or PNG. Max size 1MB</Text>
              <TouchableOpacity style={styles.uploadBtn}>
                <Ionicons name="cloud-upload-outline" size={14} color="#a78bfa" />
                <Text style={styles.uploadBtnText}>Upload New Photo</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Cover Photo ────────────────────────────────────────────────── */}
          <SectionLabel label="COVER PHOTO" />
          <TouchableOpacity style={styles.coverWrap} activeOpacity={0.8}>
            <LinearGradient
              colors={['rgba(108,99,255,0.3)', 'rgba(0,212,160,0.15)']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="camera-outline" size={22} color="rgba(255,255,255,0.6)" />
            <Text style={styles.coverText}>Change Cover</Text>
          </TouchableOpacity>

          {/* ── Verification ───────────────────────────────────────────────── */}
          <SectionLabel label="VERIFICATION" />
          <View style={styles.verifCard}>
            {/* Email row */}
            <View style={[styles.verifRow, styles.verifRowBorder]}>
              <View style={styles.verifChip}>
                <Ionicons name="checkmark-circle-outline" size={14} color={C.success} />
                <Text style={styles.verifChipText}>Email Verified</Text>
              </View>
              <Ionicons name="checkmark" size={16} color={C.success} />
            </View>
            {/* Phone row */}
            <View style={styles.verifRow}>
              <Text style={styles.verifPhone}>Phone Number</Text>
              <TouchableOpacity>
                <Text style={styles.verifVerify}>Verify</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Basic Information ──────────────────────────────────────────── */}
          <SectionLabel label="BASIC INFORMATION" />
          <View style={styles.formBlock}>
            {/* Row 1: First / Last */}
            <View style={styles.formPair}>
              <View style={styles.formHalf}>
                <Text style={styles.fieldLabel}>First Name</Text>
                <TextInput
                  style={inputStyle('firstName')}
                  value={firstName}
                  onChangeText={handleFieldChange(setFirstName)}
                  placeholder="First name"
                  placeholderTextColor={C.textMuted}
                  onFocus={() => setFocusedField('firstName')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
              <View style={styles.formHalf}>
                <Text style={styles.fieldLabel}>Last Name</Text>
                <TextInput
                  style={inputStyle('lastName')}
                  value={lastName}
                  onChangeText={handleFieldChange(setLastName)}
                  placeholder="Last name"
                  placeholderTextColor={C.textMuted}
                  onFocus={() => setFocusedField('lastName')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Row 2: Username / Email */}
            <View style={styles.formPair}>
              <View style={styles.formHalf}>
                <Text style={styles.fieldLabel}>Username</Text>
                <TextInput
                  style={[inputStyle('username'), styles.inputDisabled]}
                  value={username}
                  editable={false}
                  placeholder="@username"
                  placeholderTextColor={C.textMuted}
                />
              </View>
              <View style={styles.formHalf}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={[inputStyle('email'), styles.inputDisabled]}
                  value={email}
                  editable={false}
                  placeholder="Email"
                  placeholderTextColor={C.textMuted}
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.formSingle}>
              <Text style={styles.fieldLabel}>Phone Number</Text>
              <TextInput
                style={inputStyle('phone')}
                value={phone}
                onChangeText={handleFieldChange(setPhone)}
                placeholder="Phone number"
                placeholderTextColor={C.textMuted}
                keyboardType="phone-pad"
                onFocus={() => setFocusedField('phone')}
                onBlur={() => setFocusedField(null)}
              />
            </View>

            {/* Date of Birth */}
            <View style={styles.formSingle}>
              <Text style={styles.fieldLabel}>Date of Birth</Text>
              <TouchableOpacity style={[styles.input, styles.dateRow]}>
                <Text style={[styles.dateText, !dateOfBirth && { color: C.textMuted }]}>
                  {dateOfBirth || 'DD/MM/YYYY'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={C.textSec} />
              </TouchableOpacity>
            </View>

            {/* Location */}
            <View style={styles.formSingle}>
              <Text style={styles.fieldLabel}>Location</Text>
              <TextInput
                style={inputStyle('location')}
                value={location}
                onChangeText={handleFieldChange(setLocation)}
                placeholder="City, Country"
                placeholderTextColor={C.textMuted}
                onFocus={() => setFocusedField('location')}
                onBlur={() => setFocusedField(null)}
              />
            </View>

            {/* Bio */}
            <View style={styles.formSingle}>
              <Text style={styles.fieldLabel}>Bio</Text>
              <TextInput
                style={[inputStyle('bio'), styles.bioInput]}
                value={bio}
                onChangeText={handleFieldChange(setBio)}
                placeholder="Tell us about yourself..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={4}
                onFocus={() => setFocusedField('bio')}
                onBlur={() => setFocusedField(null)}
              />
              <Text style={styles.charCount}>{bio.length} characters</Text>
            </View>
          </View>

          {/* ── Travel Interests ───────────────────────────────────────────── */}
          <SectionLabel label="TRAVEL INTERESTS" />
          <View style={styles.formBlock}>
            <Text style={styles.subLabel}>What type of traveler are you?</Text>
            <View style={styles.tagsRow}>
              {travelerTypes.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.tag, type.selected && styles.tagSelected]}
                  onPress={() => toggleTravelerType(type.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tagText, type.selected && styles.tagTextSelected]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.subLabel, { marginTop: 16 }]}>Interests & Activities</Text>
            <View style={styles.tagsRow}>
              {interests.map(interest => (
                <TouchableOpacity
                  key={interest.id}
                  style={[
                    styles.tag,
                    interest.selected && { backgroundColor: interest.color + '26', borderColor: interest.color },
                  ]}
                  onPress={() => toggleInterest(interest.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tagText, interest.selected && { color: interest.color }]}>
                    {interest.label}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.addTag}>
                <Ionicons name="add" size={14} color={C.accent} />
                <Text style={styles.addTagText}>Add Interest</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Privacy & Settings ─────────────────────────────────────────── */}
          <SectionLabel label="PRIVACY & SETTINGS" />
          <View style={styles.settingsCard}>
            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Public Profile</Text>
                <Text style={styles.settingDesc}>Allow others to find and view your profile</Text>
              </View>
              <Switch
                value={publicProfile}
                onValueChange={handleToggleChange(setPublicProfile)}
                trackColor={{ false: 'rgba(255,255,255,0.1)', true: C.accent }}
                thumbColor="#fff"
              />
            </View>
            <View style={[styles.settingRow, styles.settingRowBorder]}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Show Travel History</Text>
                <Text style={styles.settingDesc}>Display your past trips on your profile</Text>
              </View>
              <Switch
                value={showTravelHistory}
                onValueChange={handleToggleChange(setShowTravelHistory)}
                trackColor={{ false: 'rgba(255,255,255,0.1)', true: C.accent }}
                thumbColor="#fff"
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Message Requests</Text>
                <Text style={styles.settingDesc}>Allow others to send you messages</Text>
              </View>
              <Switch
                value={messageRequests}
                onValueChange={handleToggleChange(setMessageRequests)}
                trackColor={{ false: 'rgba(255,255,255,0.1)', true: C.accent }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Bottom buttons ─────────────────────────────────────────────────── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => router.back()}
          disabled={isSaving}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveBtn, (!hasChanges || isSaving) && styles.saveBtnDimmed]}
          onPress={() => void handleSaveProfile()}
          disabled={!hasChanges || isSaving}
          activeOpacity={0.85}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-outline" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const C2 = {
  textSec: 'rgba(255,255,255,0.5)' as const,
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070D' },

  // Orbs
  orb1:      { position: 'absolute', top: -60, right: -60 },
  orb1Inner: { width: 280, height: 280, borderRadius: 140 },
  orb2:      { position: 'absolute', bottom: 200, left: -40 },
  orb2Inner: { width: 200, height: 200, borderRadius: 100 },

  // Error toast
  errorToast: {
    position: 'absolute', top: 50, left: 16, right: 16, zIndex: 100,
    backgroundColor: '#EF4444', borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  errorToastText: { color: '#fff', fontSize: 14, fontWeight: '500', flex: 1 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 54, paddingHorizontal: 24, paddingBottom: 16,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: '#fff' },
  headerSpacer: { width: 36 },

  // Scroll
  scroll: { flex: 1, backgroundColor: '#07070D' },
  scrollContent: { paddingBottom: 120 },

  // Section label
  sectionLabel: {
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10,
  },

  // Profile photo
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24 },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 72, height: 72, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(108,99,255,0.4)',
  },
  avatarInitial: { fontSize: 28, fontWeight: '900', color: '#fff' },
  cameraOverlay: {
    position: 'absolute', bottom: -4, right: -4,
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#6C63FF', alignItems: 'center', justifyContent: 'center',
  },
  photoRight: { flex: 1 },
  photoHint: { fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 10 },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: 12,
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.35)',
  },
  uploadBtnText: { fontSize: 13, fontWeight: '600', color: '#a78bfa' },

  // Cover photo
  coverWrap: {
    marginHorizontal: 20, height: 100, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  coverText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },

  // Verification
  verifCard: {
    marginHorizontal: 20, borderRadius: 18, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  verifRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 16,
  },
  verifRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  verifChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
    backgroundColor: 'rgba(0,212,160,0.12)', borderWidth: 1, borderColor: 'rgba(0,212,160,0.25)',
  },
  verifChipText: { fontSize: 13, fontWeight: '600', color: '#00D4A0' },
  verifPhone: { fontSize: 14, color: 'rgba(255,255,255,0.5)' },
  verifVerify: { fontSize: 13, fontWeight: '600', color: '#6C63FF' },

  // Form
  formBlock: { paddingHorizontal: 20 },
  formPair:  { flexDirection: 'row', gap: 10, marginBottom: 14 },
  formHalf:  { flex: 1 },
  formSingle: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.45)', marginBottom: 6 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13,
    color: '#fff', fontSize: 15,
  },
  inputFocused: {
    borderColor: 'rgba(108,99,255,0.5)',
    backgroundColor: 'rgba(108,99,255,0.05)',
  },
  inputDisabled: { color: 'rgba(255,255,255,0.3)' },
  bioInput: { height: 100, textAlignVertical: 'top' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateText: { fontSize: 15, color: '#fff' },
  charCount: { fontSize: 11, color: 'rgba(255,255,255,0.25)', textAlign: 'right', marginTop: 4 },
  subLabel: { fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 10 },

  // Tags
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  tagSelected: { borderColor: '#6C63FF', backgroundColor: 'rgba(108,99,255,0.15)' },
  tagText: { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.45)' },
  tagTextSelected: { color: '#a78bfa' },
  addTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    borderStyle: 'dashed',
  },
  addTagText: { fontSize: 13, fontWeight: '500', color: '#6C63FF' },

  // Settings
  settingsCard: {
    marginHorizontal: 20, borderRadius: 18, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 16,
  },
  settingRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  settingInfo: { flex: 1, marginRight: 16 },
  settingLabel: { fontSize: 15, fontWeight: '500', color: '#fff' },
  settingDesc:  { fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36,
    backgroundColor: 'rgba(7,7,13,0.95)',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)',
  },
  cancelBtn: {
    flex: 1, height: 52, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
  saveBtn: {
    flex: 1, height: 52, borderRadius: 16,
    backgroundColor: '#6C63FF', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
    shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 24, elevation: 8,
  },
  saveBtnDimmed: { opacity: 0.45 },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
