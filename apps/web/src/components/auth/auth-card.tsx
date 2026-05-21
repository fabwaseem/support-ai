import { cn } from "@/lib/utils";

export function AuthCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/80 bg-card p-7 shadow-xl shadow-black/[0.06] ring-1 ring-black/[0.04] sm:p-9",
        className,
      )}
    >
      <header className="mb-8 space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">
          {title}
        </h1>
        {description ? (
          <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            {description}
          </p>
        ) : null}
      </header>
      {children}
    </div>
  );
}
