import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Clock,
  Utensils,
  Camera,
  Plane,
  Hotel,
  Coffee,
  Sun,
  Moon,
  Sparkles,
  Edit3,
  Share2,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react-native';
import ShareTripModal from '@/components/ShareTripModal';
import type { ShareTripData } from '@/components/ShareTripModal';

const _width = Dimensions.get('window').width;

interface DemoDestination {
  name: string;
  image: string;
  days: number;
  budget: string;
  travelers: number;
  itinerary: DayPlan[];
  budgetBreakdown: BudgetItem[];
}

interface DayPlan {
  day: number;
  title: string;
  activities: Activity[];
}

interface Activity {
  time: string;
  title: string;
  description: string;
  icon: 'plane' | 'hotel' | 'food' | 'camera' | 'coffee' | 'sun' | 'moon';
  cost?: string;
}

interface BudgetItem {
  category: string;
  amount: string;
  color: string;
}

const DEMO_DESTINATIONS: Record<string, DemoDestination> = {
  'Bali, Indonesia': {
    name: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    days: 5,
    budget: '$1,850',
    travelers: 2,
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Seminyak',
        activities: [
          { time: '10:00', title: 'Arrive at Ngurah Rai Airport', description: 'Clear customs, pickup arranged', icon: 'plane' },
          { time: '13:00', title: 'Check-in at Villa', description: 'Private pool villa in Seminyak', icon: 'hotel', cost: '$120' },
          { time: '15:00', title: 'Beach Club Afternoon', description: 'Relax at Potato Head Beach Club', icon: 'sun', cost: '$45' },
          { time: '19:30', title: 'Dinner at La Lucciola', description: 'Beachfront Italian dining', icon: 'food', cost: '$60' },
        ],
      },
      {
        day: 2,
        title: 'Ubud Culture Day',
        activities: [
          { time: '07:00', title: 'Tegallalang Rice Terraces', description: 'Sunrise walk through the terraces', icon: 'camera' },
          { time: '10:00', title: 'Tirta Empul Temple', description: 'Traditional water purification', icon: 'sun', cost: '$5' },
          { time: '13:00', title: 'Lunch at Locavore', description: 'Farm-to-table Indonesian cuisine', icon: 'food', cost: '$55' },
          { time: '16:00', title: 'Ubud Monkey Forest', description: 'Walk among the sacred monkeys', icon: 'camera', cost: '$8' },
        ],
      },
      {
        day: 3,
        title: 'Adventure Day',
        activities: [
          { time: '05:30', title: 'Mount Batur Sunrise Trek', description: 'Guided volcano hike', icon: 'sun', cost: '$65' },
          { time: '11:00', title: 'Hot Springs Relaxation', description: 'Natural volcanic hot springs', icon: 'coffee', cost: '$15' },
          { time: '14:00', title: 'Lunch & Rest', description: 'Back to villa for relaxation', icon: 'food' },
          { time: '19:00', title: 'Traditional Balinese Dance', description: 'Kecak fire dance performance', icon: 'moon', cost: '$20' },
        ],
      },
      {
        day: 4,
        title: 'Nusa Penida Island',
        activities: [
          { time: '07:00', title: 'Fast Boat to Nusa Penida', description: '45-minute boat ride', icon: 'plane', cost: '$35' },
          { time: '09:00', title: 'Kelingking Beach', description: 'Famous T-Rex cliff viewpoint', icon: 'camera' },
          { time: '12:00', title: 'Angel\'s Billabong', description: 'Natural infinity pool', icon: 'sun' },
          { time: '15:00', title: 'Crystal Bay Snorkeling', description: 'Swim with manta rays', icon: 'sun', cost: '$25' },
        ],
      },
      {
        day: 5,
        title: 'Departure Day',
        activities: [
          { time: '08:00', title: 'Breakfast at Villa', description: 'Final Balinese breakfast', icon: 'coffee' },
          { time: '10:00', title: 'Last-minute Shopping', description: 'Seminyak boutiques', icon: 'camera' },
          { time: '14:00', title: 'Airport Transfer', description: 'Private car to airport', icon: 'plane', cost: '$25' },
        ],
      },
    ],
    budgetBreakdown: [
      { category: 'Accommodation', amount: '$600', color: '#3B82F6' },
      { category: 'Food & Dining', amount: '$450', color: '#10B981' },
      { category: 'Activities', amount: '$400', color: '#F59E0B' },
      { category: 'Transportation', amount: '$250', color: '#8B5CF6' },
      { category: 'Miscellaneous', amount: '$150', color: '#EF4444' },
    ],
  },
  'Santorini, Greece': {
    name: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
    days: 4,
    budget: '$2,200',
    travelers: 2,
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Oia',
        activities: [
          { time: '11:00', title: 'Arrive at Santorini Airport', description: 'Transfer to Oia village', icon: 'plane' },
          { time: '14:00', title: 'Check-in at Cave Hotel', description: 'Traditional cave suite with caldera view', icon: 'hotel', cost: '$280' },
          { time: '17:00', title: 'Explore Oia Village', description: 'Wander the iconic blue-domed streets', icon: 'camera' },
          { time: '19:30', title: 'Sunset at Oia Castle', description: 'Famous sunset viewing spot', icon: 'moon' },
        ],
      },
      {
        day: 2,
        title: 'Wine & Villages',
        activities: [
          { time: '09:00', title: 'Breakfast with View', description: 'Traditional Greek breakfast', icon: 'coffee', cost: '$35' },
          { time: '11:00', title: 'Santo Wines Tour', description: 'Wine tasting with caldera views', icon: 'sun', cost: '$45' },
          { time: '14:00', title: 'Lunch at Pyrgos', description: 'Traditional taverna experience', icon: 'food', cost: '$55' },
          { time: '17:00', title: 'Fira Town Exploration', description: 'Shopping and sightseeing', icon: 'camera' },
        ],
      },
      {
        day: 3,
        title: 'Volcanic Adventure',
        activities: [
          { time: '09:00', title: 'Catamaran Cruise', description: 'Sail around the caldera', icon: 'sun', cost: '$150' },
          { time: '12:00', title: 'Hot Springs Swim', description: 'Volcanic hot springs', icon: 'sun' },
          { time: '14:00', title: 'BBQ Lunch on Board', description: 'Fresh seafood and wine', icon: 'food' },
          { time: '19:00', title: 'Fine Dining at Selene', description: 'Michelin-quality Greek cuisine', icon: 'moon', cost: '$120' },
        ],
      },
      {
        day: 4,
        title: 'Beach & Departure',
        activities: [
          { time: '08:00', title: 'Red Beach Visit', description: 'Iconic volcanic red sand beach', icon: 'sun' },
          { time: '11:00', title: 'Perissa Black Beach', description: 'Relax on black volcanic sand', icon: 'sun', cost: '$20' },
          { time: '14:00', title: 'Light Lunch', description: 'Beachside Greek salad', icon: 'food', cost: '$25' },
          { time: '17:00', title: 'Departure', description: 'Transfer to airport', icon: 'plane', cost: '$35' },
        ],
      },
    ],
    budgetBreakdown: [
      { category: 'Accommodation', amount: '$840', color: '#3B82F6' },
      { category: 'Food & Dining', amount: '$520', color: '#10B981' },
      { category: 'Activities', amount: '$450', color: '#F59E0B' },
      { category: 'Transportation', amount: '$250', color: '#8B5CF6' },
      { category: 'Miscellaneous', amount: '$140', color: '#EF4444' },
    ],
  },
  'Tokyo, Japan': {
    name: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    days: 5,
    budget: '$2,500',
    travelers: 2,
    itinerary: [
      {
        day: 1,
        title: 'Shibuya & Harajuku',
        activities: [
          { time: '10:00', title: 'Arrive at Narita Airport', description: 'Take Narita Express to Shibuya', icon: 'plane', cost: '$30' },
          { time: '14:00', title: 'Check-in at Hotel', description: 'Boutique hotel in Shibuya', icon: 'hotel', cost: '$180' },
          { time: '16:00', title: 'Shibuya Crossing', description: 'World\'s busiest intersection', icon: 'camera' },
          { time: '19:00', title: 'Izakaya Dinner', description: 'Traditional Japanese pub food', icon: 'food', cost: '$45' },
        ],
      },
      {
        day: 2,
        title: 'Traditional Tokyo',
        activities: [
          { time: '07:00', title: 'Tsukiji Outer Market', description: 'Fresh sushi breakfast', icon: 'food', cost: '$35' },
          { time: '10:00', title: 'Senso-ji Temple', description: 'Tokyo\'s oldest Buddhist temple', icon: 'sun' },
          { time: '13:00', title: 'Ueno Park Stroll', description: 'Gardens and museums', icon: 'camera' },
          { time: '18:00', title: 'TeamLab Borderless', description: 'Digital art museum experience', icon: 'moon', cost: '$32' },
        ],
      },
      {
        day: 3,
        title: 'Day Trip to Nikko',
        activities: [
          { time: '07:30', title: 'Train to Nikko', description: 'JR Pass bullet train', icon: 'plane', cost: '$50' },
          { time: '10:00', title: 'Toshogu Shrine', description: 'UNESCO World Heritage site', icon: 'sun', cost: '$15' },
          { time: '13:00', title: 'Yuba Lunch', description: 'Local tofu skin specialty', icon: 'food', cost: '$25' },
          { time: '15:00', title: 'Kegon Falls', description: 'Spectacular 97m waterfall', icon: 'camera' },
        ],
      },
      {
        day: 4,
        title: 'Modern Tokyo',
        activities: [
          { time: '10:00', title: 'Akihabara Exploration', description: 'Electronics and anime district', icon: 'camera' },
          { time: '13:00', title: 'Ramen Lunch', description: 'Authentic tonkotsu ramen', icon: 'food', cost: '$15' },
          { time: '15:00', title: 'Ginza Shopping', description: 'Luxury shopping district', icon: 'sun' },
          { time: '19:00', title: 'Omakase Dinner', description: 'Chef\'s choice sushi experience', icon: 'moon', cost: '$150' },
        ],
      },
      {
        day: 5,
        title: 'Departure',
        activities: [
          { time: '08:00', title: 'Meiji Shrine', description: 'Peaceful morning walk', icon: 'sun' },
          { time: '10:00', title: 'Yoyogi Park', description: 'Final Tokyo stroll', icon: 'coffee' },
          { time: '13:00', title: 'Airport Transfer', description: 'Narita Express to airport', icon: 'plane', cost: '$30' },
        ],
      },
    ],
    budgetBreakdown: [
      { category: 'Accommodation', amount: '$900', color: '#3B82F6' },
      { category: 'Food & Dining', amount: '$650', color: '#10B981' },
      { category: 'Activities', amount: '$450', color: '#F59E0B' },
      { category: 'Transportation', amount: '$350', color: '#8B5CF6' },
      { category: 'Miscellaneous', amount: '$150', color: '#EF4444' },
    ],
  },
};

