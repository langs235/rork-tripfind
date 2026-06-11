import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';

const ACCENT = '#6C63FF';

interface Message {
  id: string;
  sender_id: string;
  content: string;
  message_type: string;
  trip_payload: Record<string, unknown> | null;
  created_at: string;
  sender_profile?: { username: string; display_name: string | null } | null;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function TripShareCard({ payload, theme }: { payload: Record<string, unknown>; theme: Theme }) {
  return (
    <View style={[tripCardStyles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
      <View style={tripCardStyles.iconWrap}>
        <Ionicons name="airplane-outline" size={20} color={ACCENT} />
      </View>
      <View style={tripCardStyles.info}>
        <Text style={tripCardStyles.dest} numberOfLines={1}>
          {(payload.destination_name as string) ?? 'Trip'}
        </Text>
        <Text style={[tripCardStyles.sub, { color: theme.textMuted }]}>Shared trip</Text>
      </View>
    </View>
  );
}

const tripCardStyles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, padding: 12, marginTop: 6,
    borderWidth: 1,
  },
  iconWrap: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: 'rgba(108,99,255,0.1)',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  info: { flex: 1 },
  dest: { fontSize: 14, fontWeight: '600', color: '#F0EEFF' },
  sub: { fontSize: 12, marginTop: 2 },
});

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    header: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingBottom: 12, gap: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: {
      flex: 1, fontSize: 17, fontWeight: '700', color: theme.textPrimary,
    },
    listContent: { paddingHorizontal: 16, paddingVertical: 12 },
    msgWrap: { marginBottom: 8, maxWidth: '80%' },
    msgWrapOwn: { alignSelf: 'flex-end' },
    msgWrapOther: { alignSelf: 'flex-start' },
    senderName: {
      fontSize: 11, color: 'rgba(167,139,250,0.6)',
      marginBottom: 3, marginLeft: 4,
    },
    bubble: {
      borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10,
    },
    bubbleOwn: {
      backgroundColor: 'rgba(108,99,255,0.25)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.4)',
      borderBottomRightRadius: 4,
    },
    bubbleOther: {
      backgroundColor: 'rgba(255,255,255,0.06)',
      borderBottomLeftRadius: 4,
    },
    bubbleText: { fontSize: 15, lineHeight: 21 },
    bubbleTextOwn: { color: '#F0EEFF' },
    bubbleTextOther: { color: '#F0EEFF' },
    timeText: {
      fontSize: 10, marginTop: 3, marginHorizontal: 4,
      color: 'rgba(167,139,250,0.4)',
    },
    timeTextOwn: { textAlign: 'right' },
    systemMsg: {
      alignSelf: 'center', marginVertical: 8,
      paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.04)',
    },
    systemText: { fontSize: 12, color: 'rgba(167,139,250,0.5)' },
    inputRow: {
      flexDirection: 'row', alignItems: 'flex-end',
      paddingHorizontal: 16, paddingVertical: 12, gap: 10,
      borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.cardBorder,
      backgroundColor: theme.background,
    },
    inputWrap: {
      flex: 1, minHeight: 44, maxHeight: 120,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
      borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center',
    },
    input: { fontSize: 15, color: theme.textPrimary, maxHeight: 100 },
    sendBtn: {
      width: 44, height: 44, borderRadius: 22,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: ACCENT,
    },
    sendBtnDisabled: { backgroundColor: 'rgba(108,99,255,0.3)' },
    centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  });
}

export default function ConversationScreen() {
  const router = useRouter();
  const { id: conversationId, name: convName } = useLocalSearchParams<{ id: string; name: string }>();
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  const listRef = useRef<FlatList<Message>>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) return;
    const { data } = await supabase
      .from('messages')
      .select(`
        id, sender_id, content, message_type, trip_payload, created_at,
        sender_profile:user_profiles!messages_sender_id_fkey(username, display_name)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(100);
    if (data) setMessages(data as unknown as Message[]);
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    fetchMessages().finally(() => setLoading(false));
  }, [fetchMessages, conversationId]);

  useEffect(() => {
    if (!conversationId) return;

    const ch = supabase
      .channel(`conversation-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === (payload.new as Message).id)) return prev;
            return [...prev, payload.new as Message];
          });
          setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
        },
      )
      .subscribe();

    channelRef.current = ch;
    return () => { void supabase.removeChannel(ch); };
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId || !user?.id) return;
    void supabase
      .from('conversation_members')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);
  }, [conversationId, user?.id, messages.length]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 100);
    }
  }, [loading]);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || !user?.id || !conversationId) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInputText('');
    setSending(true);
    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: user.id,
      content: text,
      message_type: 'text',
    });
    setSending(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [inputText, user?.id, conversationId]);

  const renderMessage = useCallback(({ item, index }: { item: Message; index: number }) => {
    const isOwn = item.sender_id === user?.id;
    const prevMsg = messages[index - 1];
    const showSender = !isOwn && (!prevMsg || prevMsg.sender_id !== item.sender_id);

    if (item.message_type === 'system') {
      return (
        <View style={styles.systemMsg}>
          <Text style={styles.systemText}>{item.content}</Text>
        </View>
      );
    }

    return (
      <View style={[styles.msgWrap, isOwn ? styles.msgWrapOwn : styles.msgWrapOther]}>
        {showSender && item.sender_profile && (
          <Text style={styles.senderName}>
            {item.sender_profile.display_name || item.sender_profile.username}
          </Text>
        )}
        <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
          <Text style={[styles.bubbleText, isOwn ? styles.bubbleTextOwn : styles.bubbleTextOther]}>
            {item.content}
          </Text>
          {item.message_type === 'trip_share' && item.trip_payload && (
            <TripShareCard payload={item.trip_payload} theme={theme} />
          )}
        </View>
        <Text style={[styles.timeText, isOwn && styles.timeTextOwn]}>
          {formatTime(item.created_at)}
        </Text>
      </View>
    );
  }, [user?.id, messages, styles, theme]);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{convName ?? 'Conversation'}</Text>
        </View>

        {loading ? (
          <View style={styles.centerWrap}>
            <ActivityIndicator color={ACCENT} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          />
        )}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View style={styles.inputRow}>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Message..."
                placeholderTextColor="rgba(167,139,250,0.4)"
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={2000}
                returnKeyType="default"
              />
            </View>
            <TouchableOpacity
              style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
              onPress={() => void handleSend()}
              disabled={!inputText.trim() || sending}
              activeOpacity={0.8}
            >
              {sending
                ? <ActivityIndicator size="small" color="#fff" />
                : <Ionicons name="send" size={18} color="#fff" />}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
