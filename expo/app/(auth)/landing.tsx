import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Compass, Clapperboard, Map, Users, Sparkles, ChevronRight } from 'lucide-react-native';

const FEATURES = [
  {
    id: 'swipe',
    icon: Compass,
    iconBg: '#6B4EFF',
    title: 'Swipe to Discover',
    description: 'Browse destinations intuitively and uncover trips that match your style.',
  },
  {
    id: 'reels',
    icon: Clapperboard,
    iconBg: '#F59E0B',
    title: 'Explore Reels',
    description: 'Watch short, engaging travel reels from real travelers. Get inspired by authentic experiences.',
  },
  {
    id: 'plan',
    icon: Map,
    iconBg: '#10B981',
    title: 'Plan Your Trip',
    description: 'Complete trip planning with accommodations, activities, and itineraries. Everything you need in one place.',
  },
];

const SECONDARY_FEATURES = [
  {
    id: 'matching',
    icon: Sparkles,
    iconBg: '#EC4899',
    title: 'Smart Matching',
    description: 'AI learns your preferences and shows destinations that match your travel style, budget, and interests.',
  },
  {
    id: 'social',
    icon: Users,
    iconBg: '#3B82F6',
    title: 'Social Community',
    description: 'Connect with travelers worldwide, share experiences, get recommendations, and find travel buddies.',
  },
];

const STEPS = [
  { number: '1', title: 'Set Your Preferences', description: 'Tell us your travel style, budget, and dream destinations.' },
  { number: '2', title: 'Swipe & Discover', description: 'Swipe through personalized destination recommendations.' },
  { number: '3', title: 'Explore Content', description: 'Watch reels, read content, and get inspired by real travelers.' },
  { number: '4', title: 'Plan & Book', description: 'Create your itinerary and book everything in one place.' },
];

