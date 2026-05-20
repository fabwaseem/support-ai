import Link from "next/link";
import { Bot } from "@/lib/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 font-semibold"
        >
          <Bot className="size-6" />
          Support AI
        </Link>
        {children}
      </div>
    </div>
  );
}
