# 10 – Frontend: Companies Management

## Goal

Let a logged-in user **create, list, view, edit, and delete** their companies. A *company* is the top-level tenant under which widgets live.

## Why "companies"?

A single SaaS user might:
- Own a freelance agency with multiple clients
- Run several side-projects, each with their own brand

Grouping widgets under a company lets us:
- Apply common branding (logo, default colors)
- Scope conversations & analytics per business
- (Future) bill per company

## Routes

```
/companies                       → list
/companies/new                   → create form
/companies/[companyId]           → company detail (overview)
/companies/[companyId]/settings  → edit & delete
/companies/[companyId]/widgets   → widgets list (see step 11)
```

## API endpoints used

Documented in [24 – Companies Module](./24-backend-companies-module.md):

| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/companies` | List user's companies |
| POST | `/v1/companies` | Create company |
| GET | `/v1/companies/:id` | Get one |
| PATCH | `/v1/companies/:id` | Update |
| DELETE | `/v1/companies/:id` | Delete |

## Data shape (TS type)

```ts
// src/types/index.ts
export type Company = {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};
```

## List page (`/companies/page.tsx`)

- `PageHeader` with "New company" button on the right
- Grid of company cards (logo + name + website + "widgets count" + actions)
- If list is empty → `EmptyState` with `Building2` icon and CTA

```tsx
"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Building2, Plus } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CompaniesPage() {
  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["companies"],
    queryFn: async () => (await api.get("/v1/companies")).data,
  });

  if (isLoading) return <Skeletons />;

  if (companies.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="No companies yet"
        description="Create your first company to start configuring widgets."
        action={
          <Button asChild>
            <Link href="/companies/new"><Plus className="mr-2 size-4" />Create company</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Companies"
        description="A company groups widgets, branding, and conversations."
        actions={
          <Button asChild>
            <Link href="/companies/new"><Plus className="mr-2 size-4" />New company</Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((c) => <CompanyCard key={c.id} company={c} />)}
      </div>
    </>
  );
}
```

## Company card

```tsx
function CompanyCard({ company }: { company: Company }) {
  return (
    <Link href={`/companies/${company.id}`}>
      <Card className="p-5 transition hover:shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-muted">
            {company.logoUrl
              ? <img src={company.logoUrl} alt="" className="size-full rounded-md object-cover" />
              : <Building2 className="size-5 text-muted-foreground" />}
          </div>
          <div>
            <div className="font-medium">{company.name}</div>
            {company.websiteUrl && (
              <div className="text-xs text-muted-foreground">{company.websiteUrl}</div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
```

## Create page (`/companies/new/page.tsx`)

A single form with:

| Field | Validation |
|---|---|
| Name | required, 2–80 chars |
| Website URL | optional, must be valid URL |
| Logo URL | optional, must be valid URL (file upload is post-MVP) |

Submit → `POST /v1/companies` → on success redirect to `/companies/:id`.

### Schema

```ts
// src/lib/schemas/company.ts
import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(2).max(80),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
});
export type CompanyInput = z.infer<typeof companySchema>;
```

## Detail page (`/companies/[companyId]/page.tsx`)

Overview tabbed page showing:
- Header with name + edit button
- Stats: number of widgets, total conversations (placeholder if backend not ready)
- List of widgets for this company (preview, links to widgets section)

## Settings page (`/companies/[companyId]/settings/page.tsx`)

- Same form as the create page (pre-filled)
- **Danger zone** at the bottom with a "Delete company" button
- Delete shows `AlertDialog` confirmation requiring the company name to be typed (prevents accidents)
- On delete: `DELETE /v1/companies/:id` → toast → redirect to `/companies`

## React Query keys convention

```ts
["companies"]                    // list
["companies", id]                // detail
["widgets", companyId]           // list of widgets in a company
["widget", widgetId]             // single widget
["conversations", widgetId]      // list per widget
```

Use `queryClient.invalidateQueries({ queryKey: ["companies"] })` after mutations.

## Slug generation

The backend auto-generates `slug` from `name` (lowercase, kebab). Show it as read-only under the name field in settings.

## Acceptance criteria

- [ ] Empty state shows for new users
- [ ] Create form validates and creates a company
- [ ] List page paginates if > 20 companies (post-MVP, fine for now)
- [ ] Edit & delete work with optimistic UI updates
- [ ] Delete requires typing the company name to confirm

## Next

→ [11 – Create Widget](./11-frontend-widget-create.md)
