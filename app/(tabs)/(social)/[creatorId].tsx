import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, Star, MessageCircle, ChevronLeft, X, Settings, AlertCircle, RefreshCw, Lock, Mail } from "lucide-react-native";
import { useState, useCallback, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { socialApi, triggerHaptic, Creator } from "@/services/socialService";

const { width } = Dimensions.get("window");

export default function CreatorProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { creatorId } = useLocalSearchParams<{ creatorId: string }>();
  const [isFollowPending, setIsFollowPending] = useState(false);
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

  const { data: creator, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['creator-profile', creatorId],
    queryFn: () => socialApi.fetchCreatorProfile(creatorId || ''),
    enabled: !!creatorId,
    staleTime: 60000,
  });

  const followMutation = useMutation({
    mutationFn: ({ userId, isFollowing }: { userId: string; isFollowing: boolean }) => 
      socialApi.toggleFollow(userId, isFollowing),
    onMutate: async ({ userId, isFollowing }) => {
      setIsFollowPending(true);
      triggerHaptic('medium');
      
      await queryClient.cancelQueries({ queryKey: ['creator-profile', creatorId] });
      const previousCreator = queryClient.getQueryData<Creator>(['creator-profile', creatorId]);
      
      queryClient.setQueryData<Creator>(['creator-profile', creatorId], (old) => 
        old ? {
          ...old,
          isFollowing: !isFollowing,
          stats: {
            ...old.stats,
            followers: isFollowing ? old.stats.followers - 1 : old.stats.followers + 1,
          },
        } : old
      );
      
      return { previousCreator };
    },
    onError: (err, _, context) => {
      console.log('[CreatorProfile] Follow error:', err);
      if (context?.previousCreator) {
        queryClient.setQueryData(['creator-profile', creatorId], context.previousCreator);
      }
      showError('Failed to update follow status. Please try again.');
    },
    onSettled: () => {
      setIsFollowPending(false);
    },
    onSuccess: () => {
      triggerHaptic('success');
    },
  });

  const toggleFollow = useCallback(() => {
    if (creator && !isFollowPending) {
      followMutation.mutate({ userId: creator.id, isFollowing: creator.isFollowing });
    }
  }, [creator, isFollowPending, followMutation]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <LinearGradient
          colors={["#667eea", "#764ba2", "#6B73FF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingGradient}
        />
        <View style={styles.loadingContent}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  if (isError || !creator) {
    return (
      <View style={styles.errorContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <LinearGradient
          colors={["#667eea", "#764ba2", "#6B73FF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingGradient}
        />
        <SafeAreaView edges={["top"]} style={styles.errorNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.navButton}>
            <X size={24} color="#fff" />
          </TouchableOpacity>
        </SafeAreaView>
        <View style={styles.errorContent}>
          <AlertCircle size={48} color="#fff" />
          <Text style={styles.errorTitle}>Couldn't load profile</Text>
          <Text style={styles.errorText}>{error?.message || 'Something went wrong'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <RefreshCw size={18} color="#5B4CFF" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {errorMessage && (
        <View style={styles.errorToast}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
        </View>
      )}
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <LinearGradient
            colors={["#667eea", "#764ba2", "#6B73FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.coverGradient}
          />
          
          <SafeAreaView edges={["top"]} style={styles.headerNav}>
            <TouchableOpacity onPress={() => router.back()} style={styles.navButton}>
              <X size={24} color="#fff" />
            </TouchableOpacity>
          </SafeAreaView>

          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: creator.avatar }} style={styles.avatar} />
              {creator.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
            </View>

            <View style={styles.nameSection}>
              <Text style={styles.name}>{creator.name}</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[
                    styles.followButton, 
                    creator.isFollowing && styles.followingButton,
                    isFollowPending && styles.buttonPending
                  ]}
                  onPress={toggleFollow}
                  disabled={isFollowPending}
                >
                  {isFollowPending ? (
                    <ActivityIndicator size="small" color={creator.isFollowing ? "#666" : "#fff"} />
                  ) : (
                    <Text style={[styles.followButtonText, creator.isFollowing && styles.followingButtonText]}>
                      {creator.isFollowing ? "Following" : "Follow"}
                    </Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingsButton}>
                  <Settings size={18} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.posts}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
            </View>

            <Text style={styles.bio}>{creator.bio}</Text>

            {creator.privacySettings.showEmailAddress && creator.email && (
              <View style={styles.emailRow}>
                <Mail size={14} color="#666" />
                <Text style={styles.emailText}>{creator.email}</Text>
              </View>
            )}

            <View style={styles.interestsRow}>
              {creator.interests.map((interest, i) => (
                <View key={i} style={styles.interestPill}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>

            {creator.privacySettings.showTravelStats && (
              <View style={styles.metricsRow}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>{creator.metrics.countriesVisited}</Text>
                  <Text style={styles.metricLabel}>Countries</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>{creator.metrics.tripsCompleted}</Text>
                  <Text style={styles.metricLabel}>Trip Views</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>{creator.metrics.avgRating}</Text>
                  <Text style={styles.metricLabel}>Avg Rating</Text>
                </View>
              </View>
            )}

            <View style={styles.compatibilitySection}>
              <View style={styles.compatibilityHeader}>
                <Text style={styles.compatibilityTitle}>🌍 Travel Compatibility</Text>
                <Text style={styles.compatibilityPercent}>{creator.travelCompatibility}%</Text>
              </View>
              <View style={styles.compatibilityBar}>
                <View style={[styles.compatibilityFill, { width: `${creator.travelCompatibility}%` }]} />
              </View>
              <Text style={styles.compatibilityNote}>{creator.compatibilityNote}</Text>
            </View>
          </View>
        </View>

        {creator.privacySettings.isPrivate && !creator.isFollowing ? (
          <View style={styles.privateAccountSection}>
            <View style={styles.privateAccountIcon}>
              <Lock size={32} color="#666" />
            </View>
            <Text style={styles.privateAccountTitle}>This Account is Private</Text>
            <Text style={styles.privateAccountText}>
              Follow this account to see their posts, trips, and travel content.
            </Text>
          </View>
        ) : (
          <View style={styles.recentPostsSection}>
            <Text style={styles.sectionTitle}>Recent Posts</Text>
            <View style={styles.postsGrid}>
              {creator.recentPosts.map((post) => (
                <TouchableOpacity 
                  key={post.id} 
                  style={styles.postItem}
                  onPress={() => router.push(`/(tabs)/(social)/post/${post.id}`)}
                >
                  <Image source={{ uri: post.image }} style={styles.postImage} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {(!creator.privacySettings.isPrivate || creator.isFollowing) && (
        <View style={styles.mutualSection}>
          <Text style={styles.sectionTitle}>Mutual Connections</Text>
          <View style={styles.mutualRow}>
            <View style={styles.mutualAvatars}>
              {creator.mutualConnections.map((conn, i) => (
                <Image 
                  key={conn.id}
                  source={{ uri: conn.avatar }} 
                  style={[styles.mutualAvatar, { marginLeft: i > 0 ? -12 : 0, zIndex: 3 - i }]} 
                />
              ))}
            </View>
            <Text style={styles.mutualText}>
              {creator.mutualConnections.map(c => c.name).join(", ")} and {Math.floor(Math.random() * 10) + 5} others
            </Text>
          </View>
        </View>

        )}

        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={[
              styles.bottomButton, 
              styles.followBottomButton, 
              creator.isFollowing && styles.followingBottomButton,
              isFollowPending && styles.buttonPending
            ]}
            onPress={toggleFollow}
            disabled={isFollowPending}
          >
            {isFollowPending ? (
              <ActivityIndicator size="small" color={creator.isFollowing ? "#666" : "#fff"} />
            ) : (
              <Text style={[styles.bottomButtonText, creator.isFollowing && styles.followingBottomButtonText]}>
                {creator.isFollowing ? "✓ Following" : "Follow"}
              </Text>
            )}
          </TouchableOpacity>
          {creator.privacySettings.allowMessaging ? (
            <TouchableOpacity 
              style={styles.bottomButton}
              onPress={() => router.push('/(tabs)/(social)/messaging')}
            >
              <MessageCircle size={18} color="#5B4CFF" />
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.bottomButton, styles.bottomButtonDisabled]}>
              <MessageCircle size={18} color="#999" />
              <Text style={styles.messageButtonDisabledText}>Messaging Off</Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  loadingGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContent: {
    flex: 1,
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
    backgroundColor: "#F5F5F7",
  },
  errorNav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 8,
    zIndex: 10,
  },
  errorContent: {
    flex: 1,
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
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: "#5B4CFF",
    fontSize: 15,
    fontWeight: "600" as const,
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
  },
  errorToastText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500" as const,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerSection: {
    position: "relative",
  },
  coverGradient: {
    height: 160,
    width: "100%",
  },
  headerNav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 8,
    zIndex: 10,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: -60,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  avatarContainer: {
    alignSelf: "center",
    position: "relative",
    marginTop: -60,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#fff",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#5B4CFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  verifiedText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700" as const,
  },
  nameSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
    backgroundColor: "#F0F0F0",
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
    color: "#666",
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#F0F0F0",
  },
  bio: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginTop: 16,
    textAlign: "center",
  },
  interestsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  interestPill: {
    backgroundColor: "#F0EDFF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 12,
    color: "#5B4CFF",
    fontWeight: "500" as const,
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: "#F0F0F0",
  },
  metricItem: {
    alignItems: "center",
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#5B4CFF",
  },
  metricLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  compatibilitySection: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
  },
  compatibilityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compatibilityTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  compatibilityPercent: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#5B4CFF",
  },
  compatibilityBar: {
    height: 8,
    backgroundColor: "#E8E8E8",
    borderRadius: 4,
    marginTop: 10,
    overflow: "hidden",
  },
  compatibilityFill: {
    height: "100%",
    backgroundColor: "#5B4CFF",
    borderRadius: 4,
  },
  compatibilityNote: {
    fontSize: 12,
    color: "#999",
    marginTop: 8,
  },
  recentPostsSection: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 12,
  },
  postsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  postItem: {
    width: (width - 40) / 3,
    height: (width - 40) / 3,
    borderRadius: 8,
    overflow: "hidden",
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  mutualSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  mutualRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  mutualAvatars: {
    flexDirection: "row",
    marginRight: 12,
  },
  mutualAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
  },
  mutualText: {
    flex: 1,
    fontSize: 13,
    color: "#666",
  },
  bottomActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    paddingHorizontal: 16,
  },
  bottomButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 25,
    backgroundColor: "#F0F0F0",
    gap: 8,
  },
  followBottomButton: {
    backgroundColor: "#5B4CFF",
  },
  followingBottomButton: {
    backgroundColor: "#F0F0F0",
  },
  bottomButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  followingBottomButtonText: {
    color: "#666",
  },
  messageButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#5B4CFF",
  },
  messageButtonDisabledText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#999",
  },
  bottomButtonDisabled: {
    opacity: 0.6,
  },
  emailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },
  emailText: {
    fontSize: 13,
    color: "#666",
  },
  privateAccountSection: {
    marginTop: 20,
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  privateAccountIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  privateAccountTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 8,
  },
  privateAccountText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center" as const,
    lineHeight: 20,
  },
});
