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
  role?: string;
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
  tags?: string[];
  username?: string;
  members?: ChatParticipant[];
  sharedTrips?: { id: string; name: string; date: string; image?: string }[];
  tripDetails?: {
    name: string;
    dates: string;
    destination: string;
    createdDate: string;
  };
}
