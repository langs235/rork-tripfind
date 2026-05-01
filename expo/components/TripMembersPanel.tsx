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
import { useColors, SPACING, RADIUS } from '@/constants/design';

interface TripMembersPanelProps {
  members: TripMember[];
  privacy: TripPrivacySettings;
  isOwner: boolean;
  onAddMember: (member: TripMember) => void;
  onUpdateRole: (memberId: string, role: TripMemberRole) => void;
  onRemoveMember: (memberId: string) => void;
  onUpdatePrivacy: (privacy: Partial<TripPrivacySettings>) => void;
}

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
  const colors = useColors();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');

  const ROLE_CONFIG: Record<TripMemberRole, { label: string; icon: typeof Crown; color: string; bg: string }> = {
    owner: { label: 'Owner', icon: Crown, color: colors.warning, bg: colors.warning + '22' },
    collaborator: { label: 'Collaborator', icon: Shield, color: colors.accent, bg: colors.accent + '22' },
    viewer: { label: 'View Only', icon: Eye, color: colors.textSecondary, bg: colors.surfaceRaised },
  };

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
          <Text style={[styles.title, { color: colors.textPrimary }]}>Trip Members</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {members.length} member{members.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {isOwner && (
          <TouchableOpacity
            style={[styles.inviteButton, { borderColor: colors.accent }]}
            onPress={() => setShowInviteModal(true)}
            activeOpacity={0.8}
            testID="invite-member-btn"
          >
            <UserPlus size={16} color={colors.accent} />
            <Text style={[styles.inviteText, { color: colors.accent }]}>Invite</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.membersList}>
        {members.map((member) => {
          const roleConfig = ROLE_CONFIG[member.role];
          const RoleIcon = roleConfig.icon;
          return (
            <View key={member.id} style={[styles.memberRow, { borderBottomColor: colors.border }]}>
              <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: colors.textPrimary }]}>{member.name}</Text>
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
                  <MoreHorizontal size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      {isOwner && (
        <View style={[styles.privacySection, { borderTopColor: colors.border }]}>
          <Text style={[styles.privacySectionTitle, { color: colors.textPrimary }]}>Privacy & Permissions</Text>
          <View style={styles.privacyOption}>
            <View style={styles.privacyOptionInfo}>
              <Text style={[styles.privacyOptionLabel, { color: colors.textPrimary }]}>Trip Visibility</Text>
              <Text style={[styles.privacyOptionDesc, { color: colors.accent }]}>
                {PRIVACY_OPTIONS.find(p => p.value === privacy.visibility)?.label ?? 'Private'}
              </Text>
            </View>
          </View>
          {[
            { key: 'allowUploads' as const, label: 'Allow uploads', desc: 'Members can add photos', val: privacy.allowUploads },
            { key: 'allowDownloads' as const, label: 'Allow downloads', desc: 'Members can save photos', val: privacy.allowDownloads },
            { key: 'allowClone' as const, label: 'Allow cloning', desc: 'Others can copy this trip', val: privacy.allowClone },
            { key: 'showPhotosInPublic' as const, label: 'Show photos publicly', desc: 'Include album in shared link', val: privacy.showPhotosInPublic },
          ].map((toggle) => (
            <View key={toggle.key} style={[styles.privacyToggle, { borderBottomColor: colors.border }]}>
              <View style={styles.privacyToggleInfo}>
                <Text style={[styles.privacyToggleLabel, { color: colors.textPrimary }]}>{toggle.label}</Text>
                <Text style={[styles.privacyToggleDesc, { color: colors.textMuted }]}>{toggle.desc}</Text>
              </View>
              <Switch
                value={toggle.val}
                onValueChange={(val) => onUpdatePrivacy({ [toggle.key]: val })}
                trackColor={{ false: colors.border, true: colors.accent + '80' }}
                thumbColor={toggle.val ? colors.accent : colors.surface}
              />
            </View>
          ))}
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
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Invite Member</Text>
              <TouchableOpacity style={[styles.modalClose, { backgroundColor: colors.surfaceRaised }]} onPress={() => setShowInviteModal(false)}>
                <X size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textSecondary }]}>Enter their email to send an invite.</Text>
            <TextInput
              style={[styles.modalInput, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.surfaceRaised }]}
              placeholder="friend@example.com"
              placeholderTextColor={colors.textMuted}
              value={inviteEmail}
              onChangeText={setInviteEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
            />
            <TouchableOpacity
              style={[styles.modalSubmit, { backgroundColor: colors.accent }, !inviteEmail.trim() && styles.modalSubmitDisabled]}
              onPress={handleInvite}
              activeOpacity={inviteEmail.trim() ? 0.8 : 1}
            >
              <UserPlus size={18} color={colors.textPrimary} />
              <Text style={[styles.modalSubmitText, { color: colors.textPrimary }]}>Send Invite</Text>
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
          <TouchableOpacity activeOpacity={1} style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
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
                    style={[styles.roleOption, isSelected && { backgroundColor: colors.surfaceRaised, borderRadius: RADIUS.medium - 2, paddingHorizontal: SPACING.md }]}
                    onPress={() => showRoleModal && handleRoleChange(showRoleModal, role)}
                  >
                    <View style={[styles.roleOptionIcon, { backgroundColor: config.bg }]}>
                      <RIcon size={16} color={config.color} />
                    </View>
                    <View style={styles.roleOptionInfo}>
                      <Text style={[styles.roleOptionLabel, { color: colors.textPrimary }]}>{config.label}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
              <View style={[styles.roleDivider, { backgroundColor: colors.border }]} />
              <TouchableOpacity
                style={styles.roleOption}
                onPress={() => {
                  if (showRoleModal && selectedMemberForRole) {
                    handleRemove(showRoleModal, selectedMemberForRole.name);
                    setShowRoleModal(null);
                  }
                }}
              >
                <View style={[styles.roleOptionIcon, { backgroundColor: colors.danger + '22' }]}>
                  <Trash2 size={16} color={colors.danger} />
                </View>
                <Text style={[styles.roleOptionLabel, { color: colors.danger }]}>Remove from trip</Text>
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
    paddingBottom: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: RADIUS.medium - 2,
    borderWidth: 1,
  },
  inviteText: {
    fontSize: 13,
    fontWeight: '600',
  },
  membersList: {
    paddingHorizontal: SPACING.xl,
    gap: 4,
    marginBottom: SPACING.xl,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  memberInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  memberAction: {
    padding: SPACING.sm,
  },
  privacySection: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
  },
  privacySectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.lg,
    letterSpacing: -0.2,
  },
  privacyOption: {
    marginBottom: SPACING.md,
  },
  privacyOptionInfo: {},
  privacyOptionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  privacyOptionDesc: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  privacyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  privacyToggleInfo: {
    flex: 1,
    marginRight: SPACING.lg,
  },
  privacyToggleLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  privacyToggleDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: RADIUS.large + 8,
    borderTopRightRadius: RADIUS.large + 8,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.huge - 8,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHint: {
    fontSize: 14,
    marginBottom: SPACING.lg,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: RADIUS.medium,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: SPACING.lg,
  },
  modalSubmit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.medium,
    paddingVertical: SPACING.lg,
  },
  modalSubmitDisabled: {
    opacity: 0.45,
  },
  modalSubmitText: {
    fontSize: 16,
    fontWeight: '600',
  },
  roleOptions: {
    gap: 4,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: 4,
  },
  roleOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.medium - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionInfo: {
    flex: 1,
  },
  roleOptionLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  roleDivider: {
    height: 1,
    marginVertical: 4,
  },
});
