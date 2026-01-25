import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreVertical,
  Camera,
  Calendar,
  DollarSign,
  MapPin,
  Building,
  UserPlus,
  MoreHorizontal,
} from 'lucide-react-native';

interface Member {
  id: string;
  name: string;
  username: string;
  avatar: string;
  role: string;
  tags: string[];
  isOnline?: boolean;
}

const GROUP_INFO = {
  id: 'tokyo-adventure',
  name: 'Tokyo Adventure Squad',
  memberCount: 5,
  createdDate: 'Created March 15, 2024',
  coverImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=400&fit=crop',
  description: 'Planning an epic adventure through Tokyo! From hidden ramen spots to traditional temples, night markets to cherry blossoms. Let\'s explore the perfect blend of modern and traditional Japan together! 🍜🏯🌸',
  tags: ['Adventure', 'Culture', 'Food', 'Photography'],
  tripDetails: {
    dates: 'April 15 - April 22, 2024',
    budget: '$1,500 - $2,000 per person',
    destination: 'Tokyo, Japan',
    accommodation: 'Shibuya Hotel • Ryokan',
  },
};

const MEMBERS: Member[] = [
  {
    id: '1',
    name: 'Alex Chen',
    username: '@alexchen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    role: 'Group Admin',
    tags: ['Trip Leader', 'Foodie'],
    isOnline: true,
  },
  {
    id: '2',
    name: 'Emma Rodriguez',
    username: '@emmarodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    role: 'Member',
    tags: ['Photography'],
    isOnline: true,
  },
  {
    id: '3',
    name: 'David Park',
    username: '@davidpark',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    role: 'Member',
    tags: ['Culture'],
    isOnline: false,
  },
  {
    id: '4',
    name: 'Sophie Laurent',
    username: '@sophielaurent',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    role: 'Member',
    tags: ['Adventure'],
    isOnline: false,
  },
  {
    id: 'me',
    name: 'You',
    username: '@you',
    avatar: '',
    role: 'Member',
    tags: [],
    isOnline: true,
  },
];

