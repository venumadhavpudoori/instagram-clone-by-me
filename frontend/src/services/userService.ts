import { apiFetch } from "@/lib/api";
import { FollowToggleResponse, SubscribeToggleResponse } from "@/types/post";

export const userService = {
  toggleFollow: (userId: number) =>
    apiFetch<FollowToggleResponse>(`/api/users/${userId}/follow`, {
      method: "POST",
    }),

  toggleSubscribe: (userId: number) =>
    apiFetch<SubscribeToggleResponse>(`/api/users/${userId}/subscribe`, {
      method: "POST",
    }),
};
