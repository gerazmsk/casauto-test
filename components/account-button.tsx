"use client";

import { UserRound } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

export function AccountButton({ compact = false }: { compact?: boolean }) {
  const { email, openAuth, signOut } = useAuth();

  if (email) {
    return (
      <button
        type="button"
        onClick={() => void signOut()}
        className="inline-flex h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-navy hover:bg-muted sm:px-3"
      >
        <UserRound className="size-4" aria-hidden />
        <span className={compact ? "sr-only" : "max-sm:sr-only"}>Sign out</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openAuth("account")}
      className="inline-flex h-11 items-center gap-2 rounded-lg border border-navy/15 bg-white px-2.5 text-sm font-medium text-navy hover:bg-muted sm:px-3"
    >
      <UserRound className="size-4" aria-hidden />
      <span className="max-[420px]:sr-only">Sign in</span>
    </button>
  );
}
