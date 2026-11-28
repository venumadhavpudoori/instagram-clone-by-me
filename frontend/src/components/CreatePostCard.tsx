"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Heading,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Plus,
  PlusCircle,
  Quote,
  Smile,
  Sparkles,
  Trash2,
  Underline,
  Video,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { BentoGrid } from "@/components/BentoGrid";
import { postService } from "@/services/postService";
import {
  BentoCardItem,
  BentoCardSize,
  BentoCardTheme,
  Post,
} from "@/types/post";

interface CreatePostCardProps {
  onCreated: (post: Post) => void;
}

function parseImageUrls(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("data:image/")) {
    return [trimmed];
  }

  return trimmed
    .split(/[\n,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((url) => {
      if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) {
        return url;
      }
      return `https://${url}`;
    });
}

const EMPTY_BENTO_CARD: BentoCardItem = {
  title: "",
  subtitle: "",
  badge: "",
  size: "small",
  theme: "neutral",
  image_url: "",
};

const SAMPLE_BENTO_CARDS: BentoCardItem[] = [
  {
    title: "Matrix Camera",
    subtitle: "Floating periscope optics built for creators.",
    badge: "Camera",
    size: "wide",
    theme: "dark",
    image_url: "",
  },
  {
    title: "120Hz LTPO",
    subtitle: "Adaptive ultra-bright display.",
    badge: "Display",
    size: "small",
    theme: "sky",
    image_url: "",
  },
  {
    title: "5500mAh",
    subtitle: "All-day battery with 120W fast charge.",
    badge: "Power",
    size: "small",
    theme: "amber",
    image_url: "",
  },
  {
    title: "Built for Builders",
    subtitle: "Triangular mosaic glass & flagship silicon.",
    badge: "Design",
    size: "wide",
    theme: "purple",
    image_url: "",
  },
];

