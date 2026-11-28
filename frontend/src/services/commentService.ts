import { apiFetch } from "@/lib/api";
import { Comment, CommentCreatePayload } from "@/types/post";

export const commentService = {
  listComments: (postId: number) =>
    apiFetch<Comment[]>(`/api/posts/${postId}/comments`, {
      method: "GET",
      cache: "no-store",
    }),

  createComment: (postId: number, payload: CommentCreatePayload) =>
    apiFetch<Comment>(`/api/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteComment: (postId: number, commentId: number) =>
    apiFetch<{ message: string }>(`/api/posts/${postId}/comments/${commentId}`, {
      method: "DELETE",
    }),
};
