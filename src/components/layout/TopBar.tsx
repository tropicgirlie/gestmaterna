"use client";

import Link from "next/link";
import { Bell, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface TopBarProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  userDisplayName?: string | null;
}

export function TopBar({ title, subtitle, actions, userDisplayName }: TopBarProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <TooltipProvider delayDuration={200}>
      <header className="h-12 border-b border-materna-border bg-materna-paper flex items-center px-5 gap-4 shrink-0">
        {/* Title area */}
        <div className="flex-1 min-w-0">
          {title && (
            <div className="flex items-baseline gap-2">
              <h1 className="text-sm font-semibold text-foreground truncate font-sans">
                {title}
              </h1>
              {subtitle && (
                <span className="text-xs text-muted-foreground hidden sm:inline truncate">
                  {subtitle}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        {actions && <div className="flex items-center gap-2">{actions}</div>}

        {/* Right: notifications (placeholder) + user */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label="Notifications. Not available in this release."
                onClick={(e) => e.preventDefault()}
              >
                <Bell className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-[220px]">
              In-app alerts are not available in this release. Use your EHR or paging workflow for
              urgent clinical communication.
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="User menu">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {userDisplayName && (
                <>
                  <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                    {userDisplayName}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem asChild>
                <Link href="/settings" className="text-sm cursor-pointer">
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="text-sm text-destructive cursor-pointer focus:text-destructive"
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </TooltipProvider>
  );
}
