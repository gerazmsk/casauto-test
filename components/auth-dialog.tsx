"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthDialog({
  open,
  reason,
  onOpenChange,
  onSignedIn,
}: {
  open: boolean;
  reason: "account" | "download" | "price";
  onOpenChange: (open: boolean) => void;
  onSignedIn: (email: string) => void;
}) {
  const [mode, setMode] = useState<"sign-in" | "register">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const title =
    reason === "download"
      ? "Sign in or register to download"
      : reason === "price"
        ? "Sign in to view price"
        : mode === "register"
          ? "Create an account"
          : "Sign in";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json().catch(() => null)) as { email?: string; error?: string } | null;
      if (!response.ok || !payload?.email) {
        setError(payload?.error || "That didn't work. Try again.");
        return;
      }
      setPassword("");
      onSignedIn(payload.email);
    } catch {
      setError("That didn't work. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Use your email and a password. This account is for prices and downloads on this catalog.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4 px-1">
          <div className="grid gap-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11"
            />
          </div>
          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="h-11 hover:bg-[#9a3412]" disabled={pending}>
            {pending ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
          </Button>
          <button
            type="button"
            className="text-sm font-medium text-navy underline-offset-4 hover:underline"
            onClick={() => {
              setMode(mode === "register" ? "sign-in" : "register");
              setError("");
            }}
          >
            {mode === "register" ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
