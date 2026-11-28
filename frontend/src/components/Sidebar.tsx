"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  Clapperboard,
  Heart,
  Home,
  Instagram,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Search,
  Send,
  User as UserIcon,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export function Sidebar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setMoreOpen(false);
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = [
    { label: "Home", href: "/", icon: Home, active: pathname === "/" },
    { label: "Reels", href: "/?tab=reels", icon: Clapperboard, active: false },
    { label: "Messages", href: "/?tab=messages", icon: Send, active: false },
    { label: "Search", href: "/?tab=search", icon: Search, active: false },
    {
      label: "Notifications",
      href: "/?tab=notifications",
      icon: Heart,
      active: false,
      hasDot: true,
    },
    { label: "Create", href: "/?create=1", icon: Plus, active: false },
  ];

  const initials = user
    ? (user.full_name || user.username).slice(0, 2).toUpperCase()
    : "";

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight">
          <Instagram className="h-6 w-6 text-neutral-900" />
          <span>Instagram</span>
        </Link>

        <div className="flex items-center gap-2 text-xs">
          {!loading &&
            (user ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-1.5 font-medium text-neutral-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? "..." : "Log out"}
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-sky-500 px-3 py-1.5 font-semibold text-white"
              >
                Log in
              </Link>
            ))}
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col justify-between border-r border-neutral-200 bg-white px-3 py-5 md:flex">
        <div className="space-y-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-lg font-bold tracking-tight text-neutral-900 transition hover:bg-neutral-100"
          >
            <Instagram className="h-6 w-6 shrink-0 text-neutral-900" />
            <span>Instagram</span>
          </Link>

          {/* Main Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm transition hover:bg-neutral-100 ${
                    item.active ? "font-bold text-neutral-950" : "font-medium text-neutral-800"
                  }`}
                >
                  <span className="relative flex items-center justify-center">
                    <Icon className="h-6 w-6 stroke-[1.9]" />
                    {item.hasDot && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                    )}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Profile */}
            <Link
              href={user ? "/" : "/login"}
              className="flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
            >
              {user ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-[10px] font-bold text-white">
                  {initials}
                </span>
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-neutral-600">
                  <UserIcon className="h-3.5 w-3.5" />
                </span>
              )}
              <span className="truncate">{user ? `@${user.username}` : "Profile"}</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Actions: More & Apps */}
        <div className="relative space-y-1">
          {moreOpen && (
            <div className="absolute bottom-24 left-0 w-full rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
              {user ? (
                <>
                  <div className="border-b border-neutral-100 px-3 py-2 text-xs text-neutral-500">
                    Signed in as <strong className="text-neutral-900">@{user.username}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                </>
              ) : (
                <div className="space-y-1">
                  <Link
                    href="/login"
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
                  >
                    <LogIn className="h-4 w-4" />
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-sky-600 hover:bg-sky-50"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            className="flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
          >
            <Menu className="h-6 w-6 stroke-[1.9]" />
            <span>More</span>
          </button>

          <Link
            href="/?tab=apps"
            className="flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
          >
            <Boxes className="h-6 w-6 stroke-[1.9]" />
            <span>Apps</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
