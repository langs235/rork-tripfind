import { StyleSheet, Text, View, TouchableOpacity, Image, Dimensions, FlatList, Platform, ActivityIndicator } from "react-native";
import { useRouter, Stack } from "expo-router";
import { Heart, MessageCircle, Send, Bookmark, Music2, MoreVertical, Play, Plus, Route, AlertCircle, RefreshCw, Sparkles } from "lucide-react-native";
import { useState, useCallback, useRef, useMemo } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { reelsApi } from '@/api/reels';
import type { Reel } from '@/types';
import * as Haptics from 'expo-haptics';

const triggerHaptic = (style: 'light' | 'medium' | 'heavy' | 'error') => {
  if (Platform.OS !== 'web') {
    const styleMap = {
      light: Haptics.ImpactFeedbackStyle.Light,
      medium: Haptics.ImpactFeedbackStyle.Medium,
      heavy: Haptics.ImpactFeedbackStyle.Heavy,
      error: Haptics.NotificationFeedbackType.Error,
    };
    if (style === 'error') {
      Haptics.notificationAsync(styleMap.error);
    } else {
      Haptics.impactAsync(styleMap[style]);
    }
  }
};
import { useAppSettings } from "@/contexts/AppSettingsContext";
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { Spacing, BorderRadius, IconSize } from '@/constants/spacing';

const { width, height } = Dimensions.get("window");
const TAB_BAR_BASE_HEIGHT = 50;

