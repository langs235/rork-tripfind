import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Send, UserPlus, ThumbsUp, ThumbsDown, Minus, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useColors, SPACING, RADIUS, SHADOWS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';

interface ChatMessage {
  id: string;
  type: 'text' | 'trip_card' | 'system' | 'vote_result';
  sender: string;
  text?: string;
  trip?: {
    destination: string;
    country: string;
    reality_score: number;
    category: 'idea' | 'almost' | 'doable';
    price_range: string;
  };
  votes?: { yes: number; no: number; maybe: number };
  voted?: 'yes' | 'no' | 'maybe' | null;
  timestamp: string;
}

const CATEGORY_COLOR: Record<string, string> = {
  idea: '#F59E0B',
  almost: '#6C63FF',
  doable: '#00D4A0',
};

function makeSeedMessages(): ChatMessage[] {
  return [
    {
      id: 'm0',
      type: 'system',
      sender: 'system',
      text: 'Group created. Share a checked trip to get started.',
      timestamp: new Date().toISOString(),
    },
  ];
}

function TripVoteCard({
  message,
  onVote,
}: {
  message: ChatMessage;
  onVote: (msgId: string, vote: 'yes' | 'no' | 'maybe') => void;
}) {
  const colors = useColors();
  const trip = message.trip!;
  const catColor = CATEGORY_COLOR[trip.category] ?? colors.accent;
  const total = (message.votes?.yes ?? 0) + (message.votes?.no ?? 0) + (message.votes?.maybe ?? 0);

  return (
    <View style={[styles.tripVoteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* Trip info */}
      <View style={styles.tripVoteHeader}>
        <View>
          <Text style={[styles.tripVodeDest, { color: colors.textPrimary }]}>{trip.destination}</Text>
          <Text style={[styles.tripVodeCountry, { color: colors.textSecondary }]}>{trip.country}</Text>
        </View>
        <View style={[styles.scoreTag, { backgroundColor: catColor + '22' }]}>
          <Text style={[styles.scoreTagText, { color: catColor }]}>{trip.reality_score}</Text>
        </View>
      </View>

      <View style={styles.tripVodeMeta}>
        <View style={[styles.categoryTag, { borderColor: catColor + '55' }]}>
          <Text style={[styles.categoryTagText, { color: catColor }]}>
            {trip.category.charAt(0).toUpperCase() + trip.category.slice(1)}
          </Text>
        </View>
        <Text style={[styles.priceText, { color: colors.textMuted }]}>{trip.price_range}/person</Text>
      </View>

      {/* Vote buttons */}
      <View style={styles.voteRow}>
        {[
          { vote: 'yes' as const, icon: ThumbsUp, label: 'Yes', color: '#00D4A0' },
          { vote: 'no' as const, icon: ThumbsDown, label: 'No', color: '#FF5C5C' },
          { vote: 'maybe' as const, icon: Minus, label: 'Maybe', color: '#F59E0B' },
        ].map(({ vote, icon: Icon, label, color }) => {
          const count = message.votes?.[vote] ?? 0;
          const isVoted = message.voted === vote;
          return (
            <TouchableOpacity
              key={vote}
              style={[
                styles.voteBtn,
                {
                  backgroundColor: isVoted ? color + '22' : colors.surfaceRaised,
                  borderColor: isVoted ? color : colors.border,
                },
              ]}
              onPress={() => onVote(message.id, vote)}
              activeOpacity={0.75}
            >
              <Icon size={14} color={isVoted ? color : colors.textMuted} strokeWidth={2} />
              <Text style={[styles.voteBtnLabel, { color: isVoted ? color : colors.textSecondary }]}>
                {label}
              </Text>
              {count > 0 && (
                <Text style={[styles.voteCount, { color: isVoted ? color : colors.textMuted }]}>
                  {count}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {total >= 2 && (
        <Text style={[styles.voteInsight, { color: colors.textMuted }]}>
          {message.votes?.yes ?? 0}/{total} would go
        </Text>
      )}
    </View>
  );
}

export default function GroupChatScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const senderName = user?.email?.split('@')[0] ?? user?.id?.slice(0, 8) ?? 'Me';

  const [messages, setMessages] = useState<ChatMessage[]>(makeSeedMessages);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const msg: ChatMessage = {
      id: `m_${Date.now()}`,
      type: 'text',
      sender: senderName,
      text,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, msg]);
    setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  }, [input, senderName]);

  const handleShareTrip = useCallback(() => {
    // Demo: add a mock trip card
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const tripMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      type: 'trip_card',
      sender: senderName,
      trip: {
        destination: 'Kotor',
        country: 'Montenegro',
        reality_score: 82,
        category: 'doable',
        price_range: '€280–€420',
      },
      votes: { yes: 0, no: 0, maybe: 0 },
      voted: null,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tripMsg]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  }, [senderName]);

  const handleVote = useCallback((msgId: string, vote: 'yes' | 'no' | 'maybe') => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMessages(prev =>
      prev.map(m => {
        if (m.id !== msgId || m.type !== 'trip_card') return m;
        const prevVote = m.voted;
        const votes = { ...(m.votes ?? { yes: 0, no: 0, maybe: 0 }) };
        // Undo previous
        if (prevVote) votes[prevVote] = Math.max(0, votes[prevVote] - 1);
        // Apply new (toggle off if same)
        if (prevVote !== vote) votes[vote] = votes[vote] + 1;
        return { ...m, votes, voted: prevVote === vote ? null : vote };
      }),
    );
  }, []);

  const handleInvite = useCallback(() => {
    Alert.alert('Invite to group', 'Share this group link with friends:\ntripfind://group/' + id);
  }, [id]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {name ?? 'Group'}
            </Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>Trip decisions</Text>
          </View>
          <TouchableOpacity
            style={[styles.inviteBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleInvite}
            activeOpacity={0.7}
          >
            <UserPlus size={16} color={colors.accent} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={insets.top + 56}
        >
          <ScrollView
            ref={scrollRef}
            style={styles.messages}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map(msg => {
              if (msg.type === 'system') {
                return (
                  <View key={msg.id} style={styles.systemMsg}>
                    <Text style={[styles.systemText, { color: colors.textMuted }]}>{msg.text}</Text>
                  </View>
                );
              }

              if (msg.type === 'trip_card') {
                return (
                  <View key={msg.id} style={styles.msgWrap}>
                    <Text style={[styles.senderLabel, { color: colors.textMuted }]}>{msg.sender}</Text>
                    <TripVoteCard message={msg} onVote={handleVote} />
                  </View>
                );
              }

              return (
                <View key={msg.id} style={[styles.msgWrap, styles.msgWrapRight]}>
                  <View style={[styles.textBubble, { backgroundColor: colors.accent }]}>
                    <Text style={styles.textBubbleText}>{msg.text}</Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {/* Input bar */}
          <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
            {/* Share trip shortcut */}
            <TouchableOpacity
              style={[styles.shareTrip, { backgroundColor: colors.accent + '18', borderColor: colors.accent + '33' }]}
              onPress={handleShareTrip}
              activeOpacity={0.75}
            >
              <Zap size={14} color={colors.accent} strokeWidth={2.5} fill={colors.accent} />
              <Text style={[styles.shareTripText, { color: colors.accent }]}>Share trip</Text>
            </TouchableOpacity>

            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceRaised, color: colors.textPrimary }]}
              placeholder="Message…"
              placeholderTextColor={colors.textMuted}
              value={input}
              onChangeText={setInput}
              multiline
              returnKeyType="send"
              blurOnSubmit
              onSubmitEditing={handleSend}
            />

            <TouchableOpacity
              style={[
                styles.sendBtn,
                { backgroundColor: input.trim() ? colors.accent : colors.surfaceRaised },
              ]}
              onPress={handleSend}
              disabled={!input.trim()}
              activeOpacity={0.8}
            >
              <Send size={16} color={input.trim() ? '#fff' : colors.textMuted} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: SPACING.md,
  },
  backBtn: { padding: 2 },
  headerCenter: { flex: 1, gap: 1 },
  headerTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  headerSub: { fontSize: 12 },
  inviteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  messages: { flex: 1 },
  messagesContent: {
    padding: SPACING.xl,
    gap: SPACING.md,
    paddingBottom: SPACING.xxxl,
  },
  systemMsg: { alignItems: 'center', paddingVertical: SPACING.sm },
  systemText: { fontSize: 12, textAlign: 'center' },
  msgWrap: { gap: SPACING.xs },
  msgWrapRight: { alignItems: 'flex-end' },
  senderLabel: { fontSize: 11, marginLeft: 2 },
  textBubble: {
    maxWidth: '75%',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.large,
    borderBottomRightRadius: 4,
  },
  textBubbleText: { fontSize: 15, color: '#fff', lineHeight: 21 },
  tripVoteCard: {
    borderRadius: RADIUS.large,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  tripVoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  tripVodeDest: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  tripVodeCountry: { fontSize: 13, marginTop: 1 },
  scoreTag: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  scoreTagText: { fontSize: 14, fontWeight: '800' },
  tripVodeMeta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  categoryTag: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  categoryTagText: { fontSize: 11, fontWeight: '600' },
  priceText: { fontSize: 12 },
  voteRow: { flexDirection: 'row', gap: SPACING.sm },
  voteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.medium,
    borderWidth: 1,
  },
  voteBtnLabel: { fontSize: 12, fontWeight: '600' },
  voteCount: { fontSize: 11, fontWeight: '700' },
  voteInsight: { fontSize: 12, textAlign: 'center' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  shareTrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  shareTripText: { fontSize: 12, fontWeight: '600' },
  input: {
    flex: 1,
    borderRadius: RADIUS.large,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