const DEFAULT_DESTINATION: DemoDestination = {
  name: 'Barcelona, Spain',
  image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
  days: 3,
  budget: '$1,400',
  travelers: 2,
  itinerary: [
    {
      day: 1,
      title: 'Gothic Quarter & Beach',
      activities: [
        { time: '09:00', title: 'Arrive in Barcelona', description: 'Transfer to hotel', icon: 'plane' },
        { time: '12:00', title: 'Check-in at Boutique Hotel', description: 'El Born neighborhood', icon: 'hotel', cost: '$150' },
        { time: '14:00', title: 'Gothic Quarter Walk', description: 'Medieval streets and cathedral', icon: 'camera' },
        { time: '19:00', title: 'Tapas Dinner', description: 'Traditional Catalan tapas', icon: 'food', cost: '$50' },
      ],
    },
    {
      day: 2,
      title: 'Gaudí Architecture Day',
      activities: [
        { time: '09:00', title: 'Sagrada Familia', description: 'Gaudí\'s masterpiece', icon: 'sun', cost: '$35' },
        { time: '12:00', title: 'Park Güell', description: 'Mosaic wonderland', icon: 'camera', cost: '$15' },
        { time: '15:00', title: 'La Boqueria Market', description: 'Fresh fruit and seafood', icon: 'food', cost: '$25' },
        { time: '20:00', title: 'Flamenco Show', description: 'Traditional dance performance', icon: 'moon', cost: '$45' },
      ],
    },
    {
      day: 3,
      title: 'Montjuïc & Departure',
      activities: [
        { time: '09:00', title: 'Montjuïc Castle', description: 'Panoramic city views', icon: 'sun', cost: '$10' },
        { time: '11:00', title: 'Joan Miró Foundation', description: 'Modern art museum', icon: 'camera', cost: '$15' },
        { time: '14:00', title: 'Paella Lunch', description: 'Authentic seafood paella', icon: 'food', cost: '$40' },
        { time: '17:00', title: 'Airport Transfer', description: 'Departure', icon: 'plane', cost: '$30' },
      ],
    },
  ],
  budgetBreakdown: [
    { category: 'Accommodation', amount: '$450', color: '#3B82F6' },
    { category: 'Food & Dining', amount: '$380', color: '#10B981' },
    { category: 'Activities', amount: '$320', color: '#F59E0B' },
    { category: 'Transportation', amount: '$150', color: '#8B5CF6' },
    { category: 'Miscellaneous', amount: '$100', color: '#EF4444' },
  ],
};

