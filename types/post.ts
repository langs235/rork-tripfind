export interface PostUser {
  id: string;
  name: string;
  avatar: string;
  verified: boolean;
}

export interface Post {
  id: string;
  user: PostUser;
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

export interface CommentUser {
  name: string;
  avatar: string;
  isOP?: boolean;
}

export interface CommentReply {
  id: string;
  user: CommentUser;
  text: string;
  time: string;
  likes: number;
}

export interface Comment {
  id: string;
  user: CommentUser;
  text: string;
  time: string;
  likes: number;
  isLiked: boolean;
  tags?: string[];
  replies: CommentReply[];
}
