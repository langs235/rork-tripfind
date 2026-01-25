import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, Animated, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart, MessageCircle, MapPin, Bookmark, Play, Compass, Plus, Mail, Sparkles, TrendingUp } from "lucide-react-native";
import { useState, useCallback, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

const TABS = ["For You", "Following", "Trending", "Nearby"];

const FEATURED_TRIPS = [
  {
    id: "f1",
    title: "Hidden Gems of Portugal",
    image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800",
    author: "Emma Wilson",
    authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
    saves: 1243,
  },
  {
    id: "f2",
    title: "Japan Cherry Blossom Route",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
    author: "Ken Tanaka",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
    saves: 2891,
  },
];

const POSTS = [
  {
    id: "1",
    user: {
      id: "alex1",
      name: "Alex Turner",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
      verified: true,
    },
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
    location: "Santorini, Greece",
    likes: 2467,
    comments: 156,
    isLiked: false,
    isSaved: false,
    isLarge: true,
  },
  {
    id: "2",
    user: {
      id: "sarah1",
      name: "Sarah Mitchell",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
      verified: true,
    },
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    location: "Bali, Indonesia",
    likes: 5432,
    comments: 89,
    isLiked: true,
    isSaved: false,
    isVideo: true,
    isLarge: false,
  },
  {
    id: "3",
    user: {
      id: "mike1",
      name: "Mike Johnson",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
      verified: false,
    },
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
    location: "Tokyo, Japan",
    likes: 3218,
    comments: 67,
    isLiked: false,
    isSaved: true,
    isLarge: false,
  },
  {
    id: "4",
    user: {
      id: "lisa1",
      name: "Lisa Chen",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
      verified: true,
    },
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800",
    location: "Maldives",
    likes: 8921,
    comments: 234,
    isLiked: false,
    isSaved: false,
    isLarge: true,
  },
  {
    id: "5",
    user: {
      id: "david1",
      name: "David Park",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",
      verified: false,
    },
    image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800",
    location: "Swiss Alps",
    likes: 4567,
    comments: 98,
    isLiked: true,
    isSaved: true,
    isLarge: false,
  },
  {
    id: "6",
    user: {
      id: "emma1",
      name: "Emma Rose",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      verified: true,
    },
    image: "https://images.unsplash.com/photo-1557409518-691ebcd96038?w=800",
    location: "Marrakech, Morocco",
    likes: 3421,
    comments: 76,
    isLiked: false,
    isSaved: false,
    isLarge: false,
  },
];

export default function CommunityFeedScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("For You");
  const [posts, setPosts] = useState(POSTS);
  const fabScale = useRef(new Animated.Value(1)).current;

  const toggleLike = useCallback((postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1,
        };
      }
      return post;
    }));
  }, []);

  const toggleSave = useCallback((postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return { ...post, isSaved: !post.isSaved };
      }
      return post;
    }));
  }, []);

  const handleFabPressIn = () => {
    Animated.spring(fabScale, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handleFabPressOut = () => {
    Animated.spring(fabScale, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const renderMasonryColumn = (columnPosts: typeof POSTS, columnIndex: number) => (
    <View key={columnIndex} style={styles.masonryColumn}>
      {columnPosts.map((item, index) => {
        const cardHeight = item.isLarge ? 280 : 200;
        return (
          <Pressable
            key={item.id}
            style={[styles.card, { height: cardHeight }]}
            onPress={() => router.push(`/(tabs)/(social)/post/${item.id}`)}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.cardGradient}
            />
            
            {item.isVideo && (
              <View style={styles.videoBadge}>
                <Play size={12} color="#fff" fill="#fff" />
              </View>
            )}

            <View style={styles.cardContent}>
              <View style={styles.locationRow}>
                <MapPin size={12} color="#fff" />
                <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
              </View>
              
              <View style={styles.cardFooter}>
                <TouchableOpacity 
                  style={styles.avatarButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    router.push(`/(tabs)/(social)/${item.user.id}`);
                  }}
                >
                  <Image source={{ uri: item.user.avatar }} style={styles.cardAvatar} />
                </TouchableOpacity>
                
                <View style={styles.cardActions}>
                  <TouchableOpacity 
                    style={styles.cardAction}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleLike(item.id);
                    }}
                  >
                    <Heart 
                      size={16} 
                      color="#fff" 
                      fill={item.isLiked ? "#FF6B6B" : "transparent"}
                    />
                    <Text style={styles.actionCount}>{formatNumber(item.likes)}</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.cardAction}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleSave(item.id);
                    }}
                  >
                    <Bookmark 
                      size={16} 
                      color="#fff" 
                      fill={item.isSaved ? "#fff" : "transparent"}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  const leftColumn = posts.filter((_, i) => i % 2 === 0);
  const rightColumn = posts.filter((_, i) => i % 2 === 1);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.tabsRow}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
              {activeTab === tab && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity 
          style={styles.messagesButton}
          onPress={() => router.push('/(tabs)/(social)/messaging')}
        >
          <Mail size={20} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.featuredSection}>
          <View style={styles.sectionHeader}>
            <Sparkles size={18} color="#FF8C42" />
            <Text style={styles.sectionTitle}>Featured Itineraries</Text>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredScroll}
          >
            {FEATURED_TRIPS.map(trip => (
              <TouchableOpacity key={trip.id} style={styles.featuredCard}>
                <Image source={{ uri: trip.image }} style={styles.featuredImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.85)']}
                  style={styles.featuredGradient}
                />
                <View style={styles.featuredContent}>
                  <Text style={styles.featuredTitle}>{trip.title}</Text>
                  <View style={styles.featuredMeta}>
                    <Image source={{ uri: trip.authorAvatar }} style={styles.featuredAvatar} />
                    <Text style={styles.featuredAuthor}>{trip.author}</Text>
                    <View style={styles.featuredSaves}>
                      <Bookmark size={12} color="#fff" />
                      <Text style={styles.featuredSavesText}>{formatNumber(trip.saves)}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.exploreSection}>
          <View style={styles.sectionHeader}>
            <Compass size={18} color="#4ECDC4" />
            <Text style={styles.sectionTitle}>Explore</Text>
            <View style={styles.trendingBadge}>
              <TrendingUp size={12} color="#FF6B6B" />
              <Text style={styles.trendingText}>Live</Text>
            </View>
          </View>
          
          <View style={styles.masonryGrid}>
            {renderMasonryColumn(leftColumn, 0)}
            {renderMasonryColumn(rightColumn, 1)}
          </View>
        </View>
      </ScrollView>

      <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}>
        <TouchableOpacity
          style={styles.fabButton}
          onPress={() => router.push('/(tabs)/(social)/post/create')}
          onPressIn={handleFabPressIn}
          onPressOut={handleFabPressOut}
          activeOpacity={1}
        >
          <LinearGradient
            colors={['#FF8C42', '#FF6B6B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <Plus size={26} color="#fff" strokeWidth={2.5} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  tabsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    flex: 1,
  },
  tab: {
    position: "relative",
    paddingVertical: 4,
  },
  tabActive: {},
  tabText: {
    fontSize: 15,
    fontWeight: "500" as const,
    color: "#999",
  },
  tabTextActive: {
    color: "#1A1A1A",
    fontWeight: "700" as const,
  },
  tabIndicator: {
    position: "absolute",
    bottom: -12,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "#FF6B6B",
    borderRadius: 2,
  },
  messagesButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingBottom: 100,
  },
  featuredSection: {
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  trendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF0F0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: "auto",
  },
  trendingText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#FF6B6B",
  },
  featuredScroll: {
    paddingHorizontal: 16,
    gap: 14,
  },
  featuredCard: {
    width: width * 0.7,
    height: 180,
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 14,
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "70%",
  },
  featuredContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
    marginBottom: 10,
  },
  featuredMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  featuredAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  featuredAuthor: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    marginLeft: 8,
    flex: 1,
  },
  featuredSaves: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredSavesText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600" as const,
  },
  exploreSection: {
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  masonryGrid: {
    flexDirection: "row",
    gap: 12,
  },
  masonryColumn: {
    flex: 1,
    gap: 12,
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E0E0E0",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "60%",
  },
  videoBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#fff",
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarButton: {
    padding: 2,
  },
  cardAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#fff",
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionCount: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#fff",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
  },
  fabButton: {
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
});
