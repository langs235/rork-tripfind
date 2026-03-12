import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Link2, ImagePlus, Sparkles, Compass, Heart, MapPin, DollarSign, Calendar } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSettings } from '@/contexts/AppSettingsContext';

const ACTION_ITEMS = [
  {
    id: 'link',
    label: 'Paste Reel / Link',
    subtitle: 'From Instagram, TikTok, or any URL',
    icon: Link2,
    gradient: ['#FF6B6B', '#EE5A24'],
    bg: '#FFF0F0',
    bgDark: '#2A1A1A',
  },
  {
    id: 'photo',
    label: 'Upload Photo',
    subtitle: 'A place that caught your eye',
    icon: ImagePlus,
    gradient: ['#0EA5E9', '#0284C7'],
    bg: '#EFF8FF',
    bgDark: '#1A2230',
  },
  {
    id: 'vibe',
    label: 'Describe a Vibe',
    subtitle: '"Cozy village with great food"',
    icon: Sparkles,
    gradient: ['#F59E0B', '#D97706'],
    bg: '#FFFBEB',
    bgDark: '#2A2210',
  },
] as const;

export default function CreateScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();

  const headlineOpacity = useRef(new Animated.Value(0)).current;
  const headlineTranslate = useRef(new Animated.Value(18)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const exampleOpacity = useRef(new Animated.Value(0)).current;
  const exampleTranslate = useRef(new Animated.Value(14)).current;
  const cardAnimations = useRef(
    ACTION_ITEMS.map(() => ({
      opacity: new Animated.Value(0),
      translate: new Animated.Value(24),
    }))
  ).current;
  const discoverOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headlineOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(headlineTranslate, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(exampleOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(exampleTranslate, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
      ]),
      Animated.stagger(
        100,
        cardAnimations.map((anim) =>
          Animated.parallel([
            Animated.timing(anim.opacity, {
              toValue: 1,
              duration: 350,
              useNativeDriver: true,
            }),
            Animated.timing(anim.translate, {
              toValue: 0,
              duration: 350,
              useNativeDriver: true,
            }),
          ])
        )
      ),
      Animated.timing(discoverOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [headlineOpacity, headlineTranslate, subtitleOpacity, exampleOpacity, exampleTranslate, cardAnimations, discoverOpacity]);

  const handleAction = (id: string) => {
    console.log('Create action tapped:', id);
    router.push('/(tabs)/(trips)/create-trip');
  };

  const handleDiscover = () => {
    console.log('Navigate to Discover');
    router.push('/(tabs)/discover');
  };

  const handleSwipeMode = () => {
    console.log('Navigate to Swipe Mode via Discover');
    router.push('/(tabs)/discover');
  };

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? colors.backgroundColor : '#F7F5FF' }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Animated.Text
              style={[
                styles.headline,
                { color: colors.text },
                {
                  opacity: headlineOpacity,
                  transform: [{ translateY: headlineTranslate }],
                },
              ]}
            >
              Turn inspiration{'\n'}into a trip
            </Animated.Text>
            <Animated.Text
              style={[
                styles.subtitle,
                { color: colors.textTertiary, opacity: subtitleOpacity },
              ]}
            >
              Paste a reel, upload a photo, or describe your vibe.
            </Animated.Text>
          </View>

          <Animated.View
            style={[
              styles.exampleCard,
              {
                opacity: exampleOpacity,
                transform: [{ translateY: exampleTranslate }],
              },
            ]}
          >
            <LinearGradient
              colors={isDarkMode ? ['#2A2440', '#1E1B30'] : ['#EDE9FE', '#F3EEFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.exampleGradient}
            >
              <View style={styles.exampleHeader}>
                <Sparkles size={14} color={isDarkMode ? '#A78BFA' : '#7C3AED'} />
                <Text style={[styles.exampleLabel, { color: isDarkMode ? '#A78BFA' : '#7C3AED' }]}>
                  Example
                </Text>
              </View>
              <Text style={[styles.exampleSource, { color: colors.textTertiary }]}>
                TikTok Reel → Santorini Cave Beach
              </Text>
              <View style={styles.exampleRow}>
                <MapPin size={12} color={isDarkMode ? '#A78BFA' : '#7C3AED'} />
                <Text style={[styles.exampleDetected, { color: colors.text }]}>
                  Santorini, Greece
                </Text>
              </View>
              <View style={styles.exampleMeta}>
                <View style={styles.exampleMetaItem}>
                  <Calendar size={11} color={colors.textTertiary} />
                  <Text style={[styles.exampleMetaText, { color: colors.textSecondary }]}>6-day romantic trip</Text>
                </View>
                <View style={styles.exampleMetaItem}>
                  <DollarSign size={11} color={colors.textTertiary} />
                  <Text style={[styles.exampleMetaText, { color: colors.textSecondary }]}>~$1,900</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <View style={styles.actions}>
            {ACTION_ITEMS.map((item, index) => {
              const IconComp = item.icon;
              const anim = cardAnimations[index];
              return (
                <Animated.View
                  key={item.id}
                  style={{
                    opacity: anim.opacity,
                    transform: [{ translateY: anim.translate }],
                  }}
                >
                  <TouchableOpacity
                    style={[
                      styles.actionCard,
                      {
                        backgroundColor: isDarkMode ? item.bgDark : item.bg,
                        borderColor: isDarkMode ? colors.border : 'transparent',
                        borderWidth: isDarkMode ? 1 : 0,
                      },
                    ]}
                    activeOpacity={0.7}
                    onPress={() => handleAction(item.id)}
                    testID={`create-action-${item.id}`}
                  >
                    <View
                      style={[
                        styles.actionIconWrap,
                        { backgroundColor: item.gradient[0] },
                      ]}
                    >
                      <IconComp size={22} color="#FFFFFF" strokeWidth={2} />
                    </View>
                    <View style={styles.actionText}>
                      <Text
                        style={[styles.actionLabel, { color: colors.text }]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        style={[
                          styles.actionSubtitle,
                          { color: colors.textMuted },
                        ]}
                      >
                        {item.subtitle}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          <Animated.View style={[styles.bottomLinks, { opacity: discoverOpacity }]}>
            <TouchableOpacity
              style={styles.discoverButton}
              onPress={handleDiscover}
              activeOpacity={0.6}
              testID="create-discover-link"
            >
              <Compass size={15} color={colors.textMuted} strokeWidth={1.8} />
              <Text style={[styles.discoverText, { color: colors.textMuted }]}>
                Need inspiration?{' '}
                <Text style={[styles.discoverLink, { color: colors.primary }]}>
                  Discover
                </Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.swipeButton}
              onPress={handleSwipeMode}
              activeOpacity={0.6}
              testID="create-swipe-link"
            >
              <Heart size={13} color={colors.textMuted} strokeWidth={1.8} />
              <Text style={[styles.discoverText, { color: colors.textMuted }]}>
                Try{' '}
                <Text style={[styles.discoverLink, { color: colors.primary }]}>
                  Swipe Mode
                </Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 20,
  },
  headline: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.8,
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    marginTop: 12,
    fontWeight: '400' as const,
  },
  exampleCard: {
    marginBottom: 24,
  },
  exampleGradient: {
    borderRadius: 14,
    padding: 16,
  },
  exampleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  exampleLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  exampleSource: {
    fontSize: 13,
    fontWeight: '400' as const,
    marginBottom: 6,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 8,
  },
  exampleDetected: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  exampleMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  exampleMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  exampleMetaText: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  actions: {
    gap: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 16,
  },
  actionIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    marginBottom: 3,
  },
  actionSubtitle: {
    fontSize: 13,
    fontWeight: '400' as const,
  },
  bottomLinks: {
    alignItems: 'center',
    marginTop: 32,
    gap: 8,
  },
  discoverButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  swipeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  discoverText: {
    fontSize: 13,
    fontWeight: '400' as const,
  },
  discoverLink: {
    fontWeight: '600' as const,
  },
});
