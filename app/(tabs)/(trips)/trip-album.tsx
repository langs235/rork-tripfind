import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import SharedAlbum from '@/components/SharedAlbum';
import TripMembersPanel from '@/components/TripMembersPanel';
import { useTripCollaboration } from '@/contexts/TripCollaborationContext';
import type { TripPhoto, TripMember, TripPrivacySettings } from '@/types/album';

export default function TripAlbumScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const {
    getTripById,
    addPhoto,
    removePhoto,
    addMember,
    updateMemberRole,
    removeMember,
    updatePrivacy,
    canUpload: checkCanUpload,
    canDownload: checkCanDownload,
    canManageMembers: checkCanManage,
  } = useTripCollaboration();

  const resolvedId = tripId ?? '1';
  const trip = getTripById(resolvedId);
  const userCanUpload = checkCanUpload(resolvedId);
  const userCanDownload = checkCanDownload(resolvedId);
  const isOwner = checkCanManage(resolvedId);

  const handleAddPhoto = useCallback((photo: TripPhoto) => {
    addPhoto(resolvedId, photo);
  }, [resolvedId, addPhoto]);

  const handleRemovePhoto = useCallback((photoId: string) => {
    removePhoto(resolvedId, photoId);
  }, [resolvedId, removePhoto]);

  const handleAddMember = useCallback((member: TripMember) => {
    addMember(resolvedId, member);
  }, [resolvedId, addMember]);

  const handleUpdateRole = useCallback((memberId: string, role: 'owner' | 'collaborator' | 'viewer') => {
    updateMemberRole(resolvedId, memberId, role);
  }, [resolvedId, updateMemberRole]);

  const handleRemoveMember = useCallback((memberId: string) => {
    removeMember(resolvedId, memberId);
  }, [resolvedId, removeMember]);

  const handleUpdatePrivacy = useCallback((privacyUpdate: Partial<TripPrivacySettings>) => {
    updatePrivacy(resolvedId, privacyUpdate);
  }, [resolvedId, updatePrivacy]);

  if (!trip) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Trip Album' }} />
        <View style={styles.emptyFull}>
          <Text style={styles.emptyText}>Trip not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: `${trip.title} Album` }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <SharedAlbum
            photos={trip.photos}
            canUpload={userCanUpload}
            canDownload={userCanDownload}
            onAddPhoto={handleAddPhoto}
            onRemovePhoto={handleRemovePhoto}
            tripId={resolvedId}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <TripMembersPanel
            members={trip.members}
            privacy={trip.privacy}
            isOwner={isOwner}
            onAddMember={handleAddMember}
            onUpdateRole={handleUpdateRole}
            onRemoveMember={handleRemoveMember}
            onUpdatePrivacy={handleUpdatePrivacy}
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  section: {
    paddingTop: 20,
  },
  divider: {
    height: 8,
    backgroundColor: '#F8FAFC',
    marginTop: 8,
  },
  emptyFull: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
});
