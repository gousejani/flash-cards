"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";

export function Header() {
  const router = useRouter();
  const { isAuthenticated, user, signOut } = useAuth();

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href={isAuthenticated ? "/profile" : "/"}
          className="text-lg font-black tracking-tight text-zinc-900 sm:text-xl"
        >
          Flash flash
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="hidden rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 sm:inline-flex"
            >
              {user?.username ?? "Profile"}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Sign out
            </button>
          </div>
        ) : (
          <Link
            href="/signin"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
