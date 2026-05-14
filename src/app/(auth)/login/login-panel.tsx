"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const DEMO_EMAIL = "demo@materna.clinic";
const DEMO_PASSWORD = "demo2025";

export function LoginPanel() {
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
        emailRedirectTo: `${window.location.origin}/callback?next=${encodeURIComponent(next)}`,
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

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setMode("password");
    setError(null);
  };

  if (magicLinkSent) {
    return (
      <div className="min-h-screen bg-[#F5F1EB] flex flex-col">
        <div className="border-b border-[#C9D3DD] bg-[#F5F1EB]">
          <div className="max-w-5xl mx-auto px-6 h-13 flex items-center py-3">
            <Link href="/" className="flex items-baseline gap-1.5">
              <span className="font-serif text-xl text-[#1E1E1E] tracking-tight">Materna</span>
              <span className="text-[9px] text-[#B05C6B] font-sans font-semibold tracking-[0.2em] uppercase">Clinical</span>
            </Link>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm text-center">
            <div className="h-12 w-12 rounded-full bg-[#D8D2C8] mx-auto flex items-center justify-center mb-5">
              <span className="text-xl">✉</span>
            </div>
            <h1 className="font-serif text-2xl text-[#1E1E1E] mb-2">Check your inbox</h1>
            <p className="text-sm text-[#6B6560]">
              We sent a sign-in link to{" "}
              <span className="font-medium text-[#1E1E1E]">{email}</span>
            </p>
            <button
              type="button"
              onClick={() => setMagicLinkSent(false)}
              className="mt-5 text-xs text-[#6B6560] underline underline-offset-2 hover:text-[#1E1E1E] transition-colors"
            >
              Back to sign in
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F1EB] flex flex-col">
      {/* Navigation */}
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB]">
        <div className="max-w-5xl mx-auto px-6 h-13 flex items-center justify-between py-3">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-[#1E1E1E] tracking-tight">Materna</span>
            <span className="text-[9px] text-[#B05C6B] font-sans font-semibold tracking-[0.2em] uppercase">Clinical</span>
          </Link>
          <Link
            href="/demo"
            className="text-xs text-[#6B6560] hover:text-[#1E1E1E] transition-colors flex items-center gap-1"
          >
            Try demo instead
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left: form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-[360px]">

            <div className="mb-7">
              <p className="text-[11px] font-semibold text-[#B05C6B] tracking-[0.18em] uppercase mb-3">
                Clinical Portal
              </p>
              <h1 className="font-serif text-[1.75rem] text-[#1E1E1E] leading-tight mb-2">
                Sign in
              </h1>
              <p className="text-sm text-[#6B6560]">
                Organisation account required.
              </p>
            </div>

            {/* Demo credentials banner */}
            <div className="mb-5 p-3.5 bg-[rgba(176,92,107,0.06)] border border-[#B05C6B]/25 rounded-[3px]">
              <p className="text-xs font-semibold text-[#B05C6B] mb-1.5">Demo credentials</p>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-xs text-[#3D3835] font-mono">{DEMO_EMAIL}</p>
                  <p className="text-xs text-[#3D3835] font-mono">{DEMO_PASSWORD}</p>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="text-xs font-medium text-[#B05C6B] border border-[#B05C6B]/40 rounded-[3px] px-2.5 py-1 hover:bg-[rgba(176,92,107,0.1)] transition-colors"
                >
                  Use demo
                </button>
              </div>
              <p className="text-[10px] text-[#6B6560] mt-1.5">
                Or{" "}
                <Link href="/demo" className="underline underline-offset-2 hover:text-[#1E1E1E] transition-colors">
                  browse the demo portal
                </Link>{" "}
                without signing in.
              </p>
            </div>

            {/* Mode toggle */}
            <div className="flex mb-5 border border-[#C9D3DD] rounded-[3px] overflow-hidden">
              <button
                type="button"
                onClick={() => { setMode("password"); setError(null); }}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${
                  mode === "password"
                    ? "bg-[#2A2422] text-white"
                    : "bg-transparent text-[#6B6560] hover:bg-[#D8D2C8]"
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => { setMode("magic"); setError(null); }}
                className={`flex-1 py-2 text-xs font-medium transition-colors ${
                  mode === "magic"
                    ? "bg-[#2A2422] text-white"
                    : "bg-transparent text-[#6B6560] hover:bg-[#D8D2C8]"
                }`}
              >
                Email link
              </button>
            </div>

            <form
              onSubmit={mode === "password" ? handlePasswordLogin : handleMagicLink}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-xs font-medium text-[#1E1E1E]">
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@clinic.org"
                  required
                  autoComplete="email"
                  className="w-full h-9 px-3 text-sm bg-white/80 border border-[#C9D3DD] rounded-[3px] text-[#1E1E1E] placeholder:text-[#A09890] focus:outline-none focus:ring-2 focus:ring-[#B05C6B]/30 focus:border-[#B05C6B] transition-colors"
                />
              </div>

              {mode === "password" && (
                <div className="space-y-1.5">
                  <label htmlFor="password" className="block text-xs font-medium text-[#1E1E1E]">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full h-9 px-3 text-sm bg-white/80 border border-[#C9D3DD] rounded-[3px] text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#B05C6B]/30 focus:border-[#B05C6B] transition-colors"
                  />
                </div>
              )}

              {error && (
                <div className="flex gap-2 items-start p-3 rounded-[3px] bg-red-50 border border-red-200 text-red-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="text-xs">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-9 bg-[#2A2422] hover:bg-[#3d3330] text-white text-sm font-medium rounded-[3px] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading
                  ? mode === "password"
                    ? "Signing in…"
                    : "Sending link…"
                  : mode === "password"
                  ? "Sign in"
                  : "Send sign-in link"}
              </button>
            </form>

            <p className="mt-6 text-xs text-[#6B6560] leading-relaxed">
              By signing in you confirm you are a qualified healthcare professional
              using this tool within your organisation&apos;s clinical governance framework.
            </p>
          </div>
        </div>

        {/* Right: context panel */}
        <div className="hidden lg:flex w-[380px] bg-[#2A2422] flex-col p-10 border-l border-[#3d3330]">
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-6">
              Why clinicians use Materna
            </p>

            <div className="space-y-6">
              {[
                {
                  stat: "700+",
                  label: "US maternal deaths annually - 80% preventable",
                  source: "CDC, 2021",
                },
                {
                  stat: "54%",
                  label: "of maternal deaths involve a missed or delayed clinical signal",
                  source: "MBRRACE-UK, 2023",
                },
                {
                  stat: "1 in 6",
                  label: "postpartum complications identified after hospital discharge",
                  source: "ACOG Taskforce, 2018",
                },
              ].map((item) => (
                <div key={item.stat}>
                  <p className="font-serif text-3xl text-white leading-none mb-1.5 tracking-tight">
                    {item.stat}
                  </p>
                  <p className="text-sm text-white/65 leading-relaxed mb-1">{item.label}</p>
                  <p className="text-[10px] text-white/30">{item.source}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-5 mt-8">
            <p className="text-xs text-white/30 leading-relaxed">
              Materna is a clinical decision support tool. It does not diagnose,
              prescribe, or replace qualified clinical judgment.
            </p>
            <p className="text-xs text-white/25 mt-2">
              A{" "}
              <a
                href="https://femhealth.science"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white/50 transition-colors"
              >
                FemHealth.science
              </a>{" "}
              product
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
