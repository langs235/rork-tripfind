export interface ReelUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
  verified: boolean;
  followers: string;
}

export interface Reel {
  id: string;
  user: ReelUser;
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
