import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DemoSidebar } from "@/components/layout/DemoSidebar";

export const metadata = {
  title: "Materna Clinical - Demo",
  description: "Demo portal - fictional patient data only",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F5F1EB]">
      <DemoSidebar />
      <div className="flex flex-col flex-1 min-w-0">
        {/* Demo banner */}
        <div className="bg-[#B05C6B] text-white">
          <div className="px-5 py-1.5 flex items-center justify-between">
            <p className="text-xs font-medium tracking-wide">
              Demo mode - all patient data is entirely fictional
            </p>
            <Link
              href="/"
              className="text-xs text-white/75 hover:text-white flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to landing
            </Link>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
