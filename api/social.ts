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

const simulateDelay = (ms: number = 800) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const socialApi = {
  async getFeed(tab: 'forYou' | 'following' | 'trending' | 'nearby'): Promise<Post[]> {
    console.log('[SocialAPI] Get feed, tab:', tab);
    await simulateDelay();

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

    return filteredPosts;
  },

  async likePost(postId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Like post:', postId);
    await simulateDelay(200);

    return { success: true };
  },

  async unlikePost(postId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Unlike post:', postId);
    await simulateDelay(200);

    return { success: true };
  },

  async savePost(postId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Save post:', postId);
    await simulateDelay(200);

    return { success: true };
  },

  async unsavePost(postId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Unsave post:', postId);
    await simulateDelay(200);

    return { success: true };
  },

  async getPostComments(postId: string): Promise<Comment[]> {
    console.log('[SocialAPI] Get comments for post:', postId);
    await simulateDelay(500);

    return [
      {
        id: '1',
        user: { name: 'Emma Wilson', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100' },
        text: 'Absolutely stunning! 😍',
        time: '2h',
        likes: 12,
        isLiked: false,
        replies: [],
      },
      {
        id: '2',
        user: { name: 'Mike Chen', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' },
        text: 'Added to my bucket list!',
        time: '5h',
        likes: 8,
        isLiked: true,
        replies: [],
      },
    ];
  },

  async addComment(postId: string, text: string): Promise<Comment> {
    console.log('[SocialAPI] Add comment:', postId, text);
    await simulateDelay(400);

    return {
      id: Date.now().toString(),
      user: { name: 'You', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
      text,
      time: 'Just now',
      likes: 0,
      isLiked: false,
      replies: [],
    };
  },

  async likeComment(commentId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Like comment:', commentId);
    await simulateDelay(150);

    return { success: true };
  },

  async sharePost(postId: string): Promise<{ success: boolean }> {
    console.log('[SocialAPI] Share post:', postId);
    await simulateDelay(300);

    return { success: true };
  },
};
