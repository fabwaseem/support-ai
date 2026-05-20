import Link from "next/link";
import { Bot } from "@/lib/icons";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="text-muted-foreground mx-auto grid max-w-screen-xl gap-8 px-4 py-12 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="text-foreground flex items-center gap-2 font-semibold">
            <Bot className="size-5" />
            Support AI
          </Link>
          <p>AI-powered chat widget for any website.</p>
        </div>
        <div className="space-y-2">
          <div className="text-foreground font-medium">Product</div>
          <Link href="/#features" className="block hover:underline">Features</Link>
          <Link href="/#pricing" className="block hover:underline">Pricing</Link>
          <Link href="/#how-it-works" className="block hover:underline">How it works</Link>
        </div>
        <div className="space-y-2">
          <div className="text-foreground font-medium">Company</div>
          <Link href="/about" className="block hover:underline">About</Link>
          <Link href="/contact" className="block hover:underline">Contact</Link>
        </div>
        <div className="space-y-2">
          <div className="text-foreground font-medium">Legal</div>
          <Link href="/privacy" className="block hover:underline">Privacy</Link>
          <Link href="/terms" className="block hover:underline">Terms</Link>
        </div>
      </div>
      <div className="text-muted-foreground border-t py-6 text-center text-xs">
        © {new Date().getFullYear()} Support AI · All rights reserved.
      </div>
    </footer>
  );
}
