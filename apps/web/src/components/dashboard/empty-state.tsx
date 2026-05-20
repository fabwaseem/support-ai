import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border-border/70 bg-card/30 flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <Icon
        className="text-muted-foreground size-12"
        strokeWidth={1.5}
        aria-hidden
      />
      <h3 className="text-foreground mt-4 text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