export default function GroupInfoScreen() {
  const router = useRouter();
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const renderTripDetailItem = (
    icon: React.ReactNode,
    label: string,
    value: string,
    color: string
  ) => (
    <View style={styles.tripDetailItem}>
      <View style={[styles.tripDetailIcon, { backgroundColor: `${color}15` }]}>
        {icon}
      </View>
      <View style={styles.tripDetailContent}>
        <Text style={styles.tripDetailLabel}>{label}</Text>
        <Text style={styles.tripDetailValue}>{value}</Text>
      </View>
    </View>
  );

  const renderMember = (member: Member) => {
    const isMe = member.id === 'me';

    return (
      <View key={member.id} style={styles.memberCard}>
        <View style={styles.memberMain}>
          {isMe ? (
            <View style={styles.youAvatar}>
              <Text style={styles.youAvatarText}>You</Text>
            </View>
          ) : (
            <View style={styles.memberAvatarContainer}>
              <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
              {member.isOnline && <View style={styles.onlineIndicator} />}
            </View>
          )}

          <View style={styles.memberInfo}>
            <View style={styles.memberNameRow}>
              <Text style={styles.memberName}>{member.name}</Text>
              {member.role === 'Group Admin' && (
                <View style={styles.adminBadge}>
                  <Text style={styles.adminBadgeText}>Admin</Text>
                </View>
              )}
            </View>
            <Text style={styles.memberRole}>
              {member.role} • {member.username}
            </Text>
            {member.tags.length > 0 && (
              <View style={styles.memberTags}>
                {member.tags.map((tag, index) => (
                  <View key={index} style={styles.memberTag}>
                    <Text style={styles.memberTagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {!isMe && (
            <TouchableOpacity
              style={styles.memberMoreButton}
              onPress={() =>
                setExpandedMemberId(
                  expandedMemberId === member.id ? null : member.id
                )
              }
            >
              <MoreHorizontal size={20} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1A1A2E" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Group Info</Text>
          <Text style={styles.headerSubtitle}>Manage group settings and members</Text>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MoreVertical size={24} color="#1A1A2E" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.coverContainer}>
          <ImageBackground
            source={{ uri: GROUP_INFO.coverImage }}
            style={styles.coverImage}
            imageStyle={styles.coverImageStyle}
          >
            <View style={styles.coverOverlay} />
            <TouchableOpacity style={styles.cameraButton}>
              <Camera size={18} color="#fff" />
            </TouchableOpacity>
          </ImageBackground>

          <View style={styles.groupAvatarContainer}>
            <View style={styles.groupAvatar}>
              <Text style={styles.groupAvatarText}>{GROUP_INFO.memberCount}</Text>
            </View>
          </View>
        </View>

        <View style={styles.groupInfoSection}>
          <Text style={styles.groupName}>{GROUP_INFO.name}</Text>
          <Text style={styles.groupMeta}>
            {GROUP_INFO.memberCount} members • {GROUP_INFO.createdDate}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>{GROUP_INFO.description}</Text>
          <View style={styles.groupTags}>
            {GROUP_INFO.tags.map((tag, index) => (
              <View key={index} style={styles.groupTag}>
                <Text style={styles.groupTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Details</Text>
          <View style={styles.tripDetailsGrid}>
            {renderTripDetailItem(
              <Calendar size={18} color="#6C5CE7" />,
              'Dates',
              GROUP_INFO.tripDetails.dates,
              '#6C5CE7'
            )}
            {renderTripDetailItem(
              <DollarSign size={18} color="#00B894" />,
              'Budget',
              GROUP_INFO.tripDetails.budget,
              '#00B894'
            )}
            {renderTripDetailItem(
              <MapPin size={18} color="#E17055" />,
              'Destination',
              GROUP_INFO.tripDetails.destination,
              '#E17055'
            )}
            {renderTripDetailItem(
              <Building size={18} color="#0984E3" />,
              'Accommodation',
              GROUP_INFO.tripDetails.accommodation,
              '#0984E3'
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Members ({GROUP_INFO.memberCount})</Text>
            <TouchableOpacity style={styles.addMemberButton}>
              <UserPlus size={16} color="#fff" />
              <Text style={styles.addMemberButtonText}>Add Member</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.membersList}>
            {MEMBERS.map(renderMember)}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  moreButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  coverContainer: {
    position: 'relative',
    marginBottom: 50,
  },
  coverImage: {
    height: 180,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  coverImageStyle: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  cameraButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupAvatarContainer: {
    position: 'absolute',
    bottom: -40,
    left: 20,
  },
  groupAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  groupAvatarText: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#fff',
  },
  groupInfoSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  groupName: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1A1A2E',
    marginBottom: 4,
  },
  groupMeta: {
    fontSize: 14,
    color: '#8E8E93',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 15,
    color: '#4A4A4A',
    lineHeight: 22,
    marginBottom: 16,
  },
  groupTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  groupTag: {
    backgroundColor: '#F0EDFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0DBFF',
  },
  groupTagText: {
    fontSize: 13,
    color: '#6C5CE7',
    fontWeight: '500' as const,
  },
  tripDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tripDetailItem: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tripDetailIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripDetailContent: {
    flex: 1,
  },
  tripDetailLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 2,
  },
  tripDetailValue: {
    fontSize: 14,
    color: '#1A1A2E',
    fontWeight: '500' as const,
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00B894',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  addMemberButtonText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600' as const,
  },
  membersList: {
    gap: 12,
  },
  memberCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
  },
  memberMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  memberAvatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  youAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  youAvatarText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00B894',
    borderWidth: 2,
    borderColor: '#F8F9FA',
  },
  memberInfo: {
    flex: 1,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  adminBadge: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  adminBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600' as const,
  },
  memberRole: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 6,
  },
  memberTags: {
    flexDirection: 'row',
    gap: 6,
  },
  memberTag: {
    backgroundColor: '#E8F5F1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  memberTagText: {
    fontSize: 11,
    color: '#00B894',
    fontWeight: '500' as const,
  },
  memberMoreButton: {
    padding: 4,
  },
  bottomPadding: {
    height: 40,
  },
});
