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

const MOCK_REELS: Reel[] = [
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
    caption: "Morning walk through rice terraces 🌾 The most peaceful place on earth!",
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
  {
    id: "4",
    user: {
      id: "emma1",
      name: "Emma Rose",
      username: "@emmarose",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      verified: true,
      followers: "210K",
    },
    image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200",
    caption: "Paris in the rain 🇫🇷☔ There's something romantic about it",
    hashtags: ["#Paris", "#France", "#CityOfLove"],
    location: "Paris, France",
    destination: "Paris, France",
    audio: "La Vie En Rose - Jazz Version",
    likes: 56700,
    comments: 1204,
    shares: 2341,
    isLiked: false,
    isSaved: false,
    isFollowing: true,
    progress: 0.45,
  },
];

const simulateDelay = (ms: number = 600) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const reelsApi = {
  async getReels(): Promise<Reel[]> {
    console.log('[ReelsAPI] Get reels');
    await simulateDelay();

    return MOCK_REELS;
  },

  async likeReel(reelId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Like reel:', reelId);
    await simulateDelay(200);

    return { success: true };
  },

  async unlikeReel(reelId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Unlike reel:', reelId);
    await simulateDelay(200);

    return { success: true };
  },

  async saveReel(reelId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Save reel:', reelId);
    await simulateDelay(200);

    return { success: true };
  },

  async unsaveReel(reelId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Unsave reel:', reelId);
    await simulateDelay(200);

    return { success: true };
  },

  async shareReel(reelId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Share reel:', reelId);
    await simulateDelay(300);

    return { success: true };
  },

  async followUser(userId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Follow user:', userId);
    await simulateDelay(250);

    return { success: true };
  },

  async unfollowUser(userId: string): Promise<{ success: boolean }> {
    console.log('[ReelsAPI] Unfollow user:', userId);
    await simulateDelay(250);

    return { success: true };
  },
};
