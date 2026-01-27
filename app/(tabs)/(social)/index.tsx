import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, Animated, Pressable, ActivityIndicator, RefreshControl, Platform } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart, MessageCircle, MapPin, Bookmark, Play, Compass, Plus, Mail, Sparkles, TrendingUp, AlertCircle, RefreshCw, Home, Search, Bell, Send, Users, Flame, Navigation } from "lucide-react-native";
import { useState, useCallback, useRef, useEffect } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { socialApi, triggerHaptic, Post } from "@/services/socialService";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

const STORIES_DATA = [
  {
    id: "add",
    type: "add",
    name: "Your Story",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
  },
  {
    id: "1",
    name: "Emma",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
    hasStory: true,
  },
  {
    id: "2",
    name: "Alex",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    hasStory: true,
  },
  {
    id: "3",
    name: "Sarah",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
    hasStory: true,
  },
  {
    id: "4",
    name: "Mike",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",
    hasStory: true,
  },
  {
    id: "5",
    name: "Lisa",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100",
    hasStory: true,
  },
];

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

export default function CommunityFeedScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeHeaderTab, setActiveHeaderTab] = useState("home");
  const [activeFeedTab, setActiveFeedTab] = useState("forYou");
  const fabScale = useRef(new Animated.Value(1)).current;
  const [pendingLikes, setPendingLikes] = useState<Set<string>>(new Set());
  const [pendingSaves, setPendingSaves] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = useCallback((message: string) => {
    setErrorMessage(message);
    triggerHaptic('error');
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current);
    }
    errorTimeoutRef.current = setTimeout(() => {
      setErrorMessage(null);
    }, 3000);
  }, []);

  const { data: posts = [], isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['social-feed', activeFeedTab],
    queryFn: () => socialApi.fetchFeed(activeFeedTab),
    staleTime: 30000,
  });

  const likeMutation = useMutation({
    mutationFn: ({ postId, isLiked }: { postId: string; isLiked: boolean }) => 
      socialApi.toggleLike(postId, isLiked),
    onMutate: async ({ postId, isLiked }) => {
      setPendingLikes(prev => new Set(prev).add(postId));
      triggerHaptic('light');
      
      await queryClient.cancelQueries({ queryKey: ['social-feed', activeFeedTab] });
      const previousPosts = queryClient.getQueryData<Post[]>(['social-feed', activeFeedTab]);
      
      queryClient.setQueryData<Post[]>(['social-feed', activeFeedTab], (old) => 
        old?.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !isLiked, likes: isLiked ? post.likes - 1 : post.likes + 1 }
            : post
        )
      );
      
      return { previousPosts };
    },
    onError: (err, { postId }, context) => {
      console.log('[SocialFeed] Like error:', err);
      if (context?.previousPosts) {
        queryClient.setQueryData(['social-feed', activeFeedTab], context.previousPosts);
      }
      showError('Failed to like post. Please try again.');
    },
    onSettled: (_, __, { postId }) => {
      setPendingLikes(prev => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: ({ postId, isSaved }: { postId: string; isSaved: boolean }) => 
      socialApi.toggleSave(postId, isSaved),
    onMutate: async ({ postId, isSaved }) => {
      setPendingSaves(prev => new Set(prev).add(postId));
      triggerHaptic('light');
      
      await queryClient.cancelQueries({ queryKey: ['social-feed', activeFeedTab] });
      const previousPosts = queryClient.getQueryData<Post[]>(['social-feed', activeFeedTab]);
      
      queryClient.setQueryData<Post[]>(['social-feed', activeFeedTab], (old) => 
        old?.map(post => 
          post.id === postId 
            ? { ...post, isSaved: !isSaved }
            : post
        )
      );
      
      return { previousPosts };
    },
    onError: (err, { postId }, context) => {
      console.log('[SocialFeed] Save error:', err);
      if (context?.previousPosts) {
        queryClient.setQueryData(['social-feed', activeFeedTab], context.previousPosts);
      }
      showError('Failed to save post. Please try again.');
    },
    onSettled: (_, __, { postId }) => {
      setPendingSaves(prev => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    },
  });

  const toggleLike = useCallback((postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post && !pendingLikes.has(postId)) {
      likeMutation.mutate({ postId, isLiked: post.isLiked });
    }
  }, [posts, pendingLikes, likeMutation]);

  const toggleSave = useCallback((postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post && !pendingSaves.has(postId)) {
      saveMutation.mutate({ postId, isSaved: post.isSaved });
    }
  }, [posts, pendingSaves, saveMutation]);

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

  const renderMasonryColumn = (columnPosts: Post[], columnIndex: number) => (
    <View key={columnIndex} style={styles.masonryColumn}>
      {columnPosts.map((item) => {
        const cardHeight = item.isLarge ? 280 : 200;
        const isLikePending = pendingLikes.has(item.id);
        const isSavePending = pendingSaves.has(item.id);
        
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
                    style={[styles.cardAction, isLikePending && styles.cardActionPending]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleLike(item.id);
                    }}
                    disabled={isLikePending}
                  >
                    <Heart 
                      size={16} 
                      color="#fff" 
                      fill={item.isLiked ? "#FF6B6B" : "transparent"}
                    />
                    <Text style={styles.actionCount}>{formatNumber(item.likes)}</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.cardAction, isSavePending && styles.cardActionPending]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleSave(item.id);
                    }}
                    disabled={isSavePending}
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

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#1A1A1A" />
      <Text style={styles.loadingText}>Loading your feed...</Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <AlertCircle size={48} color="#FF6B6B" />
      <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
      <Text style={styles.errorText}>{error?.message || 'Failed to load feed'}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
        <RefreshCw size={18} color="#fff" />
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => {
    const emptyStateConfig = {
      forYou: {
        icon: Sparkles,
        title: 'No posts yet',
        description: 'Follow some travelers to see their posts here',
      },
      following: {
        icon: Users,
        title: 'No posts from people you follow',
        description: 'Start following creators to see their latest posts',
      },
      trending: {
        icon: Flame,
        title: 'No trending posts',
        description: 'Check back later for trending content',
      },
      nearby: {
        icon: Navigation,
        title: 'No posts nearby',
        description: 'No posts found near your location',
      },
    };

    const config = emptyStateConfig[activeFeedTab as keyof typeof emptyStateConfig] || emptyStateConfig.forYou;
    const IconComponent = config.icon;

    return (
      <View style={styles.emptyContainer}>
        <IconComponent size={64} color="#CCCCCC" strokeWidth={1.5} />
        <Text style={styles.emptyTitle}>{config.title}</Text>
        <Text style={styles.emptyText}>{config.description}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {errorMessage && (
        <Animated.View style={styles.errorToast}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
        </Animated.View>
      )}

      <View style={styles.header}>
        <Text style={styles.logo}>TripFind</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            style={[styles.headerIcon, activeHeaderTab === "home" && styles.headerIconActive]}
            onPress={() => setActiveHeaderTab("home")}
          >
            <Home size={22} color={activeHeaderTab === "home" ? "#1A1A1A" : "#999"} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.headerIcon, activeHeaderTab === "search" && styles.headerIconActive]}
            onPress={() => setActiveHeaderTab("search")}
          >
            <Search size={22} color={activeHeaderTab === "search" ? "#1A1A1A" : "#999"} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerIcon}
            onPress={() => router.push('/(tabs)/(social)/post/create')}
          >
            <Plus size={22} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerIcon}
          >
            <Bell size={22} color="#999" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerIcon}
            onPress={() => router.push('/(tabs)/(social)/messaging')}
          >
            <Send size={22} color="#999" />
            <View style={styles.messageBadge}>
              <Text style={styles.messageBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        renderLoadingState()
      ) : isError ? (
        renderErrorState()
      ) : (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={['#1A1A1A']}
              tintColor="#1A1A1A"
            />
          }
        >
          <View style={styles.feedTabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.feedTabsScroll}
            >
              <TouchableOpacity
                style={[styles.feedTab, activeFeedTab === "forYou" && styles.feedTabActive]}
                onPress={() => {
                  setActiveFeedTab("forYou");
                  triggerHaptic('light');
                }}
              >
                <Sparkles size={18} color={activeFeedTab === "forYou" ? "#1A1A1A" : "#999"} />
                <Text style={[styles.feedTabText, activeFeedTab === "forYou" && styles.feedTabTextActive]}>
                  For You
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.feedTab, activeFeedTab === "following" && styles.feedTabActive]}
                onPress={() => {
                  setActiveFeedTab("following");
                  triggerHaptic('light');
                }}
              >
                <Users size={18} color={activeFeedTab === "following" ? "#1A1A1A" : "#999"} />
                <Text style={[styles.feedTabText, activeFeedTab === "following" && styles.feedTabTextActive]}>
                  Following
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.feedTab, activeFeedTab === "trending" && styles.feedTabActive]}
                onPress={() => {
                  setActiveFeedTab("trending");
                  triggerHaptic('light');
                }}
              >
                <Flame size={18} color={activeFeedTab === "trending" ? "#1A1A1A" : "#999"} />
                <Text style={[styles.feedTabText, activeFeedTab === "trending" && styles.feedTabTextActive]}>
                  Trending
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.feedTab, activeFeedTab === "nearby" && styles.feedTabActive]}
                onPress={() => {
                  setActiveFeedTab("nearby");
                  triggerHaptic('light');
                }}
              >
                <Navigation size={18} color={activeFeedTab === "nearby" ? "#1A1A1A" : "#999"} />
                <Text style={[styles.feedTabText, activeFeedTab === "nearby" && styles.feedTabTextActive]}>
                  Nearby
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesScroll}
            style={styles.storiesContainer}
          >
            {STORIES_DATA.map((story) => (
              <TouchableOpacity key={story.id} style={styles.storyItem}>
                {story.type === "add" ? (
                  <View style={styles.addStoryContainer}>
                    <Image source={{ uri: story.avatar }} style={styles.addStoryAvatar} />
                    <View style={styles.addStoryButton}>
                      <Plus size={14} color="#fff" strokeWidth={3} />
                    </View>
                  </View>
                ) : (
                  <View style={[styles.storyRing, story.hasStory && styles.storyRingActive]}>
                    <Image source={{ uri: story.avatar }} style={styles.storyAvatar} />
                  </View>
                )}
                <Text style={styles.storyName} numberOfLines={1}>{story.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.divider} />

          {posts.length === 0 ? (
            renderEmptyState()
          ) : (
            <View style={styles.masonryGrid}>
              {renderMasonryColumn(leftColumn, 0)}
              {renderMasonryColumn(rightColumn, 1)}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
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
  logo: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    letterSpacing: -0.5,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerIcon: {
    position: "relative",
    padding: 4,
  },
  headerIconActive: {
    opacity: 1,
  },
  notificationDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF6B6B",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  messageBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#FF6B6B",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: "#fff",
  },
  messageBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700" as const,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  storiesContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  storiesScroll: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 12,
  },
  storyItem: {
    alignItems: "center",
    width: 70,
  },
  addStoryContainer: {
    position: "relative",
    width: 66,
    height: 66,
  },
  addStoryAvatar: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    borderColor: "#E0E0E0",
  },
  addStoryButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  storyRing: {
    width: 70,
    height: 70,
    borderRadius: 35,
    padding: 2,
    backgroundColor: "#E0E0E0",
    alignItems: "center",
    justifyContent: "center",
  },
  storyRingActive: {
    background: "linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)" as any,
    backgroundColor: "#DD2A7B",
  },
  storyAvatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 3,
    borderColor: "#fff",
  },
  storyName: {
    fontSize: 11,
    color: "#1A1A1A",
    marginTop: 6,
    textAlign: "center" as const,
  },
  divider: {
    height: 1,
    backgroundColor: "#EFEFEF",
    marginVertical: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1A1A1A",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#fff",
  },
  errorToast: {
    position: "absolute",
    top: 100,
    left: 16,
    right: 16,
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  errorToastText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500" as const,
    flex: 1,
  },
  masonryGrid: {
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: 1,
    backgroundColor: "#fff",
  },
  masonryColumn: {
    flex: 1,
    gap: 2,
  },
  card: {
    borderRadius: 0,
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
  cardActionPending: {
    opacity: 0.6,
  },
  actionCount: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#fff",
  },
  feedTabsContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  feedTabsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  feedTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
  },
  feedTabActive: {
    backgroundColor: "#1A1A1A",
  },
  feedTabText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#999",
  },
  feedTabTextActive: {
    color: "#fff",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 120,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center" as const,
    lineHeight: 20,
  },
});
