import { StyleSheet, Text, View, TouchableOpacity, Image, Dimensions, FlatList, Platform, ActivityIndicator } from "react-native";
import { useRouter, Stack } from "expo-router";
import { Heart, MessageCircle, Send, Bookmark, Music2, MoreVertical, Play, Plus, Route, AlertCircle, RefreshCw } from "lucide-react-native";
import { useState, useCallback, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { socialApi, triggerHaptic, Reel } from "@/services/socialService";

const { width, height } = Dimensions.get("window");

export default function ReelsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrolledBack, setScrolledBack] = useState(false);
  const previousIndexRef = useRef(0);
  const flatListRef = useRef<FlatList>(null);
  const [pendingLikes, setPendingLikes] = useState<Set<string>>(new Set());
  const [pendingSaves, setPendingSaves] = useState<Set<string>>(new Set());
  const [pendingFollows, setPendingFollows] = useState<Set<string>>(new Set());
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

  const { data: reels = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['reels'],
    queryFn: () => socialApi.fetchReels(),
    staleTime: 30000,
  });

  const likeMutation = useMutation({
    mutationFn: ({ reelId, isLiked }: { reelId: string; isLiked: boolean }) => 
      socialApi.toggleReelLike(reelId, isLiked),
    onMutate: async ({ reelId, isLiked }) => {
      setPendingLikes(prev => new Set(prev).add(reelId));
      triggerHaptic('light');
      
      await queryClient.cancelQueries({ queryKey: ['reels'] });
      const previousReels = queryClient.getQueryData<Reel[]>(['reels']);
      
      queryClient.setQueryData<Reel[]>(['reels'], (old) => 
        old?.map(reel => 
          reel.id === reelId 
            ? { ...reel, isLiked: !isLiked, likes: isLiked ? reel.likes - 1 : reel.likes + 1 }
            : reel
        )
      );
      
      return { previousReels };
    },
    onError: (err, { reelId }, context) => {
      console.log('[Reels] Like error:', err);
      if (context?.previousReels) {
        queryClient.setQueryData(['reels'], context.previousReels);
      }
      showError('Failed to like reel. Please try again.');
    },
    onSettled: (_, __, { reelId }) => {
      setPendingLikes(prev => {
        const next = new Set(prev);
        next.delete(reelId);
        return next;
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: ({ reelId, isSaved }: { reelId: string; isSaved: boolean }) => 
      socialApi.toggleReelSave(reelId, isSaved),
    onMutate: async ({ reelId, isSaved }) => {
      setPendingSaves(prev => new Set(prev).add(reelId));
      triggerHaptic('light');
      
      await queryClient.cancelQueries({ queryKey: ['reels'] });
      const previousReels = queryClient.getQueryData<Reel[]>(['reels']);
      
      queryClient.setQueryData<Reel[]>(['reels'], (old) => 
        old?.map(reel => 
          reel.id === reelId 
            ? { ...reel, isSaved: !isSaved }
            : reel
        )
      );
      
      return { previousReels };
    },
    onError: (err, { reelId }, context) => {
      console.log('[Reels] Save error:', err);
      if (context?.previousReels) {
        queryClient.setQueryData(['reels'], context.previousReels);
      }
      showError('Failed to save reel. Please try again.');
    },
    onSettled: (_, __, { reelId }) => {
      setPendingSaves(prev => {
        const next = new Set(prev);
        next.delete(reelId);
        return next;
      });
    },
  });

  const followMutation = useMutation({
    mutationFn: ({ reelId, userId, isFollowing }: { reelId: string; userId: string; isFollowing: boolean }) => 
      socialApi.toggleFollow(userId, isFollowing),
    onMutate: async ({ reelId, isFollowing }) => {
      setPendingFollows(prev => new Set(prev).add(reelId));
      triggerHaptic('medium');
      
      await queryClient.cancelQueries({ queryKey: ['reels'] });
      const previousReels = queryClient.getQueryData<Reel[]>(['reels']);
      
      queryClient.setQueryData<Reel[]>(['reels'], (old) => 
        old?.map(reel => 
          reel.id === reelId 
            ? { ...reel, isFollowing: !isFollowing }
            : reel
        )
      );
      
      return { previousReels };
    },
    onError: (err, { reelId }, context) => {
      console.log('[Reels] Follow error:', err);
      if (context?.previousReels) {
        queryClient.setQueryData(['reels'], context.previousReels);
      }
      showError('Failed to update follow status. Please try again.');
    },
    onSettled: (_, __, { reelId }) => {
      setPendingFollows(prev => {
        const next = new Set(prev);
        next.delete(reelId);
        return next;
      });
    },
  });

  const toggleLike = useCallback((reelId: string) => {
    const reel = reels.find(r => r.id === reelId);
    if (reel && !pendingLikes.has(reelId)) {
      likeMutation.mutate({ reelId, isLiked: reel.isLiked });
    }
  }, [reels, pendingLikes, likeMutation]);

  const toggleSave = useCallback((reelId: string) => {
    const reel = reels.find(r => r.id === reelId);
    if (reel && !pendingSaves.has(reelId)) {
      saveMutation.mutate({ reelId, isSaved: reel.isSaved });
    }
  }, [reels, pendingSaves, saveMutation]);

  const toggleFollow = useCallback((reelId: string) => {
    const reel = reels.find(r => r.id === reelId);
    if (reel && !pendingFollows.has(reelId)) {
      followMutation.mutate({ reelId, userId: reel.user.id, isFollowing: reel.isFollowing });
    }
  }, [reels, pendingFollows, followMutation]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index || 0;
      const isScrollingBack = newIndex < previousIndexRef.current;
      setScrolledBack(isScrollingBack);
      previousIndexRef.current = newIndex;
      setCurrentIndex(newIndex);
    }
  }, []);

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  const renderReel = ({ item, index }: { item: Reel; index: number }) => {
    const isLikePending = pendingLikes.has(item.id);
    const isSavePending = pendingSaves.has(item.id);
    const isFollowPending = pendingFollows.has(item.id);

    return (
      <View style={[styles.reelContainer, { height: height - (Platform.OS === "web" ? 0 : insets.bottom + 49) }]}>
        <Image source={{ uri: item.image }} style={styles.reelImage} resizeMode="cover" />
        
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.3)", "rgba(0,0,0,0.8)"]}
          style={styles.gradient}
        />

        {(index === 0 || (currentIndex === index && scrolledBack)) && (
          <TouchableOpacity 
            style={[styles.createButton, { top: insets.top + 12, right: 16 }]}
            onPress={() => router.push("/(tabs)/(reels)/create-reel")}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={[styles.userHeader, { top: insets.top + 60 }]}
          onPress={() => router.push(`/(tabs)/(social)/${item.user.id}`)}
        >
          <Image source={{ uri: item.user.avatar }} style={styles.userAvatar} />
          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.userName}>{item.user.name}</Text>
              {item.user.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
            </View>
            <Text style={styles.userFollowers}>{item.user.followers} followers • {item.location}</Text>
          </View>
          <TouchableOpacity 
            style={[
              styles.followButton, 
              item.isFollowing && styles.followingButton,
              isFollowPending && styles.buttonPending
            ]}
            onPress={() => toggleFollow(item.id)}
            disabled={isFollowPending}
          >
            {isFollowPending ? (
              <ActivityIndicator size="small" color={item.isFollowing ? "#fff" : "#fff"} />
            ) : (
              <Text style={[styles.followButtonText, item.isFollowing && styles.followingButtonText]}>
                {item.isFollowing ? "Following" : "Follow"}
              </Text>
            )}
          </TouchableOpacity>
        </TouchableOpacity>

        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.actionItem, isLikePending && styles.actionPending]} 
            onPress={() => toggleLike(item.id)}
            disabled={isLikePending}
          >
            <Heart 
              size={30} 
              color={item.isLiked ? "#E74C3C" : "#fff"} 
              fill={item.isLiked ? "#E74C3C" : "transparent"}
            />
            <Text style={styles.actionCount}>{formatNumber(item.likes)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push("/(tabs)/(reels)/reel-comments")}
          >
            <MessageCircle size={28} color="#fff" />
            <Text style={styles.actionCount}>{formatNumber(item.comments)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push("/(tabs)/(reels)/share-reel")}
          >
            <Send size={26} color="#fff" />
            <Text style={styles.actionCount}>{formatNumber(item.shares)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionItem, isSavePending && styles.actionPending]} 
            onPress={() => toggleSave(item.id)}
            disabled={isSavePending}
          >
            <Bookmark 
              size={28} 
              color={item.isSaved ? "#5B4CFF" : "#fff"} 
              fill={item.isSaved ? "#5B4CFF" : "transparent"}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.planActionItem}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/demo-plan', params: { destination: item.destination } })}
          >
            <LinearGradient
              colors={['#FF8C42', '#FF6B6B'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.planButtonGradient}
            >
              <Route size={20} color="#fff" strokeWidth={2.5} />
            </LinearGradient>
            <Text style={styles.planButtonText}>Plan</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem}>
            <MoreVertical size={26} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomContent}>
          <Text style={styles.caption}>
            {item.caption}{" "}
            {item.hashtags.map((tag, i) => (
              <Text key={i} style={styles.hashtag}>{tag} </Text>
            ))}
          </Text>

          <View style={styles.tagsRow}>
            {["Nature", "Wellness", "Budget-friendly"].map((tag, i) => (
              <View key={i} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity 
            style={styles.mentionedSpot}
            onPress={() => router.push("/(tabs)/(reels)/reel-trip-details")}
          >
            <Text style={styles.spotLabel}>This destination awaits</Text>
            <View style={styles.spotCard}>
              <Text style={styles.spotName}>Gili Meno Island Beach</Text>
              <View style={styles.spotMeta}>
                <Text style={styles.spotRating}>⭐ 4.6</Text>
                <Text style={styles.spotReviews}>(1.2k)</Text>
                <Text style={styles.spotDistance}>~5km away</Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${item.progress * 100}%` }]} />
          </View>

          <View style={styles.audioRow}>
            <Music2 size={14} color="#fff" />
            <Text style={styles.audioText}>{item.audio}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color="#5B4CFF" />
        <Text style={styles.loadingText}>Loading reels...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <AlertCircle size={48} color="#FF6B6B" />
        <Text style={styles.errorTitle}>Failed to load reels</Text>
        <Text style={styles.errorText}>{error?.message || 'Something went wrong'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <RefreshCw size={18} color="#fff" />
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {errorMessage && (
        <View style={[styles.errorToast, { top: insets.top + 10 }]}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
        </View>
      )}
      
      <FlatList
        ref={flatListRef}
        data={reels}
        keyExtractor={item => item.id}
        renderItem={renderReel}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={height - (Platform.OS === "web" ? 0 : insets.bottom + 49)}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    fontSize: 15,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  errorTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700" as const,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#5B4CFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600" as const,
  },
  errorToast: {
    position: "absolute",
    left: 16,
    right: 16,
    backgroundColor: "rgba(255,107,107,0.95)",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 100,
  },
  errorToastText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500" as const,
    flex: 1,
  },
  reelContainer: {
    width: width,
    position: "relative",
  },
  reelImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  createButton: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  userHeader: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#fff",
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  verifiedBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#5B4CFF",
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700" as const,
  },
  userFollowers: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  followButton: {
    backgroundColor: "#5B4CFF",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 90,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#fff",
  },
  buttonPending: {
    opacity: 0.7,
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  followingButtonText: {
    color: "#fff",
  },
  actionsContainer: {
    position: "absolute",
    right: 12,
    bottom: 200,
    alignItems: "center",
    gap: 20,
  },
  actionItem: {
    alignItems: "center",
  },
  actionPending: {
    opacity: 0.6,
  },
  actionCount: {
    color: "#fff",
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500" as const,
  },
  planActionItem: {
    alignItems: "center",
    marginVertical: 4,
  },
  planButtonGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  planButtonText: {
    color: "#fff",
    fontSize: 11,
    marginTop: 6,
    fontWeight: "700" as const,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  bottomContent: {
    position: "absolute",
    bottom: 30,
    left: 16,
    right: 70,
  },
  caption: {
    fontSize: 14,
    color: "#fff",
    lineHeight: 20,
    marginBottom: 10,
  },
  hashtag: {
    color: "#7DD3FC",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  tagPill: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500" as const,
  },
  mentionedSpot: {
    marginBottom: 12,
  },
  spotLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 6,
  },
  spotCard: {
    backgroundColor: "rgba(91,76,255,0.3)",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(91,76,255,0.5)",
  },
  spotName: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
    marginBottom: 4,
  },
  spotMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  spotRating: {
    fontSize: 12,
    color: "#fff",
  },
  spotReviews: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  spotDistance: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 2,
    marginBottom: 10,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#5B4CFF",
    borderRadius: 2,
  },
  audioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  audioText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
});
