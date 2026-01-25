import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export type MessageStatus = 'sending' | 'sent' | 'failed';

export type AttachmentType = 'image' | 'trip' | 'location' | 'planner' | 'document' | 'link';

export interface MessageAttachment {
  type: AttachmentType;
  id: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  data?: Record<string, unknown>;
}

export interface Message {
  id: string;
  tempId?: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isMe: boolean;
  status?: MessageStatus;
  image?: string;
  attachment?: MessageAttachment;
  retryCount?: number;
}

export interface ChatParticipant {
  id: string;
  name: string;
  avatar: string;
  isOnline: boolean;
  lastSeen?: string;
  isTyping?: boolean;
}

export interface ChatInfo {
  id: string;
  name: string;
  avatar: string;
  isGroup: boolean;
  isOnline?: boolean;
  memberCount?: number;
  onlineCount?: number;
  participants?: ChatParticipant[];
  lastActivity?: string;
}

const simulateNetworkDelay = (ms: number = 300) =>
  new Promise(resolve => setTimeout(resolve, ms));

const simulateFailure = (failureRate: number = 0.15) =>
  Math.random() < failureRate;

export const triggerHaptic = (type: 'light' | 'medium' | 'success' | 'error' = 'light') => {
  if (Platform.OS === 'web') return;

  switch (type) {
    case 'light':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'medium':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
    case 'success':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
    case 'error':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      break;
  }
};

const SIMULATED_RESPONSES: Record<string, string[]> = {
  'sarah-mitchell': [
    "That sounds amazing! I'd love to hear more about it 😊",
    "Oh wow, I've always wanted to go there!",
    "Great idea! Let me check my calendar",
    "Have you booked your accommodation yet?",
  ],
  'tokyo-adventure': [
    "Great suggestion! What time works for everyone?",
    "I'm in! Let's do it 🎉",
    "Found another cool spot we should visit!",
    "Who's bringing the camera? 📸",
  ],
};

const TRIP_CARDS = [
  {
    id: 'trip-1',
    title: 'Bali Paradise Escape',
    subtitle: 'June 15-22, 2024 • $1,200',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop',
    data: { destination: 'Bali, Indonesia', duration: '7 days', budget: 1200 },
  },
  {
    id: 'trip-2',
    title: 'Tokyo Adventure',
    subtitle: 'April 15-22, 2024 • $1,800',
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop',
    data: { destination: 'Tokyo, Japan', duration: '7 days', budget: 1800 },
  },
  {
    id: 'trip-3',
    title: 'Santorini Getaway',
    subtitle: 'July 1-8, 2024 • $2,500',
    imageUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&h=200&fit=crop',
    data: { destination: 'Santorini, Greece', duration: '7 days', budget: 2500 },
  },
];

const PLANNER_LINKS = [
  {
    id: 'planner-1',
    title: 'Tokyo Itinerary',
    subtitle: 'Day 1-3 Plans • 12 activities',
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop',
    data: { tripId: 'tokyo-adventure', days: 3, activities: 12 },
  },
  {
    id: 'planner-2',
    title: 'Bali Beach Tour',
    subtitle: 'Full day itinerary • 5 stops',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop',
    data: { tripId: 'bali-trip', days: 1, activities: 5 },
  },
];

const LOCATIONS = [
  {
    id: 'loc-1',
    title: 'Shibuya Crossing',
    subtitle: 'Tokyo, Japan • Famous intersection',
    imageUrl: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&h=200&fit=crop',
    data: { lat: 35.6595, lng: 139.7004, address: 'Shibuya, Tokyo, Japan' },
  },
  {
    id: 'loc-2',
    title: 'Tegallalang Rice Terraces',
    subtitle: 'Ubud, Bali • Scenic viewpoint',
    imageUrl: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=400&h=200&fit=crop',
    data: { lat: -8.4312, lng: 115.2792, address: 'Tegallalang, Ubud, Bali' },
  },
  {
    id: 'loc-3',
    title: 'Oia Village',
    subtitle: 'Santorini, Greece • Sunset spot',
    imageUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&h=200&fit=crop',
    data: { lat: 36.4618, lng: 25.3753, address: 'Oia, Santorini, Greece' },
  },
];

