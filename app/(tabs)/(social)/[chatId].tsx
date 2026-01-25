import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Plus,
  Send,
  Paperclip,
  Smile,
  BellOff,
  RefreshCw,
  AlertCircle,
  Check,
  CheckCheck,
  MapPin,
  Map,
  Calendar,
} from 'lucide-react-native';
import {
  messagingApi,
  triggerHaptic,
  Message,
  MessageStatus,
  MessageAttachment,
  AttachmentType,
} from '@/services/messagingService';

interface ChatData {
  id: string;
  name: string;
  avatar: string;
  isGroup: boolean;
  isOnline?: boolean;
  memberCount?: number;
  onlineCount?: number;
  tags: string[];
  username?: string;
  members?: { id: string; name: string; avatar: string; role?: string; isOnline?: boolean; lastSeen?: string }[];
  sharedTrips?: { id: string; name: string; date: string; image?: string }[];
  tripDetails?: {
    name: string;
    dates: string;
    destination: string;
    createdDate: string;
  };
}

const CHAT_DATA: Record<string, ChatData> = {
  'sarah-mitchell': {
    id: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    isGroup: false,
    isOnline: true,
    tags: ['Adventure', 'Nature'],
    username: '@sarahmitchell',
    sharedTrips: [
      { id: '1', name: 'Bali Adventure', date: 'June 2024', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=200&h=150&fit=crop' },
    ],
  },
  'tokyo-adventure': {
    id: 'tokyo-adventure',
    name: 'Tokyo Adventure Squad',
    avatar: '',
    isGroup: true,
    memberCount: 5,
    onlineCount: 3,
    tags: ['Group Trip', 'Adventure'],
    members: [
      { id: '1', name: 'Alex Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', role: 'Trip Organizer', isOnline: true },
      { id: '2', name: 'Emma Rodriguez', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop', role: 'Member', isOnline: true },
      { id: '3', name: 'David Park', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop', role: 'Member', isOnline: false },
      { id: '4', name: 'Sophie Laurent', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop', role: 'Member', isOnline: false },
      { id: 'me', name: 'You', avatar: '', role: 'Member', isOnline: true },
    ],
    tripDetails: {
      name: 'Tokyo Adventure Squad',
      dates: 'April 15 - April 22, 2024',
      destination: 'Tokyo, Japan',
      createdDate: 'Created March 15',
    },
  },
};

const INITIAL_MESSAGES: Record<string, Message[]> = {
  'sarah-mitchell': [
    {
      id: '1',
      senderId: 'sarah',
      senderName: 'Sarah Mitchell',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      text: "Hey! I saw your post about Bali. Have you been there before?",
      time: '10:32 AM',
      isMe: false,
      status: 'sent',
    },
    {
      id: '2',
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '',
      text: "Yes! I went last year. It's absolutely incredible. Are you planning a trip?",
      time: '10:33 AM',
      isMe: true,
      status: 'sent',
    },
    {
      id: '3',
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '',
      text: "Yes! Looking at going in June. Any recommendations?",
      time: '10:35 AM',
      isMe: true,
      status: 'sent',
    },
    {
      id: '4',
      senderId: 'sarah',
      senderName: 'Sarah Mitchell',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      text: "Definitely! Ubud is a must for nature and culture. And don't miss the beach clubs in Seminyak!",
      time: '10:36 AM',
      isMe: false,
      status: 'sent',
    },
    {
      id: '5',
      senderId: 'sarah',
      senderName: 'Sarah Mitchell',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      text: "Check out these rice terraces!",
      time: '10:37 AM',
      isMe: false,
      status: 'sent',
      image: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=400&h=300&fit=crop',
    },
  ],
  'tokyo-adventure': [
    {
      id: '1',
      senderId: 'alex',
      senderName: 'Alex Chen',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      text: "Good morning everyone! Ready for our Tokyo adventure today? 🗼",
      time: '9:45 AM',
      isMe: false,
      status: 'sent',
    },
    {
      id: '2',
      senderId: 'emma',
      senderName: 'Emma',
      senderAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      text: "So excited! I've been waiting for this trip for months 😊",
      time: '9:47 AM',
      isMe: false,
      status: 'sent',
    },
    {
      id: '3',
      senderId: 'david',
      senderName: 'David',
      senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
      text: "Just arrived! The cherry blossoms are incredible this year! 🌸",
      time: '9:12 AM',
      isMe: false,
      status: 'sent',
      image: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=400&h=300&fit=crop',
    },
    {
      id: '4',
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '',
      text: "Let's meet at Shibuya at 10 AM! I found an amazing ramen spot nearby 🍜",
      time: '9:15 AM',
      isMe: true,
      status: 'sent',
    },
  ],
};

const DEFAULT_CHAT: ChatData = {
  id: 'default',
  name: 'Unknown Chat',
  avatar: '',
  isGroup: false,
  tags: [],
};

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chatData = CHAT_DATA[chatId as string] || DEFAULT_CHAT;
  const { width } = Dimensions.get('window');
  const isWideScreen = width > 768;

  useEffect(() => {
    setMessages(INITIAL_MESSAGES[chatId as string] || []);
  }, [chatId]);

  useEffect(() => {
    const interval = setInterval(() => {
      const incomingMessage = messagingApi.simulateIncomingMessage(chatId as string);
      if (incomingMessage) {
        console.log('[Chat] Simulated incoming message received');
        triggerHaptic('light');
        setMessages(prev => [...prev, incomingMessage]);
        setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [chatId]);

  useEffect(() => {
    const typingInterval = setInterval(async () => {
      const status = await messagingApi.getTypingStatus(chatId as string);
      setOtherTyping(status.isTyping);
    }, 3000);

    return () => clearInterval(typingInterval);
  }, [chatId]);

  const handleTextChange = useCallback((text: string) => {
    setMessage(text);

    if (!isTyping) {
      setIsTyping(true);
      messagingApi.setTypingStatus(chatId as string, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      messagingApi.setTypingStatus(chatId as string, false);
    }, 2000);
  }, [chatId, isTyping]);

  const sendMessage = useCallback(async () => {
    if (!message.trim()) return;

    const tempId = `temp-${Date.now()}`;
    const messageText = message.trim();
    const newMessage: Message = {
      id: tempId,
      tempId,
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
      status: 'sending',
      retryCount: 0,
    };

    triggerHaptic('light');
    setMessages(prev => [...prev, newMessage]);
    setMessage('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      console.log('[Chat] Sending message optimistically:', tempId);
      const result = await messagingApi.sendMessage(chatId as string, messageText);

      setMessages(prev =>
        prev.map(msg =>
          msg.tempId === tempId
            ? { ...msg, id: result.messageId, status: 'sent' as MessageStatus }
            : msg
        )
      );
      triggerHaptic('success');
      console.log('[Chat] Message sent successfully:', result.messageId);
    } catch (error) {
      console.log('[Chat] Message send failed:', error);
      setMessages(prev =>
        prev.map(msg =>
          msg.tempId === tempId
            ? { ...msg, status: 'failed' as MessageStatus }
            : msg
        )
      );
      triggerHaptic('error');
    }
  }, [message, chatId]);

  const retryMessage = useCallback(async (tempId: string) => {
    const failedMessage = messages.find(msg => msg.tempId === tempId);
    if (!failedMessage) return;

    console.log('[Chat] Retrying message:', tempId);
    triggerHaptic('light');

    setMessages(prev =>
      prev.map(msg =>
        msg.tempId === tempId
          ? { ...msg, status: 'sending' as MessageStatus, retryCount: (msg.retryCount || 0) + 1 }
          : msg
      )
    );

    try {
      const result = await messagingApi.retryMessage(
        chatId as string,
        tempId,
        failedMessage.text,
        failedMessage.attachment
      );

      setMessages(prev =>
        prev.map(msg =>
          msg.tempId === tempId
            ? { ...msg, id: result.messageId, status: 'sent' as MessageStatus }
            : msg
        )
      );
      triggerHaptic('success');
      console.log('[Chat] Retry successful:', result.messageId);
    } catch (error) {
      console.log('[Chat] Retry failed:', error);
      setMessages(prev =>
        prev.map(msg =>
          msg.tempId === tempId
            ? { ...msg, status: 'failed' as MessageStatus }
            : msg
        )
      );
      triggerHaptic('error');
    }
  }, [messages, chatId]);

  const deleteFailedMessage = useCallback((tempId: string) => {
    console.log('[Chat] Deleting failed message:', tempId);
    setMessages(prev => prev.filter(msg => msg.tempId !== tempId));
  }, []);

  const getGroupColor = () => '#6C5CE7';

  const renderAttachment = (attachment: MessageAttachment) => {
    const getAttachmentIcon = () => {
      switch (attachment.type) {
        case 'trip':
          return <Map size={16} color="#00B894" />;
        case 'location':
          return <MapPin size={16} color="#E17055" />;
        case 'planner':
          return <Calendar size={16} color="#6C5CE7" />;
        default:
          return null;
      }
    };

    return (
      <View style={styles.attachmentContainer}>
        {attachment.imageUrl && (
          <Image source={{ uri: attachment.imageUrl }} style={styles.attachmentImage} />
        )}
        <View style={styles.attachmentContent}>
          <View style={styles.attachmentHeader}>
            {getAttachmentIcon()}
            <Text style={styles.attachmentType}>
              {attachment.type === 'trip' ? 'Trip Card' :
               attachment.type === 'location' ? 'Location' :
               attachment.type === 'planner' ? 'Itinerary' : 'Attachment'}
            </Text>
          </View>
          <Text style={styles.attachmentTitle} numberOfLines={1}>{attachment.title}</Text>
          {attachment.subtitle && (
            <Text style={styles.attachmentSubtitle} numberOfLines={1}>{attachment.subtitle}</Text>
          )}
        </View>
      </View>
    );
  };

  const renderMessageStatus = (msg: Message) => {
    if (!msg.isMe) return null;

    switch (msg.status) {
      case 'sending':
        return <ActivityIndicator size="small" color="#8E8E93" style={styles.statusIndicator} />;
      case 'sent':
        return <CheckCheck size={14} color="#00B894" style={styles.statusIndicator} />;
      case 'failed':
        return (
          <View style={styles.failedActions}>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => msg.tempId && retryMessage(msg.tempId)}
            >
              <RefreshCw size={14} color="#E17055" />
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => msg.tempId && deleteFailedMessage(msg.tempId)}
            >
              <AlertCircle size={14} color="#999" />
            </TouchableOpacity>
          </View>
        );
      default:
        return <Check size={14} color="#8E8E93" style={styles.statusIndicator} />;
    }
  };

  const renderMessage = (msg: Message, index: number) => {
    const showAvatar = !msg.isMe && (index === 0 || messages[index - 1]?.senderId !== msg.senderId);
    const isFailed = msg.status === 'failed';

    return (
      <View
        key={msg.id}
        style={[
          styles.messageContainer,
          msg.isMe ? styles.myMessageContainer : styles.otherMessageContainer,
        ]}
      >
        {!msg.isMe && chatData.isGroup && showAvatar && (
          <Image source={{ uri: msg.senderAvatar }} style={styles.messageAvatar} />
        )}
        {!msg.isMe && chatData.isGroup && !showAvatar && (
          <View style={styles.messageAvatarPlaceholder} />
        )}

        <View style={styles.messageContent}>
          {!msg.isMe && chatData.isGroup && showAvatar && (
            <Text style={styles.senderName}>{msg.senderName}</Text>
          )}

          <View
            style={[
              styles.messageBubble,
              msg.isMe ? styles.myMessage : styles.otherMessage,
              isFailed && styles.failedMessage,
            ]}
          >
            {msg.attachment && renderAttachment(msg.attachment)}
            {msg.image && (
              <Image source={{ uri: msg.image }} style={styles.messageImage} />
            )}
            <Text style={[styles.messageText, msg.isMe && styles.myMessageText]}>
              {msg.text}
            </Text>
          </View>

          <View style={[styles.messageTimeContainer, msg.isMe && styles.myMessageTimeContainer]}>
            <Text style={styles.messageTime}>{msg.time}</Text>
            {renderMessageStatus(msg)}
          </View>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!otherTyping) return null;

    return (
      <View style={[styles.messageContainer, styles.otherMessageContainer]}>
        <View style={styles.typingBubble}>
          <View style={styles.typingDots}>
            <View style={[styles.typingDot, styles.typingDot1]} />
            <View style={[styles.typingDot, styles.typingDot2]} />
            <View style={[styles.typingDot, styles.typingDot3]} />
          </View>
        </View>
      </View>
    );
  };

  const renderSidebar = () => {
    if (chatData.isGroup) {
      return (
        <View style={styles.sidebar}>
          <View style={styles.sidebarHeader}>
            <View style={[styles.sidebarGroupAvatar, { backgroundColor: getGroupColor() }]}>
              <Text style={styles.sidebarGroupAvatarText}>{chatData.memberCount}</Text>
            </View>
            <Text style={styles.sidebarName}>{chatData.name}</Text>
            {chatData.tripDetails && (
              <Text style={styles.sidebarSubtitle}>{chatData.tripDetails.createdDate}</Text>
            )}
            <View style={styles.sidebarTags}>
              {chatData.tags.map((tag, index) => (
                <View key={index} style={[styles.sidebarTag, index === 0 && styles.activeTag]}>
                  <Text style={[styles.sidebarTagText, index === 0 && styles.activeTagText]}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sidebarActions}>
            <TouchableOpacity style={styles.tripDetailsButton} onPress={() => router.push('/(tabs)/(social)/group-info')}>
              <Text style={styles.tripDetailsButtonText}>Trip Details</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.muteButton}>
              <BellOff size={18} color="#666" />
              <Text style={styles.muteButtonText}>Mute</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.membersSection}>
            <View style={styles.membersSectionHeader}>
              <Text style={styles.membersSectionTitle}>Members</Text>
              <TouchableOpacity>
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
            </View>
            {chatData.members?.map((member) => (
              <View key={member.id} style={styles.memberItem}>
                {member.id === 'me' ? (
                  <View style={styles.youAvatar}>
                    <Text style={styles.youAvatarText}>You</Text>
                  </View>
                ) : (
                  <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
                )}
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRole}>{member.role}</Text>
                </View>
                {member.isOnline && member.id !== 'me' && <View style={styles.memberOnline} />}
              </View>
            ))}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Image source={{ uri: chatData.avatar }} style={styles.sidebarAvatar} />
          <Text style={styles.sidebarName}>{chatData.name}</Text>
          {chatData.username && (
            <Text style={styles.sidebarUsername}>{chatData.username}</Text>
          )}
          <View style={styles.sidebarTags}>
            {chatData.tags.map((tag, index) => (
              <View key={index} style={styles.sidebarTag}>
                <Text style={styles.sidebarTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.viewProfileButton}>
          <Text style={styles.viewProfileButtonText}>View Profile</Text>
        </TouchableOpacity>

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionButton}>
            <Phone size={20} color="#666" />
            <Text style={styles.quickActionText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionButton}>
            <Video size={20} color="#666" />
            <Text style={styles.quickActionText}>Video</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionButton}>
            <BellOff size={20} color="#666" />
            <Text style={styles.quickActionText}>Mute</Text>
          </TouchableOpacity>
        </View>

        {chatData.sharedTrips && chatData.sharedTrips.length > 0 && (
          <View style={styles.sharedSection}>
            <Text style={styles.sharedSectionTitle}>Shared Trips</Text>
            {chatData.sharedTrips.map((trip) => (
              <View key={trip.id} style={styles.sharedTripItem}>
                {trip.image && (
                  <Image source={{ uri: trip.image }} style={styles.sharedTripImage} />
                )}
                <View style={styles.sharedTripInfo}>
                  <Text style={styles.sharedTripName}>{trip.name}</Text>
                  <Text style={styles.sharedTripDate}>{trip.date}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.sharedSection}>
          <Text style={styles.sharedSectionTitle}>Shared Media</Text>
          <View style={styles.sharedMediaGrid}>
            {messages.filter(m => m.image).slice(0, 4).map((m, i) => (
              <Image key={i} source={{ uri: m.image }} style={styles.sharedMediaItem} />
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.mainContainer}>
        <View style={[styles.chatContainer, isWideScreen && styles.chatContainerWide]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color="#1A1A2E" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.headerInfo} onPress={() => setShowSidebar(!showSidebar)}>
              {chatData.isGroup ? (
                <View style={[styles.headerGroupAvatar, { backgroundColor: getGroupColor() }]}>
                  <Text style={styles.headerGroupAvatarText}>{chatData.memberCount}</Text>
                </View>
              ) : (
                <View style={styles.headerAvatarContainer}>
                  <Image source={{ uri: chatData.avatar }} style={styles.headerAvatar} />
                  {chatData.isOnline && <View style={styles.headerOnline} />}
                </View>
              )}
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerName}>{chatData.name}</Text>
                {chatData.isGroup ? (
                  <Text style={styles.headerStatus}>
                    👥 {chatData.memberCount} members • {chatData.onlineCount} online
                  </Text>
                ) : otherTyping ? (
                  <Text style={[styles.headerStatus, styles.typingStatus]}>typing...</Text>
                ) : (
                  <Text style={[styles.headerStatus, chatData.isOnline && styles.onlineStatus]}>
                    {chatData.isOnline ? '● Online' : 'Offline'}
                  </Text>
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerActionButton}>
                <Phone size={20} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionButton}>
                <Video size={20} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionButton} onPress={() => setShowSidebar(!showSidebar)}>
                <MoreVertical size={20} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.dateIndicator}>
            <Text style={styles.dateIndicatorText}>Today</Text>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg, index) => renderMessage(msg, index))}
            {renderTypingIndicator()}
          </ScrollView>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={100}
          >
            <View style={styles.inputContainer}>
              <TouchableOpacity
                style={styles.attachButton}
                onPress={() => router.push('/(tabs)/(social)/chat-attachments')}
              >
                <Plus size={22} color="#666" />
              </TouchableOpacity>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder={chatData.isGroup ? `Message ${chatData.name}...` : "Type a message..."}
                  placeholderTextColor="#8E8E93"
                  value={message}
                  onChangeText={handleTextChange}
                  multiline
                />
                <TouchableOpacity style={styles.emojiButton}>
                  <Smile size={20} color="#8E8E93" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.clipButton}>
                  <Paperclip size={20} color="#8E8E93" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.sendButton, message.trim() && styles.sendButtonActive]}
                onPress={sendMessage}
                disabled={!message.trim()}
              >
                <Send size={20} color={message.trim() ? '#fff' : '#8E8E93'} />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>

        {(showSidebar || isWideScreen) && (
          <View style={styles.sidebarContainer}>
            {renderSidebar()}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mainContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  chatContainer: {
    flex: 1,
  },
  chatContainerWide: {
    flex: 2,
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
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatarContainer: {
    position: 'relative',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerGroupAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGroupAvatarText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  headerOnline: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00B894',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  headerStatus: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  onlineStatus: {
    color: '#00B894',
  },
  typingStatus: {
    color: '#6C5CE7',
    fontStyle: 'italic',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateIndicator: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dateIndicatorText: {
    fontSize: 12,
    color: '#8E8E93',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  messageAvatarPlaceholder: {
    width: 32,
    marginRight: 8,
  },
  messageContent: {
    maxWidth: '75%',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6C5CE7',
    marginBottom: 4,
    marginLeft: 4,
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    overflow: 'hidden',
  },
  myMessage: {
    backgroundColor: '#6C5CE7',
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  failedMessage: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  messageImage: {
    width: 220,
    height: 160,
    borderRadius: 12,
    marginBottom: 8,
    marginHorizontal: -6,
    marginTop: -2,
  },
  messageText: {
    fontSize: 15,
    color: '#1A1A2E',
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  messageTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginLeft: 4,
    gap: 6,
  },
  myMessageTimeContainer: {
    justifyContent: 'flex-end',
    marginRight: 4,
  },
  messageTime: {
    fontSize: 11,
    color: '#8E8E93',
  },
  statusIndicator: {
    marginLeft: 4,
  },
  failedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 4,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  retryText: {
    fontSize: 11,
    color: '#E17055',
    fontWeight: '500' as const,
  },
  deleteButton: {
    padding: 2,
  },
  attachmentContainer: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    marginHorizontal: -6,
    marginTop: -2,
  },
  attachmentImage: {
    width: '100%',
    height: 100,
  },
  attachmentContent: {
    padding: 10,
  },
  attachmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  attachmentType: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '500' as const,
    textTransform: 'uppercase',
  },
  attachmentTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  attachmentSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  typingBubble: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8E8E93',
  },
  typingDot1: {
    opacity: 0.4,
  },
  typingDot2: {
    opacity: 0.6,
  },
  typingDot3: {
    opacity: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 10,
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A2E',
    maxHeight: 100,
  },
  emojiButton: {
    marginLeft: 8,
  },
  clipButton: {
    marginLeft: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  sidebarContainer: {
    width: 280,
    borderLeftWidth: 1,
    borderLeftColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  sidebar: {
    flex: 1,
    padding: 20,
  },
  sidebarHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  sidebarAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  sidebarGroupAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sidebarGroupAvatarText: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#fff',
  },
  sidebarName: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 4,
    textAlign: 'center',
  },
  sidebarUsername: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  sidebarSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 12,
  },
  sidebarTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  sidebarTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  activeTag: {
    backgroundColor: '#6C5CE7',
  },
  sidebarTagText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500' as const,
  },
  activeTagText: {
    color: '#fff',
  },
  viewProfileButton: {
    backgroundColor: '#00B894',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  viewProfileButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 24,
  },
  quickActionButton: {
    alignItems: 'center',
    gap: 6,
  },
  quickActionText: {
    fontSize: 12,
    color: '#666',
  },
  sharedSection: {
    marginBottom: 20,
  },
  sharedSectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A2E',
    marginBottom: 12,
  },
  sharedTripItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  sharedTripImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  sharedTripInfo: {
    flex: 1,
  },
  sharedTripName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#1A1A2E',
  },
  sharedTripDate: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  sharedMediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sharedMediaItem: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  sidebarActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  tripDetailsButton: {
    flex: 1,
    backgroundColor: '#6C5CE7',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  tripDetailsButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  muteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  muteButtonText: {
    fontSize: 14,
    color: '#666',
  },
  membersSection: {
    marginTop: 10,
  },
  membersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  membersSectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A2E',
  },
  addText: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '500' as const,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  youAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C5CE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  youAvatarText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#1A1A2E',
  },
  memberRole: {
    fontSize: 12,
    color: '#8E8E93',
  },
  memberOnline: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00B894',
  },
});