export default function LandingScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#F8F6FF', '#FFFFFF', '#F0EBFF']}
        style={StyleSheet.absoluteFill}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <View style={styles.logoIcon}>
                <Compass size={20} color="#fff" />
              </View>
              <Text style={styles.logoText}>TripFind</Text>
            </View>
          </View>

          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>
              Swipe.{'\n'}Explore.{'\n'}
              <Text style={styles.heroTitleAccent}>Travel Smarter.</Text>
            </Text>
            <Text style={styles.heroSubtitle}>
              Explore destinations with effortless swiping, enjoy bite-sized travel stories, and craft trip plans with confidence — all in one place.
            </Text>

            <View style={styles.heroButtons}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/(auth)/register')}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryButtonText}>Start Your Journey</Text>
                <ChevronRight size={18} color="#fff" />
              </TouchableOpacity>
              

            </View>

            <View style={styles.socialProof}>
              <View style={styles.avatarStack}>
                {[1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.avatar, { marginLeft: i > 1 ? -10 : 0 }]}>
                    <Image
                      source={{ uri: `https://i.pravatar.cc/100?img=${i + 10}` }}
                      style={styles.avatarImage}
                    />
                  </View>
                ))}
              </View>
              <View style={styles.socialProofText}>
                <Text style={styles.ratingText}>★★★★★ 4.9/5 from 2,500+ reviews</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroImageContainer}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800' }}
              style={styles.heroImage}
            />
            <View style={styles.floatingCard}>
              <Text style={styles.floatingCardText}>🌴 Bali matched!</Text>
            </View>
          </View>

          <View style={styles.featuresSection}>
            <Text style={styles.sectionLabel}>FEATURES</Text>
            <Text style={styles.sectionTitle}>Everything You Need to Plan Better Trips</Text>
            <Text style={styles.sectionSubtitle}>
              Smart discovery, inspiring stories, and flexible planning — unified in one experience.
            </Text>

            <View style={styles.featuresGrid}>
              {FEATURES.map((feature) => {
                const IconComponent = feature.icon;
                return (
                  <View key={feature.id} style={styles.featureCard}>
                    <View style={[styles.featureIcon, { backgroundColor: feature.iconBg }]}>
                      <IconComponent size={24} color="#fff" />
                    </View>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>{feature.description}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.secondaryFeaturesRow}>
              {SECONDARY_FEATURES.map((feature) => {
                const IconComponent = feature.icon;
                return (
                  <View key={feature.id} style={styles.secondaryFeatureCard}>
                    <View style={[styles.secondaryFeatureIcon, { backgroundColor: feature.iconBg }]}>
                      <IconComponent size={20} color="#fff" />
                    </View>
                    <View style={styles.secondaryFeatureContent}>
                      <Text style={styles.secondaryFeatureTitle}>{feature.title}</Text>
                      <Text style={styles.secondaryFeatureDescription}>{feature.description}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.stepsSection}>
            <Text style={styles.sectionLabel}>HOW IT WORKS</Text>
            <Text style={styles.sectionTitle}>Your Journey in 4 Simple Steps</Text>
            <Text style={styles.sectionSubtitle}>From discovery to departure in minutes</Text>

            <View style={styles.stepsContainer}>
              {STEPS.map((step, index) => (
                <View key={step.number} style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{step.number}</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDescription}>{step.description}</Text>
                  </View>
                  {index < STEPS.length - 1 && <View style={styles.stepConnector} />}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.ctaSection}>
            <LinearGradient
              colors={['#6B4EFF', '#8B5CF6']}
              style={styles.ctaGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.ctaTitle}>Ready to Find Your Next Adventure?</Text>
              <Text style={styles.ctaSubtitle}>
                Join thousands of travelers who've discovered their perfect trips through TripFind.
              </Text>
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => router.push('/(auth)/register')}
                activeOpacity={0.8}
              >
                <Text style={styles.ctaButtonText}>Get Started Free</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLogo}>
              <View style={styles.logoIcon}>
                <Compass size={16} color="#fff" />
              </View>
              <Text style={styles.footerLogoText}>TripFind</Text>
            </View>
            <Text style={styles.footerText}>© 2024 TripFind. All rights reserved.</Text>
            
            <View style={styles.footerLinks}>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
              <Text style={styles.footerDivider}>•</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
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
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '800',
    color: '#1A1A1A',
    lineHeight: 48,
    marginBottom: 16,
  },
  heroTitleAccent: {
    color: '#6B4EFF',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  heroButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#F0EBFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#6B4EFF',
    fontSize: 16,
    fontWeight: '600',
  },
  socialProof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  socialProofText: {
    flex: 1,
  },
  ratingText: {
    fontSize: 13,
    color: '#666',
  },
  heroImageContainer: {
    marginTop: 24,
    marginHorizontal: 20,
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  floatingCard: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  floatingCardText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  featuresSection: {
    paddingHorizontal: 20,
    paddingTop: 48,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B4EFF',
    letterSpacing: 1,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 24,
  },
  featuresGrid: {
    gap: 16,
  },
  featureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  secondaryFeaturesRow: {
    marginTop: 16,
    gap: 12,
  },
  secondaryFeatureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  secondaryFeatureIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryFeatureContent: {
    flex: 1,
  },
  secondaryFeatureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  secondaryFeatureDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  stepsSection: {
    paddingHorizontal: 20,
    paddingTop: 48,
  },
  stepsContainer: {
    marginTop: 8,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
    paddingBottom: 24,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    zIndex: 1,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
    paddingTop: 4,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  stepConnector: {
    position: 'absolute',
    left: 17,
    top: 36,
    bottom: 0,
    width: 2,
    backgroundColor: '#E0D9FF',
  },
  ctaSection: {
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  ctaGradient: {
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  ctaButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  ctaButtonText: {
    color: '#6B4EFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  footerLogoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    marginBottom: 16,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerLink: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '500',
  },
  footerDivider: {
    color: '#ccc',
  },
});
