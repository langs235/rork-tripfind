import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, TextInput, KeyboardAvoidingView, Platform, FlatList, Animated, PanResponder, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart, MessageCircle, Send, Bookmark, ChevronLeft, ChevronRight, MoreHorizontal, X, Route, AlertCircle } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useState, useCallback, useRef } from "react";
import * as Haptics from 'expo-haptics';
import { useMutation } from "@tanstack/react-query";
import { socialApi, triggerHaptic } from "@/services/socialService";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = Math.min(SCREEN_HEIGHT * 0.45, 400);

const POST_DATA = {
  id: "1",
  user: {
    id: "alex1",
    name: "Alex Turner",
    username: "@alexturner",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
    verified: true,
  },
  time: "2 hours ago",
  images: [
    "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800",
  ],
  caption: "Magical sunset in Santorini! This place never gets old 🌅✨ The colors were absolutely breathtaking tonight.",
  hashtags: ["#Santorini", "#Greece", "#Sunset"],
  location: "Santorini, Greece",
  destination: "Santorini, Greece",
  likes: 2467,
  comments: 156,
  isLiked: false,
  isSaved: false,
};

interface Comment {
  id: string;
  user: { name: string; avatar: string; isOP?: boolean };
  text: string;
  time: string;
  likes: number;
  isLiked: boolean;
  tags?: string[];
  replies: {
    id: string;
    user: { name: string; avatar: string; isOP?: boolean };
    text: string;
    time: string;
    likes: number;
  }[];
  isPending?: boolean;
  hasFailed?: boolean;
}

