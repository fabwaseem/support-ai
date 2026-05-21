import {
  LegalCard,
  LegalCta,
  LegalLink,
  LegalList,
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page";
import { BRAND } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Contact the ${BRAND.name} team for demos, partnerships, and product questions.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPageShell
      title="Contact us"
      description="Demos, partnerships, billing, and product questions—we read every message."
    >
      <LegalCard>
        <p className="text-lg font-semibold text-neutral-900">
          Email the team
        </p>
        <p className="mt-2">
          <LegalLink href={`mailto:${BRAND.email}`}>{BRAND.email}</LegalLink>
        </p>
        <p className="mt-4 text-sm text-neutral-500">
          We typically reply within one business day. For urgent production
          issues on paid plans, include your account email and widget ID.
        </p>
      </LegalCard>

      <LegalSection title="How we can help">
        <LegalList
          items={[
            "Live walkthrough of embed, knowledge base, and dashboard",
            "Enterprise security, retention, and procurement questions",
            "Agency setups with multiple brands or environments",
            "Beta feedback and feature requests",
          ]}
        />
      </LegalSection>

      <LegalSection title="Before you write">
        <p>
          Check the{" "}
          <a href="/#faq" className="text-primary font-semibold hover:underline">
            FAQ on our homepage
          </a>{" "}
          for install steps, model options, and message limits. Many teams ship
          their first widget the same day without a call.
        </p>
      </LegalSection>

      <div className="flex flex-wrap gap-3 pt-2">
        <a
          href={`mailto:${BRAND.email}`}
          className="bg-primary text-primary-foreground shadow-primary-glow inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-bold transition-colors hover:bg-primary/90 sm:text-base"
        >
          Send an email
        </a>
        <LegalCta href="/signup" label="Start free" variant="outline" />
      </div>
    </LegalPageShell>
  );
}
