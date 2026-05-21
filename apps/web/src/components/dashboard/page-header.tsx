export function PageHeader({
  title,
  description,
  actions,
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {title ? (
          <h1 className="text-foreground text-2xl font-semibold tracking-tight">
            {title}
          </h1>
        ) : null}
        {description ? (
          <p
            className={
              title
                ? "text-muted-foreground text-sm"
                : "text-muted-foreground text-sm lg:hidden"
            }
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
