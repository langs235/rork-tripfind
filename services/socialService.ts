import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export interface Post {
  id: string;
  user: {
    id: string;
    name: string;
    avatar: string;
    verified: boolean;
  };
  image: string;
  location: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  isSaved: boolean;
  isVideo?: boolean;
  isLarge?: boolean;
  category?: string;
}

export interface Reel {
  id: string;
  user: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    verified: boolean;
    followers: string;
  };
  image: string;
  caption: string;
  hashtags: string[];
  location: string;
  destination: string;
  audio: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isSaved: boolean;
  isFollowing: boolean;
  progress: number;
}

export interface CreatorPrivacySettings {
  isPrivate: boolean;
  showTravelStats: boolean;
  showEmailAddress: boolean;
  allowMessaging: boolean;
  showActivityStatus: boolean;
}

export interface Creator {
  id: string;
  name: string;
  username: string;
  avatar: string;
  coverImage: string;
  verified: boolean;
  bio: string;
  location: string;
  joinedDate: string;
  email?: string;
  stats: {
    posts: string;
    following: number;
    followers: number;
  };
  metrics: {
    countriesVisited: number;
    tripsCompleted: string;
    avgRating: number;
  };
  interests: string[];
  travelCompatibility: number;
  compatibilityNote: string;
  isFollowing: boolean;
  recentPosts: { id: string; image: string; likes: number }[];
  mutualConnections: { id: string; name: string; avatar: string }[];
  privacySettings: CreatorPrivacySettings;
}

export interface Comment {
  id: string;
  user: {
    name: string;
    avatar: string;
    isOP?: boolean;
  };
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
}

const simulateNetworkDelay = (ms: number = 300) => 
  new Promise(resolve => setTimeout(resolve, ms));

const simulateFailure = (failureRate: number = 0.05) => 
  Math.random() < failureRate;

export const triggerHaptic = (type: 'light' | 'medium' | 'success' | 'error' = 'light') => {
  if (Platform.OS === 'web') return;
  
  switch (type) {
    case 'light':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'medium':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
    case 'success':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
    case 'error':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      break;
  }
};

const ALL_POSTS: Post[] = [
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
    category: "trending",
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
    category: "following",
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
    category: "nearby",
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
    category: "trending",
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
    category: "following",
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
    category: "nearby",
  },
  {
    id: "7",
    user: {
      id: "john1",
      name: "John Smith",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      verified: false,
    },
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800",
    location: "Patagonia, Argentina",
    likes: 6234,
    comments: 143,
    isLiked: false,
    isSaved: false,
    isLarge: true,
    category: "forYou",
  },
  {
    id: "8",
    user: {
      id: "anna1",
      name: "Anna Williams",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
      verified: true,
    },
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    location: "Bora Bora, French Polynesia",
    likes: 9821,
    comments: 287,
    isLiked: false,
    isSaved: false,
    isLarge: false,
    category: "trending",
  },
];

