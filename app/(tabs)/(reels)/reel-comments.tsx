import { StyleSheet, Text, View, TouchableOpacity, Image, TextInput, ScrollView, Platform, Dimensions } from "react-native";
import { useRouter, Stack } from "expo-router";
import { X, Heart, MessageCircle, Bookmark, Smile, Image as ImageIcon } from "lucide-react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const REEL_DATA = {
  image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
  username: "@sarah.travels",
  location: "Santorini, Greece",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
  likes: "12.4K",
  comments: "847",
  saves: "2.3K",
};

const QUICK_REACTIONS = [
  { emoji: "❤️", count: "8.2K" },
  { emoji: "🔥", count: "3.4K" },
  { emoji: "😍", count: "2.1K" },
  { emoji: "👏", count: "1.8K" },
  { emoji: "😂", count: "987" },
  { emoji: "🙌", count: "823" },
];

const TOP_COMMENTERS = [
  { id: "1", username: "@travel_enthusiast", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", comments: "24 comments" },
  { id: "2", username: "@wanderlust_girl", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", comments: "18 comments" },
];

const COMMENTS = [
  {
    id: "1",
    user: { name: "@travel_enthusiast", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", isCreator: false },
    text: "This is absolutely stunning! 😍 The colors in this shot are incredible. Did you use any filters or is this natural light?",
    likes: 234,
    time: "2h ago",
    replies: [
      {
        id: "1-1",
        user: { name: "@sarah.travels", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", isCreator: true },
        text: "Thank you! 🙏 This is all natural light during golden hour. No filters needed when nature does this work!",
        likes: 89,
        time: "1h ago",
      },
    ],
    hasMoreReplies: true,
    moreRepliesCount: 3,
  },
  {
    id: "2",
    user: { name: "@wanderlust_girl", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", isCreator: false },
    text: "Adding this to my bucket list right now 🗺️ How long did you stay in Santorini?",
    likes: 156,
    time: "3h ago",
    replies: [],
    hasMoreReplies: false,
    moreRepliesCount: 0,
  },
  {
    id: "3",
    user: { name: "@photo_adventures", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100", isCreator: false },
    text: "Perfect composition! 📸 What camera and lens did you use for this shot?",
    likes: 92,
    time: "4h ago",
    replies: [],
    hasMoreReplies: false,
    moreRepliesCount: 0,
  },
  {
    id: "4",
    user: { name: "@asia_traveler_mike", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", isCreator: false },
    text: "I was there last summer! Did you visit the Red Beach? It's a must-see if you haven't already 🏖️",
    likes: 78,
    time: "5h ago",
    replies: [],
    hasMoreReplies: false,
    moreRepliesCount: 0,
  },
  {
    id: "5",
    user: { name: "@budget_traveler", avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100", isCreator: false },
    text: "Gorgeous 😍 Can you share some budget tips for Santorini? I heard it can be expensive than Oia and other main areas. Total was around $100/day for 5 days 🏠",
    likes: 123,
    time: "5h ago",
    replies: [
      {
        id: "5-1",
        user: { name: "@sarah.travels", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", isCreator: true },
        text: "Check out my full trip breakdown! I stayed in Fira which is cheaper than Oia and just as beautiful. Total was around $100/day for 5 days 🏠",
        likes: 67,
        time: "4h ago",
      },
    ],
    hasMoreReplies: false,
    moreRepliesCount: 0,
  },
];

export default function ReelCommentsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [comment, setComment] = useState("");
  const [sortBy, setSortBy] = useState<"top" | "recent">("top");

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={[styles.content, { paddingTop: insets.top }]}>
        <View style={styles.mainContent}>
          <View style={styles.reelSection}>
            <View style={styles.reelCard}>
              <Image source={{ uri: REEL_DATA.image }} style={styles.reelImage} />
              <LinearGradient
                colors={["rgba(0,0,0,0.3)", "transparent", "rgba(0,0,0,0.7)"]}
                style={styles.gradient}
              />
              
              <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
                <X size={20} color="#fff" />
              </TouchableOpacity>

              <View style={styles.reelUserInfo}>
                <Image source={{ uri: REEL_DATA.avatar }} style={styles.reelAvatar} />
                <View>
                  <Text style={styles.reelUsername}>{REEL_DATA.username}</Text>
                  <Text style={styles.reelLocation}>{REEL_DATA.location}</Text>
                </View>
              </View>

              <View style={styles.reelStats}>
                <View style={styles.statItem}>
                  <Heart size={20} color="#fff" fill="#fff" />
                  <Text style={styles.statText}>{REEL_DATA.likes}</Text>
                  <Text style={styles.statLabel}>Likes</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <MessageCircle size={20} color="#fff" />
                  <Text style={styles.statText}>{REEL_DATA.comments}</Text>
                  <Text style={styles.statLabel}>Comments</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Bookmark size={20} color="#fff" />
                  <Text style={styles.statText}>{REEL_DATA.saves}</Text>
                  <Text style={styles.statLabel}>Saves</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.commentsSection}>
            <View style={styles.commentsHeader}>
              <View>
                <Text style={styles.commentsTitle}>Comments</Text>
                <Text style={styles.commentsCount}>{REEL_DATA.comments} comments</Text>
              </View>
              <View style={styles.sortTabs}>
                <TouchableOpacity
                  style={[styles.sortTab, sortBy === "top" && styles.sortTabActive]}
                  onPress={() => setSortBy("top")}
                >
                  <Text style={[styles.sortTabText, sortBy === "top" && styles.sortTabTextActive]}>Top</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.sortTab, sortBy === "recent" && styles.sortTabActive]}
                  onPress={() => setSortBy("recent")}
                >
                  <Text style={[styles.sortTabText, sortBy === "recent" && styles.sortTabTextActive]}>Recent</Text>
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView 
              style={styles.commentsList}
              showsVerticalScrollIndicator={false}
            >
              {COMMENTS.map((commentItem) => (
                <View key={commentItem.id} style={styles.commentItem}>
                  <Image source={{ uri: commentItem.user.avatar }} style={styles.commentAvatar} />
                  <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentUsername}>{commentItem.user.name}</Text>
                      {commentItem.user.isCreator && (
                        <View style={styles.creatorBadge}>
                          <Text style={styles.creatorBadgeText}>Creator</Text>
                        </View>
                      )}
                      <Text style={styles.commentTime}>{commentItem.time}</Text>
                    </View>
                    <Text style={styles.commentText}>{commentItem.text}</Text>
                    <View style={styles.commentActions}>
                      <TouchableOpacity style={styles.commentAction}>
                        <Heart size={14} color="#6B7280" />
                        <Text style={styles.commentActionText}>{commentItem.likes}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.commentAction}>
                        <Text style={styles.commentActionText}>Reply</Text>
                      </TouchableOpacity>
                    </View>

                    {commentItem.replies.map((reply) => (
                      <View key={reply.id} style={styles.replyItem}>
                        <Image source={{ uri: reply.user.avatar }} style={styles.replyAvatar} />
                        <View style={styles.replyContent}>
                          <View style={styles.commentHeader}>
                            <Text style={styles.commentUsername}>{reply.user.name}</Text>
                            {reply.user.isCreator && (
                              <View style={styles.creatorBadge}>
                                <Text style={styles.creatorBadgeText}>Creator</Text>
                              </View>
                            )}
                            <Text style={styles.commentTime}>{reply.time}</Text>
                          </View>
                          <Text style={styles.commentText}>{reply.text}</Text>
                          <View style={styles.commentActions}>
                            <TouchableOpacity style={styles.commentAction}>
                              <Heart size={14} color="#6B7280" />
                              <Text style={styles.commentActionText}>{reply.likes}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.commentAction}>
                              <Text style={styles.commentActionText}>Reply</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    ))}

                    {commentItem.hasMoreReplies && (
                      <TouchableOpacity style={styles.viewMoreReplies}>
                        <Text style={styles.viewMoreRepliesText}>View {commentItem.moreRepliesCount} more replies</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Add a comment..."
                placeholderTextColor="#9CA3AF"
                value={comment}
                onChangeText={setComment}
              />
              <TouchableOpacity style={styles.inputAction}>
                <Smile size={20} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.inputAction}>
                <ImageIcon size={20} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.sendButton, !comment && styles.sendButtonDisabled]}>
                <Text style={styles.sendButtonText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>

          {Platform.OS === "web" && (
            <View style={styles.sidebar}>
              <View style={styles.sidebarSection}>
                <Text style={styles.sidebarTitle}>Quick Reactions</Text>
                <View style={styles.reactionsGrid}>
                  {QUICK_REACTIONS.map((reaction, index) => (
                    <TouchableOpacity key={index} style={styles.reactionItem}>
                      <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                      <Text style={styles.reactionCount}>{reaction.count}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.sidebarSection}>
                <Text style={styles.sidebarTitle}>Top Commenters</Text>
                {TOP_COMMENTERS.map((commenter) => (
                  <TouchableOpacity key={commenter.id} style={styles.topCommenter}>
                    <Image source={{ uri: commenter.avatar }} style={styles.topCommenterAvatar} />
                    <View style={styles.topCommenterInfo}>
                      <Text style={styles.topCommenterName}>{commenter.username}</Text>
                      <Text style={styles.topCommenterCount}>{commenter.comments}</Text>
                    </View>
                    <TouchableOpacity style={styles.followSmallButton}>
                      <Text style={styles.followSmallButtonText}>Follow</Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  content: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    flexDirection: Platform.OS === "web" ? "row" : "column",
    padding: 16,
    gap: 20,
  },
  reelSection: {
    width: Platform.OS === "web" ? 280 : "100%",
    height: Platform.OS === "web" ? undefined : 300,
  },
  reelCard: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    minHeight: Platform.OS === "web" ? 400 : 300,
  },
  reelImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  reelUserInfo: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reelAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
  },
  reelUsername: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600" as const,
  },
  reelLocation: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 10,
  },
  reelStats: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 12,
    paddingVertical: 12,
  },
  statItem: {
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  statText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700" as const,
  },
  statLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
  },
  commentsSection: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
  },
  commentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#111827",
  },
  commentsCount: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  sortTabs: {
    flexDirection: "row",
    gap: 8,
  },
  sortTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  sortTabActive: {
    backgroundColor: "#111827",
  },
  sortTabText: {
    fontSize: 12,
    fontWeight: "500" as const,
    color: "#6B7280",
  },
  sortTabTextActive: {
    color: "#fff",
  },
  commentsList: {
    flex: 1,
    padding: 16,
  },
  commentItem: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  commentUsername: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#111827",
  },
  creatorBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  creatorBadgeText: {
    fontSize: 10,
    fontWeight: "600" as const,
    color: "#6366F1",
  },
  commentTime: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  commentText: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 18,
  },
  commentActions: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
  },
  commentAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  commentActionText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500" as const,
  },
  replyItem: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    paddingLeft: 8,
  },
  replyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  replyContent: {
    flex: 1,
  },
  viewMoreReplies: {
    marginTop: 8,
    paddingLeft: 8,
  },
  viewMoreRepliesText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "500" as const,
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
  },
  inputAction: {
    padding: 4,
  },
  sendButton: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  sendButtonDisabled: {
    backgroundColor: "#A5B4FC",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
  },
  sidebar: {
    width: 240,
    gap: 24,
  },
  sidebarSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  sidebarTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#111827",
    marginBottom: 12,
  },
  reactionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  reactionItem: {
    alignItems: "center",
    padding: 8,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    minWidth: 60,
  },
  reactionEmoji: {
    fontSize: 20,
  },
  reactionCount: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
  },
  topCommenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  topCommenterAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  topCommenterInfo: {
    flex: 1,
  },
  topCommenterName: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#111827",
  },
  topCommenterCount: {
    fontSize: 11,
    color: "#6B7280",
  },
  followSmallButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
  },
  followSmallButtonText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#6366F1",
  },
});