export default function ReelsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { colors } = useAppSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrolledBack, setScrolledBack] = useState(false);
  const previousIndexRef = useRef(0);
  const flatListRef = useRef<FlatList>(null);
  const [pendingLikes, setPendingLikes] = useState<Set<string>>(new Set());
  const [pendingSaves, setPendingSaves] = useState<Set<string>>(new Set());
  const [pendingFollows, setPendingFollows] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const TAB_BAR_HEIGHT = TAB_BAR_BASE_HEIGHT + insets.bottom;
  const REEL_HEIGHT = height - TAB_BAR_HEIGHT;
  const BOTTOM_CONTENT_OFFSET = 24;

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
    queryFn: () => reelsApi.getReels(),
    staleTime: 30000,
  });

  const likeMutation = useMutation({
    mutationFn: ({ reelId, isLiked }: { reelId: string; isLiked: boolean }) => 
      isLiked ? reelsApi.unlikeReel(reelId) : reelsApi.likeReel(reelId),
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
      isSaved ? reelsApi.unsaveReel(reelId) : reelsApi.saveReel(reelId),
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
      isFollowing ? reelsApi.unfollowUser(userId) : reelsApi.followUser(userId),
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

  const styles = useMemo(() => createStyles(colors, insets, BOTTOM_CONTENT_OFFSET), [colors, insets, BOTTOM_CONTENT_OFFSET]);

  const renderReel = ({ item, index }: { item: Reel; index: number }) => {
    const isLikePending = pendingLikes.has(item.id);
    const isSavePending = pendingSaves.has(item.id);
    const isFollowPending = pendingFollows.has(item.id);

    return (
      <View style={[styles.reelContainer, { height: REEL_HEIGHT }]}>
        <Image source={{ uri: item.image }} style={styles.reelImage} resizeMode="cover" />
        
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.7)"]}
          locations={[0.4, 0.7, 1]}
          style={styles.gradient}
        />

        <LinearGradient
          colors={["rgba(0,0,0,0.5)", "transparent"]}
          style={styles.topGradient}
        />

        {(index === 0 || (currentIndex === index && scrolledBack)) && (
          <TouchableOpacity 
            style={[styles.createButton, { top: insets.top + 12 }]}
            onPress={() => router.push("/(tabs)/(reels)/create-reel")}
          >
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={[styles.userHeader, { top: insets.top + 16 }]}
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
          </View>
        </TouchableOpacity>

        <View style={[styles.actionsContainer, { bottom: insets.bottom + BOTTOM_CONTENT_OFFSET + 100 }]}>
          <TouchableOpacity 
            style={[styles.actionItem, isLikePending && styles.actionPending]} 
            onPress={() => toggleLike(item.id)}
            disabled={isLikePending}
          >
            <View style={styles.actionIconBg}>
              <Heart 
                size={22} 
                color={item.isLiked ? "#FF4D6A" : "#fff"} 
                fill={item.isLiked ? "#FF4D6A" : "transparent"}
              />
            </View>
            <Text style={styles.actionCount}>{formatNumber(item.likes)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push("/(tabs)/(reels)/reel-comments")}
          >
            <View style={styles.actionIconBg}>
              <MessageCircle size={20} color="#fff" />
            </View>
            <Text style={styles.actionCount}>{formatNumber(item.comments)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push("/(tabs)/(reels)/share-reel")}
          >
            <View style={styles.actionIconBg}>
              <Send size={18} color="#fff" />
            </View>
            <Text style={styles.actionCount}>{formatNumber(item.shares)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionItem, isSavePending && styles.actionPending]} 
            onPress={() => toggleSave(item.id)}
            disabled={isSavePending}
          >
            <View style={styles.actionIconBg}>
              <Bookmark 
                size={20} 
                color={item.isSaved ? colors.primary : "#fff"} 
                fill={item.isSaved ? colors.primary : "transparent"}
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.planActionItem}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/generate-trip', params: { destinationName: item.destination } })}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.planButtonGradient}
            >
              <Route size={18} color="#fff" strokeWidth={2.5} />
            </LinearGradient>
            <Text style={styles.planButtonText}>Plan</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem}>
            <View style={styles.actionIconBg}>
              <MoreVertical size={20} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={[styles.bottomContent, { bottom: insets.bottom + BOTTOM_CONTENT_OFFSET }]}>
          <Text style={styles.caption} numberOfLines={2}>
            {item.caption}{" "}
            {item.hashtags.slice(0, 3).map((tag, i) => (
              <Text key={i} style={styles.hashtag}>{tag} </Text>
            ))}
          </Text>

          <View style={styles.tagsRow}>
            {["Nature", "Wellness", "Budget-friendly"].slice(0, 3).map((tag, i) => (
              <View key={i} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity 
            style={styles.mentionedSpot}
            onPress={() => router.push("/(tabs)/(reels)/reel-trip-details")}
          >
            <View style={styles.destinationRow}>
              <Text style={styles.destinationLabel}>This destination awaits</Text>
              <View style={styles.destinationChip}>
                <Text style={styles.destinationName}>{item.destination}</Text>
                <View style={styles.ratingChip}>
                  <Text style={styles.ratingText}>⭐ 4.6</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${item.progress * 100}%` }]} />
          </View>

          <View style={styles.audioRow}>
            <Music2 size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.audioText} numberOfLines={1}>{item.audio}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <LoadingState message="Loading reels..." size="large" />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <ErrorState 
          title="Failed to load reels"
          message={error?.message || 'Something went wrong'}
          onRetry={refetch}
        />
      </View>
    );
  }

  if (reels.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <EmptyState 
          title="No reels yet"
          message="Check back later for new content from creators"
          icon="search"
        />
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
        snapToInterval={REEL_HEIGHT}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: REEL_HEIGHT,
          offset: REEL_HEIGHT * index,
          index,
        })}
      />
    </View>
  );
}

const createStyles = (colors: any, insets: any, bottomOffset: number) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  errorContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#000",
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
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  createButton: {
    position: "absolute",
    right: Spacing.base,
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xxl,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  userHeader: {
    position: "absolute",
    left: Spacing.base,
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xxl,
    borderWidth: 2,
    borderColor: "#fff",
  },
  userInfo: {
    marginLeft: Spacing.md,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs + 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#fff",
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  verifiedBadge: {
    width: 16,
    height: 16,
    borderRadius: BorderRadius.sm,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700" as const,
  },
  actionsContainer: {
    position: "absolute",
    right: Spacing.md,
    alignItems: "center",
    gap: Spacing.base + 2,
  },
  actionItem: {
    alignItems: "center",
  },
  actionIconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xxxl - 2,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionPending: {
    opacity: 0.6,
  },
  actionCount: {
    color: "#fff",
    fontSize: 11,
    marginTop: 4,
    fontWeight: "600" as const,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  planActionItem: {
    alignItems: "center",
    marginVertical: 4,
  },
  planButtonGradient: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xxxl,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: Spacing.xs },
    shadowOpacity: 0.5,
    shadowRadius: Spacing.sm,
    elevation: 6,
  },
  planButtonText: {
    color: "#fff",
    fontSize: 10,
    marginTop: 4,
    fontWeight: "700" as const,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  bottomContent: {
    position: "absolute",
    left: Spacing.base,
    right: 70,
  },
  caption: {
    fontSize: 14,
    color: "#fff",
    lineHeight: 20,
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  hashtag: {
    color: "#7DD3FC",
    fontWeight: "500" as const,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  tagPill: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  tagText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500" as const,
  },
  mentionedSpot: {
    marginBottom: Spacing.md,
  },
  destinationRow: {
    flexDirection: "column",
    gap: Spacing.xs + 2,
  },
  destinationLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "500" as const,
  },
  destinationChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  destinationName: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "700" as const,
  },
  ratingChip: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  ratingText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600" as const,
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    marginBottom: Spacing.sm + 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  audioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  audioText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    flex: 1,
  },
});