export const socialApi = {
  async fetchFeed(tab: string): Promise<Post[]> {
    console.log('[SocialAPI] Fetching feed for tab:', tab);
    await simulateNetworkDelay(800);
    
    if (simulateFailure(0.1)) {
      throw new Error('Failed to fetch feed. Please try again.');
    }

    let filteredPosts: Post[];
    
    switch (tab) {
      case 'forYou':
        filteredPosts = [...ALL_POSTS];
        break;
      case 'following':
        filteredPosts = ALL_POSTS.filter(p => p.category === 'following');
        break;
      case 'trending':
        filteredPosts = ALL_POSTS.filter(p => p.category === 'trending').sort((a, b) => b.likes - a.likes);
        break;
      case 'nearby':
        filteredPosts = ALL_POSTS.filter(p => p.category === 'nearby');
        break;
      default:
        filteredPosts = [...ALL_POSTS];
    }

    return [
      ...filteredPosts
    ];
  },

  async toggleLike(postId: string, isCurrentlyLiked: boolean): Promise<{ success: boolean; newLikeCount?: number }> {
    console.log('[SocialAPI] Toggling like for post:', postId, 'currently liked:', isCurrentlyLiked);
    await simulateNetworkDelay(200);
    
    if (simulateFailure()) {
      throw new Error('Failed to update like. Please try again.');
    }
    
    return { success: true };
  },

  async toggleSave(postId: string, isCurrentlySaved: boolean): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Toggling save for post:', postId, 'currently saved:', isCurrentlySaved);
    await simulateNetworkDelay(200);
    
    if (simulateFailure()) {
      throw new Error('Failed to save post. Please try again.');
    }
    
    return { success: true };
  },

  async fetchReels(): Promise<Reel[]> {
    console.log('[SocialAPI] Fetching reels');
    await simulateNetworkDelay(600);
    
    if (simulateFailure(0.1)) {
      throw new Error('Failed to load reels. Please try again.');
    }

    return [
      {
        id: "1",
        user: {
          id: "sarah1",
          name: "Sarah Mitchell",
          username: "@sarahmitchell",
          avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
          verified: true,
          followers: "125K",
        },
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200",
        caption: "Morning walk through rice flat terraces 🌾 The most peaceful place on earth!",
        hashtags: ["#Bali", "#RiceTerraces", "#Travel"],
        location: "Bali, Indonesia",
        destination: "Bali, Indonesia",
        audio: "Original Audio - Sarah Mitchell",
        likes: 45200,
        comments: 892,
        shares: 1234,
        isLiked: false,
        isSaved: false,
        isFollowing: false,
        progress: 0.65,
      },
      {
        id: "2",
        user: {
          id: "alex1",
          name: "Alex Turner",
          username: "@alexturner",
          avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
          verified: true,
          followers: "89K",
        },
        image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200",
        caption: "Sunset vibes in Santorini 🌅 This place is absolutely magical!",
        hashtags: ["#Santorini", "#Greece", "#Sunset"],
        location: "Santorini, Greece",
        destination: "Santorini, Greece",
        audio: "Chill Vibes - Travel Mix",
        likes: 32100,
        comments: 456,
        shares: 789,
        isLiked: true,
        isSaved: false,
        isFollowing: true,
        progress: 0.3,
      },
      {
        id: "3",
        user: {
          id: "mike1",
          name: "Mike Johnson",
          username: "@mikejohnson",
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
          verified: false,
          followers: "45K",
        },
        image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200",
        caption: "Tokyo nights hit different 🌃🇯🇵 The energy here is unmatched!",
        hashtags: ["#Tokyo", "#Japan", "#NightLife"],
        location: "Tokyo, Japan",
        destination: "Tokyo, Japan",
        audio: "Tokyo Drift - Electronic",
        likes: 28500,
        comments: 312,
        shares: 567,
        isLiked: false,
        isSaved: true,
        isFollowing: false,
        progress: 0.8,
      },
    ];
  },

  async toggleReelLike(reelId: string, isCurrentlyLiked: boolean): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Toggling reel like:', reelId);
    await simulateNetworkDelay(200);
    
    if (simulateFailure()) {
      throw new Error('Failed to like reel. Please try again.');
    }
    
    return { success: true };
  },

  async toggleReelSave(reelId: string, isCurrentlySaved: boolean): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Toggling reel save:', reelId);
    await simulateNetworkDelay(200);
    
    if (simulateFailure()) {
      throw new Error('Failed to save reel. Please try again.');
    }
    
    return { success: true };
  },

  async fetchCreatorProfile(creatorId: string): Promise<Creator> {
    console.log('[SocialAPI] Fetching creator profile:', creatorId);
    await simulateNetworkDelay(500);
    
    if (simulateFailure(0.1)) {
      throw new Error('Failed to load profile. Please try again.');
    }

    return {
      id: creatorId,
      name: "Alex Turner",
      username: "@alexturner",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
      coverImage: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200",
      verified: true,
      bio: "Adventure seeker 🌍 | Landscape photographer 📸 | Digital Nomad 🏝️ Documenting my journeys around the world.",
      location: "Los Angeles, CA",
      joinedDate: "Joined January 2020",
      email: "alex.turner@email.com",
      stats: {
        posts: "2.3K",
        following: 847,
        followers: 156,
      },
      metrics: {
        countriesVisited: 47,
        tripsCompleted: "3.2M",
        avgRating: 4.8,
      },
      interests: ["Adventure", "Photography", "Beach", "Culture", "Food"],
      travelCompatibility: 87,
      compatibilityNote: "You share interest in beach destinations",
      isFollowing: false,
      recentPosts: [
        { id: "1", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400", likes: 2467 },
        { id: "2", image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400", likes: 1823 },
        { id: "3", image: "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=400", likes: 3102 },
        { id: "4", image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400", likes: 1456 },
        { id: "5", image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400", likes: 2891 },
        { id: "6", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400", likes: 1678 },
      ],
      mutualConnections: [
        { id: "1", name: "Emma", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100" },
        { id: "2", name: "Mike", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" },
        { id: "3", name: "Sarah", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" },
      ],
      privacySettings: {
        isPrivate: false,
        showTravelStats: true,
        showEmailAddress: false,
        allowMessaging: true,
        showActivityStatus: true,
      },
    };
  },

  async toggleFollow(userId: string, isCurrentlyFollowing: boolean): Promise<{ success: boolean; newFollowerCount?: number }> {
    console.log('[SocialAPI] Toggling follow for user:', userId, 'currently following:', isCurrentlyFollowing);
    await simulateNetworkDelay(300);
    
    if (simulateFailure()) {
      throw new Error('Failed to update follow status. Please try again.');
    }
    
    return { success: true };
  },

  async addComment(postId: string, text: string): Promise<Comment> {
    console.log('[SocialAPI] Adding comment to post:', postId);
    await simulateNetworkDelay(400);
    
    if (simulateFailure()) {
      throw new Error('Failed to post comment. Please try again.');
    }

    return {
      id: Date.now().toString(),
      user: { name: "You", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" },
      text,
      time: "Just now",
      likes: 0,
      isLiked: false,
      replies: [],
    };
  },

  async toggleCommentLike(commentId: string, isCurrentlyLiked: boolean): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Toggling comment like:', commentId);
    await simulateNetworkDelay(150);
    
    if (simulateFailure()) {
      throw new Error('Failed to like comment. Please try again.');
    }
    
    return { success: true };
  },
};

export default socialApi;
