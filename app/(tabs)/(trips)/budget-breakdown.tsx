import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Platform, Alert, Share } from "react-native";
import { Stack, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Film, Calendar, Bookmark, MessageCircle, ChevronLeft, Check, X, Download, Share2, Bed, Car, Ticket, Utensils, Users, CreditCard, Wallet, Building } from "lucide-react-native";

export default function BudgetBreakdownScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === 'web';

  const handleDownload = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Download', 'Budget breakdown PDF will be downloaded.');
    console.log('Budget download triggered');
  };

  const handleShare = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Share', 'Budget link copied!');
      } else {
        await Share.share({
          title: 'Bali Adventure - Budget Breakdown',
          message: 'Check out the budget breakdown for our Bali trip!',
        });
      }
    } catch {
      console.log('Share cancelled');
    }
  };

  const handleBookTrip = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Book Trip', 'Proceed to booking for Magical Bali Adventure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Book Now', onPress: () => console.log('Booking initiated') },
    ]);
  };

  const handleSaveForLater = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Saved!', 'Trip saved to your bookmarks.');
    console.log('Trip saved for later');
  };

  const handlePaymentOption = (method: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Payment', `${method} payment will be available at checkout.`);
    console.log('Payment method selected:', method);
  };

  const costBreakdown = [
    { label: 'Accommodation', amount: 420, color: '#7C3AED', percent: 32 },
    { label: 'Transportation', amount: 180, color: '#3B82F6', percent: 14 },
    { label: 'Activities', amount: 350, color: '#10B981', percent: 27 },
    { label: 'Meals', amount: 290, color: '#F59E0B', percent: 22 },
    { label: 'Guide', amount: 59, color: '#EC4899', percent: 5 },
  ];

  const accommodationItems = [
    { title: 'Ubud Boutique Hotel', subtitle: '4 nights • Private room with breakfast', amount: 280 },
    { title: 'Seminyak Beach Resort', subtitle: '3 nights • Ocean view room', amount: 140 },
  ];

  const transportItems = [
    { title: 'Airport Transfer', subtitle: 'Round trip to/from airport', amount: 35 },
    { title: 'Private Driver', subtitle: '5 days of private transport', amount: 145 },
  ];

  const activityItems = [
    { title: 'Temple Tours', subtitle: 'Temples, Beaches & Uluwatu', amount: 85 },
    { title: 'Rice Terraces Tour', subtitle: 'Full day at Tegallalang', amount: 60 },
    { title: 'Water Sports', subtitle: 'Snorkeling & surfing lessons', amount: 100 },
    { title: 'Cooking Class', subtitle: 'Traditional Balinese cooking', amount: 45 },
    { title: 'Spa & Wellness', subtitle: 'Traditional massage & yoga', amount: 60 },
  ];

  const mealItems = [
    { title: 'Breakfast', subtitle: '7 days (included in hotel)', amount: 0 },
    { title: 'Lunch', subtitle: '7 days', amount: 105 },
    { title: 'Dinner', subtitle: '7 days (special dining)', amount: 150 },
  ];

  const guideItems = [
    { title: 'Local Guide Fee', subtitle: 'Kadek Budi • 7 days', amount: 59 },
  ];

  const includedItems = [
    'Nightly accommodation',
    'Private transportation',
    'All activities & tours',
    'Local guide services',
    'Some meals included',
  ];

  const notIncludedItems = [
    'International flights',
    'Travel insurance',
    'Personal expenses',
    'Alcoholic beverages',
  ];

  const tripSummary = [
    { label: 'Duration', value: '7 Days' },
    { label: 'Destinations', value: '3 Areas' },
    { label: 'Group Size', value: 'Max 8' },
    { label: 'Difficulty', value: 'Easy' },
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
            <Text style={styles.pageTitle}>Budget Breakdown</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerAction} onPress={handleDownload}>
                <Download size={18} color="#374151" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerAction} onPress={handleShare}>
                <Share2 size={18} color="#374151" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.tripHeader}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=200' }} 
              style={styles.tripImage} 
            />
            <View style={styles.tripInfo}>
              <Text style={styles.tripTitle}>Magical Bali Adventure</Text>
              <Text style={styles.tripSubtitle}>7 Days • Rice Terraces, Temples & Beaches</Text>
              <View style={styles.priceRow}>
                <Text style={styles.tripPrice}>$1,299</Text>
                <Text style={styles.pricePer}>per person</Text>
              </View>
            </View>
          </View>

          <View style={styles.mainGrid}>
            <View style={styles.leftColumn}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Cost Breakdown</Text>
                <View style={styles.chartContainer}>
                  <View style={styles.pieChart}>
                    <View style={styles.pieChartInner}>
                      <Text style={styles.pieChartTotal}>$1,299</Text>
                      <Text style={styles.pieChartLabel}>Total</Text>
                    </View>
                  </View>
                  <View style={styles.legendContainer}>
                    {costBreakdown.map((item, index) => (
                      <View key={index} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                        <Text style={styles.legendLabel}>{item.label}</Text>
                        <Text style={styles.legendPercent}>{item.percent}%</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.costSummaryRow}>
                  {costBreakdown.map((item, index) => (
                    <View key={index} style={[styles.costSummaryItem, { borderTopColor: item.color, borderTopWidth: 3 }]}>
                      <Text style={styles.costAmount}>${item.amount}</Text>
                      <Text style={styles.costLabel}>{item.label}</Text>
                      <Text style={styles.costPercent}>{item.percent}%</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Itemized Costs</Text>

                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryIcon}>
                      <Bed size={18} color="#7C3AED" />
                    </View>
                    <Text style={styles.categoryTitle}>Accommodation</Text>
                    <Text style={styles.categoryTotal}>$420</Text>
                  </View>
                  {accommodationItems.map((item, idx) => (
                    <View key={idx} style={styles.lineItem}>
                      <View style={styles.lineItemInfo}>
                        <Text style={styles.lineItemTitle}>{item.title}</Text>
                        <Text style={styles.lineItemSubtitle}>{item.subtitle}</Text>
                      </View>
                      <Text style={styles.lineItemAmount}>${item.amount}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryIcon}>
                      <Car size={18} color="#3B82F6" />
                    </View>
                    <Text style={styles.categoryTitle}>Transportation</Text>
                    <Text style={styles.categoryTotal}>$180</Text>
                  </View>
                  {transportItems.map((item, idx) => (
                    <View key={idx} style={styles.lineItem}>
                      <View style={styles.lineItemInfo}>
                        <Text style={styles.lineItemTitle}>{item.title}</Text>
                        <Text style={styles.lineItemSubtitle}>{item.subtitle}</Text>
                      </View>
                      <Text style={styles.lineItemAmount}>${item.amount}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryIcon}>
                      <Ticket size={18} color="#10B981" />
                    </View>
                    <Text style={styles.categoryTitle}>Activities</Text>
                    <Text style={styles.categoryTotal}>$350</Text>
                  </View>
                  {activityItems.map((item, idx) => (
                    <View key={idx} style={styles.lineItem}>
                      <View style={styles.lineItemInfo}>
                        <Text style={styles.lineItemTitle}>{item.title}</Text>
                        <Text style={styles.lineItemSubtitle}>{item.subtitle}</Text>
                      </View>
                      <Text style={styles.lineItemAmount}>${item.amount}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryIcon}>
                      <Utensils size={18} color="#F59E0B" />
                    </View>
                    <Text style={styles.categoryTitle}>Meals</Text>
                    <Text style={styles.categoryTotal}>$290</Text>
                  </View>
                  {mealItems.map((item, idx) => (
                    <View key={idx} style={styles.lineItem}>
                      <View style={styles.lineItemInfo}>
                        <Text style={styles.lineItemTitle}>{item.title}</Text>
                        <Text style={styles.lineItemSubtitle}>{item.subtitle}</Text>
                      </View>
                      <Text style={styles.lineItemAmount}>{item.amount === 0 ? 'Included' : `$${item.amount}`}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryIcon}>
                      <Users size={18} color="#EC4899" />
                    </View>
                    <Text style={styles.categoryTitle}>Guide Services</Text>
                    <Text style={styles.categoryTotal}>$59</Text>
                  </View>
                  {guideItems.map((item, idx) => (
                    <View key={idx} style={styles.lineItem}>
                      <View style={styles.lineItemInfo}>
                        <Text style={styles.lineItemTitle}>{item.title}</Text>
                        <Text style={styles.lineItemSubtitle}>{item.subtitle}</Text>
                      </View>
                      <Text style={styles.lineItemAmount}>${item.amount}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Options</Text>
                <View style={styles.paymentOptions}>
                  <TouchableOpacity style={styles.paymentOption} onPress={() => handlePaymentOption('Credit Card')}>
                    <CreditCard size={20} color="#7C3AED" />
                    <Text style={styles.paymentOptionText}>Credit Card</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.paymentOption} onPress={() => handlePaymentOption('PayPal')}>
                    <Wallet size={20} color="#7C3AED" />
                    <Text style={styles.paymentOptionText}>PayPal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.paymentOption} onPress={() => handlePaymentOption('Bank Transfer')}>
                    <Building size={20} color="#7C3AED" />
                    <Text style={styles.paymentOptionText}>Bank Transfer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {isDesktop && (
              <View style={styles.rightColumn}>
                <View style={styles.summaryCard}>
                  <Text style={styles.summaryTitle}>Trip Summary</Text>
                  {tripSummary.map((item, idx) => (
                    <View key={idx} style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>{item.label}</Text>
                      <Text style={styles.summaryValue}>{item.value}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.includedCard}>
                  <Text style={styles.includedTitle}>What's Included</Text>
                  {includedItems.map((item, idx) => (
                    <View key={idx} style={styles.includedItem}>
                      <Check size={16} color="#10B981" />
                      <Text style={styles.includedText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.notIncludedCard}>
                  <Text style={styles.notIncludedTitle}>Not Included</Text>
                  {notIncludedItems.map((item, idx) => (
                    <View key={idx} style={styles.notIncludedItem}>
                      <X size={16} color="#EF4444" />
                      <Text style={styles.notIncludedText}>{item}</Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity style={styles.bookButton} onPress={handleBookTrip}>
                  <Text style={styles.bookButtonText}>Book This Trip</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveForLater}>
                  <Bookmark size={16} color="#7C3AED" />
                  <Text style={styles.saveButtonText}>Save for Later</Text>
                </TouchableOpacity>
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
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerAction: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 16,
  },
  tripImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  tripInfo: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  tripSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  tripPrice: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#7C3AED',
  },
  pricePer: {
    fontSize: 12,
    color: '#6B7280',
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
  chartContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 16,
  },
  pieChart: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 20,
    borderColor: '#7C3AED',
  },
  pieChartInner: {
    alignItems: 'center',
  },
  pieChartTotal: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  pieChartLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  legendContainer: {
    flex: 1,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
  legendPercent: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  costSummaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  costSummaryItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  costAmount: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  costLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  costPercent: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  categorySection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    flex: 1,
  },
  categoryTotal: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#111827',
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  lineItemInfo: {
    flex: 1,
  },
  lineItemTitle: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  lineItemSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  lineItemAmount: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  paymentOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  paymentOptionText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  includedCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  includedTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  includedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  includedText: {
    fontSize: 13,
    color: '#374151',
  },
  notIncludedCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  notIncludedTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  notIncludedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  notIncludedText: {
    fontSize: 13,
    color: '#6B7280',
  },
  bookButton: {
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
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
});
