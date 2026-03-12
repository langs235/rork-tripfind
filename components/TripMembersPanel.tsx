import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
  Platform,
  Switch,
} from 'react-native';
import {
  UserPlus,
  Crown,
  Shield,
  Eye,
  X,
  MoreHorizontal,
  Trash2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import type { TripMember, TripMemberRole, TripPrivacySettings } from '@/types/album';

interface TripMembersPanelProps {
  members: TripMember[];
  privacy: TripPrivacySettings;
  isOwner: boolean;
  onAddMember: (member: TripMember) => void;
  onUpdateRole: (memberId: string, role: TripMemberRole) => void;
  onRemoveMember: (memberId: string) => void;
  onUpdatePrivacy: (privacy: Partial<TripPrivacySettings>) => void;
}

const ROLE_CONFIG: Record<TripMemberRole, { label: string; icon: typeof Crown; color: string; bg: string }> = {
  owner: { label: 'Owner', icon: Crown, color: '#F59E0B', bg: '#FEF3C7' },
  collaborator: { label: 'Collaborator', icon: Shield, color: '#3B82F6', bg: '#DBEAFE' },
  viewer: { label: 'View Only', icon: Eye, color: '#6B7280', bg: '#F3F4F6' },
};

const PRIVACY_OPTIONS = [
  { value: 'private' as const, label: 'Private', desc: 'Only members can access' },
  { value: 'link_view' as const, label: 'Anyone with link can view', desc: 'Shareable read-only link' },
  { value: 'link_clone' as const, label: 'Anyone with link can clone', desc: 'Others can copy this trip' },
  { value: 'members_only' as const, label: 'Members only for uploads', desc: 'Only members can add photos' },
];

export default function TripMembersPanel({
  members,
  privacy,
  isOwner,
  onAddMember,
  onUpdateRole,
  onRemoveMember,
  onUpdatePrivacy,
}: TripMembersPanelProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');

  const handleInvite = useCallback(() => {
    if (!inviteEmail.trim()) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const newMember: TripMember = {
      id: `m_${Date.now()}`,
      userId: `u_${Date.now()}`,
      name: inviteEmail.split('@')[0] ?? 'Guest',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(inviteEmail)}&background=7C5AE2&color=fff`,
      role: 'collaborator',
      joinedAt: new Date().toISOString(),
      canUpload: true,
      canDownload: true,
    };
    onAddMember(newMember);
    setInviteEmail('');
    setShowInviteModal(false);
    Alert.alert('Invited', `Invitation sent to ${inviteEmail}`);
    console.log('[Members] Invited:', inviteEmail);
  }, [inviteEmail, onAddMember]);

  const handleRoleChange = useCallback((memberId: string, role: TripMemberRole) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onUpdateRole(memberId, role);
    setShowRoleModal(null);
    console.log('[Members] Role updated:', memberId, role);
  }, [onUpdateRole]);

  const handleRemove = useCallback((memberId: string, memberName: string) => {
    Alert.alert('Remove Member', `Remove ${memberName} from this trip?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          onRemoveMember(memberId);
          console.log('[Members] Removed:', memberId);
        },
      },
    ]);
  }, [onRemoveMember]);

  const selectedMemberForRole = members.find(m => m.id === showRoleModal);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Trip Members</Text>
          <Text style={styles.subtitle}>{members.length} member{members.length !== 1 ? 's' : ''}</Text>
        </View>
        {isOwner && (
          <TouchableOpacity
            style={styles.inviteButton}
            onPress={() => setShowInviteModal(true)}
            activeOpacity={0.8}
            testID="invite-member-btn"
          >
            <UserPlus size={16} color="#7C5AE2" />
            <Text style={styles.inviteText}>Invite</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.membersList}>
        {members.map((member) => {
          const roleConfig = ROLE_CONFIG[member.role];
          const RoleIcon = roleConfig.icon;
          return (
            <View key={member.id} style={styles.memberRow}>
              <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                <View style={[styles.roleBadge, { backgroundColor: roleConfig.bg }]}>
                  <RoleIcon size={10} color={roleConfig.color} />
                  <Text style={[styles.roleText, { color: roleConfig.color }]}>{roleConfig.label}</Text>
                </View>
              </View>
              {isOwner && member.role !== 'owner' && (
                <TouchableOpacity
                  style={styles.memberAction}
                  onPress={() => setShowRoleModal(member.id)}
                >
                  <MoreHorizontal size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      {isOwner && (
        <View style={styles.privacySection}>
          <Text style={styles.privacySectionTitle}>Privacy & Permissions</Text>
          <View style={styles.privacyOption}>
            <View style={styles.privacyOptionInfo}>
              <Text style={styles.privacyOptionLabel}>Trip Visibility</Text>
              <Text style={styles.privacyOptionDesc}>
                {PRIVACY_OPTIONS.find(p => p.value === privacy.visibility)?.label ?? 'Private'}
              </Text>
            </View>
          </View>
          <View style={styles.privacyToggle}>
            <View style={styles.privacyToggleInfo}>
              <Text style={styles.privacyToggleLabel}>Allow uploads</Text>
              <Text style={styles.privacyToggleDesc}>Members can add photos</Text>
            </View>
            <Switch
              value={privacy.allowUploads}
              onValueChange={(val) => onUpdatePrivacy({ allowUploads: val })}
              trackColor={{ false: '#E5E7EB', true: '#C4B5FD' }}
              thumbColor={privacy.allowUploads ? '#7C5AE2' : '#fff'}
            />
          </View>
          <View style={styles.privacyToggle}>
            <View style={styles.privacyToggleInfo}>
              <Text style={styles.privacyToggleLabel}>Allow downloads</Text>
              <Text style={styles.privacyToggleDesc}>Members can save photos</Text>
            </View>
            <Switch
              value={privacy.allowDownloads}
              onValueChange={(val) => onUpdatePrivacy({ allowDownloads: val })}
              trackColor={{ false: '#E5E7EB', true: '#C4B5FD' }}
              thumbColor={privacy.allowDownloads ? '#7C5AE2' : '#fff'}
            />
          </View>
          <View style={styles.privacyToggle}>
            <View style={styles.privacyToggleInfo}>
              <Text style={styles.privacyToggleLabel}>Allow cloning</Text>
              <Text style={styles.privacyToggleDesc}>Others can copy this trip</Text>
            </View>
            <Switch
              value={privacy.allowClone}
              onValueChange={(val) => onUpdatePrivacy({ allowClone: val })}
              trackColor={{ false: '#E5E7EB', true: '#C4B5FD' }}
              thumbColor={privacy.allowClone ? '#7C5AE2' : '#fff'}
            />
          </View>
          <View style={styles.privacyToggle}>
            <View style={styles.privacyToggleInfo}>
              <Text style={styles.privacyToggleLabel}>Show photos publicly</Text>
              <Text style={styles.privacyToggleDesc}>Include album in shared link</Text>
            </View>
            <Switch
              value={privacy.showPhotosInPublic}
              onValueChange={(val) => onUpdatePrivacy({ showPhotosInPublic: val })}
              trackColor={{ false: '#E5E7EB', true: '#C4B5FD' }}
              thumbColor={privacy.showPhotosInPublic ? '#7C5AE2' : '#fff'}
            />
          </View>
        </View>
      )}

      <Modal
        visible={showInviteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowInviteModal(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Invite Member</Text>
              <TouchableOpacity style={styles.modalClose} onPress={() => setShowInviteModal(false)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalHint}>Enter their email to send an invite.</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="friend@example.com"
              placeholderTextColor="#9CA3AF"
              value={inviteEmail}
              onChangeText={setInviteEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
            />
            <TouchableOpacity
              style={[styles.modalSubmit, !inviteEmail.trim() && styles.modalSubmitDisabled]}
              onPress={handleInvite}
              activeOpacity={inviteEmail.trim() ? 0.8 : 1}
            >
              <UserPlus size={18} color="#fff" />
              <Text style={styles.modalSubmitText}>Send Invite</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={showRoleModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRoleModal(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowRoleModal(null)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {selectedMemberForRole?.name ?? 'Member'}
            </Text>
            <View style={styles.roleOptions}>
              {(['collaborator', 'viewer'] as TripMemberRole[]).map((role) => {
                const config = ROLE_CONFIG[role];
                const RIcon = config.icon;
                const isSelected = selectedMemberForRole?.role === role;
                return (
                  <TouchableOpacity
                    key={role}
                    style={[styles.roleOption, isSelected && styles.roleOptionSelected]}
                    onPress={() => showRoleModal && handleRoleChange(showRoleModal, role)}
                  >
                    <View style={[styles.roleOptionIcon, { backgroundColor: config.bg }]}>
                      <RIcon size={16} color={config.color} />
                    </View>
                    <View style={styles.roleOptionInfo}>
                      <Text style={styles.roleOptionLabel}>{config.label}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
              <View style={styles.roleDivider} />
              <TouchableOpacity
                style={styles.roleOption}
                onPress={() => {
                  if (showRoleModal && selectedMemberForRole) {
                    handleRemove(showRoleModal, selectedMemberForRole.name);
                    setShowRoleModal(null);
                  }
                }}
              >
                <View style={[styles.roleOptionIcon, { backgroundColor: '#FEE2E2' }]}>
                  <Trash2 size={16} color="#EF4444" />
                </View>
                <Text style={[styles.roleOptionLabel, { color: '#EF4444' }]}>Remove from trip</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#7C5AE2',
  },
  inviteText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C5AE2',
  },
  membersList: {
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 20,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  memberAction: {
    padding: 8,
  },
  privacySection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  privacySectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  privacyOption: {
    marginBottom: 12,
  },
  privacyOptionInfo: {},
  privacyOptionLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#1F2937',
  },
  privacyOptionDesc: {
    fontSize: 13,
    color: '#7C5AE2',
    fontWeight: '500' as const,
    marginTop: 2,
  },
  privacyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  privacyToggleInfo: {
    flex: 1,
    marginRight: 16,
  },
  privacyToggleLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#1F2937',
  },
  privacyToggleDesc: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 8,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHint: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
    marginBottom: 16,
  },
  modalSubmit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7C5AE2',
    borderRadius: 12,
    paddingVertical: 16,
  },
  modalSubmitDisabled: {
    opacity: 0.45,
  },
  modalSubmitText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  roleOptions: {
    gap: 4,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  roleOptionSelected: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  roleOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionInfo: {
    flex: 1,
  },
  roleOptionLabel: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#1F2937',
  },
  roleDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4,
  },
});
