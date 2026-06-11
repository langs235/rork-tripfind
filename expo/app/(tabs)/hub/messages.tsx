import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';

const ACCENT = '#6C63FF';

interface ConversationRow {
  id: string;
  type: 'dm' | 'group';
  name: string | null;
  updated_at: string;
  otherUser: { id: string; username: string; display_name: string | null } | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

function getInitials(name: string | null, username: string): string {
  const n = name?.trim() || username;
  const parts = n.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return n.slice(0, 2).toUpperCase();
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60_000) return 'now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    header: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 20, paddingBottom: 12, gap: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: theme.textPrimary },
    newBtn: {
      width: 38, height: 38, borderRadius: 13,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    convRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 16, padding: 14, marginBottom: 10,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    avatarCircle: {
      width: 48, height: 48, borderRadius: 24,
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    groupIconCircle: {
      width: 48, height: 48, borderRadius: 24,
      backgroundColor: 'rgba(0,212,160,0.1)',
      borderWidth: 1, borderColor: 'rgba(0,212,160,0.25)',
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    avatarText: { fontSize: 17, fontWeight: '700', color: ACCENT },
    convInfo: { flex: 1 },
    convName: { fontSize: 15, fontWeight: '600', color: theme.textPrimary, marginBottom: 3 },
    lastMsg: { fontSize: 13, color: theme.textMuted, numberOfLines: 1 } as never,
    convMeta: { alignItems: 'flex-end', gap: 6 },
    timeText: { fontSize: 11, color: theme.textMuted },
    unreadBadge: {
      minWidth: 20, height: 20, borderRadius: 10,
      backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center',
      paddingHorizontal: 5,
    },
    unreadText: { fontSize: 11, fontWeight: '700', color: '#fff' },
    centerWrap: { paddingVertical: 60, alignItems: 'center', gap: 12 },
    emptyText: { fontSize: 14, color: theme.textMuted, textAlign: 'center' },
    newConvBtn: {
      marginTop: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14,
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    newConvBtnText: { fontSize: 14, fontWeight: '600', color: '#a78bfa' },
  });
}

export default function MessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchConversations = useCallback(async () => {
    if (!user?.id) return;

    const { data: memberRows } = await supabase
      .from('conversation_members')
      .select(`
        conversation_id, last_read_at,
        conversations(id, type, name, updated_at, created_by),
        user_profiles(id, username, display_name)
      `)
      .eq('user_id', user.id)
      .order('last_read_at', { ascending: false });

    if (!memberRows) return;

    const convIds = memberRows.map((r) => (r as never as { conversation_id: string }).conversation_id);
    if (convIds.length === 0) { setConversations([]); return; }

    const { data: allMembers } = await supabase
      .from('conversation_members')
      .select('conversation_id, user_id, user_profiles(id, username, display_name)')
      .in('conversation_id', convIds)
      .neq('user_id', user.id);

    const { data: lastMsgs } = await supabase
      .from('messages')
      .select('conversation_id, content, created_at, sender_id')
      .in('conversation_id', convIds)
      .order('created_at', { ascending: false });

    const { data: unreadMsgs } = await supabase
      .from('messages')
      .select('conversation_id, created_at')
      .in('conversation_id', convIds)
      .neq('sender_id', user.id);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lastMsgByConv: Record<string, any> = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const m of (lastMsgs as any[]) ?? []) {
      if (!lastMsgByConv[m.conversation_id]) lastMsgByConv[m.conversation_id] = m;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const otherMembersByConv: Record<string, any> = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const m of (allMembers as any[]) ?? []) {
      if (!otherMembersByConv[m.conversation_id]) otherMembersByConv[m.conversation_id] = m.user_profiles;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: ConversationRow[] = (memberRows as any[]).map((row) => {
      const conv = row.conversations;
      if (!conv) return null;
      const lastRead = new Date(row.last_read_at).getTime();
      const unread = ((unreadMsgs ?? []) as { conversation_id: string; created_at: string }[])
        .filter((m) => m.conversation_id === conv.id && new Date(m.created_at).getTime() > lastRead)
        .length;
      const lastMsg = lastMsgByConv[conv.id];
      return {
        id: conv.id,
        type: conv.type,
        name: conv.name,
        updated_at: conv.updated_at,
        otherUser: otherMembersByConv[conv.id] ?? null,
        lastMessage: lastMsg?.content ?? null,
        lastMessageAt: lastMsg?.created_at ?? null,
        unreadCount: unread,
      } as ConversationRow;
    }).filter(Boolean) as ConversationRow[];

    rows.sort((a, b) => {
      const tA = a.lastMessageAt ?? a.updated_at;
      const tB = b.lastMessageAt ?? b.updated_at;
      return new Date(tB).getTime() - new Date(tA).getTime();
    });

    setConversations(rows);
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    fetchConversations().finally(() => setLoading(false));
  }, [fetchConversations, user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    const ch = supabase
      .channel(`messages-list-${user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => { void fetchConversations(); },
      )
      .subscribe();

    channelRef.current = ch;
    return () => { void supabase.removeChannel(ch); };
  }, [user?.id, fetchConversations]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchConversations();
    setRefreshing(false);
  }, [fetchConversations]);

  const getConvName = (conv: ConversationRow): string => {
    if (conv.type === 'group') return conv.name ?? 'Group';
    if (conv.otherUser) return conv.otherUser.display_name || conv.otherUser.username;
    return 'Conversation';
  };

  const getConvInitials = (conv: ConversationRow): string => {
    if (conv.type === 'group') return conv.name?.slice(0, 2).toUpperCase() ?? 'GR';
    if (conv.otherUser) return getInitials(conv.otherUser.display_name, conv.otherUser.username);
    return '??';
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Messages</Text>
          <TouchableOpacity
            style={styles.newBtn}
            onPress={() => router.push('/(tabs)/hub/create-group')}
            activeOpacity={0.7}
          >
            <Ionicons name="create-outline" size={18} color="#a78bfa" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centerWrap}>
            <ActivityIndicator color={ACCENT} />
          </View>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
          >
            {conversations.length === 0 ? (
              <View style={styles.centerWrap}>
                <Ionicons name="chatbubbles-outline" size={48} color="rgba(108,99,255,0.3)" />
                <Text style={styles.emptyText}>No messages yet</Text>
                <TouchableOpacity
                  style={styles.newConvBtn}
                  onPress={() => router.push('/(tabs)/hub/create-group')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.newConvBtnText}>Start a conversation</Text>
                </TouchableOpacity>
              </View>
            ) : (
              conversations.map((conv) => (
                <TouchableOpacity
                  key={conv.id}
                  style={styles.convRow}
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/hub/conversation',
                      params: { id: conv.id, name: getConvName(conv) },
                    })
                  }
                  activeOpacity={0.8}
                >
                  {conv.type === 'group' ? (
                    <View style={styles.groupIconCircle}>
                      <Ionicons name="people-outline" size={22} color="rgba(0,212,160,0.7)" />
                    </View>
                  ) : (
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarText}>{getConvInitials(conv)}</Text>
                    </View>
                  )}

                  <View style={styles.convInfo}>
                    <Text style={styles.convName} numberOfLines={1}>{getConvName(conv)}</Text>
                    {conv.lastMessage && (
                      <Text style={styles.lastMsg} numberOfLines={1}>{conv.lastMessage}</Text>
                    )}
                  </View>

                  <View style={styles.convMeta}>
                    {conv.lastMessageAt && (
                      <Text style={styles.timeText}>{formatTime(conv.lastMessageAt)}</Text>
                    )}
                    {conv.unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>
                          {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
