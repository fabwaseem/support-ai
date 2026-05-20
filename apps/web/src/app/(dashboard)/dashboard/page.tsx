import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { Building2, MessagesSquare, Plus, Sparkles } from "@/lib/icons";

export default function DashboardOverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="A quick look at your Support AI account."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-5">
          <div className="text-muted-foreground flex items-center gap-2 text-xs uppercase tracking-wide">
            <Building2 className="size-3.5" /> Companies
          </div>
          <div className="text-foreground mt-2 text-3xl font-semibold">—</div>
          <p className="text-muted-foreground mt-1 text-xs">
            Organize widgets per brand or client.
          </p>
        </Card>
        <Card className="p-5">
          <div className="text-muted-foreground flex items-center gap-2 text-xs uppercase tracking-wide">
            <Sparkles className="size-3.5" /> Widgets
          </div>
          <div className="text-foreground mt-2 text-3xl font-semibold">—</div>
          <p className="text-muted-foreground mt-1 text-xs">
            Configured chat bubbles ready to embed.
          </p>
        </Card>
        <Card className="p-5">
          <div className="text-muted-foreground flex items-center gap-2 text-xs uppercase tracking-wide">
            <MessagesSquare className="size-3.5" /> Conversations · 7d
          </div>
          <div className="text-foreground mt-2 text-3xl font-semibold">—</div>
          <p className="text-muted-foreground mt-1 text-xs">
            Last seven days across all widgets.
          </p>
        </Card>
      </div>

      <Card className="bg-primary/5 border-primary/20 mt-6 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-foreground text-base font-semibold">
              Get started
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Create your first company, then configure a widget and embed it
              on your site.
            </p>
          </div>
          <Button render={<Link href="/companies/new" />}>
            <Plus className="mr-2 size-4" />
            Create a company
          </Button>
        </div>
      </Card>
    </>
  );
}
