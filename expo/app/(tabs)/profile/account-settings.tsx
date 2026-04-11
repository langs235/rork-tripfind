import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Image, Switch, Alert, ActivityIndicator, Modal, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import { ArrowLeft, User, Mail, Phone, MapPin, Lock, Plane, Download, UserX, Trash2, ChevronDown, Check, X, Eye, EyeOff, AlertTriangle, FileDown, Clock } from "lucide-react-native";
import { useState, useMemo, useCallback } from "react";
import * as Haptics from "expo-haptics";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const PREFERRED_ACTIVITIES = [
  { id: "hiking", label: "Hiking", selected: true },
  { id: "photography", label: "Photography", selected: true },
  { id: "food", label: "Food Tours", selected: true },
  { id: "nightlife", label: "Nightlife", selected: false },
  { id: "museums", label: "Museums", selected: true },
];

interface PasswordValidation {
  minLength: boolean;
  hasUppercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  passwordsMatch: boolean;
}

const simulateDataDownload = async (): Promise<{ success: boolean; downloadUrl?: string }> => {
  console.log('[AccountSettings] Simulating data download request...');
  await new Promise(resolve => setTimeout(resolve, 2500));
  return { 
    success: true, 
    downloadUrl: 'https://tripfind.app/data-export/user_data_export.json' 
  };
};

