import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Platform } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Film, Calendar, Bookmark, MessageCircle, ChevronLeft, Check, Star, Clock, Users, MapPin, Plane, Hotel, TreePine, Utensils, Camera, Waves, ChevronRight } from "lucide-react-native";

export default function TripItineraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === 'web';

  const stats = [
    { label: 'Days', value: '7 Days', icon: Calendar },
    { label: 'Places', value: '12 Places', icon: MapPin },
    { label: 'People', value: '2-8 People', icon: Users },
    { label: 'Rating', value: '4.8/5', icon: Star },
  ];

  const days = [
    {
      id: 1,
      day: 'Day 1',
      title: 'Arrival & Ubud Welcome',
      tag: 'Arrival Day',
      tagColor: '#10B981',
      image: null,
      activities: [
        { icon: Plane, title: 'Airport Pickup', description: 'Meet your guide at Ngurah Rai Airport', time: '10:00 AM' },
        { icon: Hotel, title: 'Hotel Check-In', description: 'Settle into your Ubud accommodation', time: '12:00 PM' },
        { icon: TreePine, title: 'Ubud Town Walk', description: 'Explore the artistic heart of Bali', time: '3:00 PM' },
        { icon: Utensils, title: 'Welcome Dinner', description: 'Traditional Balinese cuisine feast', time: '7:00 PM', highlight: true },
      ],
    },
    {
      id: 2,
      day: 'Day 2',
      title: 'Rice Terraces & Sacred Temples',
      tag: null,
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
      actionLabel: 'Sunrise & Optional',
      activities: [
        { icon: Camera, title: 'Sunrise at Jatiluwih', description: 'UNESCO rice terraces at dawn', time: '5:30 AM', highlight: true },
        { icon: Utensils, title: 'Traditional Breakfast', description: 'Local morning treats with scenic views', time: '8:00 AM' },
        { icon: TreePine, title: 'Pura Taman Ayun Temple', description: 'Explore this royal water garden', time: '10:00 AM' },
        { icon: Camera, title: 'Tanah Lot Sunset', description: 'Iconic sea temple photography', time: '5:00 PM' },
      ],
    },
    {
      id: 3,
      day: 'Day 3',
      title: 'Adventure & Culture',
      tag: null,
      image: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=400',
      actionLabel: 'Adventure',
      activities: [
        { icon: Waves, title: 'White Water Rafting', description: 'Enjoy Bali\'s adventure nature scenery', time: '8:00 AM', highlight: true },
        { icon: Utensils, title: 'Riverside Lunch', description: 'Fresh local cuisine by the river', time: '12:00 PM' },
        { icon: TreePine, title: 'Cooking Class', description: 'Learn traditional Balinese cuisine', time: '3:00 PM' },
        { icon: Star, title: 'Traditional Dance Show', description: 'Experience Balinese performing arts', time: '7:00 PM' },
      ],
    },
    {
      id: 4,
      day: 'Days 4-7',
      title: 'Beach, Volcano & Farewell',
      tag: null,
      image: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?w=400',
      collapsed: true,
      subDays: [
        { day: 'Day 4', title: 'Beach Paradise', description: 'Full day at Nusa Dua beaches' },
        { day: 'Day 5', title: 'Mount Batur Trek', description: 'Sunrise hike, hot springs, volcano views', highlight: true },
        { day: 'Day 6', title: 'Free Day & Shopping', description: 'Explore at your leisure' },
        { day: 'Day 6-7', title: 'Relaxation & Departure', description: 'Spa day, airport transfer', time: 'Departure' },
      ],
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
            <Text style={styles.pageTitle}>Bali Adventure</Text>
            <Text style={styles.tripDuration}>7-Day Itinerary</Text>
          </View>

          <View style={styles.heroSection}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>Magical Bali Adventure</Text>
              <View style={styles.priceRow}>
                <Text style={styles.heroPrice}>$1,299</Text>
                <Text style={styles.pricePer}>per person</Text>
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <stat.icon size={18} color="#7C3AED" />
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.matchBanner}>
            <Check size={16} color="#7C3AED" />
            <Text style={styles.matchText}>
              <Text style={styles.matchTextBold}>Perfect match for you! </Text>
              Adventure • Nature • Culture • Budget-friendly • 98% compatibility
            </Text>
          </View>

          <View style={styles.itinerarySection}>
            <Text style={styles.sectionTitle}>Daily Itinerary</Text>

            {days.map((dayData) => (
              <View key={dayData.id} style={styles.dayCard}>
                <View style={styles.dayHeader}>
                  <View style={styles.dayNumberBadge}>
                    <Text style={styles.dayNumberText}>{dayData.id}</Text>
                  </View>
                  <View style={styles.dayTitleSection}>
                    <Text style={styles.dayTitle}>{dayData.day}: {dayData.title}</Text>
                    {dayData.tag && (
                      <View style={[styles.dayTag, { backgroundColor: `${dayData.tagColor}20` }]}>
                        <Text style={[styles.dayTagText, { color: dayData.tagColor }]}>{dayData.tag}</Text>
                      </View>
                    )}
                  </View>
                  {dayData.actionLabel && (
                    <TouchableOpacity style={styles.actionLabel}>
                      <Text style={styles.actionLabelText}>{dayData.actionLabel}</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.dayContent}>
                  <View style={styles.activitiesColumn}>
                    {dayData.collapsed ? (
                      dayData.subDays?.map((subDay, idx) => (
                        <View key={idx} style={styles.subDayItem}>
                          <View style={styles.subDayBullet} />
                          <View style={styles.subDayContent}>
                            <View style={styles.subDayHeader}>
                              <Text style={styles.subDayTitle}>{subDay.day}: {subDay.title}</Text>
                              {subDay.highlight && (
                                <View style={styles.highlightBadge}>
                                  <Text style={styles.highlightBadgeText}>sunrise</Text>
                                </View>
                              )}
                              {subDay.time && (
                                <View style={styles.departureBadge}>
                                  <Text style={styles.departureBadgeText}>{subDay.time}</Text>
                                </View>
                              )}
                            </View>
                            <Text style={styles.subDayDescription}>{subDay.description}</Text>
                          </View>
                        </View>
                      ))
                    ) : (
                      dayData.activities?.map((activity, idx) => (
                        <View key={idx} style={styles.activityItem}>
                          <View style={[styles.activityIcon, activity.highlight && styles.activityIconHighlight]}>
                            <activity.icon size={16} color={activity.highlight ? '#fff' : '#7C3AED'} />
                          </View>
                          <View style={styles.activityContent}>
                            <Text style={styles.activityTitle}>{activity.title}</Text>
                            <Text style={styles.activityDescription}>{activity.description}</Text>
                            {activity.highlight && (
                              <Text style={styles.activityTime}>{activity.time}</Text>
                            )}
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                  {dayData.image && (
                    <Image source={{ uri: dayData.image }} style={styles.dayImage} />
                  )}
                </View>
              </View>
            ))}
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
  heroSection: {
    marginBottom: 20,
  },
  heroContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
  },
  priceRow: {
    alignItems: 'flex-end',
  },
  heroPrice: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  pricePer: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  matchBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E8FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
    gap: 8,
  },
  matchText: {
    fontSize: 13,
    color: '#7C3AED',
    flex: 1,
  },
  matchTextBold: {
    fontWeight: '600' as const,
  },
  itinerarySection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 20,
  },
  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  dayNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  dayTitleSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  dayTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dayTagText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  actionLabel: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  actionLabelText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  dayContent: {
    flexDirection: 'row',
    gap: 16,
  },
  activitiesColumn: {
    flex: 1,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 12,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityIconHighlight: {
    backgroundColor: '#7C3AED',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 12,
    color: '#6B7280',
  },
  activityTime: {
    fontSize: 11,
    color: '#7C3AED',
    fontWeight: '500' as const,
    marginTop: 2,
  },
  dayImage: {
    width: 140,
    height: 140,
    borderRadius: 12,
  },
  subDayItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 12,
  },
  subDayBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7C3AED',
    marginTop: 6,
  },
  subDayContent: {
    flex: 1,
  },
  subDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  subDayTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  subDayDescription: {
    fontSize: 12,
    color: '#6B7280',
  },
  highlightBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  highlightBadgeText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#D97706',
  },
  departureBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  departureBadgeText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#2563EB',
  },
});
