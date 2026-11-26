export interface UserCounts {
  post: number;
  followers: number;
  following: number;
  likes: number;
}

export interface UserProfile {
  id: number;
  name: string;
  username: string;
  email?: string;
  phone?: string;
  bio?: string | null;
  avatarUrl: string | null;
  counts?: UserCounts;
  isFollowing?: boolean;
  isFollowedByMe?: boolean;
  isMe?: boolean;
}

export interface PostAuthor {
  id: number;
  username: string;
  name: string;
  avatarUrl: string | null;
}

export interface PostItem {
  id: number;
  imageUrl: string;
  caption: string;
  createdAt: string;
  author: PostAuthor;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  savedByMe?: boolean;
  isSaved?: boolean;
}

export interface CommentItem {
  id: number | string;
  text: string;
  createdAt: string;
  author: PostAuthor;
  isMine?: boolean;
  optimistic?: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}
