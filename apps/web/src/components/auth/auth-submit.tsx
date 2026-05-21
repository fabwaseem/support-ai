"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "@/lib/icons";

export function AuthSubmit({
  children,
  loading,
}: {
  children: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={loading}
      className="shadow-primary-glow h-11 w-full rounded-full text-sm font-bold"
    >
      {loading ? <Loader2 className="size-5 animate-spin" /> : children}
    </Button>
  );
}
