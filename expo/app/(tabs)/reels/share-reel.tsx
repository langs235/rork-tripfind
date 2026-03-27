import { StyleSheet, Text, View, TouchableOpacity, Image, TextInput, ScrollView, Platform } from "react-native";
import { useRouter, Stack } from "expo-router";
import { X, Search } from "lucide-react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SHARE_PLATFORMS = [
  { id: "whatsapp", name: "WhatsApp", color: "#25D366", icon: "💬" },
  { id: "instagram", name: "Instagram", color: "#E4405F", icon: "📷" },
  { id: "messenger", name: "Messenger", color: "#0084FF", icon: "💬" },
  { id: "x", name: "X", color: "#1DA1F2", icon: "🐦" },
  { id: "telegram", name: "Telegram", color: "#0088CC", icon: "✈️" },
  { id: "email", name: "Email", color: "#374151", icon: "✉️" },
  { id: "sms", name: "SMS", color: "#10B981", icon: "💬" },
  { id: "copy", name: "Copy Link", color: "#F59E0B", icon: "🔗" },
];

const FRIENDS = [
  { id: "1", name: "Alex Chen", username: "@alexplorer", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100" },
  { id: "2", name: "Emma Wilson", username: "@emmawanderlust", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" },
  { id: "3", name: "Marcus Johnson", username: "@marcustravel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" },
  { id: "4", name: "Sophia Martinez", username: "@sophiaadventures", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" },
];

const REEL_PREVIEW = {
  image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
  username: "@sarah.travels",
  caption: "Best sunset spot in Santorini! 🌅 The hike was worth every step...",
  tags: ["Adventure", "Sunset", "Solo Travel"],
  likes: "12.4K",
};

export default function ShareReelScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const toggleFriend = (friendId: string) => {
    setSelectedFriends(prev =>
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const filteredFriends = FRIENDS.filter(friend =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleShare = () => {
    console.log('Sharing to friends:', selectedFriends, 'with message:', message);
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          headerShown: true,
          title: 'Share Reel',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBackButton}>
              <X size={22} color="#111827" />
            </TouchableOpacity>
          ),
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTitleStyle: { color: '#111827', fontWeight: '600' },
          headerShadowVisible: false,
        }} 
      />
      
      <ScrollView 
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.reelPreview}>
          <Image source={{ uri: REEL_PREVIEW.image }} style={styles.previewImage} />
          <View style={styles.previewContent}>
            <View style={styles.previewUser}>
              <View style={styles.previewAvatar} />
              <Text style={styles.previewUsername}>{REEL_PREVIEW.username}</Text>
            </View>
            <Text style={styles.previewCaption} numberOfLines={2}>{REEL_PREVIEW.caption}</Text>
            <View style={styles.previewTags}>
              {REEL_PREVIEW.tags.map((tag, index) => (
                <View key={index} style={styles.previewTag}>
                  <Text style={styles.previewTagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.previewStats}>
            <Text style={styles.previewLikes}>❤️ {REEL_PREVIEW.likes}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Share via</Text>
          <View style={styles.platformsGrid}>
            {SHARE_PLATFORMS.map((platform) => (
              <TouchableOpacity key={platform.id} style={styles.platformItem}>
                <View style={[styles.platformIcon, { backgroundColor: platform.color }]}>
                  <Text style={styles.platformEmoji}>{platform.icon}</Text>
                </View>
                <Text style={styles.platformName}>{platform.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Send to Friends</Text>
          <View style={styles.searchContainer}>
            <Search size={18} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search friends..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={styles.friendsList}>
            {filteredFriends.map((friend) => (
              <TouchableOpacity
                key={friend.id}
                style={styles.friendItem}
                onPress={() => toggleFriend(friend.id)}
              >
                <Image source={{ uri: friend.avatar }} style={styles.friendAvatar} />
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName}>{friend.name}</Text>
                  <Text style={styles.friendUsername}>{friend.username}</Text>
                </View>
                <View style={[
                  styles.checkbox,
                  selectedFriends.includes(friend.id) && styles.checkboxSelected
                ]}>
                  {selectedFriends.includes(friend.id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.messageInput}
            placeholder="Add a message (optional)"
            placeholderTextColor="#9CA3AF"
            value={message}
            onChangeText={setMessage}
            multiline
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity 
          style={[
            styles.sendButton,
            selectedFriends.length === 0 && styles.sendButtonDisabled
          ]}
          disabled={selectedFriends.length === 0}
          onPress={handleShare}
        >
          <Text style={styles.sendButtonText}>
            {selectedFriends.length > 0 
              ? `Send to ${selectedFriends.length} Friend${selectedFriends.length > 1 ? 's' : ''}`
              : 'Select Friends to Send'
            }
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerBackButton: {
    padding: 4,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    padding: 20,
    paddingBottom: 32,
  },
  reelPreview: {
    flexDirection: "row",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    gap: 12,
  },
  previewImage: {
    width: 70,
    height: 90,
    borderRadius: 8,
  },
  previewContent: {
    flex: 1,
    gap: 6,
  },
  previewUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
  },
  previewUsername: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#111827",
  },
  previewCaption: {
    fontSize: 12,
    color: "#374151",
    lineHeight: 16,
  },
  previewTags: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  previewTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  previewTagText: {
    fontSize: 9,
    color: "#6366F1",
    fontWeight: "500" as const,
  },
  previewStats: {
    justifyContent: "flex-start",
  },
  previewLikes: {
    fontSize: 10,
    color: "#6B7280",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#111827",
    marginBottom: 12,
  },
  platformsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  platformItem: {
    alignItems: "center",
    width: 70,
    gap: 6,
  },
  platformIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  platformEmoji: {
    fontSize: 20,
  },
  platformName: {
    fontSize: 11,
    color: "#374151",
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 14,
    color: "#111827",
  },
  friendsList: {
    gap: 4,
  },
  friendItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  friendAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#111827",
  },
  friendUsername: {
    fontSize: 12,
    color: "#6B7280",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: "#6366F1",
    borderColor: "#6366F1",
  },
  checkmark: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700" as const,
  },
  messageInput: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: "#111827",
    marginTop: 16,
    minHeight: 80,
    textAlignVertical: "top",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  sendButton: {
    backgroundColor: "#6366F1",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
