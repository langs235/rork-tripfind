import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Plus, Check, CheckCheck } from 'lucide-react-native';

type TabType = 'All' | 'Groups' | 'Unread';

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  isGroup: boolean;
  memberCount?: number;
  tags: string[];
  isOnline?: boolean;
  lastSender?: string;
  isRead?: boolean;
}

const CONVERSATIONS: Conversation[] = [
  {
    id: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    lastMessage: 'That sounds amazing! When are you...',
    time: '2m ago',
    unreadCount: 3,
    isGroup: false,
    tags: ['Adventure', 'Bali Trip'],
    isOnline: true,
    isRead: false,
  },
  {
    id: 'tokyo-adventure',
    name: 'Tokyo Adventure Squad',
    avatar: '',
    lastMessage: 'Alex: I found a great ramen spot!',
    time: '15m ago',
    unreadCount: 5,
    isGroup: true,
    memberCount: 5,
    tags: ['Group Trip'],
    lastSender: 'Alex',
    isRead: false,
  },
  {
    id: 'marcus-chen',
    name: 'Marcus Chen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    lastMessage: 'Thanks for the recommendations!',
    time: '1h ago',
    unreadCount: 0,
    isGroup: false,
    tags: ['Foodie', 'Paris Guide'],
    isOnline: false,
    isRead: true,
  },
  {
    id: 'emma-rodriguez',
    name: 'Emma Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    lastMessage: 'Have you been to Santorini before?',
    time: '3h ago',
    unreadCount: 0,
    isGroup: false,
    tags: ['Beach'],
    isOnline: false,
    isRead: true,
  },
  {
    id: 'backpackers-europe',
    name: 'Backpackers Europe 2024',
    avatar: '',
    lastMessage: 'Lisa: Who\'s in for Prague next week?',
    time: '5h ago',
    unreadCount: 8,
    isGroup: true,
    memberCount: 8,
    tags: [],
    lastSender: 'Lisa',
    isRead: false,
  },
  {
    id: 'david-park',
    name: 'David Park',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    lastMessage: 'Check out this hidden gem I found!',
    time: 'Yesterday',
    unreadCount: 0,
    isGroup: false,
    tags: ['Nature'],
    isOnline: false,
    isRead: true,
  },
  {
    id: 'sophie-laurent',
    name: 'Sophie Laurent',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    lastMessage: 'The photos from Iceland are breathtaking!',
    time: '2 days ago',
    unreadCount: 0,
    isGroup: false,
    tags: ['Photography'],
    isOnline: false,
    isRead: true,
  },
];

export default function MessagingScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = CONVERSATIONS.filter((conv) => {
    if (activeTab === 'Groups') return conv.isGroup;
    if (activeTab === 'Unread') return conv.unreadCount > 0;
    return true;
  }).filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderTab = (tab: TabType) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        key={tab}
        style={[styles.tab, isActive && styles.activeTab]}
        onPress={() => setActiveTab(tab)}
      >
        <Text style={[styles.tabText, isActive && styles.activeTabText]}>
          {tab}
        </Text>
      </TouchableOpacity>
    );
  };

  const getGroupColor = (id: string) => {
    const colors = ['#6C5CE7', '#E17055', '#00B894', '#0984E3'];
    const index = id.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const renderConversation = (conversation: Conversation) => {
    const hasUnread = conversation.unreadCount > 0;

    return (
      <TouchableOpacity
        key={conversation.id}
        style={[styles.conversationItem, hasUnread && styles.unreadConversation]}
        onPress={() => router.push(`/(tabs)/(social)/${conversation.id}`)}
      >
        <View style={styles.avatarContainer}>
          {conversation.isGroup ? (
            <View
              style={[
                styles.groupAvatar,
                { backgroundColor: getGroupColor(conversation.id) },
              ]}
            >
              <Text style={styles.groupAvatarText}>
                {conversation.memberCount}
              </Text>
            </View>
          ) : (
            <Image
              source={{ uri: conversation.avatar }}
              style={styles.avatar}
            />
          )}
          {conversation.isOnline && <View style={styles.onlineIndicator} />}
          {hasUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {conversation.unreadCount}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <Text
              style={[styles.conversationName, hasUnread && styles.unreadText]}
              numberOfLines={1}
            >
              {conversation.name}
            </Text>
            <Text style={styles.conversationTime}>{conversation.time}</Text>
          </View>

          <Text
            style={[styles.lastMessage, hasUnread && styles.unreadMessage]}
            numberOfLines={1}
          >
            {conversation.lastMessage}
          </Text>

          {conversation.isGroup && conversation.memberCount && (
            <Text style={styles.memberCount}>
              👥 {conversation.memberCount} members
            </Text>
          )}

          {conversation.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {conversation.tags.slice(0, 2).map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {conversation.isRead && !hasUnread && (
          <CheckCheck size={16} color="#00B894" style={styles.readIcon} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <TouchableOpacity style={styles.newMessageButton}>
          <Plus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={18} color="#8E8E93" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search conversations..."
          placeholderTextColor="#8E8E93"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.tabsContainer}>
        {(['All', 'Groups', 'Unread'] as TabType[]).map(renderTab)}
      </View>

      <ScrollView
        style={styles.conversationsList}
        showsVerticalScrollIndicator={false}
      >
        {filteredConversations.map(renderConversation)}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#1A1A2E',
  },
  newMessageButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1A1A2E',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  activeTab: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  conversationsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  unreadConversation: {
    backgroundColor: '#F8F6FF',
    borderColor: '#E8E4F8',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  groupAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupAvatarText: {
    fontSize: 18,
    fontWeight: '700' as const,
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
    borderColor: '#fff',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    flex: 1,
    marginRight: 8,
  },
  unreadText: {
    fontWeight: '700' as const,
  },
  conversationTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  unreadMessage: {
    color: '#1A1A2E',
    fontWeight: '500' as const,
  },
  memberCount: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    backgroundColor: '#F0EDFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 11,
    color: '#6C5CE7',
    fontWeight: '500' as const,
  },
  readIcon: {
    marginLeft: 8,
    alignSelf: 'center',
  },
});
