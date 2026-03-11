import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Platform, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Film, Calendar, Bookmark, MessageCircle, ChevronLeft, Check, Star, MessageSquare } from "lucide-react-native";

export default function TripOverviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === 'web';

  const tags = [
    { id: 1, label: 'Adventure', active: true },
    { id: 2, label: 'Culture', active: false },
    { id: 3, label: 'Nature', active: false },
    { id: 4, label: 'Budget-friendly', active: false },
  ];

  const budgetItems = [
    { label: 'Accommodation', amount: '$420' },
    { label: 'Transportation', amount: '$180' },
    { label: 'Activities', amount: '$350' },
    { label: 'Meals', amount: '$290' },
    { label: 'Guide', amount: '$59' },
  ];

  const itinerary = [
    {
      id: 1,
      icon: '✈️',
      title: 'Arrival & Ubud Exploration',
      description: 'A warm Balinese-style welcome to Ubud with airport pickup.',
      time: 'Day 1',
    },
    {
      id: 2,
      icon: '🏛️',
      title: 'Rice Terraces & Temples',
      description: 'Visit iconic sites like Tegallalang rice terraces and ancient temples.',
      time: 'Day 2',
    },
    {
      id: 3,
      icon: '🌊',
      title: 'Adventure & Beaches',
      description: 'Water activities, coastal exploration, and sunset views.',
      time: 'Day 3-5',
    },
  ];

  const matchTags = [
    { id: 1, icon: '🥾', label: 'Adventure Lover', color: '#7C3AED' },
    { id: 2, icon: '📸', label: 'Photography', color: '#3B82F6' },
    { id: 3, icon: '💰', label: 'Budget Conscious', color: '#10B981' },
    { id: 4, icon: '🌿', label: 'Nature Explorer', color: '#F59E0B' },
  ];

  const moreLikeThis = [
    { id: 1, title: 'Nature Explorer', subtitle: '6/6 criteria', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200' },
    { id: 2, title: 'Budget Conscious', subtitle: '5/6', image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=200' },
  ];

  const reviews = [
    {
      id: 1,
      name: 'Mike Johnson',
      avatar: 'https://i.pravatar.cc/150?img=11',
      rating: 5,
      time: '2 days ago',
      text: 'Absolutely incredible trip! The rice terraces were breathtaking and our guide was amazing. Perfect mix of adventure and culture.',
    },
    {
      id: 2,
      name: 'Emma Wilson',
      avatar: 'https://i.pravatar.cc/150?img=5',
      rating: 5,
      time: '1 week ago',
      text: 'Every moment was magical. The temples, the food, the people - everything exceeded expectations. Highly recommend!',
    },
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
              <TouchableOpacity style={styles.navItemActive} onPress={() => router.push('/(tabs)/discover')}>
                <Compass size={20} color="#fff" />
                <Text style={styles.navTextActive}>Discover</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/social/reels')}>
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
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/social/messaging')}>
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
            <Text style={styles.pageTitle}>Bali Adventure</Text>
            <Text style={styles.tripDuration}>7-Day Itinerary</Text>
          </View>

          <View style={styles.mainGrid}>
            <View style={styles.leftColumn}>
              <View style={styles.imageGallery}>
                <Image 
                  source={{ uri: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800' }} 
                  style={styles.mainImage} 
                />
                <View style={styles.smallImagesRow}>
                  <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=400' }} 
                    style={styles.smallImage} 
                  />
                  <View style={styles.morePhotosContainer}>
                    <Image 
                      source={{ uri: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?w=400' }} 
                      style={styles.smallImage} 
                    />
                    <View style={styles.morePhotosOverlay}>
                      <Text style={styles.morePhotosText}>+12 Photos</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.titleSection}>
                <View style={styles.titleRow}>
                  <Text style={styles.tripTitle}>Magical Bali Adventure</Text>
                  <View style={styles.priceTag}>
                    <Text style={styles.priceAmount}>$1,299</Text>
                    <Text style={styles.pricePer}>per person</Text>
                  </View>
                </View>
                <Text style={styles.tripSubtitle}>7 Days • Rice Terraces, Temples & Beaches</Text>
              </View>

              <View style={styles.tagsRow}>
                {tags.map((tag) => (
                  <TouchableOpacity key={tag.id} style={[styles.tag, tag.active && styles.tagActive]}>
                    <Text style={[styles.tagText, tag.active && styles.tagTextActive]}>{tag.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.matchBanner}>
                <Check size={16} color="#10B981" />
                <Text style={styles.matchText}>
                  <Text style={styles.matchTextBold}>Matches your vibe: </Text>
                  Adventure • Nature • Culture • Budget-friendly • 98% compatibility
                </Text>
              </View>

              <Text style={styles.description}>
                Discover the enchanting beauty of Bali with this carefully curated 7-day adventure. From the iconic rice terraces of Ubud to the sacred temples of Uluwatu, experience the perfect blend of culture, nature, and relaxation. This trip includes guided tours, traditional cooking classes, and plenty of time to soak in Bali's magical atmosphere.
              </Text>

              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.bookButton} onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert('Book Trip', 'Proceed to booking for Magical Bali Adventure?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Book Now', onPress: () => console.log('Booking initiated') },
                  ]);
                }}>
                  <Text style={styles.bookButtonText}>Book Now</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.contactButton} onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/(tabs)/social/messaging');
                }}>
                  <Text style={styles.contactButtonText}>Contact Guide</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.itinerarySection}>
                <Text style={styles.sectionTitle}>Itinerary</Text>
                {itinerary.map((item, index) => (
                  <View key={item.id} style={styles.itineraryItem}>
                    <View style={styles.itineraryTimeline}>
                      <View style={styles.itineraryDot} />
                      {index < itinerary.length - 1 && <View style={styles.itineraryLine} />}
                    </View>
                    <View style={styles.itineraryContent}>
                      <View style={styles.itineraryHeader}>
                        <Text style={styles.itineraryIcon}>{item.icon}</Text>
                        <Text style={styles.itineraryTitle}>{item.title}</Text>
                      </View>
                      <Text style={styles.itineraryTime}>{item.time}</Text>
                      <Text style={styles.itineraryDescription}>{item.description}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.matchSection}>
                <Text style={styles.sectionTitle}>Why This Trip Matches You</Text>
                <View style={styles.matchTagsGrid}>
                  {matchTags.map((tag) => (
                    <View key={tag.id} style={[styles.matchTag, { backgroundColor: `${tag.color}15` }]}>
                      <Text style={styles.matchTagIcon}>{tag.icon}</Text>
                      <Text style={[styles.matchTagLabel, { color: tag.color }]}>{tag.label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.reviewsSection}>
                <View style={styles.reviewsHeader}>
                  <Text style={styles.sectionTitle}>Reviews</Text>
                  <View style={styles.ratingBadge}>
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.ratingText}>4.9</Text>
                    <Text style={styles.reviewCount}>(327 reviews)</Text>
                  </View>
                </View>
                {reviews.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Image source={{ uri: review.avatar }} style={styles.reviewAvatar} />
                      <View style={styles.reviewInfo}>
                        <Text style={styles.reviewName}>{review.name}</Text>
                        <Text style={styles.reviewTime}>{review.time}</Text>
                      </View>
                      <View style={styles.reviewStars}>
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} size={12} color="#F59E0B" fill="#F59E0B" />
                        ))}
                      </View>
                    </View>
                    <Text style={styles.reviewText}>{review.text}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.reelsSection}>
                <Text style={styles.sectionTitle}>People's Reels from Bali</Text>
              </View>
            </View>

            {isDesktop && (
              <View style={styles.rightColumn}>
                <View style={styles.budgetCard}>
                  <Text style={styles.budgetTitle}>Budget Breakdown</Text>
                  {budgetItems.map((item, index) => (
                    <View key={index} style={styles.budgetRow}>
                      <Text style={styles.budgetLabel}>{item.label}</Text>
                      <Text style={styles.budgetAmount}>{item.amount}</Text>
                    </View>
                  ))}
                  <View style={styles.budgetDivider} />
                  <View style={styles.budgetRow}>
                    <Text style={styles.budgetTotalLabel}>Total</Text>
                    <Text style={styles.budgetTotalAmount}>$1,299</Text>
                  </View>
                </View>

                <View style={styles.guideCard}>
                  <Text style={styles.guideTitle}>Your Guide</Text>
                  <View style={styles.guideProfile}>
                    <Image source={{ uri: 'https://i.pravatar.cc/150?img=12' }} style={styles.guideAvatar} />
                    <View>
                      <Text style={styles.guideName}>Kadek Budi</Text>
                      <View style={styles.guideRating}>
                        <Star size={12} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.guideRatingText}>4.9</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.guideDescription}>
                    Born and raised in Bali, I've been sharing my love for this island with travelers for over 8 years. Let me show you the real Bali!
                  </Text>
                  <TouchableOpacity style={styles.messageGuideButton} onPress={() => router.push('/(tabs)/social/messaging')}>
                    <MessageSquare size={16} color="#7C3AED" />
                    <Text style={styles.messageGuideText}>Message Guide</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.moreLikeCard}>
                  <Text style={styles.moreLikeTitle}>More Like This</Text>
                  {moreLikeThis.map((item) => (
                    <TouchableOpacity key={item.id} style={styles.moreLikeItem}>
                      <Image source={{ uri: item.image }} style={styles.moreLikeImage} />
                      <View style={styles.moreLikeInfo}>
                        <Text style={styles.moreLikeItemTitle}>{item.title}</Text>
                        <Text style={styles.moreLikeSubtitle}>{item.subtitle}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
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
  tripDuration: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 12,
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
  imageGallery: {
    marginBottom: 20,
  },
  mainImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  smallImagesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  smallImage: {
    flex: 1,
    height: 80,
    borderRadius: 8,
  },
  morePhotosContainer: {
    flex: 1,
    position: 'relative',
  },
  morePhotosOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morePhotosText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  titleSection: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  tripTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    flex: 1,
  },
  priceTag: {
    alignItems: 'flex-end',
  },
  priceAmount: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  pricePer: {
    fontSize: 12,
    color: '#6B7280',
  },
  tripSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tagActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  tagTextActive: {
    color: '#fff',
  },
  matchBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  matchText: {
    fontSize: 13,
    color: '#059669',
    flex: 1,
  },
  matchTextBold: {
    fontWeight: '600' as const,
  },
  description: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  bookButton: {
    flex: 1,
    backgroundColor: '#7C3AED',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contactButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#374151',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  itinerarySection: {
    marginBottom: 32,
  },
  itineraryItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  itineraryTimeline: {
    width: 24,
    alignItems: 'center',
  },
  itineraryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7C3AED',
  },
  itineraryLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 4,
  },
  itineraryContent: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 16,
  },
  itineraryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  itineraryIcon: {
    fontSize: 16,
  },
  itineraryTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  itineraryTime: {
    fontSize: 12,
    color: '#7C3AED',
    fontWeight: '500' as const,
    marginBottom: 4,
  },
  itineraryDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  matchSection: {
    marginBottom: 32,
  },
  matchTagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  matchTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  matchTagIcon: {
    fontSize: 18,
  },
  matchTagLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  reviewsSection: {
    marginBottom: 32,
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
  },
  reviewCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  reviewInfo: {
    flex: 1,
  },
  reviewName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  reviewTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  reelsSection: {
    marginBottom: 32,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  budgetLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  budgetAmount: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  budgetDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  budgetTotalLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  budgetTotalAmount: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  guideCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  guideProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  guideAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  guideName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  guideRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  guideRatingText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#111827',
  },
  guideDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  messageGuideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#7C3AED',
  },
  messageGuideText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  moreLikeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  moreLikeTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  moreLikeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  moreLikeImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  moreLikeInfo: {
    flex: 1,
  },
  moreLikeItemTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  moreLikeSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
});
