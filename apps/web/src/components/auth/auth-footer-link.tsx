import Link from "next/link";
import type { Route } from "next";

export function AuthFooterLink({
  prompt,
  linkLabel,
  href,
}: {
  prompt: string;
  linkLabel: string;
  href: Route;
}) {
  return (
    <p className="text-muted-foreground pt-2 text-center text-sm">
      {prompt}{" "}
      <Link
        href={href}
        className="text-primary font-semibold hover:underline"
      >
        {linkLabel}
      </Link>
    </p>
  );
}
