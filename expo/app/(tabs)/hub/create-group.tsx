import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';

const ACCENT = '#6C63FF';

interface Friend {
  id: string;
  username: string;
  display_name: string | null;
}

function getInitials(displayName: string | null, username: string): string {
  const name = displayName?.trim() || username;
  const parts = name.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    header: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingBottom: 12, gap: 8,
    },
    cancelBtn: { padding: 8 },
    cancelText: { fontSize: 16, color: 'rgba(167,139,250,0.7)' },
    headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: theme.textPrimary },
    createBtn: {
      paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12,
      backgroundColor: ACCENT,
    },
    createBtnDisabled: { backgroundColor: 'rgba(108,99,255,0.3)' },
    createBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    sectionLabel: {
      fontSize: 12, fontWeight: '700', letterSpacing: 0.8,
      color: 'rgba(167,139,250,0.5)', textTransform: 'uppercase',
      marginBottom: 10, marginTop: 20,
    },
    typeRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
    typeBtn: {
      flex: 1, paddingVertical: 12, borderRadius: 14,
      alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 7,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    typeBtnActive: {
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderColor: 'rgba(108,99,255,0.4)',
    },
    typeBtnText: { fontSize: 14, fontWeight: '600', color: theme.textMuted },
    typeBtnTextActive: { color: '#a78bfa' },
    inputWrap: {
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
      borderRadius: 14, paddingHorizontal: 16, height: 50, justifyContent: 'center',
    },
    input: { fontSize: 15, color: theme.textPrimary },
    friendRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 14, padding: 14, marginBottom: 8,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    friendRowSelected: {
      backgroundColor: 'rgba(108,99,255,0.08)',
      borderColor: 'rgba(108,99,255,0.3)',
    },
    avatarCircle: {
      width: 40, height: 40, borderRadius: 20,
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    avatarText: { fontSize: 14, fontWeight: '700', color: ACCENT },
    friendInfo: { flex: 1 },
    friendName: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
    friendUsername: { fontSize: 12, color: 'rgba(167,139,250,0.6)', marginTop: 2 },
    checkCircle: {
      width: 24, height: 24, borderRadius: 12,
      borderWidth: 1.5, borderColor: 'rgba(108,99,255,0.3)',
      alignItems: 'center', justifyContent: 'center',
    },
    checkCircleSelected: {
      backgroundColor: ACCENT, borderColor: ACCENT,
    },
    emptyText: { fontSize: 14, color: theme.textMuted, textAlign: 'center', paddingVertical: 24 },
    errorText: { fontSize: 13, color: 'rgba(255,59,48,0.8)', marginTop: 8 },
  });
}

type ConvType = 'dm' | 'group';

