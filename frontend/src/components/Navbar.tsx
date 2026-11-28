"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Camera className="h-6 w-6 text-pink-600" />
          <span>InstaClone</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          {loading ? (
            <span className="h-4 w-20 animate-pulse rounded bg-neutral-200" />
          ) : user ? (
            <>
              <span className="hidden text-neutral-600 sm:inline">
                Signed in as <strong className="text-neutral-900">@{user.username}</strong>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 font-medium text-neutral-800 transition hover:bg-neutral-100 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? "Logging out..." : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-sky-500 px-3.5 py-1.5 font-semibold text-white transition hover:bg-sky-600"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
