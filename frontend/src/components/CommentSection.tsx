"use client";

import Link from "next/link";
import { CornerDownRight, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { commentService } from "@/services/commentService";
import { Comment } from "@/types/post";
import { formatRelativeTime } from "@/utils/time";

interface CommentSectionProps {
  postId: number;
  onCommentCountChange: (delta: number) => void;
}

export function CommentSection({ postId, onCommentCountChange }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [replyingToId, setReplyingToId] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    commentService
      .listComments(postId)
      .then((data) => {
        if (active) {
          setComments(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load comments.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [postId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const created = await commentService.createComment(postId, {
        content: content.trim(),
        parent_id: null,
      });
      setComments((prev) => [...prev, { ...created, replies: created.replies ?? [] }]);
      setContent("");
      onCommentCountChange(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: FormEvent, parentId: number) => {
    e.preventDefault();
    if (!replyContent.trim() || submittingReply) return;

    setSubmittingReply(true);
    setError(null);
    try {
      const created = await commentService.createComment(postId, {
        content: replyContent.trim(),
        parent_id: parentId,
      });
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === parentId
            ? { ...comment, replies: [...(comment.replies ?? []), created] }
            : comment
        )
      );
      setReplyContent("");
      setReplyingToId(null);
      onCommentCountChange(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post reply.");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteTopLevel = async (comment: Comment) => {
    try {
      await commentService.deleteComment(postId, comment.id);
      const removedCount = 1 + (comment.replies?.length ?? 0);
      setComments((prev) => prev.filter((item) => item.id !== comment.id));
      onCommentCountChange(-removedCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete comment.");
    }
  };

  const handleDeleteReply = async (parentId: number, replyId: number) => {
    try {
      await commentService.deleteComment(postId, replyId);
      setComments((prev) =>
        prev.map((comment) =>
          comment.id === parentId
            ? { ...comment, replies: comment.replies.filter((r) => r.id !== replyId) }
            : comment
        )
      );
      onCommentCountChange(-1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete reply.");
    }
  };

  return (
    <div className="mt-4 border-t border-neutral-100 pt-4">
      {loading ? (
        <p className="text-xs text-neutral-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-neutral-400">No comments yet. Be the first to reply.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="space-y-2">
              {/* Level 1: Comment */}
              <div className="flex items-start justify-between gap-3 rounded-xl bg-neutral-50 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-neutral-900">
                      {comment.author.full_name || comment.author.username}
                    </span>
                    <span className="text-neutral-400">@{comment.author.username}</span>
                    <span className="text-neutral-400">·</span>
                    <span className="text-neutral-400">
                      {formatRelativeTime(comment.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-700">
                    {comment.content}
                  </p>

                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingToId((prev) => (prev === comment.id ? null : comment.id));
                        setReplyContent("");
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-neutral-500 transition hover:text-sky-600"
                    >
                      <CornerDownRight className="h-3 w-3" />
                      {replyingToId === comment.id ? "Cancel" : "Reply"}
                    </button>
                  )}
                </div>

                {user?.id === comment.author.id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTopLevel(comment)}
                    aria-label="Delete comment"
                    className="rounded p-1 text-neutral-400 transition hover:bg-neutral-200 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Inline Reply Form (Level 2 input) */}
              {replyingToId === comment.id && user && (
                <form
                  onSubmit={(e) => handleReplySubmit(e, comment.id)}
                  className="ml-6 flex gap-2 border-l-2 border-neutral-200 pl-3.5"
                >
                  <input
                    type="text"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder={`Reply to @${comment.author.username}...`}
                    maxLength={2000}
                    autoFocus
                    className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-900 outline-none transition focus:border-sky-500 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={submittingReply || !replyContent.trim()}
                    className="rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-40"
                  >
                    {submittingReply ? "Replying..." : "Reply"}
                  </button>
                </form>
              )}

              {/* Level 2: Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <ul className="ml-6 space-y-2 border-l-2 border-neutral-200 pl-3.5">
                  {comment.replies.map((reply) => (
                    <li
                      key={reply.id}
                      className="flex items-start justify-between gap-3 rounded-xl bg-neutral-50/80 px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-neutral-900">
                            {reply.author.full_name || reply.author.username}
                          </span>
                          <span className="text-neutral-400">@{reply.author.username}</span>
                          <span className="text-neutral-400">·</span>
                          <span className="text-neutral-400">
                            {formatRelativeTime(reply.created_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-neutral-700">
                          {reply.content}
                        </p>
                      </div>

                      {user?.id === reply.author.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReply(comment.id, reply.id)}
                          aria-label="Delete reply"
                          className="rounded p-1 text-neutral-400 transition hover:bg-neutral-200 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {user ? (
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            maxLength={2000}
            className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 outline-none transition focus:border-sky-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {submitting ? "Posting..." : "Post"}
          </button>
        </form>
      ) : (
        <p className="mt-3 text-xs text-neutral-500">
          <Link href="/login" className="font-semibold text-sky-600 hover:underline">
            Log in
          </Link>{" "}
          to join the conversation.
        </p>
      )}
    </div>
  );
}