export default function CreateGroupScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [convType, setConvType] = useState<ConvType>('dm');
  const [groupName, setGroupName] = useState('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFriends = useCallback(async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('friendships')
      .select(`
        requester_id, addressee_id,
        requester_profile:user_profiles!friendships_requester_id_fkey(id, username, display_name),
        addressee_profile:user_profiles!friendships_addressee_id_fkey(id, username, display_name)
      `)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
      .eq('status', 'accepted');

    if (!data) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const list: Friend[] = (data as any[]).map((f) => {
      const p = f.requester_id === user.id ? f.addressee_profile : f.requester_profile;
      return p ? { id: p.id, username: p.username, display_name: p.display_name } : null;
    }).filter(Boolean) as Friend[];
    setFriends(list);
  }, [user?.id]);

  useEffect(() => {
    fetchFriends().finally(() => setLoading(false));
  }, [fetchFriends]);

  const toggleSelect = useCallback((id: string) => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        if (convType === 'dm') next.clear();
        next.add(id);
      }
      return next;
    });
  }, [convType]);

  const canCreate = useMemo(() => {
    if (selectedIds.size === 0) return false;
    if (convType === 'group' && !groupName.trim()) return false;
    return true;
  }, [selectedIds, convType, groupName]);

  const handleCreate = useCallback(async () => {
    if (!canCreate || !user?.id) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCreating(true);
    setError(null);

    try {
      const { data: conv, error: convErr } = await supabase
        .from('conversations')
        .insert({
          type: convType,
          name: convType === 'group' ? groupName.trim() : null,
          created_by: user.id,
        })
        .select('id')
        .single();

      if (convErr || !conv) {
        setError('Could not create conversation. Please try again.');
        setCreating(false);
        return;
      }

      const memberInserts = [
        { conversation_id: conv.id, user_id: user.id },
        ...Array.from(selectedIds).map((uid) => ({ conversation_id: conv.id, user_id: uid })),
      ];

      const { error: membersErr } = await supabase
        .from('conversation_members')
        .insert(memberInserts);

      if (membersErr) {
        setError('Could not add members. Please try again.');
        setCreating(false);
        return;
      }

      const name = convType === 'group'
        ? groupName.trim()
        : (friends.find((f) => selectedIds.has(f.id))?.display_name
            ?? friends.find((f) => selectedIds.has(f.id))?.username
            ?? 'Conversation');

      router.replace({
        pathname: '/(tabs)/hub/conversation',
        params: { id: conv.id, name },
      });
    } catch {
      setError('Something went wrong. Please try again.');
      setCreating(false);
    }
  }, [canCreate, user?.id, convType, groupName, selectedIds, friends, router]);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Conversation</Text>
          <TouchableOpacity
            style={[styles.createBtn, !canCreate && styles.createBtnDisabled]}
            onPress={() => void handleCreate()}
            disabled={!canCreate || creating}
            activeOpacity={0.8}
          >
            {creating
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.createBtnText}>Create</Text>}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionLabel}>Type</Text>
          <View style={styles.typeRow}>
            <TouchableOpacity
              style={[styles.typeBtn, convType === 'dm' && styles.typeBtnActive]}
              onPress={() => { setConvType('dm'); setSelectedIds(new Set()); }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="chatbubble-outline"
                size={16}
                color={convType === 'dm' ? '#a78bfa' : theme.textMuted}
              />
              <Text style={[styles.typeBtnText, convType === 'dm' && styles.typeBtnTextActive]}>
                Direct Message
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, convType === 'group' && styles.typeBtnActive]}
              onPress={() => setConvType('group')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="people-outline"
                size={16}
                color={convType === 'group' ? '#a78bfa' : theme.textMuted}
              />
              <Text style={[styles.typeBtnText, convType === 'group' && styles.typeBtnTextActive]}>
                Group Chat
              </Text>
            </TouchableOpacity>
          </View>

          {convType === 'group' && (
            <>
              <Text style={styles.sectionLabel}>Group Name</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter group name..."
                  placeholderTextColor="rgba(167,139,250,0.4)"
                  value={groupName}
                  onChangeText={setGroupName}
                  maxLength={60}
                />
              </View>
            </>
          )}

          <Text style={styles.sectionLabel}>
            {convType === 'dm' ? 'Select Friend' : `Select Members (${selectedIds.size} selected)`}
          </Text>

          {loading ? (
            <ActivityIndicator color={ACCENT} style={{ paddingVertical: 24 }} />
          ) : friends.length === 0 ? (
            <Text style={styles.emptyText}>
              {'No friends yet.\nAdd friends first to start a conversation.'}
            </Text>
          ) : (
            friends.map((friend) => {
              const selected = selectedIds.has(friend.id);
              const initials = getInitials(friend.display_name, friend.username);
              return (
                <TouchableOpacity
                  key={friend.id}
                  style={[styles.friendRow, selected && styles.friendRowSelected]}
                  onPress={() => toggleSelect(friend.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                  <View style={styles.friendInfo}>
                    <Text style={styles.friendName}>{friend.display_name || friend.username}</Text>
                    <Text style={styles.friendUsername}>@{friend.username}</Text>
                  </View>
                  <View style={[styles.checkCircle, selected && styles.checkCircleSelected]}>
                    {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                </TouchableOpacity>
              );
            })
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
