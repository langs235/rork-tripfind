import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Compass, Users, Calendar, DollarSign, Zap, MapPin, Clapperboard, ChevronRight, Sparkles } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

const TRAVEL_VIBES = ['Adventure', 'Culture', 'Foodie', 'Nature'];

const TRAVEL_PROFILE = {
  budgetRange: '$1,500 - $3,000',
  tripDuration: '7-14 days',
  travelStyle: 'Friends Trip',
  groupSize: '3-5 people',
  accommodation: 'Shared rooms',
  activityLevel: 'High energy',
};

const MATCHED_DESTINATIONS = [
  {
    id: 'costa-rica',
    name: 'Costa Rica',
    match: 'Nature + Budget friendly',
    image: 'https://images.unsplash.com/photo-1518259102261-b40117eabbc9?w=400',
  },
  {
    id: 'thailand',
    name: 'Thailand',
    match: "Culture + Foodie's paradise",
    image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400',
  },
  {
    id: 'portugal',
    name: 'Portugal',
    match: "Nature + Culture + Foodie",
    image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=400',
  },
];

const NEXT_FEATURES = [
  {
    id: 'swipe',
    icon: Compass,
    iconBg: '#6B4EFF',
    title: 'Start Swiping',
    description: 'Discover destinations with personalized recommendations.',
  },
  {
    id: 'reels',
    icon: Clapperboard,
    iconBg: '#F59E0B',
    title: 'Watch Reels',
    description: 'Get inspired from real traveler stories and reviews.',
  },
  {
    id: 'plan',
    icon: MapPin,
    iconBg: '#10B981',
    title: 'Plan Trips',
    description: 'Create detailed itineraries with activities and bookings.',
  },
];

export default function OnboardingCompleteScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAuth();

  const handleStartDiscovering = async () => {
    await completeOnboarding();
    router.replace('/(tabs)/(discover)');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#F8F6FF', '#FFFFFF', '#F0EBFF']}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.successHeader}>
            <View style={styles.successIcon}>
              <Check size={32} color="#fff" />
            </View>
            <Text style={styles.title}>You're All Set!</Text>
            <Text style={styles.subtitle}>
              Perfect! We've created your personalized travel profile. Here's what we learned about your dream trips.
            </Text>
          </View>

          <View style={styles.profileCardsRow}>
            <View style={styles.profileCard}>
              <Text style={styles.profileCardTitle}>Your Travel Vibes</Text>
              <View style={styles.vibesContainer}>
                {TRAVEL_VIBES.map((vibe, index) => (
                  <View key={index} style={styles.vibePill}>
                    <Text style={styles.vibePillText}>{vibe}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.profileCard}>
              <Text style={styles.profileCardTitle}>Your Travel Style</Text>
              <View style={styles.styleRow}>
                <Users size={18} color="#6B4EFF" />
                <Text style={styles.styleText}>Friends Trip</Text>
              </View>
              <View style={styles.profileDetails}>
                <View style={styles.profileDetailItem}>
                  <Text style={styles.profileDetailLabel}>Budget Range</Text>
                  <Text style={styles.profileDetailValue}>{TRAVEL_PROFILE.budgetRange}</Text>
                </View>
                <View style={styles.profileDetailItem}>
                  <Text style={styles.profileDetailLabel}>Dream Dur.</Text>
                  <Text style={styles.profileDetailValue}>{TRAVEL_PROFILE.tripDuration}</Text>
                </View>
                <View style={styles.profileDetailItem}>
                  <Text style={styles.profileDetailLabel}>Accommodation</Text>
                  <Text style={styles.profileDetailValue}>{TRAVEL_PROFILE.accommodation}</Text>
                </View>
                <View style={styles.profileDetailItem}>
                  <Text style={styles.profileDetailLabel}>Activity Level</Text>
                  <Text style={styles.profileDetailValue}>{TRAVEL_PROFILE.activityLevel}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.matchedSection}>
            <View style={styles.matchedHeader}>
              <Sparkles size={18} color="#6B4EFF" />
              <Text style={styles.matchedTitle}>Perfect Matches for You</Text>
            </View>
            <Text style={styles.matchedSubtitle}>
              Based on your preferences, here are destinations you'll love
            </Text>

            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.matchedScroll}
            >
              {MATCHED_DESTINATIONS.map((dest) => (
                <View key={dest.id} style={styles.destinationCard}>
                  <Image source={{ uri: dest.image }} style={styles.destinationImage} />
                  <View style={styles.destinationOverlay}>
                    <Text style={styles.destinationName}>{dest.name}</Text>
                    <Text style={styles.destinationMatch}>{dest.match}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.nextSection}>
            <LinearGradient
              colors={['#6B4EFF', '#8B5CF6']}
              style={styles.nextGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.nextTitle}>What's Next?</Text>
              <Text style={styles.nextSubtitle}>
                Start your travel journey with these features
              </Text>

              <View style={styles.featuresRow}>
                {NEXT_FEATURES.map((feature) => {
                  const IconComponent = feature.icon;
                  return (
                    <View key={feature.id} style={styles.featureCard}>
                      <View style={[styles.featureIcon, { backgroundColor: feature.iconBg }]}>
                        <IconComponent size={22} color="#fff" />
                      </View>
                      <Text style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.featureDescription}>{feature.description}</Text>
                    </View>
                  );
                })}
              </View>

              <TouchableOpacity 
                style={styles.startButton}
                onPress={handleStartDiscovering}
                activeOpacity={0.8}
              >
                <Text style={styles.startButtonText}>Start Discovering</Text>
                <ChevronRight size={20} color="#6B4EFF" />
              </TouchableOpacity>
            </LinearGradient>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Your personal best travel finds is ready</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6FF',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  successHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    marginBottom: 28,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  profileCardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  profileCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  profileCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  vibesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  vibePill: {
    backgroundColor: '#F0EBFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  vibePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B4EFF',
  },
  styleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    backgroundColor: '#F0EBFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  styleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B4EFF',
  },
  profileDetails: {
    gap: 8,
  },
  profileDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  profileDetailLabel: {
    fontSize: 11,
    color: '#888',
  },
  profileDetailValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  matchedSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  matchedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  matchedTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  matchedSubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 16,
  },
  matchedScroll: {
    gap: 12,
    paddingRight: 20,
  },
  destinationCard: {
    width: 160,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  destinationImage: {
    width: '100%',
    height: '100%',
  },
  destinationOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    paddingTop: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  destinationName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  destinationMatch: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
  },
  nextSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  nextGradient: {
    borderRadius: 24,
    padding: 24,
  },
  nextTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 6,
  },
  nextSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 20,
  },
  featuresRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    lineHeight: 14,
  },
  startButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  startButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#6B4EFF',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
  },
});
