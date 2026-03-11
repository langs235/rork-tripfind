import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Switch,
  Alert,
  Share,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import {
  ChevronLeft,
  ChevronDown,
  Eye,
  Instagram,
  Facebook,
  Twitter,
  MessageCircle,
  Copy,
  Link,
  Send,
  QrCode,
  Download,
  Share2,
  Users,

} from "lucide-react-native";

interface SuggestedFriend {
  id: string;
  name: string;
  avatar: string;
  match: number;
  interests: string;
  status: "invite" | "invited";
}

interface TripMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
  status: "organizer" | "confirmed" | "pending";
  joinedDate?: string;
}

const SUGGESTED_FRIENDS: SuggestedFriend[] = [
  {
    id: "1",
    name: "Emma Watson",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    match: 89,
    interests: "Loves culture & photography",
    status: "invite",
  },
  {
    id: "2",
    name: "James Liu",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    match: 82,
    interests: "Food enthusiast & explorer",
    status: "invite",
  },
  {
    id: "3",
    name: "Sofia Garcia",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    match: 76,
    interests: "Adventure seeker",
    status: "invited",
  },
];

const TRIP_MEMBERS: TripMember[] = [
  {
    id: "1",
    name: "Sarah Chen (You)",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
    role: "Trip Organizer",
    status: "organizer",
  },
  {
    id: "2",
    name: "Mike Rodriguez",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    role: "Joined 3 days ago",
    status: "confirmed",
  },
  {
    id: "3",
    name: "Alex Kim",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    role: "Invited yesterday",
    status: "pending",
  },
];

