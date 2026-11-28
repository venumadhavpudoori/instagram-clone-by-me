export interface AuthorSummary {
  id: number;
  username: string;
  full_name: string;
}

export type BentoCardSize = "small" | "wide" | "tall";
export type BentoCardTheme = "neutral" | "sky" | "amber" | "purple" | "dark";

export interface BentoCardItem {
  title: string;
  subtitle: string;
  badge: string;
  size: BentoCardSize;
  theme: BentoCardTheme;
  image_url: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  topic_tag: string;
  author_badge: string;
  image_urls: string[];
  bento_cards: BentoCardItem[];
  views_count: number;
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  is_following: boolean;
  is_subscribed: boolean;
  created_at: string;
  author: AuthorSummary;
}

export interface FollowToggleResponse {
  following: boolean;
  followers_count: number;
}

export interface SubscribeToggleResponse {
  subscribed: boolean;
  subscribers_count: number;
}

export interface PostCreatePayload {
  title: string;
  content: string;
  topic_tag?: string;
  author_badge?: string;
  image_urls?: string[];
  bento_cards?: BentoCardItem[];
}

export interface LikeToggleResponse {
  liked: boolean;
  likes_count: number;
}

export interface ViewIncrementResponse {
  views_count: number;
}

export interface Comment {
  id: number;
  post_id: number;
  parent_id: number | null;
  content: string;
  created_at: string;
  author: AuthorSummary;
  replies: Comment[];
}

export interface CommentCreatePayload {
  content: string;
  parent_id?: number | null;
}
