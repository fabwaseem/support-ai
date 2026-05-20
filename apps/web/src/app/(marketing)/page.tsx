import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Building2,
  Code,
  MessagesSquare,
  Palette,
  Settings,
  Sparkles,
} from "@/lib/icons";
import { MarketingWidgetPreview } from "./components/widget-preview";

export const metadata: Metadata = {
  title: "Support AI – AI chat widget for your website",
  description:
    "Add a branded GPT-4o chat bubble to any site with a single script tag.",
};

const features = [
  {
    icon: Sparkles,
    title: "Powered by GPT-4o",
    body: "Industry-leading AI answers visitors 24/7 with the tone you set.",
  },
  {
    icon: Code,
    title: "One-line install",
    body: "Paste a script tag — no SDK, no build step, no framework lock-in.",
  },
  {
    icon: Palette,
    title: "Fully branded",
    body: "Match your colors, position, welcome message and avatar.",
  },
  {
    icon: MessagesSquare,
    title: "Every chat saved",
    body: "Read transcripts and learn from the real questions your users ask.",
  },
  {
    icon: Building2,
    title: "Multi-site",
    body: "Manage multiple companies and widgets from one dashboard.",
  },
  {
    icon: Settings,
    title: "Your prompts, your rules",
    body: "Define the AI's tone and exactly what it can or can't say.",
  },
];

const steps = [
  {
    title: "Create a widget",
    body: "Pick a name, brand color, and welcome message. Customize the AI's system prompt.",
  },
  {
    title: "Paste the script",
    body: "Drop one <script> tag into your site's HTML — works for any framework.",
  },
  {
    title: "Start chatting",
    body: "Your visitors see the bubble. The AI handles the rest, 24/7.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="mx-auto grid max-w-screen-xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-28">
        <div className="space-y-6">
          <div className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <Sparkles className="size-3.5" />
            Now powered by GPT-4o
          </div>
          <h1 className="text-foreground text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            The AI support agent that fits in{" "}
            <span className="text-primary">one script tag.</span>
          </h1>
          <p className="text-muted-foreground max-w-prose text-lg leading-relaxed">
            Add a smart, branded chat bubble to your website in 60 seconds.
            Trained on your tone, powered by GPT-4o, ready 24/7.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" render={<Link href="/signup" />}>
              Start free
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href={{ pathname: "/", hash: "how-it-works" }} />}
            >
              See how it works
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            No credit card required · Generous free tier
          </p>
        </div>
        <div className="lg:pl-8">
          <MarketingWidgetPreview />
        </div>
      </section>

      <section id="features" className="border-t">
        <div className="mx-auto max-w-screen-xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to deflect support tickets
            </h2>
            <p className="text-muted-foreground mt-3 text-base">
              A focused toolset that gets out of your way and looks like it
              belongs on your site.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="p-6">
                <feature.icon
                  className="text-primary size-6"
                  strokeWidth={1.75}
                />
                <h3 className="text-foreground mt-4 text-base font-semibold">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                  {feature.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t">
        <div className="mx-auto max-w-screen-xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              Live in three steps
            </h2>
            <p className="text-muted-foreground mt-3 text-base">
              From sign-up to first conversation in under five minutes.
            </p>
          </div>
          <ol className="mt-12 grid gap-6 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="border-border/60 bg-card rounded-xl border p-6"
              >
                <div className="bg-primary/10 text-primary inline-flex size-9 items-center justify-center rounded-full text-sm font-semibold">
                  {index + 1}
                </div>
                <h3 className="text-foreground mt-4 text-base font-semibold">
                  {step.title}
                </h3>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="border-t">
        <div className="mx-auto max-w-screen-xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              Free during beta
            </h2>
            <p className="text-muted-foreground mt-3 text-base">
              Unlimited widgets and 500 messages per month included while we
              learn from early users.
            </p>
            <div className="mt-8">
              <Button size="lg" render={<Link href="/signup" />}>
                Get started — it&apos;s free
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground border-t">
        <div className="mx-auto flex max-w-screen-xl flex-col items-center gap-4 px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to deflect 60% of your tickets?
          </h2>
          <p className="text-primary-foreground/80 max-w-xl text-base">
            Launch a branded AI chat agent today. No credit card, no commitments.
          </p>
          <Button
            size="lg"
            variant="secondary"
            render={<Link href="/signup" />}
          >
            Get started — free
          </Button>
        </div>
      </section>
    </>
  );
}
