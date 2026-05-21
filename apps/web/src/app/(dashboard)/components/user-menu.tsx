"use client";

import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";
import { ChevronUp, LogOut, UserIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type UserMenuUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

function initialsOf(name: string | undefined | null) {
  if (!name) return "·";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "·";
}

export function UserMenu({
  user,
  variant = "header",
}: {
  user: UserMenuUser;
  variant?: "header" | "sidebar";
}) {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/login");
  }

  const menuContent = (
    <DropdownMenuContent
      align={variant === "sidebar" ? "start" : "end"}
      side={variant === "sidebar" ? "top" : "bottom"}
      className="min-w-[220px]"
    >
      <DropdownMenuGroup>
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span className="text-foreground truncate text-sm font-medium">
              {user.name ?? "Account"}
            </span>
            {user.email ? (
              <span className="text-muted-foreground truncate text-xs">
                {user.email}
              </span>
            ) : null}
          </div>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled>
        <UserIcon className="size-4" />
        Profile
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
        <LogOut className="size-4" />
        Sign out
      </DropdownMenuItem>
    </DropdownMenuContent>
  );

  if (variant === "sidebar") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className={cn(
                "hover:bg-sidebar-accent flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
              )}
            >
              <Avatar className="size-10 shrink-0">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name ?? "user"} />
                ) : null}
                <AvatarFallback className="bg-primary/15 text-primary text-sm font-semibold">
                  {initialsOf(user.name)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="text-sidebar-foreground block truncate text-sm font-semibold">
                  {user.name ?? "Account"}
                </span>
                <span className="text-muted-foreground block truncate text-xs">
                  {user.email ?? "Signed in"}
                </span>
              </span>
              <ChevronUp className="text-muted-foreground size-4 shrink-0 opacity-60" />
            </button>
          }
        />
        {menuContent}
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="User menu"
            className="size-9 rounded-full p-0"
          >
            <Avatar className="size-9">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name ?? "user"} />
              ) : null}
              <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      {menuContent}
    </DropdownMenu>
  );
}
