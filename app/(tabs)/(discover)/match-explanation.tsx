import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Platform } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Film, Calendar, Bookmark, MessageCircle, ChevronLeft, Check, Star, Share2, Copy, Sparkles, ChevronDown } from "lucide-react-native";

export default function MatchExplanationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === 'web';

  const compatibilityItems = [
    { id: 1, icon: '🥾', label: 'Adventure Seeker', score: 95, color: '#7C3AED', description: 'Hiking, water sports, and outdoor activities align perfectly with your adventure preferences.' },
    { id: 2, icon: '🌿', label: 'Nature Lover', score: 92, color: '#10B981', description: 'Rainforests, waterfalls, and natural attractions align with your nature preferences.' },
    { id: 3, icon: '📸', label: 'Photography', score: 88, color: '#3B82F6', description: 'Stunning landscapes and unique cultural settings match your creative eye.' },
    { id: 4, icon: '💰', label: 'Budget-Conscious', score: 90, color: '#F59E0B', description: 'Price points and value offerings align with your budget preferences.' },
    { id: 5, icon: '👥', label: 'Social Explorer', score: 85, color: '#EC4899', description: 'Group activities and social settings match your travel style preferences.' },
    { id: 6, icon: '🍜', label: 'Food Explorer', score: 87, color: '#EF4444', description: 'Local cuisines and food experiences match your culinary preferences.' },
  ];

  const activeFilters = [
    { id: 1, label: 'Adventure', color: '#7C3AED' },
    { id: 2, label: 'Nature', color: '#10B981' },
    { id: 3, label: 'Budget-friendly', color: '#F59E0B' },
    { id: 4, label: 'Photography', color: '#3B82F6' },
  ];

  const whyPerfect = [
    { id: 1, icon: '🎯', title: 'Adventure Activities You Love', description: 'Based on your preferences for outdoor activities, this trip includes:', tags: ['Hiking', 'Snorkeling', 'Cycling', 'Surfing Only'] },
    { id: 2, icon: '🏞️', title: 'Natural Landscapes You Prefer', description: 'Your saved destinations share a strong preference for:', tags: ['Rice Terraces', 'Beaches', 'Waterfalls', 'Tropical Forests'] },
    { id: 3, icon: '🎭', title: 'Cultural Experiences You Enjoy', description: 'This trip includes cultural elements you\'ve shown interest in:', tags: ['Local Markets', 'Traditional Ceremonies', 'Cooking Classes'] },
    { id: 4, icon: '💵', title: 'Perfect Budget Range', description: 'At $1,299 for 7 days, this trip fits your typical travel budget of $1,000-$2,000 per week. Includes mid-range accommodations, local guide services, and select guided tours.' },
  ];

  const similarTravelers = [
    { id: 1, name: 'Mike Johnson', avatar: 'https://i.pravatar.cc/150?img=11', quote: '"The rice terraces at sunrise were absolutely breathtaking. This trip exceeded all my expectations!"', rating: 5 },
    { id: 2, name: 'Emma Wilson', avatar: 'https://i.pravatar.cc/150?img=5', quote: '"Perfect balance of activities and relaxation. The cooking class was a highlight!"', rating: 5 },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.mainContent}>
        {isDesktop && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <View style={styles.logo}>
                <Compass size={24} color="#7C3AED" />
                <Text style={styles.logoText}>TripFind</Text>
              </View>
            </View>

            <View style={styles.sidebarNav}>
              <TouchableOpacity style={styles.navItemActive} onPress={() => router.push('/(tabs)/(discover)')}>
                <Compass size={20} color="#fff" />
                <Text style={styles.navTextActive}>Discover</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/reels')}>
                <Film size={20} color="#374151" />
                <Text style={styles.navText}>Reels</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(trips)')}>
                <Calendar size={20} color="#374151" />
                <Text style={styles.navText}>My Trips</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem}>
                <Bookmark size={20} color="#374151" />
                <Text style={styles.navText}>Saved</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/messaging')}>
                <MessageCircle size={20} color="#374151" />
                <Text style={styles.navText}>Messages</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.userCard}>
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=1' }} style={styles.userAvatar} />
              <View>
                <Text style={styles.userName}>Sarah Chen</Text>
                <Text style={styles.userEmail}>Premium Member</Text>
              </View>
            </View>
          </View>
        )}

        <ScrollView style={styles.contentArea} contentContainerStyle={[styles.contentContainer, { paddingTop: isDesktop ? 24 : insets.top + 16 }]}>
          {!isDesktop && (
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ChevronLeft size={24} color="#374151" />
            </TouchableOpacity>
          )}

          <View style={styles.headerRow}>
            {isDesktop && (
              <TouchableOpacity style={styles.backButtonDesktop} onPress={() => router.back()}>
                <ChevronLeft size={20} color="#374151" />
              </TouchableOpacity>
            )}
            <Text style={styles.pageTitle}>View Match Analysis</Text>
          </View>

          <View style={styles.heroSection}>
            <View style={styles.heroGradient}>
              <View style={styles.perfectMatchBadge}>
                <Sparkles size={16} color="#7C3AED" />
                <Text style={styles.perfectMatchText}>Your Perfect Match</Text>
              </View>
              <Text style={styles.heroTitle}>95% Compatibility</Text>
              <Text style={styles.heroSubtitle}>
                This Bali adventure aligns perfectly with your travel preferences, interests, and budget. Here's why this trip is made for you.
              </Text>
            </View>
          </View>

          <View style={styles.mainGrid}>
            <View style={styles.leftColumn}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Compatibility Breakdown</Text>
                <View style={styles.compatibilityGrid}>
                  {compatibilityItems.map((item) => (
                    <View key={item.id} style={styles.compatibilityCard}>
                      <View style={styles.compatibilityHeader}>
                        <View style={[styles.compatibilityIcon, { backgroundColor: `${item.color}15` }]}>
                          <Text style={styles.compatibilityEmoji}>{item.icon}</Text>
                        </View>
                        <View style={[styles.compatibilityScore, { backgroundColor: item.color }]}>
                          <Text style={styles.compatibilityScoreText}>{item.score}%</Text>
                        </View>
                      </View>
                      <Text style={styles.compatibilityLabel}>{item.label}</Text>
                      <Text style={styles.compatibilityDescription}>{item.description}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Why This Trip Is Perfect For You</Text>
                {whyPerfect.map((item) => (
                  <View key={item.id} style={styles.whyCard}>
                    <View style={styles.whyHeader}>
                      <Text style={styles.whyIcon}>{item.icon}</Text>
                      <Text style={styles.whyTitle}>{item.title}</Text>
                    </View>
                    <Text style={styles.whyDescription}>{item.description}</Text>
                    {item.tags && (
                      <View style={styles.whyTags}>
                        {item.tags.map((tag, idx) => (
                          <View key={idx} style={styles.whyTag}>
                            <Text style={styles.whyTagText}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Similar Travelers Also Loved</Text>
                <Text style={styles.sectionSubtitle}>Based on travelers with similar preferences to yours, here's what they enjoyed most:</Text>
                {similarTravelers.map((traveler) => (
                  <View key={traveler.id} style={styles.travelerCard}>
                    <View style={styles.travelerHeader}>
                      <Image source={{ uri: traveler.avatar }} style={styles.travelerAvatar} />
                      <View style={styles.travelerInfo}>
                        <Text style={styles.travelerName}>{traveler.name}</Text>
                        <View style={styles.travelerStars}>
                          {[...Array(traveler.rating)].map((_, i) => (
                            <Star key={i} size={12} color="#F59E0B" fill="#F59E0B" />
                          ))}
                        </View>
                      </View>
                    </View>
                    <Text style={styles.travelerQuote}>{traveler.quote}</Text>
                    <TouchableOpacity style={styles.readMoreLink}>
                      <Text style={styles.readMoreText}>Read more</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>

            {isDesktop && (
              <View style={styles.rightColumn}>
                <View style={styles.overallMatchCard}>
                  <View style={styles.overallMatchCircle}>
                    <Text style={styles.overallMatchPercent}>95%</Text>
                    <Text style={styles.overallMatchLabel}>Overall Match</Text>
                  </View>
                  <Text style={styles.overallMatchDescription}>
                    This trip aligns with your main travel preferences and interests.
                  </Text>
                  <TouchableOpacity style={styles.bookButton}>
                    <Text style={styles.bookButtonText}>Book This Trip</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.filtersCard}>
                  <Text style={styles.filtersTitle}>Your Active Filters</Text>
                  <View style={styles.filtersList}>
                    {activeFilters.map((filter) => (
                      <View key={filter.id} style={[styles.filterBadge, { backgroundColor: `${filter.color}15` }]}>
                        <View style={[styles.filterDot, { backgroundColor: filter.color }]} />
                        <Text style={[styles.filterText, { color: filter.color }]}>{filter.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.proTipCard}>
                  <View style={styles.proTipHeader}>
                    <Sparkles size={18} color="#7C3AED" />
                    <Text style={styles.proTipTitle}>Pro Tip</Text>
                  </View>
                  <Text style={styles.proTipText}>
                    Update your travel preferences to get more personalized trip recommendations! The better we know your style, the better our matches.
                  </Text>
                  <TouchableOpacity style={styles.updateButton}>
                    <Text style={styles.updateButtonText}>Update Preferences</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.shareCard}>
                  <Text style={styles.shareTitle}>Share This Match</Text>
                  <Text style={styles.shareSubtitle}>Found your perfect trip? Share it with friends who might love it too!</Text>
                  <View style={styles.shareButtons}>
                    <TouchableOpacity style={styles.shareButton}>
                      <Share2 size={16} color="#fff" />
                      <Text style={styles.shareButtonText}>Share</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.copyButton}>
                      <Copy size={16} color="#7C3AED" />
                      <Text style={styles.copyButtonText}>Copy</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    padding: 16,
    justifyContent: 'space-between',
  },
  sidebarHeader: {
    marginBottom: 24,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  sidebarNav: {
    gap: 4,
    flex: 1,
  },
  navItemActive: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#7C3AED',
    gap: 10,
  },
  navTextActive: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#fff',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 10,
  },
  navText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  userEmail: {
    fontSize: 11,
    color: '#6B7280',
  },
  contentArea: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 16,
  },
  backButtonDesktop: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  heroSection: {
    marginBottom: 24,
  },
  heroGradient: {
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    padding: 24,
  },
  perfectMatchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 16,
  },
  perfectMatchText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#E9D5FF',
    lineHeight: 20,
  },
  mainGrid: {
    flexDirection: 'row',
    gap: 24,
  },
  leftColumn: {
    flex: 1,
    maxWidth: 700,
  },
  rightColumn: {
    width: 280,
    gap: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  compatibilityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  compatibilityCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  compatibilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  compatibilityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compatibilityEmoji: {
    fontSize: 22,
  },
  compatibilityScore: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  compatibilityScoreText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  compatibilityLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 6,
  },
  compatibilityDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  whyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  whyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  whyIcon: {
    fontSize: 20,
  },
  whyTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  whyDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  whyTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  whyTag: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  whyTagText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#7C3AED',
  },
  travelerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  travelerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  travelerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  travelerInfo: {
    flex: 1,
  },
  travelerName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  travelerStars: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  travelerQuote: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  readMoreLink: {
    marginTop: 8,
  },
  readMoreText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  overallMatchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  overallMatchCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 4,
    borderColor: '#7C3AED',
  },
  overallMatchPercent: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  overallMatchLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  overallMatchDescription: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  bookButton: {
    backgroundColor: '#7C3AED',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  filtersCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  filtersList: {
    gap: 8,
  },
  filterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  proTipCard: {
    backgroundColor: '#F3E8FF',
    borderRadius: 12,
    padding: 16,
  },
  proTipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  proTipTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  proTipText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  updateButton: {
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  shareCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  shareTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  shareSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
  },
  shareButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  shareButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  copyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3E8FF',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  copyButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
});
