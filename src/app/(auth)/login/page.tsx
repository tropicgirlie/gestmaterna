"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [mode, setMode] = useState<"password" | "magic">("password");

  const supabase = createClient();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Enter your email address");
      return;
    }
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${next}`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMagicLinkSent(true);
    setLoading(false);
  };

  if (magicLinkSent) {
    return (
      <div className="min-h-screen bg-materna-bg flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center">
          <div className="h-10 w-10 rounded-full bg-materna-surface mx-auto flex items-center justify-center mb-4">
            <span className="text-lg">✉</span>
          </div>
          <h1 className="font-serif text-xl text-foreground mb-2">Check your inbox</h1>
          <p className="text-sm text-muted-foreground">
            We sent a sign-in link to <strong>{email}</strong>
          </p>
          <button
            onClick={() => setMagicLinkSent(false)}
            className="mt-4 text-xs text-muted-foreground underline underline-offset-2"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-materna-bg flex flex-col">
      {/* Nav */}
      <div className="border-b border-materna-border bg-materna-bg/90">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-foreground tracking-tight">Materna</span>
            <span className="text-[10px] text-muted-foreground font-sans font-medium tracking-widest uppercase">
              Clinical
            </span>
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="font-serif text-2xl text-foreground mb-1.5">
              Clinical sign in
            </h1>
            <p className="text-sm text-muted-foreground">
              Access requires an organisation account.
            </p>
          </div>

          {/* Mode toggle */}
          <div className="flex mb-6 border border-materna-border rounded-sm overflow-hidden">
            <button
              onClick={() => { setMode("password"); setError(null); }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                mode === "password"
                  ? "bg-materna-dark text-white"
                  : "bg-transparent text-muted-foreground hover:bg-materna-surface"
              }`}
            >
              Password
            </button>
            <button
              onClick={() => { setMode("magic"); setError(null); }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                mode === "magic"
                  ? "bg-materna-dark text-white"
                  : "bg-transparent text-muted-foreground hover:bg-materna-surface"
              }`}
            >
              Email link
            </button>
          </div>

          <form onSubmit={mode === "password" ? handlePasswordLogin : handleMagicLink} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@clinic.org"
                required
                autoComplete="email"
                className="bg-materna-paper"
              />
            </div>

            {mode === "password" && (
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="bg-materna-paper"
                />
              </div>
            )}

            {error && (
              <div className="flex gap-2 items-start p-3 rounded-sm bg-red-50 border border-red-200 text-red-700">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <p className="text-xs">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? mode === "password"
                  ? "Signing in…"
                  : "Sending link…"
                : mode === "password"
                ? "Sign in"
                : "Send sign-in link"}
            </Button>
          </form>

          <p className="mt-6 text-xs text-muted-foreground text-center">
            By signing in you confirm you are a qualified healthcare professional
            using this tool within your organisation&apos;s clinical governance framework.
          </p>
        </div>
      </div>
    </div>
  );
}