const COMMENTS: Comment[] = [
  {
    id: "1",
    user: { name: "Alex Turner", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", isOP: true },
    text: "Magical sunset in Santorini! This place never gets old 🌅✨ The colors were absolutely breathtaking...",
    time: "2h",
    likes: 156,
    isLiked: false,
    tags: ["#Santorini", "#Greece"],
    replies: [],
  },
  {
    id: "2",
    user: { name: "Sarah Mitchell", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" },
    text: "Absolutely stunning! 😍 I was there last month and the sunset was just as beautiful. Did you check out the local restaurants? They have amazing food!",
    time: "1h",
    likes: 24,
    isLiked: true,
    replies: [
      { id: "2a", user: { name: "Alex Turner", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100" }, text: "Yes! The food is amazing 🤤", time: "45m", likes: 8 },
    ],
  },
  {
    id: "3",
    user: { name: "Mike Johnson", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" },
    text: "Adding this to my bucket list! 😍 Any hotel recommendations?",
    time: "1h",
    likes: 12,
    isLiked: false,
    replies: [
      { id: "3a", user: { name: "Alex Turner", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", isOP: true }, text: "Sure! I'll send you a DM with my recommendations 📬", time: "30m", likes: 5 },
    ],
  },
  {
    id: "4",
    user: { name: "Lisa Chen", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" },
    text: "The colors are insane! What camera is this on 📸",
    time: "45m",
    likes: 8,
    isLiked: false,
    replies: [],
  },
  {
    id: "5",
    user: { name: "David Park", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" },
    text: "Santorini is magical! Greek island hopping is on my to-do list 😍 ✨ Greece vibes!",
    time: "30m",
    likes: 15,
    isLiked: false,
    replies: [],
  },
  {
    id: "6",
    user: { name: "Maria Rodriguez", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100" },
    text: "Goals! 😍 Planning my Greece trip now! Do you need a visa?",
    time: "20m",
    likes: 6,
    isLiked: false,
    replies: [],
  },
  {
    id: "7",
    user: { name: "James Wilson", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100" },
    text: "The architecture against the sky 🏛️ Perfect timing!",
    time: "15m",
    likes: 11,
    isLiked: false,
    replies: [],
  },
];

export default function PostDetailScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams();
  const [post, setPost] = useState(POST_DATA);
  const [comments, setComments] = useState<Comment[]>(COMMENTS);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const [newComment, setNewComment] = useState("");
  const translateX = useRef(new Animated.Value(0)).current;
  const [isLikePending, setIsLikePending] = useState(false);
  const [isSavePending, setIsSavePending] = useState(false);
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

  const likeMutation = useMutation({
    mutationFn: () => socialApi.toggleLike(post.id, post.isLiked),
    onMutate: () => {
      setIsLikePending(true);
      triggerHaptic('light');
      setPost(prev => ({
        ...prev,
        isLiked: !prev.isLiked,
        likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
      }));
    },
    onError: () => {
      setPost(prev => ({
        ...prev,
        isLiked: !prev.isLiked,
        likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
      }));
      showError('Failed to like post. Please try again.');
    },
    onSettled: () => {
      setIsLikePending(false);
    },
  });

  const saveMutation = useMutation({
    mutationFn: () => socialApi.toggleSave(post.id, post.isSaved),
    onMutate: () => {
      setIsSavePending(true);
      triggerHaptic('light');
      setPost(prev => ({ ...prev, isSaved: !prev.isSaved }));
    },
    onError: () => {
      setPost(prev => ({ ...prev, isSaved: !prev.isSaved }));
      showError('Failed to save post. Please try again.');
    },
    onSettled: () => {
      setIsSavePending(false);
    },
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) => socialApi.addComment(post.id, text),
    onMutate: (text) => {
      triggerHaptic('light');
      const tempId = `temp-${Date.now()}`;
      const optimisticComment: Comment = {
        id: tempId,
        user: { name: "You", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" },
        text,
        time: "Just now",
        likes: 0,
        isLiked: false,
        replies: [],
        isPending: true,
      };
      setComments(prev => [...prev, optimisticComment]);
      setNewComment("");
      return { tempId };
    },
    onSuccess: (data, _, context) => {
      triggerHaptic('success');
      setComments(prev => prev.map(c => 
        c.id === context?.tempId 
          ? { ...data, isPending: false, hasFailed: false }
          : c
      ));
    },
    onError: (_, __, context) => {
      setComments(prev => prev.map(c => 
        c.id === context?.tempId 
          ? { ...c, isPending: false, hasFailed: true }
          : c
      ));
      showError('Failed to post comment. Tap to retry.');
    },
  });

  const commentLikeMutation = useMutation({
    mutationFn: ({ commentId, isLiked }: { commentId: string; isLiked: boolean }) => 
      socialApi.toggleCommentLike(commentId, isLiked),
    onMutate: ({ commentId, isLiked }) => {
      triggerHaptic('light');
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isLiked: !isLiked,
            likes: isLiked ? comment.likes - 1 : comment.likes + 1,
          };
        }
        return comment;
      }));
      return { commentId, isLiked };
    },
    onError: (_, { commentId, isLiked }) => {
      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isLiked: isLiked,
            likes: isLiked ? comment.likes + 1 : comment.likes - 1,
          };
        }
        return comment;
      }));
      showError('Failed to like comment.');
    },
  });

  const toggleLike = useCallback(() => {
    if (!isLikePending) {
      likeMutation.mutate();
    }
  }, [isLikePending, likeMutation]);

  const toggleSave = useCallback(() => {
    if (!isSavePending) {
      saveMutation.mutate();
    }
  }, [isSavePending, saveMutation]);

  const toggleCommentLike = useCallback((commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (comment) {
      commentLikeMutation.mutate({ commentId, isLiked: comment.isLiked });
    }
  }, [comments, commentLikeMutation]);

  const addComment = useCallback(() => {
    if (!newComment.trim()) return;
    commentMutation.mutate(newComment.trim());
  }, [newComment, commentMutation]);

  const retryComment = useCallback((commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (comment?.hasFailed) {
      setComments(prev => prev.filter(c => c.id !== commentId));
      commentMutation.mutate(comment.text);
    }
  }, [comments, commentMutation]);

  const nextImage = useCallback(() => {
    if (currentIndexRef.current < post.images.length - 1) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      Animated.timing(translateX, {
        toValue: -30,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        const newIndex = currentIndexRef.current + 1;
        currentIndexRef.current = newIndex;
        setCurrentImageIndex(newIndex);
        translateX.setValue(30);
        Animated.timing(translateX, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }).start();
      });
    } else {
      Animated.timing(translateX, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [translateX, post.images.length]);

  const prevImage = useCallback(() => {
    if (currentIndexRef.current > 0) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      Animated.timing(translateX, {
        toValue: 30,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        const newIndex = currentIndexRef.current - 1;
        currentIndexRef.current = newIndex;
        setCurrentImageIndex(newIndex);
        translateX.setValue(-30);
        Animated.timing(translateX, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }).start();
      });
    } else {
      Animated.timing(translateX, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [translateX]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        translateX.setValue(gestureState.dx * 0.3);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50) {
          nextImage();
        } else if (gestureState.dx > 50) {
          prevImage();
        } else {
          Animated.timing(translateX, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={[styles.commentItem, item.isPending && styles.commentPending, item.hasFailed && styles.commentFailed]}>
      <Image source={{ uri: item.user.avatar }} style={styles.commentAvatar} />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUserName}>
            {item.user.name}
            {item.user.isOP && <Text style={styles.opBadge}> • OP</Text>}
          </Text>
          <Text style={styles.commentTime}>{item.time}</Text>
          {item.isPending && (
            <ActivityIndicator size="small" color="#5B4CFF" style={styles.commentLoader} />
          )}
        </View>
        <Text style={styles.commentText}>
          {item.text}
          {item.tags?.map((tag, i) => (
            <Text key={i} style={styles.commentTag}> {tag}</Text>
          ))}
        </Text>
        {item.hasFailed ? (
          <TouchableOpacity style={styles.retryCommentButton} onPress={() => retryComment(item.id)}>
            <AlertCircle size={14} color="#FF6B6B" />
            <Text style={styles.retryCommentText}>Failed to post. Tap to retry</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.commentActions}>
            <TouchableOpacity 
              style={styles.commentLikeButton}
              onPress={() => toggleCommentLike(item.id)}
              disabled={item.isPending}
            >
              <Heart 
                size={14} 
                color={item.isLiked ? "#E74C3C" : "#999"} 
                fill={item.isLiked ? "#E74C3C" : "transparent"}
              />
              <Text style={[styles.commentLikes, item.isLiked && styles.commentLikesActive]}>
                {item.likes}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={item.isPending}>
              <Text style={styles.replyButton}>Reply</Text>
            </TouchableOpacity>
          </View>
        )}
        {item.replies?.map(reply => (
          <View key={reply.id} style={styles.replyItem}>
            <Image source={{ uri: reply.user.avatar }} style={styles.replyAvatar} />
            <View style={styles.replyContent}>
              <Text style={styles.replyUserName}>
                {reply.user.name}
                {'isOP' in reply.user && reply.user.isOP && <Text style={styles.opBadge}> • OP</Text>}
              </Text>
              <Text style={styles.replyText}>{reply.text}</Text>
              <View style={styles.replyMeta}>
                <Text style={styles.replyTime}>{reply.time}</Text>
                <Text style={styles.replyLikes}>♥ {reply.likes}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {errorMessage && (
        <View style={styles.errorToast}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.errorToastText}>{errorMessage}</Text>
        </View>
      )}
      
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.mainContent}>
          <View style={styles.imageSection}>
            <View style={styles.imageHeader}>
              <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                <X size={22} color="#fff" />
              </TouchableOpacity>
              {post.images.length > 1 && (
                <View style={styles.imageDots}>
                  {post.images.map((_, idx) => (
                    <View 
                      key={idx} 
                      style={[styles.imageDot, idx === currentImageIndex && styles.imageDotActive]} 
                    />
                  ))}
                </View>
              )}
            </View>
            
            <View style={styles.imageContainer} {...panResponder.panHandlers}>
              <Animated.View style={[styles.imageAnimatedContainer, { transform: [{ translateX }] }]}>
                <Image 
                  source={{ uri: post.images[currentImageIndex] }} 
                  style={styles.postImage}
                  resizeMode="cover"
                />
              </Animated.View>
              
              
              {post.images.length > 1 && (
                <>
                  {currentImageIndex > 0 && (
                    <TouchableOpacity style={[styles.navButton, styles.navButtonLeft]} onPress={prevImage}>
                      <ChevronLeft size={24} color="#fff" />
                    </TouchableOpacity>
                  )}
                  {currentImageIndex < post.images.length - 1 && (
                    <TouchableOpacity style={[styles.navButton, styles.navButtonRight]} onPress={nextImage}>
                      <ChevronRight size={24} color="#fff" />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          </View>

          <View style={styles.commentsSection}>
            <View style={styles.postMeta}>
              <View style={styles.postActions}>
                <View style={styles.leftActions}>
                  <TouchableOpacity 
                    onPress={toggleLike} 
                    style={[styles.actionButton, isLikePending && styles.actionPending]}
                    disabled={isLikePending}
                  >
                    <Heart 
                      size={24} 
                      color={post.isLiked ? "#E74C3C" : "#1A1A1A"} 
                      fill={post.isLiked ? "#E74C3C" : "transparent"}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <MessageCircle size={24} color="#1A1A1A" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Send size={22} color="#1A1A1A" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.planButton}
                    onPress={() => router.push({ pathname: '/(tabs)/(trips)/demo-plan', params: { destination: post.destination } })}
                  >
                    <LinearGradient
                      colors={['#FF8C42', '#FF6B6B'] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.planButtonGradient}
                    >
                      <Route size={14} color="#fff" strokeWidth={2.5} />
                      <Text style={styles.planButtonText}>Plan</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity 
                  onPress={toggleSave}
                  style={isSavePending ? styles.actionPending : undefined}
                  disabled={isSavePending}
                >
                  <Bookmark 
                    size={24} 
                    color={post.isSaved ? "#5B4CFF" : "#1A1A1A"} 
                    fill={post.isSaved ? "#5B4CFF" : "transparent"}
                  />
                </TouchableOpacity>
              </View>
              
              <View style={styles.likedBy}>
                <View style={styles.likedAvatars}>
                  <Image source={{ uri: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50" }} style={[styles.likedAvatar, { zIndex: 3 }]} />
                  <Image source={{ uri: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50" }} style={[styles.likedAvatar, { left: -8, zIndex: 2 }]} />
                  <Image source={{ uri: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50" }} style={[styles.likedAvatar, { left: -16, zIndex: 1 }]} />
                </View>
                <Text style={styles.likedText}>{post.likes.toLocaleString()} likes</Text>
              </View>
            </View>
            <View style={styles.commentsHeader}>
              <TouchableOpacity 
                style={styles.userInfo}
                onPress={() => router.push(`/(tabs)/(social)/${post.user.id}`)}
              >
                <Image source={{ uri: post.user.avatar }} style={styles.headerAvatar} />
                <View>
                  <Text style={styles.headerUserName}>{post.user.name}</Text>
                  <Text style={styles.headerTime}>{post.time}</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.followButton}>
                <Text style={styles.followButtonText}>Follow</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={comments}
              keyExtractor={item => item.id}
              renderItem={renderComment}
              style={styles.commentsList}
              contentContainerStyle={styles.commentsListContent}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                <TouchableOpacity style={styles.loadMore}>
                  <Text style={styles.loadMoreText}>Load more comments...</Text>
                </TouchableOpacity>
              }
            />

            <KeyboardAvoidingView 
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.inputContainer}
            >
              <Image 
                source={{ uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50" }} 
                style={styles.inputAvatar} 
              />
              <TextInput
                style={styles.input}
                placeholder="Add a comment..."
                placeholderTextColor="#999"
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity 
                style={[styles.postButton, (!newComment.trim() || commentMutation.isPending) && styles.postButtonDisabled]}
                onPress={addComment}
                disabled={!newComment.trim() || commentMutation.isPending}
              >
                {commentMutation.isPending ? (
                  <ActivityIndicator size="small" color="#5B4CFF" />
                ) : (
                  <Text style={[styles.postButtonText, !newComment.trim() && styles.postButtonTextDisabled]}>Post</Text>
                )}
              </TouchableOpacity>
            </KeyboardAvoidingView>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  errorToast: {
    position: "absolute",
    top: 60,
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
  safeArea: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    flexDirection: Platform.OS === "web" ? "row" : "column",
  },
  imageSection: {
    width: "100%",
    height: Platform.OS === "web" ? "100%" : IMAGE_HEIGHT,
    backgroundColor: "#000",
    position: "relative",
    ...(Platform.OS === "web" && { flex: 1.2 }),
  },
  imageHeader: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  imageDots: {
    flexDirection: "row",
    gap: 6,
  },
  imageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  imageDotActive: {
    backgroundColor: "#fff",
    width: 18,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageAnimatedContainer: {
    width: "100%",
    height: "100%",
  },
  
  postImage: {
    width: "100%",
    height: "100%",
  },
  navButton: {
    position: "absolute",
    top: "50%",
    transform: [{ translateY: -18 }],
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  navButtonLeft: {
    left: 10,
  },
  navButtonRight: {
    right: 10,
  },
  commentsSection: {
    flex: 1,
    backgroundColor: "#fff",
  },
  postMeta: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  leftActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  actionButton: {
    padding: 2,
  },
  actionPending: {
    opacity: 0.5,
  },
  planButton: {
    marginLeft: 8,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  planButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  planButtonText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
    letterSpacing: 0.3,
  },
  likedBy: {
    flexDirection: "row",
    alignItems: "center",
  },
  likedAvatars: {
    flexDirection: "row",
    marginRight: 8,
  },
  likedAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#fff",
  },
  likedText: {
    color: "#1A1A1A",
    fontSize: 14,
    fontWeight: "600" as const,
    marginLeft: 4,
  },
  commentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  headerUserName: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  headerTime: {
    fontSize: 13,
    color: "#999",
    marginTop: 2,
  },
  followButton: {
    backgroundColor: "#5B4CFF",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  commentsList: {
    flex: 1,
  },
  commentsListContent: {
    padding: 16,
  },
  commentItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  commentPending: {
    opacity: 0.7,
  },
  commentFailed: {
    backgroundColor: "#FFF5F5",
    padding: 8,
    marginHorizontal: -8,
    borderRadius: 8,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  commentUserName: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  opBadge: {
    color: "#5B4CFF",
    fontWeight: "500" as const,
  },
  commentTime: {
    fontSize: 12,
    color: "#999",
    marginLeft: 8,
  },
  commentLoader: {
    marginLeft: 8,
  },
  commentText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  commentTag: {
    color: "#5B4CFF",
  },
  commentActions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 16,
  },
  commentLikeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  commentLikes: {
    fontSize: 12,
    color: "#999",
  },
  commentLikesActive: {
    color: "#E74C3C",
  },
  replyButton: {
    fontSize: 12,
    color: "#999",
    fontWeight: "500" as const,
  },
  retryCommentButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingVertical: 4,
  },
  retryCommentText: {
    fontSize: 12,
    color: "#FF6B6B",
    fontWeight: "500" as const,
  },
  replyItem: {
    flexDirection: "row",
    marginTop: 12,
    paddingLeft: 4,
  },
  replyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
  },
  replyContent: {
    flex: 1,
  },
  replyUserName: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  replyText: {
    fontSize: 13,
    color: "#333",
    marginTop: 2,
  },
  replyMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 12,
  },
  replyTime: {
    fontSize: 11,
    color: "#999",
  },
  replyLikes: {
    fontSize: 11,
    color: "#999",
  },
  loadMore: {
    paddingVertical: 12,
    alignItems: "center",
  },
  loadMoreText: {
    fontSize: 14,
    color: "#5B4CFF",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    backgroundColor: "#fff",
  },
  inputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#1A1A1A",
    maxHeight: 80,
  },
  postButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 50,
    alignItems: "center",
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  postButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#5B4CFF",
  },
  postButtonTextDisabled: {
    color: "#999",
  },
});
