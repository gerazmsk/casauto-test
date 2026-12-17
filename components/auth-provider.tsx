"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthDialog } from "@/components/auth-dialog";

type Reason = "account" | "download" | "price";

const AuthContext = createContext<{
  email: string | null;
  openAuth: (reason?: Reason) => void;
  signOut: () => Promise<void>;
} | null>(null);

export function AuthProvider({
  email,
  children,
}: {
  email: string | null;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(email);
  const [seen, setSeen] = useState(email);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason>("account");

  if (email !== seen) {
    setSeen(email);
    setCurrent(email);
  }

  return (
    <AuthContext.Provider
      value={{
        email: current,
        openAuth: (next = "account") => {
          setReason(next);
          setOpen(true);
        },
        signOut: async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          setCurrent(null);
          router.refresh();
        },
      }}
    >
      {children}
      <AuthDialog
        open={open}
        reason={reason}
        onOpenChange={setOpen}
        onSignedIn={(next) => {
          setCurrent(next);
          setOpen(false);
          router.refresh();
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("Sign-in is unavailable on this page.");
  }
  return value;
}
