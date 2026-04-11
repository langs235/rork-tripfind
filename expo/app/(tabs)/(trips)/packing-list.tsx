import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Plus, Trash2, Check } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { checkAndUnlock } from '@/lib/achievements';

interface PackingItem {
  id: string;
  label: string;
  checked: boolean;
  custom?: boolean;
}

interface Section {
  title: string;
  emoji: string;
  items: PackingItem[];
}

function buildDefaultList(params: {
  destination?: string;
  country?: string;
  days?: string;
  activities?: string;
}): Section[] {
  const days = parseInt(params.days ?? '5', 10);
  const activities: string[] = params.activities ? JSON.parse(params.activities) : [];

  const make = (label: string): PackingItem => ({ id: Math.random().toString(36).slice(2), label, checked: false });

  const docs: PackingItem[] = [
    make('Passport'),
    make('Travel insurance documents'),
    make('Boarding passes'),
    make('Hotel confirmation'),
    make('Emergency contacts'),
  ];
  if (days > 7) docs.push(make('Visa documents'));

  const clothing: PackingItem[] = [
    make(`T-shirts (${Math.ceil(days * 0.6)}×)`),
    make(`Underwear (${days + 1}×)`),
    make(`Socks (${days + 1}×)`),
    make('Comfortable walking shoes'),
    make('Light jacket or sweater'),
    make('Pajamas'),
  ];
  if (days > 4) clothing.push(make('Smart outfit for evenings'));

  const toiletries: PackingItem[] = [
    make('Toothbrush & toothpaste'),
    make('Shampoo & conditioner'),
    make('Deodorant'),
    make('Sunscreen (SPF 30+)'),
    make('Moisturiser'),
    make('Medications & prescriptions'),
    make('Hand sanitiser'),
  ];

  const electronics: PackingItem[] = [
    make('Phone charger & cable'),
    make('Power bank'),
    make('Universal travel adapter'),
    make('Earphones / headphones'),
  ];

  const activityItems: PackingItem[] = [];
  const lower = activities.map(a => (typeof a === 'string' ? a : (a as { name?: string }).name ?? '')).join(' ').toLowerCase();
  if (lower.includes('swim') || lower.includes('beach') || lower.includes('snorkel')) {
    activityItems.push(make('Swimwear'), make('Beach towel'), make('Waterproof bag'));
  }
  if (lower.includes('hike') || lower.includes('trek') || lower.includes('mountain')) {
    activityItems.push(make('Hiking boots'), make('Blister plasters'), make('Reusable water bottle'));
  }
  if (lower.includes('ski') || lower.includes('snow')) {
    activityItems.push(make('Thermal base layers'), make('Ski gloves'), make('Lip balm & sunblock'));
  }
  if (lower.includes('museum') || lower.includes('gallery') || lower.includes('culture')) {
    activityItems.push(make('Comfortable flat shoes'), make('Small day bag'));
  }
  if (lower.includes('city') || lower.includes('tour') || lower.includes('sightseeing')) {
    activityItems.push(make('Portable city map / offline maps'), make('Small day bag'));
  }

  const sections: Section[] = [
    { title: 'Documents', emoji: '📄', items: docs },
    { title: 'Clothing', emoji: '👕', items: clothing },
    { title: 'Toiletries', emoji: '🪥', items: toiletries },
    { title: 'Electronics', emoji: '🔌', items: electronics },
  ];
  if (activityItems.length > 0) {
    sections.push({ title: 'Activity Gear', emoji: '🏄', items: activityItems });
  }
  return sections;
}

const storeKey = (bundleId: string) => `tripfind_packing_${bundleId}`;