const getActivityIcon = (icon: Activity['icon']) => {
  const iconProps = { size: 16, color: '#6B7280' };
  switch (icon) {
    case 'plane': return <Plane {...iconProps} />;
    case 'hotel': return <Hotel {...iconProps} />;
    case 'food': return <Utensils {...iconProps} />;
    case 'camera': return <Camera {...iconProps} />;
    case 'coffee': return <Coffee {...iconProps} />;
    case 'sun': return <Sun {...iconProps} />;
    case 'moon': return <Moon {...iconProps} />;
    default: return <MapPin {...iconProps} />;
  }
};

export default function DemoPlanScreen() {
  const router = useRouter();
  const { destination } = useLocalSearchParams<{ destination?: string }>();

  const destinationData = destination && DEMO_DESTINATIONS[destination]
    ? DEMO_DESTINATIONS[destination]
    : DEFAULT_DESTINATION;

  const [expandedDay, setExpandedDay] = React.useState<number>(1);
  const [showShareModal, setShowShareModal] = React.useState(false);

  const shareTripData: ShareTripData = {
    id: destination?.toLowerCase().replace(/[\s,]+/g, '-') ?? 'trip',
    title: destinationData.name,
    destination: destinationData.name,
    image: destinationData.image,
    duration: `${destinationData.days} days`,
    budget: destinationData.budget,
    highlights: destinationData.itinerary.slice(0, 3).map(d =>
      `Day ${d.day}: ${d.activities[0]?.title ?? d.title}`
    ),
    vibes: ['Adventure', 'Culture', 'Foodie'],
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <Image source={{ uri: destinationData.image }} style={styles.headerImage} />
      
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.headerOverlay}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ChevronLeft size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton} onPress={() => setShowShareModal(true)}>
            <Share2 size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.destinationTitle}>{destinationData.name}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Calendar size={16} color="#6B7280" />
              <Text style={styles.metaText}>{destinationData.days} days</Text>
            </View>
            <View style={styles.metaItem}>
              <DollarSign size={16} color="#6B7280" />
              <Text style={styles.metaText}>{destinationData.budget}</Text>
            </View>
            <View style={styles.metaItem}>
              <Users size={16} color="#6B7280" />
              <Text style={styles.metaText}>{destinationData.travelers} travelers</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Itinerary</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => router.push('/(tabs)/(trips)/planner')}>
              <Edit3 size={16} color="#3B82F6" />
              <Text style={styles.editButtonText}>Customize</Text>
            </TouchableOpacity>
          </View>

          {destinationData.itinerary.map((day) => (
            <View key={day.day} style={styles.dayCard}>
              <TouchableOpacity 
                style={styles.dayHeader}
                onPress={() => setExpandedDay(expandedDay === day.day ? 0 : day.day)}
              >
                <View style={styles.dayBadge}>
                  <Text style={styles.dayBadgeText}>Day {day.day}</Text>
                </View>
                <Text style={styles.dayTitle}>{day.title}</Text>
                <View style={[styles.expandIcon, expandedDay === day.day && styles.expandIconRotated]}>
                  <ChevronLeft size={18} color="#9CA3AF" />
                </View>
              </TouchableOpacity>

              {expandedDay === day.day && (
                <View style={styles.activitiesList}>
                  {day.activities.map((activity, idx) => (
                    <View key={idx} style={styles.activityItem}>
                      <View style={styles.activityTime}>
                        <Clock size={12} color="#9CA3AF" />
                        <Text style={styles.timeText}>{activity.time}</Text>
                      </View>
                      <View style={styles.activityContent}>
                        <View style={styles.activityIcon}>
                          {getActivityIcon(activity.icon)}
                        </View>
                        <View style={styles.activityDetails}>
                          <Text style={styles.activityTitle}>{activity.title}</Text>
                          <Text style={styles.activityDescription}>{activity.description}</Text>
                          {activity.cost && (
                            <Text style={styles.activityCost}>{activity.cost}</Text>
                          )}
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget Breakdown</Text>
          <View style={styles.budgetCard}>
            <View style={styles.totalBudget}>
              <Text style={styles.totalLabel}>Estimated Total</Text>
              <Text style={styles.totalAmount}>{destinationData.budget}</Text>
            </View>
            <View style={styles.budgetItems}>
              {destinationData.budgetBreakdown.map((item, idx) => (
                <View key={idx} style={styles.budgetItem}>
                  <View style={[styles.budgetDot, { backgroundColor: item.color }]} />
                  <Text style={styles.budgetCategory}>{item.category}</Text>
                  <Text style={styles.budgetAmount}>{item.amount}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.trustSection}>
          <View style={styles.trustCard}>
            <ShieldCheck size={16} color="#10B981" />
            <View style={styles.trustContent}>
              <Text style={styles.trustTitle}>Ready to reserve flights, stay, and activities</Text>
              <View style={styles.trustMetaRow}>
                <View style={styles.trustMetaItem}>
                  <Calendar size={12} color="#6B7280" />
                  <Text style={styles.trustMetaText}>{destinationData.days} days</Text>
                </View>
                <View style={styles.trustMetaDot} />
                <View style={styles.trustMetaItem}>
                  <DollarSign size={12} color="#6B7280" />
                  <Text style={styles.trustMetaText}>{destinationData.budget} estimated</Text>
                </View>
              </View>
              <View style={styles.trustIncludes}>
                <View style={styles.trustIncludeItem}>
                  <CheckCircle size={11} color="#10B981" />
                  <Text style={styles.trustIncludeText}>Flights</Text>
                </View>
                <View style={styles.trustIncludeItem}>
                  <CheckCircle size={11} color="#10B981" />
                  <Text style={styles.trustIncludeText}>Accommodation</Text>
                </View>
                <View style={styles.trustIncludeItem}>
                  <CheckCircle size={11} color="#10B981" />
                  <Text style={styles.trustIncludeText}>Activities</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/booking-options', params: { tripId: destination?.toLowerCase().replace(/[\s,]+/g, '-') ?? 'trip', destination: destinationData.name, budget: destinationData.budget, duration: String(destinationData.days) } })}
          >
            <Sparkles size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Book My Trip</Text>
          </TouchableOpacity>
          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.shareActionButton} onPress={() => setShowShareModal(true)}>
              <Share2 size={18} color="#7C3AED" />
              <Text style={styles.shareActionButtonText}>Share Trip</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.plannerButton} onPress={() => router.push('/(tabs)/(trips)/planner')}>
              <Edit3 size={18} color="#6B7280" />
              <Text style={styles.plannerButtonText}>Continue Planning</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>Back to Exploring</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerText}>
            This is a demo itinerary generated based on the destination. Prices and availability may vary.
          </Text>
        </View>
      </ScrollView>

      <ShareTripModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        trip={shareTripData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerOverlay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  content: {
    flex: 1,
    marginTop: 180,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  titleSection: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  destinationTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
    letterSpacing: -0.2,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editButtonText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500' as const,
  },
  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  dayBadge: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  dayBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600' as const,
  },
  dayTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  expandIcon: {
    transform: [{ rotate: '-90deg' }],
  },
  expandIconRotated: {
    transform: [{ rotate: '90deg' }],
  },
  activitiesList: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  activityItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityTime: {
    width: 60,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    paddingTop: 2,
  },
  timeText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500' as const,
  },
  activityContent: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityDetails: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#1F2937',
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  activityDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  activityCost: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '700' as const,
    marginTop: 4,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  totalBudget: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  budgetItems: {
    gap: 10,
  },
  budgetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  budgetCategory: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
  },
  budgetAmount: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  trustSection: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  trustCard: {
    flexDirection: 'row',
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  trustContent: {
    flex: 1,
  },
  trustTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#065F46',
    marginBottom: 8,
    lineHeight: 19,
  },
  trustMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  trustMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustMetaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#9CA3AF',
  },
  trustMetaText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  trustIncludes: {
    flexDirection: 'row',
    gap: 12,
  },
  trustIncludeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustIncludeText: {
    fontSize: 11,
    color: '#065F46',
    fontWeight: '500' as const,
  },
  actionsSection: {
    padding: 20,
    gap: 12,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 10,
  },
  plannerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  plannerButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  shareActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
  },
  shareActionButtonText: {
    color: '#7C3AED',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  secondaryButtonText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '500' as const,
  },
  disclaimerSection: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
});
