# 09 – Frontend: Dashboard Layout

## Goal

Build the authenticated shell used by every page under `/dashboard`, `/companies/*`, and `/widgets/*`.

## Anatomy

```
┌──────────────────────────────────────────────────┐
│  Top bar: logo · company switcher ·  user menu   │
├──────────┬───────────────────────────────────────┤
│          │                                       │
│ Sidebar  │       Page content                    │
│ (nav)    │                                       │
│          │                                       │
└──────────┴───────────────────────────────────────┘
```

## Files

```
src/app/(dashboard)/
├── layout.tsx
└── components/
    ├── app-sidebar.tsx
    ├── top-bar.tsx
    ├── company-switcher.tsx
    ├── user-menu.tsx
    └── nav-link.tsx
```

## Layout component

```tsx
// (dashboard)/layout.tsx
import { AppSidebar } from "./components/app-sidebar";
import { TopBar } from "./components/top-bar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <TopBar />
        <main className="flex-1 bg-muted/20 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
```

## Sidebar

- Fixed width (240 px) on `lg+`, collapsible via `Sheet` on mobile
- Sections:
  - **Overview** → `/dashboard`
  - **Companies** → `/companies`
  - Under each company (expandable): Widgets, Conversations, Settings (rendered when inside `/companies/:id/...`)

```tsx
// components/nav-link.tsx (client)
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function NavLink({ href, icon: Icon, children }: {
  href: string; icon: LucideIcon; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
      )}
    >
      <Icon className="size-4" strokeWidth={1.75} />
      {children}
    </Link>
  );
}
```

```tsx
// components/app-sidebar.tsx
import { Bot, Home, Building2 } from "@/lib/icons";
import { NavLink } from "./nav-link";

export function AppSidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r bg-background lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-4 font-semibold">
        <Bot className="size-5" /> Support AI
      </div>
      <nav className="flex-1 space-y-1 p-3">
        <NavLink href="/dashboard" icon={Home}>Overview</NavLink>
        <NavLink href="/companies" icon={Building2}>Companies</NavLink>
      </nav>
    </aside>
  );
}
```

For mobile, render a `Sheet` triggered from the topbar (hamburger button).

## Top bar

- Left: mobile hamburger, breadcrumbs
- Center (large screens): empty / breadcrumbs
- Right: company switcher + user menu

```tsx
// components/top-bar.tsx
import { CompanySwitcher } from "./company-switcher";
import { UserMenu } from "./user-menu";

export function TopBar() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 lg:px-6">
      <div className="flex items-center gap-3">
        {/* Mobile sidebar trigger */}
        <Breadcrumbs />
      </div>
      <div className="flex items-center gap-3">
        <CompanySwitcher />
        <UserMenu />
      </div>
    </header>
  );
}
```

## Company switcher

Dropdown that shows the user's companies and a "+ Create company" item.

- Uses `DropdownMenu` from shadcn
- Selected company is stored in `localStorage` (`currentCompanyId`) and in URL when on company-scoped pages
- Changing the selection navigates to `/companies/:id`

```tsx
"use client";
import { useQuery } from "@tanstack/react-query";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Building2, ChevronDown, Plus } from "@/lib/icons";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export function CompanySwitcher() {
  const router = useRouter();
  const { data: companies = [] } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => (await api.get("/v1/companies")).data,
  });
  // ...render selected name + dropdown
}
```

## User menu

- Avatar (initials from `name`)
- Dropdown: Profile (placeholder), Sign out

```tsx
"use client";
import { LogOut, UserIcon } from "@/lib/icons";
import { useUser } from "@/hooks/use-user";
import { logout } from "@/lib/auth";

export function UserMenu() {
  const { data: user } = useUser();
  // DropdownMenu with avatar trigger
  // onClick "Sign out" → await logout(); router.push("/login")
}
```

## Breadcrumbs

For the MVP a simple derived breadcrumb is enough. Read `usePathname()` and split into segments, then map known segments to labels.

## Page header pattern

Every dashboard page should use a consistent `PageHeader` component:

```tsx
// components/dashboard/page-header.tsx
export function PageHeader({
  title,
  description,
  actions,
}: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
```

Usage:

```tsx
<PageHeader
  title="Widgets"
  description="Chat bubbles that live on your sites."
  actions={<Button asChild><Link href="./widgets/new"><Plus className="mr-2 size-4" />New widget</Link></Button>}
/>
```

## Empty states

A reusable `EmptyState` component used when a list is empty (`Companies`, `Widgets`, `Conversations`):

```tsx
// components/dashboard/empty-state.tsx
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon, title, description, action,
}: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <Icon className="size-12 text-muted-foreground" strokeWidth={1.5} />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
```

## Dashboard overview page (`/dashboard/page.tsx`)

MVP version: simple card grid summarizing the user's state.

- "Companies created: N"
- "Widgets configured: N"
- "Conversations in last 7 days: N"
- A CTA card "Get started → Create your first company"

Server component that fetches from the API using a server-side `fetch` with the access token from cookies (we'll proxy via Next.js route handler or just fetch client-side with React Query — both acceptable).

## Acceptance criteria

- [ ] Sidebar collapses to a `Sheet` on `<lg` screens
- [ ] Company switcher lists companies and creates new ones
- [ ] User menu signs the user out
- [ ] Every dashboard page uses `<PageHeader>`
- [ ] `EmptyState` renders when lists are empty

## Next

→ [10 – Companies Management](./10-frontend-companies-management.md)