export default function PackingListScreen() {
  const router = useRouter();
  const { bundleId, destination, country, days, activities } = useLocalSearchParams<{
    bundleId: string;
    destination?: string;
    country?: string;
    days?: string;
    activities?: string;
  }>();
  const { colors, isDarkMode } = useAppSettings();

  const [sections, setSections] = useState<Section[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [addingTo, setAddingTo] = useState<string | null>(null);

  // Load from storage or build default
  useEffect(() => {
    if (!bundleId) return;
    AsyncStorage.getItem(storeKey(bundleId)).then(raw => {
      if (raw) {
        try { setSections(JSON.parse(raw)); } catch { buildAndSet(); }
      } else {
        buildAndSet();
      }
      setLoaded(true);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bundleId]);

  const buildAndSet = () => {
    setSections(buildDefaultList({ destination, country, days, activities }));
  };

  const save = useCallback((updated: Section[]) => {
    setSections(updated);
    if (bundleId) AsyncStorage.setItem(storeKey(bundleId), JSON.stringify(updated));
  }, [bundleId]);

  const toggleItem = useCallback((sectionTitle: string, itemId: string) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSections(prev => {
      const updated = prev.map(s => s.title === sectionTitle
        ? { ...s, items: s.items.map(it => it.id === itemId ? { ...it, checked: !it.checked } : it) }
        : s
      );
      if (bundleId) AsyncStorage.setItem(storeKey(bundleId), JSON.stringify(updated));

      // Check if all items are checked → unlock achievement
      const allDone = updated.every(s => s.items.every(it => it.checked));
      if (allDone) void checkAndUnlock({ action: 'packing_list_complete' });

      return updated;
    });
  }, [bundleId]);

  const addCustomItem = useCallback((sectionTitle: string) => {
    if (!newItemText.trim()) return;
    const newItem: PackingItem = {
      id: Math.random().toString(36).slice(2),
      label: newItemText.trim(),
      checked: false,
      custom: true,
    };
    const updated = sections.map(s => s.title === sectionTitle
      ? { ...s, items: [...s.items, newItem] }
      : s
    );
    save(updated);
    setNewItemText('');
    setAddingTo(null);
  }, [newItemText, sections, save]);

  const removeItem = useCallback((sectionTitle: string, itemId: string) => {
    Alert.alert('Remove item?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: () => {
          const updated = sections.map(s => s.title === sectionTitle
            ? { ...s, items: s.items.filter(it => it.id !== itemId) }
            : s
          );
          save(updated);
        }
      },
    ]);
  }, [sections, save]);

  const totalItems = sections.reduce((s, sec) => s + sec.items.length, 0);
  const checkedItems = sections.reduce((s, sec) => s + sec.items.filter(it => it.checked).length, 0);
  const pct = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  if (!loaded) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Packing List</Text>
            {destination ? (
              <Text style={[styles.headerSub, { color: colors.textSecondary }]}>{destination}</Text>
            ) : null}
          </View>
          <View style={{ width: 44 }} />
        </View>

        {/* Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressMeta}>
            <Text style={[styles.progressText, { color: colors.text }]}>{checkedItems}/{totalItems} packed</Text>
            <Text style={[styles.progressPct, { color: colors.primary }]}>{pct}%</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#EEE' }]}>
            <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: pct === 100 ? '#10B981' : colors.primary }]} />
          </View>
          {pct === 100 && (
            <Text style={styles.allDoneText}>🎉 All packed! Have a great trip.</Text>
          )}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {sections.map(section => (
            <View key={section.title} style={styles.sectionBlock}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionEmoji}>{section.emoji}</Text>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
                <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
                  {section.items.filter(i => i.checked).length}/{section.items.length}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#fff', borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#EEE' }]}>
                {section.items.map((item, idx) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.itemRow,
                      idx < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F5F5F5' },
                    ]}
                    onPress={() => toggleItem(section.title, item.id)}
                    activeOpacity={0.7}
                    onLongPress={() => item.custom ? removeItem(section.title, item.id) : undefined}
                  >
                    <View style={[
                      styles.checkbox,
                      item.checked
                        ? { backgroundColor: colors.primary, borderColor: colors.primary }
                        : { borderColor: isDarkMode ? 'rgba(255,255,255,0.3)' : '#CCC' },
                    ]}>
                      {item.checked && <Check size={11} color="#fff" strokeWidth={3} />}
                    </View>
                    <Text style={[
                      styles.itemLabel,
                      { color: item.checked ? (isDarkMode ? 'rgba(255,255,255,0.35)' : '#BBB') : colors.text },
                      item.checked && styles.itemLabelChecked,
                    ]}>
                      {item.label}
                    </Text>
                    {item.custom && (
                      <TouchableOpacity onPress={() => removeItem(section.title, item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Trash2 size={14} color={isDarkMode ? 'rgba(255,255,255,0.25)' : '#CCC'} />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                ))}

                {/* Add custom item */}
                {addingTo === section.title ? (
                  <View style={[styles.addRow, { borderTopWidth: 1, borderTopColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F0F0F0' }]}>
                    <TextInput
                      style={[styles.addInput, { color: colors.text, borderColor: colors.primary }]}
                      placeholder="Item name..."
                      placeholderTextColor={colors.textSecondary}
                      value={newItemText}
                      onChangeText={setNewItemText}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={() => addCustomItem(section.title)}
                    />
                    <TouchableOpacity
                      style={[styles.addConfirmBtn, { backgroundColor: colors.primary }]}
                      onPress={() => addCustomItem(section.title)}
                    >
                      <Text style={styles.addConfirmText}>Add</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setAddingTo(null); setNewItemText(''); }}>
                      <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[styles.addTrigger, { borderTopWidth: 1, borderTopColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F5F5F5' }]}
                    onPress={() => { setAddingTo(section.title); setNewItemText(''); }}
                  >
                    <Plus size={14} color={colors.primary} />
                    <Text style={[styles.addTriggerText, { color: colors.primary }]}>Add item</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1,
  },
  backBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' as const },
  headerSub: { fontSize: 12, marginTop: 2 },
  progressSection: { paddingHorizontal: 20, paddingVertical: 14, gap: 8 },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { fontSize: 14, fontWeight: '500' as const },
  progressPct: { fontSize: 14, fontWeight: '700' as const },
  progressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  allDoneText: { fontSize: 14, fontWeight: '600' as const, color: '#10B981', textAlign: 'center', marginTop: 4 },
  scroll: { paddingHorizontal: 16, paddingTop: 4, gap: 20 },
  sectionBlock: { gap: 8 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionEmoji: { fontSize: 18 },
  sectionTitle: { fontSize: 15, fontWeight: '700' as const, flex: 1 },
  sectionCount: { fontSize: 12, fontWeight: '500' as const },
  card: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  checkbox: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  itemLabel: { flex: 1, fontSize: 14 },
  itemLabelChecked: { textDecorationLine: 'line-through' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10 },
  addInput: { flex: 1, fontSize: 14, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  addConfirmBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addConfirmText: { color: '#fff', fontSize: 13, fontWeight: '600' as const },
  cancelText: { fontSize: 13 },
  addTrigger: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 12 },
  addTriggerText: { fontSize: 13, fontWeight: '500' as const },
});
