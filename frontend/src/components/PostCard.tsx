"use client";

import { Eye, MessageSquare, ThumbsUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { CommentSection } from "@/components/CommentSection";
import { postService } from "@/services/postService";
import { Post } from "@/types/post";
import { formatRelativeTime } from "@/utils/time";

interface PostCardProps {
  post: Post;
  onDeleted?: (postId: number) => void;
}

export function PostCard({ post, onDeleted }: PostCardProps) {
  const { user } = useAuth();
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isLiked, setIsLiked] = useState(post.is_liked);
  const [commentsCount, setCommentsCount] = useState(post.comments_count);
  const [showComments, setShowComments] = useState(false);
  const [liking, setLiking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const displayName = post.author.full_name || post.author.username;
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleToggleLike = async () => {
    if (!user) {
      setActionError("Please log in to like posts.");
      return;
    }
    if (liking) return;

    setLiking(true);
    setActionError(null);
    try {
      const res = await postService.toggleLike(post.id);
      setIsLiked(res.liked);
      setLikesCount(res.likes_count);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not update like.");
    } finally {
      setLiking(false);
    }
  };

  const handleDeletePost = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await postService.deletePost(post.id);
      onDeleted?.(post.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete post.");
      setDeleting(false);
    }
  };

  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-neutral-300">
      {/* Header: Avatar + Author + Badge + Topic Tag */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-neutral-800 to-neutral-600 text-xs font-bold text-white">
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-amber-400" />
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold text-neutral-900">{displayName}</span>
            {post.author_badge && (
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600">
                {post.author_badge}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {post.topic_tag && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700">
              <span className="grid grid-cols-2 gap-0.5">
                <span className="h-1 w-1 rounded-full bg-neutral-700" />
                <span className="h-1 w-1 rounded-full bg-neutral-400" />
                <span className="h-1 w-1 rounded-full bg-neutral-400" />
                <span className="h-1 w-1 rounded-full bg-neutral-700" />
              </span>
              {post.topic_tag}
            </span>
          )}

          {user?.id === post.author.id && (
            <button
              type="button"
              onClick={handleDeletePost}
              disabled={deleting}
              aria-label="Delete post"
              className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Title & Body */}
      <div className="mt-3">
        <h2 className="text-[17px] font-semibold leading-snug text-neutral-900">{post.title}</h2>
        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-neutral-600">
          {post.content}
        </p>
      </div>

      {/* Media Grid */}
      {post.image_urls && post.image_urls.length > 0 && (
        <div
          className={`mt-3.5 grid gap-1.5 overflow-hidden rounded-xl ${
            post.image_urls.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {post.image_urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative aspect-[4/3] min-h-[180px] w-full overflow-hidden bg-neutral-100"
            >
              {failedImages[idx] ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs text-neutral-400">
                  <span>Could not load image</span>
                  <span className="mt-1 max-w-full truncate text-[10px] text-neutral-400">
                    {url}
                  </span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={url}
                  alt={`${post.title} image ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Engagement Footer */}
      <div className="mt-4 flex items-center justify-between text-xs text-neutral-500">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5" title="Views">
            <Eye className="h-4 w-4 text-neutral-400" />
            <span>{post.views_count}</span>
          </span>

          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 transition hover:text-neutral-900 ${
              showComments ? "font-semibold text-neutral-900" : ""
            }`}
          >
            <MessageSquare className="h-4 w-4 text-neutral-400" />
            <span>{commentsCount}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLike}
            disabled={liking}
            className={`inline-flex items-center gap-1.5 transition hover:text-sky-600 ${
              isLiked ? "font-semibold text-sky-600" : ""
            }`}
          >
            <ThumbsUp className={`h-4 w-4 ${isLiked ? "fill-sky-600 text-sky-600" : "text-neutral-400"}`} />
            <span>{likesCount}</span>
          </button>
        </div>

        <time dateTime={post.created_at} className="text-neutral-400">
          {formatRelativeTime(post.created_at)}
        </time>
      </div>

      {actionError && <p className="mt-2 text-xs text-red-600">{actionError}</p>}

      {showComments && (
        <CommentSection
          postId={post.id}
          onCommentCountChange={(delta) => setCommentsCount((c) => Math.max(0, c + delta))}
        />
      )}
    </article>
  );
}
