"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreatePostCard } from "@/components/CreatePostCard";
import { PostCard } from "@/components/PostCard";
import { useAuth } from "@/context/AuthContext";
import { postService } from "@/services/postService";
import { Post } from "@/types/post";

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    let active = true;
    setLoadingPosts(true);
    postService
      .listPosts()
      .then((data) => {
        if (active) {
          setPosts(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load posts.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingPosts(false);
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, user?.id]);

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      {!authLoading &&
        (user ? (
          <CreatePostCard onCreated={(created) => setPosts((prev) => [created, ...prev])} />
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Community Feed</h1>
              <p className="text-xs text-neutral-500">
                Log in or sign up to publish posts, like, and comment.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg border border-neutral-300 px-3.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
              >
                Sign up
              </Link>
            </div>
          </div>
        ))}

      {loadingPosts ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-300 border-t-sky-500" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-neutral-700">No posts yet</p>
          <p className="mt-1 text-xs text-neutral-500">
            {user ? "Click New Post above to create the first post." : "Sign in to create the first post."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDeleted={(id) => setPosts((prev) => prev.filter((item) => item.id !== id))}
              onAuthorRelationChange={(authorId, patch) =>
                setPosts((prev) =>
                  prev.map((item) =>
                    item.author.id === authorId ? { ...item, ...patch } : item
                  )
                )
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