export const messagingApi = {
  async sendMessage(
    chatId: string,
    text: string,
    attachment?: MessageAttachment
  ): Promise<{ success: boolean; messageId: string }> {
    console.log('[MessagingAPI] Sending message to chat:', chatId, 'text:', text.substring(0, 50));
    await simulateNetworkDelay(500 + Math.random() * 500);

    if (simulateFailure()) {
      console.log('[MessagingAPI] Message send failed (simulated)');
      throw new Error('Failed to send message. Please try again.');
    }

    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    console.log('[MessagingAPI] Message sent successfully:', messageId);
    return { success: true, messageId };
  },

  async retryMessage(
    chatId: string,
    tempId: string,
    text: string,
    attachment?: MessageAttachment
  ): Promise<{ success: boolean; messageId: string }> {
    console.log('[MessagingAPI] Retrying message:', tempId);
    await simulateNetworkDelay(300 + Math.random() * 400);

    if (simulateFailure(0.1)) {
      throw new Error('Retry failed. Please try again.');
    }

    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    console.log('[MessagingAPI] Retry successful:', messageId);
    return { success: true, messageId };
  },

  async fetchMessages(chatId: string): Promise<Message[]> {
    console.log('[MessagingAPI] Fetching messages for chat:', chatId);
    await simulateNetworkDelay(400);

    if (simulateFailure(0.05)) {
      throw new Error('Failed to load messages. Please try again.');
    }

    return [];
  },

  async markAsRead(chatId: string, messageIds: string[]): Promise<{ success: boolean }> {
    console.log('[MessagingAPI] Marking messages as read:', messageIds.length);
    await simulateNetworkDelay(100);
    return { success: true };
  },

  async getTypingStatus(chatId: string): Promise<{ isTyping: boolean; userId?: string }> {
    await simulateNetworkDelay(50);
    const isTyping = Math.random() < 0.1;
    return { isTyping, userId: isTyping ? 'other-user' : undefined };
  },

  async setTypingStatus(chatId: string, isTyping: boolean): Promise<void> {
    console.log('[MessagingAPI] Setting typing status:', isTyping);
    await simulateNetworkDelay(50);
  },

  simulateIncomingMessage(chatId: string): Message | null {
    const responses = SIMULATED_RESPONSES[chatId];
    if (!responses || Math.random() > 0.3) return null;

    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    const isGroup = chatId === 'tokyo-adventure';

    const senders = isGroup
      ? [
          { id: 'alex', name: 'Alex Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
          { id: 'emma', name: 'Emma', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop' },
          { id: 'david', name: 'David', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' },
        ]
      : [
          { id: 'sarah', name: 'Sarah Mitchell', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
        ];

    const sender = senders[Math.floor(Math.random() * senders.length)];

    return {
      id: `incoming-${Date.now()}`,
      senderId: sender.id,
      senderName: sender.name,
      senderAvatar: sender.avatar,
      text: randomResponse,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: false,
      status: 'sent',
    };
  },

  getTripCards(): MessageAttachment[] {
    return TRIP_CARDS.map(trip => ({
      type: 'trip' as AttachmentType,
      id: trip.id,
      title: trip.title,
      subtitle: trip.subtitle,
      imageUrl: trip.imageUrl,
      data: trip.data,
    }));
  },

  getPlannerLinks(): MessageAttachment[] {
    return PLANNER_LINKS.map(planner => ({
      type: 'planner' as AttachmentType,
      id: planner.id,
      title: planner.title,
      subtitle: planner.subtitle,
      imageUrl: planner.imageUrl,
      data: planner.data,
    }));
  },

  getLocations(): MessageAttachment[] {
    return LOCATIONS.map(location => ({
      type: 'location' as AttachmentType,
      id: location.id,
      title: location.title,
      subtitle: location.subtitle,
      imageUrl: location.imageUrl,
      data: location.data,
    }));
  },

  async sendAttachment(
    chatId: string,
    attachment: MessageAttachment
  ): Promise<{ success: boolean; messageId: string }> {
    console.log('[MessagingAPI] Sending attachment:', attachment.type, attachment.id);
    await simulateNetworkDelay(600 + Math.random() * 400);

    if (simulateFailure(0.1)) {
      throw new Error('Failed to send attachment. Please try again.');
    }

    const messageId = `msg-att-${Date.now()}`;
    return { success: true, messageId };
  },
};

export default messagingApi;
