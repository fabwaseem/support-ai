import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-screen-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center sm:px-6 lg:px-8">
      <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
        Support AI
      </h1>
      <p className="max-w-prose text-sm leading-6 text-muted-foreground">
        Drop a single script tag on any site to add an AI-powered chat widget in
        under five minutes.
      </p>
      <div className="flex items-center gap-2">
        <Button>Get started</Button>
        <ThemeToggle />
      </div>
    </main>
  );
}
