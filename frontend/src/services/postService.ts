import { apiFetch } from "@/lib/api";
import {
  LikeToggleResponse,
  Post,
  PostCreatePayload,
  ViewIncrementResponse,
} from "@/types/post";

export const postService = {
  listPosts: (topic?: string) => {
    const query = topic ? `?topic=${encodeURIComponent(topic)}` : "";
    return apiFetch<Post[]>(`/api/posts${query}`, {
      method: "GET",
      cache: "no-store",
    });
  },

  createPost: (payload: PostCreatePayload) =>
    apiFetch<Post>("/api/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  toggleLike: (postId: number) =>
    apiFetch<LikeToggleResponse>(`/api/posts/${postId}/like`, {
      method: "POST",
    }),

  recordView: (postId: number) =>
    apiFetch<ViewIncrementResponse>(`/api/posts/${postId}/view`, {
      method: "POST",
    }),

  deletePost: (postId: number) =>
    apiFetch<{ message: string }>(`/api/posts/${postId}`, {
      method: "DELETE",
    }),
};