export function CreatePostCard({ onCreated }: CreatePostCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [topicTag, setTopicTag] = useState("");
  const [authorBadge, setAuthorBadge] = useState("");
  const [imageUrlsInput, setImageUrlsInput] = useState("");
  const [showImageInput, setShowImageInput] = useState(true);
  const [showBentoBuilder, setShowBentoBuilder] = useState(false);
  const [bentoCards, setBentoCards] = useState<BentoCardItem[]>([]);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">("left");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const applyWrap = (prefix: string, suffix = prefix, placeholder = "text") => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    const updated = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(updated);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const applyLinePrefix = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart ?? content.length;
    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    const updated = content.slice(0, lineStart) + prefix + content.slice(lineStart);
    setContent(updated);

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const imageUrls = parseImageUrls(imageUrlsInput);
    const cleanedBentoCards = bentoCards
      .map((card) => ({
        ...card,
        title: card.title.trim(),
        subtitle: card.subtitle.trim(),
        badge: card.badge.trim(),
        image_url: card.image_url.trim(),
      }))
      .filter((card) => card.title.length > 0);

    try {
      const created = await postService.createPost({
        title,
        content,
        topic_tag: topicTag,
        author_badge: authorBadge,
        image_urls: imageUrls,
        bento_cards: cleanedBentoCards,
      });
      onCreated(created);
      setTitle("");
      setContent("");
      setTopicTag("");
      setAuthorBadge("");
      setImageUrlsInput("");
      setBentoCards([]);
      setShowBentoBuilder(false);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between rounded-2xl border border-neutral-200 bg-white px-5 py-3.5 text-left text-sm text-neutral-500 shadow-sm transition hover:border-neutral-300"
      >
        <span>Share an update, launch, or story...</span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white">
          <PlusCircle className="h-3.5 w-3.5" />
          New Post
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
          >
            {/* Rich-text style toolbar matching reference */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-4 py-2.5 text-neutral-700">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => applyWrap("**", "**", "bold text")}
                  title="Bold"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => applyLinePrefix("## ")}
                  title="Heading"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Heading className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => applyWrap("__", "__", "underlined")}
                  title="Underline"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Underline className="h-4 w-4" />
                </button>

                <span className="mx-1 h-4 w-px bg-neutral-200" />

                <button
                  type="button"
                  onClick={() => applyLinePrefix("> ")}
                  title="Quote"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Quote className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => applyWrap("[", "](https://)", "link text")}
                  title="Insert Link"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Link2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => applyLinePrefix("- ")}
                  title="Bullet List"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => applyLinePrefix("1. ")}
                  title="Numbered List"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <ListOrdered className="h-4 w-4" />
                </button>

                <span className="mx-1 h-4 w-px bg-neutral-200" />

                <button
                  type="button"
                  onClick={() => setTextAlign("left")}
                  title="Align Left"
                  className={`rounded p-1.5 transition hover:bg-neutral-100 ${
                    textAlign === "left" ? "bg-neutral-100 text-neutral-950" : ""
                  }`}
                >
                  <AlignLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTextAlign("center")}
                  title="Align Center"
                  className={`rounded p-1.5 transition hover:bg-neutral-100 ${
                    textAlign === "center" ? "bg-neutral-100 text-neutral-950" : ""
                  }`}
                >
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTextAlign("right")}
                  title="Align Right"
                  className={`rounded p-1.5 transition hover:bg-neutral-100 ${
                    textAlign === "right" ? "bg-neutral-100 text-neutral-950" : ""
                  }`}
                >
                  <AlignRight className="h-4 w-4" />
                </button>

                <span className="mx-1 h-4 w-px bg-neutral-200" />

                <button
                  type="button"
                  onClick={() => applyWrap("😊", "", "")}
                  title="Insert Emoji"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Smile className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowImageInput((prev) => !prev)}
                  title="Attach Images"
                  className={`rounded p-1.5 transition hover:bg-neutral-100 ${
                    showImageInput ? "bg-sky-50 text-sky-600" : ""
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowImageInput(true)}
                  title="Media"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Video className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowBentoBuilder((prev) => !prev)}
                  title="Bento Cards"
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition hover:bg-neutral-100 ${
                    showBentoBuilder || bentoCards.length > 0
                      ? "bg-purple-50 text-purple-700"
                      : "text-neutral-700"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Bento</span>
                </button>
                <button
                  type="button"
                  onClick={() => setContent("")}
                  title="Clear Content"
                  className="rounded p-1.5 transition hover:bg-neutral-100"
                >
                  <Eraser className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close popup"
                className="rounded-lg p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Editor Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="border-b border-neutral-200 pb-3">
                <label htmlFor="post-title" className="block text-xs font-medium text-neutral-800">
                  Article Title
                </label>
                <input
                  id="post-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Your post title"
                  className="mt-1.5 w-full bg-transparent text-lg font-medium text-neutral-900 placeholder-neutral-400 outline-none"
                />
              </div>

              <div className="mt-4">
                <label htmlFor="post-content" className="block text-xs font-medium text-neutral-800">
                  Article Content
                </label>
                <textarea
                  ref={textareaRef}
                  id="post-content"
                  required
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="English language only"
                  style={{ textAlign }}
                  className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed text-neutral-800 placeholder-neutral-400 outline-none"
                />
              </div>

              {showImageInput && (
                <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <label
                    htmlFor="post-images"
                    className="mb-1 block text-xs font-medium text-neutral-700"
                  >
                    Image URLs (comma or space separated)
                  </label>
                  <input
                    id="post-images"
                    type="text"
                    value={imageUrlsInput}
                    onChange={(e) => setImageUrlsInput(e.target.value)}
                    placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-900 outline-none focus:border-sky-500"
                  />
                  {parseImageUrls(imageUrlsInput).length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {parseImageUrls(imageUrlsInput).map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="relative aspect-[4/3] overflow-hidden rounded-lg border border-neutral-200 bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {showBentoBuilder && (
                <div className="mt-3 space-y-3 rounded-xl border border-purple-200 bg-purple-50/40 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                      <LayoutGrid className="h-4 w-4 text-purple-600" />
                      <span>Bento Cards ({bentoCards.length}/8)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBentoCards(SAMPLE_BENTO_CARDS)}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-[11px] font-medium text-purple-700 hover:bg-purple-50"
                      >
                        <Sparkles className="h-3 w-3" />
                        Load Sample
                      </button>
                      <button
                        type="button"
                        disabled={bentoCards.length >= 8}
                        onClick={() =>
                          setBentoCards((prev) => [...prev, { ...EMPTY_BENTO_CARD }])
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-purple-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-purple-700 disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                        Add Card
                      </button>
                    </div>
                  </div>

                  {bentoCards.length === 0 ? (
                    <p className="text-xs text-neutral-500">
                      Add Bento cards to display an asymmetric feature grid on your post.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {bentoCards.map((card, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-neutral-200 bg-white p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-neutral-500">
                              Card #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setBentoCards((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-red-600"
                              aria-label="Remove bento card"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={card.title}
                              onChange={(e) =>
                                setBentoCards((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, title: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Card title (e.g., 50MP Camera)"
                              className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                            />
                            <input
                              type="text"
                              value={card.badge}
                              onChange={(e) =>
                                setBentoCards((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, badge: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Badge (e.g., Camera)"
                              className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                            />
                          </div>

                          <input
                            type="text"
                            value={card.subtitle}
                            onChange={(e) =>
                              setBentoCards((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, subtitle: e.target.value } : item
                                )
                              )
                            }
                            placeholder="Subtitle / short description"
                            className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                          />

                          <div className="grid gap-2 sm:grid-cols-3">
                            <select
                              value={card.size}
                              onChange={(e) =>
                                setBentoCards((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, size: e.target.value as BentoCardSize }
                                      : item
                                  )
                                )
                              }
                              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                            >
                              <option value="small">Size: Small (1x1)</option>
                              <option value="wide">Size: Wide (2x1)</option>
                              <option value="tall">Size: Tall (1x2)</option>
                            </select>

                            <select
                              value={card.theme}
                              onChange={(e) =>
                                setBentoCards((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, theme: e.target.value as BentoCardTheme }
                                      : item
                                  )
                                )
                              }
                              className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                            >
                              <option value="neutral">Theme: Neutral</option>
                              <option value="sky">Theme: Sky</option>
                              <option value="amber">Theme: Amber</option>
                              <option value="purple">Theme: Purple</option>
                              <option value="dark">Theme: Dark</option>
                            </select>

                            <input
                              type="text"
                              value={card.image_url}
                              onChange={(e) =>
                                setBentoCards((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, image_url: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Optional image URL"
                              className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>
                      ))}

                      {bentoCards.some((c) => c.title.trim()) && (
                        <div className="rounded-xl border border-neutral-200 bg-white p-3">
                          <p className="text-[11px] font-semibold text-neutral-500">
                            Live Bento Preview
                          </p>
                          <BentoGrid
                            cards={bentoCards.filter((c) => c.title.trim().length > 0)}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {error && (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}
            </div>

            {/* Footer Metadata & Actions */}
            <div className="flex flex-col gap-3 border-t border-neutral-200 bg-neutral-50 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap gap-2">
                <input
                  type="text"
                  value={topicTag}
                  onChange={(e) => setTopicTag(e.target.value)}
                  placeholder="Topic (e.g., iQOO 16)"
                  className="w-36 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-800 outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  value={authorBadge}
                  onChange={(e) => setAuthorBadge(e.target.value)}
                  placeholder="Badge (e.g., iQOO team)"
                  className="w-36 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-800 outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-50"
                >
                  {submitting ? "Publishing..." : "Publish"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
