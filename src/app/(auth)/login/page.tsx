import { Suspense } from "react";
import Link from "next/link";
import { LoginPanel } from "./login-panel";

function LoginLoading() {
  return (
    <div className="min-h-screen bg-[#F5F1EB] flex flex-col">
      <div className="border-b border-[#C9D3DD] bg-[#F5F1EB]">
        <div className="max-w-5xl mx-auto px-6 h-13 flex items-center py-3">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-[#1E1E1E] tracking-tight">Materna</span>
            <span className="text-[9px] text-[#B05C6B] font-sans font-semibold tracking-[0.2em] uppercase">
              Clinical
            </span>
          </Link>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8" role="status" aria-live="polite">
        <p className="text-sm text-[#6B6560]">Loading sign-in…</p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginPanel />
    </Suspense>
  );
}
