export function AuthDivider() {
  return (
    <div className="text-muted-foreground flex items-center gap-3 py-1 text-xs font-medium uppercase tracking-wider">
      <span className="bg-border h-px flex-1" aria-hidden />
      <span>or</span>
      <span className="bg-border h-px flex-1" aria-hidden />
    </div>
  );
}
