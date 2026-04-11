import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock } from 'lucide-react-native';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { getAchievements, type Achievement } from '@/lib/achievements';

const CATEGORY_LABELS: Record<string, string> = {
  planning: '🗓 Planning',
  travel: '✈️ Travel',
  exploration: '🌍 Exploration',
  social: '💬 Social',
};

export default function AchievementsScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    getAchievements().then(setAchievements);
  }, []);

  const categories = ['planning', 'travel', 'exploration', 'social'] as const;
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Achievements</Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              {unlockedCount} / {achievements.length} unlocked
            </Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        {/* Progress bar */}
        <View style={[styles.progressWrap, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#EEE' }]}>
          <View
            style={[styles.progressBar, {
              width: `${achievements.length > 0 ? (unlockedCount / achievements.length) * 100 : 0}%`,
              backgroundColor: colors.primary,
            }]}
          />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {categories.map(cat => {
            const catAchievements = achievements.filter(a => a.category === cat);
            return (
              <View key={cat} style={styles.section}>
                <Text style={[styles.sectionLabel, { color: colors.text }]}>{CATEGORY_LABELS[cat]}</Text>
                <View style={[styles.grid, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#fff', borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#EFEFEF' }]}>
                  {catAchievements.map((ach, idx) => (
                    <View
                      key={ach.id}
                      style={[
                        styles.achItem,
                        idx < catAchievements.length - 1 && { borderBottomWidth: 1, borderBottomColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F0EEFF' },
                      ]}
                    >
                      <View style={[
                        styles.emojiWrap,
                        ach.unlocked
                          ? { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : 'rgba(107,78,255,0.08)' }
                          : { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F5F5F5' },
                      ]}>
                        {ach.unlocked
                          ? <Text style={styles.emoji}>{ach.emoji}</Text>
                          : <Lock size={18} color={isDarkMode ? 'rgba(255,255,255,0.25)' : '#CCC'} />
                        }
                      </View>
                      <View style={styles.achInfo}>
                        <Text style={[
                          styles.achTitle,
                          { color: ach.unlocked ? colors.text : (isDarkMode ? 'rgba(255,255,255,0.35)' : '#AAA') },
                        ]}>
                          {ach.title}
                        </Text>
                        <Text style={[
                          styles.achDesc,
                          { color: ach.unlocked ? colors.textSecondary : (isDarkMode ? 'rgba(255,255,255,0.2)' : '#CCC') },
                        ]}>
                          {ach.description}
                        </Text>
                        {ach.unlocked && ach.unlockedAt ? (
                          <Text style={[styles.achDate, { color: colors.primary }]}>
                            Unlocked {new Date(ach.unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </Text>
                        ) : null}
                      </View>
                      {ach.unlocked && (
                        <View style={[styles.unlockedBadge, { backgroundColor: isDarkMode ? 'rgba(16,185,129,0.15)' : '#ECFDF5' }]}>
                          <Text style={styles.unlockedBadgeText}>✓</Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' as const },
  headerSub: { fontSize: 12, marginTop: 2 },
  progressWrap: {
    height: 4, marginHorizontal: 16, marginBottom: 20, borderRadius: 2, overflow: 'hidden',
  },
  progressBar: { height: '100%', borderRadius: 2 },
  scroll: { paddingHorizontal: 16, gap: 24 },
  section: { gap: 10 },
  sectionLabel: { fontSize: 15, fontWeight: '700' as const, letterSpacing: -0.2 },
  grid: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  achItem: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14,
  },
  emojiWrap: {
    width: 46, height: 46, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  achInfo: { flex: 1, gap: 2 },
  achTitle: { fontSize: 14, fontWeight: '600' as const },
  achDesc: { fontSize: 12, lineHeight: 16 },
  achDate: { fontSize: 11, fontWeight: '500' as const, marginTop: 2 },
  unlockedBadge: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  unlockedBadgeText: { fontSize: 13, color: '#10B981', fontWeight: '700' as const },
});