const simulateAccountDeactivation = async (): Promise<{ success: boolean }> => {
  console.log('[AccountSettings] Simulating account deactivation...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  return { success: true };
};

const simulateAccountDeletion = async (): Promise<{ success: boolean }> => {
  console.log('[AccountSettings] Simulating account deletion...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  return { success: true };
};

export default function AccountSettingsScreen() {
  const router = useRouter();
  const { user, logout, updateUser, setNewPassword: changePassword } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [username] = useState(user?.email?.split('@')[0] ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [email] = useState(user?.email ?? '');
  const [phone] = useState('');
  const [location, setLocation] = useState(user?.location ?? '');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [travelStyle] = useState('');
  const [budgetRange] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletionStep, setDeletionStep] = useState<'confirm' | 'processing' | 'complete'>('confirm');
  
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  const passwordValidation = useMemo((): PasswordValidation => {
    return {
      minLength: newPassword.length >= 8,
      hasUppercase: /[A-Z]/.test(newPassword),
      hasNumber: /[0-9]/.test(newPassword),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
      passwordsMatch: newPassword.length > 0 && newPassword === confirmPassword,
    };
  }, [newPassword, confirmPassword]);

  const isPasswordValid = useMemo(() => {
    return (
      passwordValidation.minLength &&
      passwordValidation.hasUppercase &&
      (passwordValidation.hasNumber || passwordValidation.hasSpecial) &&
      passwordValidation.passwordsMatch &&
      currentPassword.length > 0
    );
  }, [passwordValidation, currentPassword]);

  const dataDownloadMutation = useMutation({
    mutationFn: simulateDataDownload,
    onSuccess: (data) => {
      console.log('[AccountSettings] Data download initiated:', data);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Data Export Requested",
        "Your data export is being prepared. You'll receive an email with a download link within 24-48 hours.\n\nThe export will include:\n• Profile information\n• Trip history\n• Saved destinations\n• Messages (last 90 days)\n• Activity logs",
        [{ text: "OK" }]
      );
    },
    onError: (error) => {
      console.error('[AccountSettings] Data download failed:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to request data export. Please try again later.");
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: simulateAccountDeactivation,
    onSuccess: () => {
      console.log('[AccountSettings] Account deactivated');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowDeactivateModal(false);
      Alert.alert(
        "Account Deactivated",
        "Your account has been temporarily deactivated. You can reactivate it anytime by logging back in.",
        [{ text: "OK", onPress: () => logout() }]
      );
    },
    onError: (error) => {
      console.error('[AccountSettings] Deactivation failed:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to deactivate account. Please try again.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: simulateAccountDeletion,
    onMutate: () => {
      setDeletionStep('processing');
    },
    onSuccess: () => {
      console.log('[AccountSettings] Account deleted');
      setDeletionStep('complete');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        setShowDeleteModal(false);
        setDeletionStep('confirm');
        setDeleteConfirmText("");
        logout();
      }, 2000);
    },
    onError: (error) => {
      console.error('[AccountSettings] Deletion failed:', error);
      setDeletionStep('confirm');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to delete account. Please try again or contact support.");
    },
  });

  const handleDataDownload = useCallback(() => {
    Alert.alert(
      "Download Your Data",
      "We'll prepare a complete export of your personal data. This includes your profile, trips, messages, and activity history.\n\nThe download link will be sent to your registered email.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Request Download", onPress: () => dataDownloadMutation.mutate() }
      ]
    );
  }, [dataDownloadMutation]);

  const handleDeactivateAccount = useCallback(() => {
    setShowDeactivateModal(true);
  }, []);

  const handleDeleteAccount = useCallback(() => {
    setShowDeleteModal(true);
    setDeletionStep('confirm');
    setDeleteConfirmText("");
  }, []);

  const confirmDeletion = useCallback(() => {
    if (deleteConfirmText.toLowerCase() === 'delete my account') {
      deleteMutation.mutate();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Confirmation Required", "Please type 'delete my account' exactly to confirm.");
    }
  }, [deleteConfirmText, deleteMutation]);

  const handleSaveProfile = useCallback(async () => {
    setIsSavingProfile(true);
    try {
      await updateUser({ fullName: fullName.trim(), bio: bio.trim(), location: location.trim() });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  }, [fullName, bio, location, updateUser]);

  const handleUpdatePassword = useCallback(async () => {
    if (!isPasswordValid) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setPasswordError("Please fix the validation errors before updating");
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordError(null);

    try {
      const result = await changePassword('', '', newPassword);
      if (!result.success) throw new Error(result.error ?? 'Unknown error');

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Password Updated', 'Your password has been successfully changed.', [{ text: 'OK' }]);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setPasswordError('Failed to update password. Please try again.');
    } finally {
      setIsUpdatingPassword(false);
    }
  }, [isPasswordValid, newPassword, changePassword]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView 
          style={styles.container} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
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
              source={{ uri: user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'T')}&background=6B4EFF&color=fff&size=150` }}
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
              style={[styles.input, { color: '#999' }]}
              value={username}
              editable={false}
              placeholder="Username"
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

          <TouchableOpacity
            style={[styles.saveButton, isSavingProfile && { opacity: 0.7 }]}
            onPress={() => void handleSaveProfile()}
            disabled={isSavingProfile}
          >
            {isSavingProfile
              ? <ActivityIndicator size="small" color="#fff" />
              : <><Check size={16} color="#fff" /><Text style={styles.saveButtonText}>Save Changes</Text></>
            }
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

          {passwordError && (
            <View style={styles.errorBanner}>
              <X size={14} color="#EF4444" />
              <Text style={styles.errorBannerText}>{passwordError}</Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Current Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter current password"
                secureTextEntry={!showCurrentPassword}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} color="#888" />
                ) : (
                  <Eye size={18} color="#888" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>New Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter new password"
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={(text) => {
                  setNewPassword(text);
                  setPasswordError(null);
                }}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff size={18} color="#888" />
                ) : (
                  <Eye size={18} color="#888" />
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.passwordRequirements}>
              <View style={styles.requirementRow}>
                {passwordValidation.minLength ? (
                  <Check size={12} color="#10B981" />
                ) : (
                  <X size={12} color={newPassword.length > 0 ? "#EF4444" : "#D1D5DB"} />
                )}
                <Text style={[
                  styles.requirementText,
                  passwordValidation.minLength && styles.requirementTextValid,
                  newPassword.length > 0 && !passwordValidation.minLength && styles.requirementTextInvalid,
                ]}>At least 8 characters</Text>
              </View>
              <View style={styles.requirementRow}>
                {passwordValidation.hasUppercase ? (
                  <Check size={12} color="#10B981" />
                ) : (
                  <X size={12} color={newPassword.length > 0 ? "#EF4444" : "#D1D5DB"} />
                )}
                <Text style={[
                  styles.requirementText,
                  passwordValidation.hasUppercase && styles.requirementTextValid,
                  newPassword.length > 0 && !passwordValidation.hasUppercase && styles.requirementTextInvalid,
                ]}>One uppercase letter</Text>
              </View>
              <View style={styles.requirementRow}>
                {(passwordValidation.hasNumber || passwordValidation.hasSpecial) ? (
                  <Check size={12} color="#10B981" />
                ) : (
                  <X size={12} color={newPassword.length > 0 ? "#EF4444" : "#D1D5DB"} />
                )}
                <Text style={[
                  styles.requirementText,
                  (passwordValidation.hasNumber || passwordValidation.hasSpecial) && styles.requirementTextValid,
                  newPassword.length > 0 && !(passwordValidation.hasNumber || passwordValidation.hasSpecial) && styles.requirementTextInvalid,
                ]}>One number or symbol</Text>
              </View>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={[
                  styles.passwordInput,
                  confirmPassword.length > 0 && !passwordValidation.passwordsMatch && styles.inputError,
                ]}
                placeholder="Confirm new password"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setPasswordError(null);
                }}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} color="#888" />
                ) : (
                  <Eye size={18} color="#888" />
                )}
              </TouchableOpacity>
            </View>
            {confirmPassword.length > 0 && !passwordValidation.passwordsMatch && (
              <Text style={styles.fieldError}>Passwords do not match</Text>
            )}
            {confirmPassword.length > 0 && passwordValidation.passwordsMatch && (
              <View style={styles.matchSuccess}>
                <Check size={12} color="#10B981" />
                <Text style={styles.matchSuccessText}>Passwords match</Text>
              </View>
            )}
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

          <TouchableOpacity 
            style={[
              styles.updatePasswordButton,
              !isPasswordValid && styles.updatePasswordButtonDisabled
            ]}
            onPress={handleUpdatePassword}
            disabled={!isPasswordValid || isUpdatingPassword}
          >
            {isUpdatingPassword ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Lock size={16} color="#fff" />
                <Text style={styles.updatePasswordText}>Update Password</Text>
              </>
            )}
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

          <TouchableOpacity 
            style={styles.actionRow}
            onPress={handleDataDownload}
            disabled={dataDownloadMutation.isPending}
          >
            {dataDownloadMutation.isPending ? (
              <ActivityIndicator size={18} color="#333" />
            ) : (
              <Download size={18} color="#333" />
            )}
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Download My Data</Text>
              <Text style={styles.actionDesc}>Export all your travel data (GDPR)</Text>
            </View>
            <ChevronDown size={18} color="#666" style={{ transform: [{ rotate: "-90deg" }] }} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionRow}
            onPress={handleDeactivateAccount}
          >
            <UserX size={18} color="#F59E0B" />
            <View style={styles.actionInfo}>
              <Text style={[styles.actionTitle, { color: "#F59E0B" }]}>Deactivate Account</Text>
              <Text style={styles.actionDesc}>Temporarily deactivate your account</Text>
            </View>
            <ChevronDown size={18} color="#666" style={{ transform: [{ rotate: "-90deg" }] }} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionRow, styles.deleteRow]}
            onPress={handleDeleteAccount}
          >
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
      </KeyboardAvoidingView>

      <Modal
        visible={showDeactivateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeactivateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <UserX size={32} color="#F59E0B" />
            </View>
            <Text style={styles.modalTitle}>Deactivate Account?</Text>
            <Text style={styles.modalDescription}>
              Your account will be temporarily hidden. You can reactivate it anytime by logging back in.
            </Text>
            <View style={styles.modalInfo}>
              <Text style={styles.modalInfoText}>• Your profile will be hidden from other users</Text>
              <Text style={styles.modalInfoText}>• Your data will be preserved</Text>
              <Text style={styles.modalInfoText}>• You can reactivate anytime</Text>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowDeactivateModal(false)}
                disabled={deactivateMutation.isPending}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalDeactivateButton, deactivateMutation.isPending && styles.modalButtonDisabled]}
                onPress={() => deactivateMutation.mutate()}
                disabled={deactivateMutation.isPending}
              >
                {deactivateMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.modalDeactivateText}>Deactivate</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (deletionStep === 'confirm') {
            setShowDeleteModal(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {deletionStep === 'confirm' && (
              <>
                <View style={[styles.modalIconContainer, { backgroundColor: "#FEE2E2" }]}>
                  <AlertTriangle size={32} color="#EF4444" />
                </View>
                <Text style={styles.modalTitle}>Delete Account Forever?</Text>
                <Text style={styles.modalDescription}>
                  This action is permanent and cannot be undone. All your data will be permanently deleted.
                </Text>
                <View style={[styles.modalInfo, { backgroundColor: "#FEF2F2" }]}>
                  <Text style={[styles.modalInfoText, { color: "#991B1B" }]}>⚠️ All trips and itineraries will be deleted</Text>
                  <Text style={[styles.modalInfoText, { color: "#991B1B" }]}>⚠️ Your messages will be removed</Text>
                  <Text style={[styles.modalInfoText, { color: "#991B1B" }]}>⚠️ This cannot be reversed</Text>
                </View>
                <Text style={styles.confirmLabel}>Type "delete my account" to confirm:</Text>
                <TextInput
                  style={styles.confirmInput}
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  placeholder="delete my account"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setShowDeleteModal(false)}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.modalDeleteButton,
                      deleteConfirmText.toLowerCase() !== 'delete my account' && styles.modalButtonDisabled
                    ]}
                    onPress={confirmDeletion}
                    disabled={deleteConfirmText.toLowerCase() !== 'delete my account'}
                  >
                    <Text style={styles.modalDeleteText}>Delete Forever</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            {deletionStep === 'processing' && (
              <View style={styles.processingContainer}>
                <ActivityIndicator size="large" color="#EF4444" />
                <Text style={styles.processingTitle}>Deleting Account...</Text>
                <Text style={styles.processingDesc}>Please wait while we process your request.</Text>
              </View>
            )}
            {deletionStep === 'complete' && (
              <View style={styles.processingContainer}>
                <View style={[styles.modalIconContainer, { backgroundColor: "#ECFDF5" }]}>
                  <Check size={32} color="#10B981" />
                </View>
                <Text style={styles.processingTitle}>Account Deleted</Text>
                <Text style={styles.processingDesc}>Your account has been permanently deleted. Redirecting...</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
    color: "#888",
  },
  requirementTextValid: {
    color: "#10B981",
  },
  requirementTextInvalid: {
    color: "#EF4444",
  },
  passwordInputContainer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    backgroundColor: "#FAFAFA",
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1A1A1A",
  },
  eyeButton: {
    padding: 12,
  },
  inputError: {
    borderColor: "#EF4444",
  },
  fieldError: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
  },
  matchSuccess: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 4,
    marginTop: 4,
  },
  matchSuccessText: {
    fontSize: 12,
    color: "#10B981",
  },
  errorBanner: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    backgroundColor: "#FEF2F2",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  errorBannerText: {
    fontSize: 13,
    color: "#EF4444",
    flex: 1,
  },
  updatePasswordButtonDisabled: {
    backgroundColor: "#D1D5DB",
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    textAlign: "center" as const,
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center" as const,
    lineHeight: 20,
    marginBottom: 16,
  },
  modalInfo: {
    backgroundColor: "#FFFBEB",
    padding: 12,
    borderRadius: 10,
    width: "100%",
    marginBottom: 16,
  },
  modalInfoText: {
    fontSize: 13,
    color: "#92400E",
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: "row" as const,
    gap: 12,
    width: "100%",
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center" as const,
  },
  modalCancelText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "600" as const,
  },
  modalDeactivateButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#F59E0B",
    alignItems: "center" as const,
  },
  modalDeactivateText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600" as const,
  },
  modalDeleteButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#EF4444",
    alignItems: "center" as const,
  },
  modalDeleteText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "600" as const,
  },
  modalButtonDisabled: {
    opacity: 0.5,
  },
  confirmLabel: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
    alignSelf: "flex-start" as const,
  },
  confirmInput: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 16,
    backgroundColor: "#FAFAFA",
  },
  processingContainer: {
    alignItems: "center" as const,
    paddingVertical: 20,
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#1A1A1A",
    marginTop: 16,
    marginBottom: 8,
  },
  processingDesc: {
    fontSize: 14,
    color: "#666",
    textAlign: "center" as const,
  },
});
