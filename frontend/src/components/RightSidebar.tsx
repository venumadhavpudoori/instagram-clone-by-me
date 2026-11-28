"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BadgeCheck, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

interface SuggestedUser {
  id: string;
  name: string;
  subtitle: string;
  verified?: boolean;
  initials: string;
  gradient: string;
}

const SUGGESTED_USERS: SuggestedUser[] = [
  {
    id: "sathi",
    name: "Sathi Maruthi",
    subtitle: "Followed by madhav_pudoori",
    initials: "SM",
    gradient: "from-slate-700 to-slate-900",
  },
  {
    id: "ministry",
    name: "Ministry of Coope...",
    subtitle: "Followed by madhav_pudoori",
    verified: true,
    initials: "MC",
    gradient: "from-orange-400 via-white to-emerald-600",
  },
  {
    id: "meta",
    name: "Meta Open Source",
    subtitle: "Followed by madhav_pudoori",
    verified: true,
    initials: "MO",
    gradient: "from-sky-500 to-blue-600",
  },
  {
    id: "shiva",
    name: "Shiva Sabbu",
    subtitle: "Followed by madhav_pudoori",
    initials: "SS",
    gradient: "from-neutral-500 to-neutral-700",
  },
  {
    id: "shravan",
    name: "Shravan",
    subtitle: "Followed by madhav_pudoori",
    initials: "SH",
    gradient: "from-cyan-600 to-sky-700",
  },
];

const FOOTER_LINKS = [
  "About",
  "Help",
  "Press",
  "API",
  "Jobs",
  "Privacy",
  "Terms",
  "Locations",
  "Language",
];

export function RightSidebar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [followedIds, setFollowedIds] = useState<Record<string, boolean>>({});
  const [switching, setSwitching] = useState(false);

  if (pathname === "/login" || pathname === "/signup") {
    return null;
  }

  const handleSwitchAccount = async () => {
    setSwitching(true);
    try {
      await logout();
      router.push("/login");
    } finally {
      setSwitching(false);
    }
  };

  const toggleFollow = (id: string) => {
    setFollowedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const userInitials = user
    ? (user.full_name || user.username).slice(0, 2).toUpperCase()
    : "";

  return (
    <aside className="hidden w-80 shrink-0 pt-2 lg:block">
      <div className="sticky top-8 space-y-5">
        {/* Current User Row */}
        <div className="flex items-center justify-between gap-3">
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 animate-pulse rounded-full bg-neutral-200" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-24 animate-pulse rounded bg-neutral-200" />
                <div className="h-3 w-20 animate-pulse rounded bg-neutral-200" />
              </div>
            </div>
          ) : user ? (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-xs font-bold text-white">
                  {userInitials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">{user.username}</p>
                  <p className="truncate text-xs text-neutral-500">
                    {user.full_name || user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSwitchAccount}
                disabled={switching}
                className="shrink-0 text-xs font-semibold text-sky-500 transition hover:text-sky-700 disabled:opacity-50"
              >
                {switching ? "..." : "Switch"}
              </button>
            </>
          ) : (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-neutral-500">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-900">Guest</p>
                  <p className="text-xs text-neutral-500">Sign in to your account</p>
                </div>
              </div>
              <Link
                href="/login"
                className="shrink-0 text-xs font-semibold text-sky-500 transition hover:text-sky-700"
              >
                Log in
              </Link>
            </>
          )}
        </div>

        {/* Suggested for you Header */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-neutral-500">Suggested for you</span>
          <button
            type="button"
            className="text-xs font-semibold text-neutral-900 transition hover:text-neutral-600"
          >
            See all
          </button>
        </div>

        {/* Suggested Users List */}
        <ul className="space-y-3.5">
          {SUGGESTED_USERS.map((item) => {
            const isFollowing = !!followedIds[item.id];
            return (
              <li key={item.id} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${item.gradient} text-xs font-bold text-white ring-1 ring-neutral-200`}
                  >
                    {item.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-sm font-semibold text-neutral-900">
                        {item.name}
                      </span>
                      {item.verified && (
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-sky-500 text-white" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                      <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full bg-neutral-800 ring-1 ring-white" />
                      <span className="truncate">{item.subtitle}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFollow(item.id)}
                  className={`shrink-0 text-xs font-semibold transition ${
                    isFollowing
                      ? "text-neutral-500 hover:text-neutral-700"
                      : "text-sky-500 hover:text-sky-700"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Footer Links & Copyright */}
        <footer className="space-y-3 pt-3 text-[11px] leading-relaxed text-neutral-400">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
            {FOOTER_LINKS.map((label, idx) => (
              <span key={label} className="inline-flex items-center gap-1">
                <span className="cursor-pointer hover:underline">{label}</span>
                {idx < FOOTER_LINKS.length - 1 && <span>·</span>}
              </span>
            ))}
          </div>
          <p className="uppercase">© 2026 INSTAGRAM FROM META</p>
        </footer>
      </div>
    </aside>
  );
}