export default function InviteCollaborationScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const [autoApprove, setAutoApprove] = useState(true);
  const [tripVisibility, _setTripVisibility] = useState("Friends only");
  const [sendReminders, setSendReminders] = useState(false);
  const [suggestedFriends, setSuggestedFriends] = useState(SUGGESTED_FRIENDS);

  const shareableLink = "tripfind.com/trip/tokyo-adventure-abc1";

  const handleCopyLink = useCallback(async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Copied!', 'Trip link copied to clipboard');
    console.log('Link copied:', shareableLink);
  }, [shareableLink]);

  const handleSocialShare = useCallback(async (platform: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', `Sharing to ${platform} - link copied!`);
      } else {
        await Share.share({
          title: 'Tokyo Adventure - TripFind',
          message: `Check out my trip to Tokyo on TripFind! ${shareableLink}`,
        });
      }
    } catch {
      console.log('Share error');
    }
  }, [shareableLink]);

  const handleSendInvitations = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter at least one email or phone number');
      return;
    }
    Alert.alert('Invitations Sent!', `Invitations sent to: ${email}`);
    setEmail('');
    setPersonalMessage('');
    console.log('Invitations sent to:', email);
  }, [email]);

  const handleQRDownload = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Download QR', 'QR code saved to your photos!');
    console.log('QR code downloaded');
  }, []);

  const handleQRShare = useCallback(async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'QR code sharing link copied!');
      } else {
        await Share.share({
          title: 'Tokyo Adventure QR Code',
          message: `Scan this QR code to join my trip! ${shareableLink}`,
        });
      }
    } catch {
      console.log('QR share error');
    }
  }, [shareableLink]);

  const handlePreview = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Preview', 'This is how your trip invitation will look to invitees.');
  }, []);

  const handleSaveDraft = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Draft Saved', 'Your invitation draft has been saved.');
    console.log('Draft saved');
  }, []);

  const handleSendAll = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('All Sent!', 'All invitations have been sent successfully.');
    console.log('All invitations sent');
  }, []);

  const handleInviteFriend = (friendId: string) => {
    setSuggestedFriends((prev) =>
      prev.map((f) => (f.id === friendId ? { ...f, status: "invited" as const } : f))
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "organizer":
        return "#3B82F6";
      case "confirmed":
        return "#10B981";
      case "pending":
        return "#F59E0B";
      default:
        return "#6B7280";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "organizer":
        return "#EFF6FF";
      case "confirmed":
        return "#ECFDF5";
      case "pending":
        return "#FFFBEB";
      default:
        return "#F3F4F6";
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <ChevronLeft size={20} color="#6B7280" />
            </TouchableOpacity>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>Invite Friends</Text>
              <Text style={styles.headerSubtitle}>
                Share your trip and get friends excited to join
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.previewBtn} onPress={handlePreview}>
            <Eye size={16} color="#6B7280" />
            <Text style={styles.previewBtnText}>Preview</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.helpBtn}>
            <Text style={styles.helpBtnText}>?</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.tripCard}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400" }}
            style={styles.tripImage}
          />
          <View style={styles.tripInfo}>
            <View style={styles.tripHeader}>
              <View>
                <Text style={styles.tripTitle}>Tokyo Adventure</Text>
                <Text style={styles.tripMeta}>
                  March 15-22, 2024 • 7 days
                </Text>
                <Text style={styles.tripDetails}>
                  $2,400 per person • 3 members so far
                </Text>
              </View>
              <View style={styles.matchBadge}>
                <Text style={styles.matchPercent}>92%</Text>
                <Text style={styles.matchLabel}>Trip match score</Text>
              </View>
            </View>
            <View style={styles.tripTags}>
              <View style={styles.tripTag}>
                <Text style={styles.tripTagText}>Culture</Text>
              </View>
              <View style={styles.tripTag}>
                <Text style={styles.tripTagText}>Food</Text>
              </View>
              <View style={styles.tripTag}>
                <Text style={styles.tripTagText}>Photography</Text>
              </View>
            </View>
            <Text style={styles.tripDescription}>
              Explore Tokyo's blend of ancient temples, modern districts, incredible food scene, and cherry blossom viewing. Perfect mix of culture, adventure, and unforgettable experiences...
            </Text>
            <Text style={styles.matchNote}>Based on group preferences</Text>
          </View>
        </View>

        <View style={styles.sectionsRow}>
          <View style={styles.leftColumn}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Share on Social Media</Text>
              <Text style={styles.cardSubtitle}>
                Let your followers know about your amazing trip plans
              </Text>
              <View style={styles.socialButtons}>
                <TouchableOpacity style={[styles.socialBtn, styles.instagramBtn]} onPress={() => handleSocialShare('Instagram')}>
                  <Instagram size={18} color="#fff" />
                  <Text style={styles.socialBtnText}>Instagram Story</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.socialBtn, styles.facebookBtn]} onPress={() => handleSocialShare('Facebook')}>
                  <Facebook size={18} color="#fff" />
                  <Text style={styles.socialBtnText}>Facebook</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.socialButtons}>
                <TouchableOpacity style={[styles.socialBtn, styles.twitterBtn]} onPress={() => handleSocialShare('Twitter')}>
                  <Twitter size={18} color="#fff" />
                  <Text style={styles.socialBtnText}>Twitter</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.socialBtn, styles.whatsappBtn]} onPress={() => handleSocialShare('WhatsApp')}>
                  <MessageCircle size={18} color="#fff" />
                  <Text style={styles.socialBtnText}>WhatsApp</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.shareableLinkSection}>
                <Text style={styles.shareableLinkLabel}>Shareable Link</Text>
                <View style={styles.linkRow}>
                  <View style={styles.linkInput}>
                    <Link size={14} color="#9CA3AF" />
                    <Text style={styles.linkText}>{shareableLink}</Text>
                  </View>
                  <TouchableOpacity style={styles.copyBtn} onPress={handleCopyLink}>
                    <Copy size={16} color="#3B82F6" />
                    <Text style={styles.copyBtnText}>Copy Link</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Send Direct Invites</Text>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email addresses or phone numbers</Text>
                <View style={styles.emailInputRow}>
                  <TextInput
                    style={styles.emailInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter email or phone, separated by commas"
                    placeholderTextColor="#9CA3AF"
                  />
                  <TouchableOpacity style={styles.addBtn} onPress={handleSendInvitations}>
                    <Send size={16} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Personal message (optional)</Text>
                <TextInput
                  style={styles.messageInput}
                  value={personalMessage}
                  onChangeText={setPersonalMessage}
                  placeholder="Add a personal touch to your invitation..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                />
              </View>
              <TouchableOpacity style={styles.sendInvitationsBtn} onPress={handleSendInvitations}>
                <Send size={16} color="#fff" />
                <Text style={styles.sendInvitationsText}>Send Invitations</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>QR Code Sharing</Text>
              <Text style={styles.cardSubtitle}>
                Share this QR code in person or save to your photos
              </Text>
              <View style={styles.qrCodeContainer}>
                <View style={styles.qrCode}>
                  <QrCode size={80} color="#1F2937" />
                </View>
              </View>
              <View style={styles.qrActions}>
                <TouchableOpacity style={styles.qrBtn} onPress={handleQRDownload}>
                  <Download size={16} color="#6B7280" />
                  <Text style={styles.qrBtnText}>Download</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.qrBtn, styles.shareBtn]} onPress={handleQRShare}>
                  <Share2 size={16} color="#fff" />
                  <Text style={styles.shareBtnText}>Share</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.interestedSection}>
                <View style={styles.interestedAvatars}>
                  {[1, 2, 3].map((i) => (
                    <View key={i} style={[styles.interestedAvatar, { marginLeft: i > 1 ? -10 : 0 }]}>
                      <Image
                        source={{ uri: `https://images.unsplash.com/photo-150${i}003211169-0a1dd7228f2d?w=50` }}
                        style={styles.interestedAvatarImg}
                      />
                    </View>
                  ))}
                </View>
                <View>
                  <Text style={styles.interestedCount}>5 people interested</Text>
                  <Text style={styles.interestedMeta}>3 confirmed, 2 pending</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.rightColumn}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Suggested Friends</Text>
                <Text style={styles.cardHeaderNote}>Based on travel preferences</Text>
              </View>
              {suggestedFriends.map((friend) => (
                <View key={friend.id} style={styles.friendItem}>
                  <Image source={{ uri: friend.avatar }} style={styles.friendAvatar} />
                  <View style={styles.friendInfo}>
                    <View style={styles.friendNameRow}>
                      <Text style={styles.friendName}>{friend.name}</Text>
                      <Text style={styles.friendMatch}>{friend.match}% match</Text>
                    </View>
                    <Text style={styles.friendInterests}>{friend.interests}</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.inviteBtn,
                      friend.status === "invited" && styles.invitedBtn,
                    ]}
                    onPress={() => handleInviteFriend(friend.id)}
                    disabled={friend.status === "invited"}
                  >
                    <Text
                      style={[
                        styles.inviteBtnText,
                        friend.status === "invited" && styles.invitedBtnText,
                      ]}
                    >
                      {friend.status === "invited" ? "Invited" : "Invite"}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity style={styles.viewAllFriendsBtn}>
                <Users size={14} color="#3B82F6" />
                <Text style={styles.viewAllFriendsText}>View All Friends</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Current Trip Members</Text>
              {TRIP_MEMBERS.map((member) => (
                <View key={member.id} style={styles.memberItem}>
                  <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberRole}>{member.role}</Text>
                  </View>
                  <View
                    style={[
                      styles.memberStatus,
                      { backgroundColor: getStatusBg(member.status) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.memberStatusText,
                        { color: getStatusColor(member.status) },
                      ]}
                    >
                      {member.status === "organizer"
                        ? "Host"
                        : member.status === "confirmed"
                        ? "Confirmed"
                        : "Pending"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Invitation Settings</Text>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Auto-approve join requests</Text>
                  <Text style={styles.settingDesc}>
                    Let friends join without waiting for approval
                  </Text>
                </View>
                <Switch
                  value={autoApprove}
                  onValueChange={setAutoApprove}
                  trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
                  thumbColor={autoApprove ? "#3B82F6" : "#fff"}
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Trip visibility</Text>
                  <Text style={styles.settingDesc}>Who can see your trip details</Text>
                </View>
                <TouchableOpacity style={styles.visibilitySelect}>
                  <Text style={styles.visibilityText}>{tripVisibility}</Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Send reminders</Text>
                  <Text style={styles.settingDesc}>Remind invitees to respond</Text>
                </View>
                <Switch
                  value={sendReminders}
                  onValueChange={setSendReminders}
                  trackColor={{ false: "#E5E7EB", true: "#BFDBFE" }}
                  thumbColor={sendReminders ? "#3B82F6" : "#fff"}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.saveDraftBtn} onPress={handleSaveDraft}>
            <Text style={styles.saveDraftText}>Save as Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendAllBtn} onPress={handleSendAll}>
            <Text style={styles.sendAllText}>Send All Invitations</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "column",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    gap: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    width: '100%',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  headerTitleWrap: {
    flex: 1,
  },
  backBtn: {
    padding: 4,
    marginTop: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
    alignSelf: 'flex-end',
  },
  previewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  previewBtnText: {
    fontSize: 13,
    color: "#6B7280",
  },
  helpBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
  },
  helpBtnText: {
    fontSize: 14,
    color: "#6B7280",
  },
  content: {
    padding: 16,
  },
  tripCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tripImage: {
    width: "100%",
    height: 140,
  },
  tripInfo: {
    padding: 16,
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  tripTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1F2937",
  },
  tripMeta: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  tripDetails: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  matchBadge: {
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  matchPercent: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#10B981",
  },
  matchLabel: {
    fontSize: 10,
    color: "#059669",
    marginTop: 2,
  },
  tripTags: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  tripTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#EFF6FF",
  },
  tripTagText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  tripDescription: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 20,
    marginTop: 12,
  },
  matchNote: {
    fontSize: 11,
    color: "#8B5CF6",
    marginTop: 8,
  },
  sectionsRow: {
    gap: 16,
  },
  leftColumn: {
    gap: 16,
  },
  rightColumn: {
    gap: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardHeaderNote: {
    fontSize: 11,
    color: "#6B7280",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 16,
  },
  socialButtons: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  instagramBtn: {
    backgroundColor: "#E4405F",
  },
  facebookBtn: {
    backgroundColor: "#1877F2",
  },
  twitterBtn: {
    backgroundColor: "#1DA1F2",
  },
  whatsappBtn: {
    backgroundColor: "#25D366",
  },
  socialBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
  },
  shareableLinkSection: {
    marginTop: 16,
  },
  shareableLinkLabel: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500" as const,
    marginBottom: 8,
  },
  linkRow: {
    flexDirection: "row",
    gap: 10,
  },
  linkInput: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  linkText: {
    fontSize: 13,
    color: "#6B7280",
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  copyBtnText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500" as const,
    marginBottom: 8,
  },
  emailInputRow: {
    flexDirection: "row",
    gap: 10,
  },
  emailInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  messageInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1F2937",
    height: 80,
    textAlignVertical: "top",
  },
  sendInvitationsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#3B82F6",
    paddingVertical: 14,
    borderRadius: 8,
  },
  sendInvitationsText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  qrCodeContainer: {
    alignItems: "center",
    paddingVertical: 24,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    marginBottom: 16,
  },
  qrCode: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
  },
  qrActions: {
    flexDirection: "row",
    gap: 10,
  },
  qrBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  qrBtnText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  shareBtn: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  shareBtnText: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "500" as const,
  },
  interestedSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  interestedAvatars: {
    flexDirection: "row",
  },
  interestedAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
    overflow: "hidden",
  },
  interestedAvatarImg: {
    width: "100%",
    height: "100%",
  },
  interestedCount: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  interestedMeta: {
    fontSize: 11,
    color: "#6B7280",
  },
  friendItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  friendAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  friendInfo: {
    flex: 1,
    marginLeft: 12,
  },
  friendNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  friendName: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  friendMatch: {
    fontSize: 11,
    color: "#10B981",
    fontWeight: "500" as const,
  },
  friendInterests: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  inviteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#3B82F6",
  },
  invitedBtn: {
    backgroundColor: "#E5E7EB",
  },
  inviteBtnText: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "500" as const,
  },
  invitedBtnText: {
    color: "#6B7280",
  },
  viewAllFriendsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    marginTop: 8,
  },
  viewAllFriendsText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "500" as const,
  },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  memberRole: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  memberStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  memberStatusText: {
    fontSize: 11,
    fontWeight: "500" as const,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#1F2937",
  },
  settingDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  visibilitySelect: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  visibilityText: {
    fontSize: 13,
    color: "#1F2937",
  },
  bottomActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    marginBottom: 32,
  },
  saveDraftBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
  },
  saveDraftText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  sendAllBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#3B82F6",
    alignItems: "center",
  },
  sendAllText: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "600" as const,
  },
});
