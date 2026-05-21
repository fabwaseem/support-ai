import {
  LegalCard,
  LegalLink,
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page";
import { BRAND } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: `${BRAND.name} privacy policy—how we handle data for your widget, conversations, and account.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  const effective = "May 20, 2026";

  return (
    <LegalPageShell
      title="Privacy Policy"
      description={`How ${BRAND.name} collects, uses, and protects data when you use our platform and embed our chat widget.`}
    >
      <p className="text-sm font-medium text-neutral-500">
        Last updated: {effective}
      </p>

      <LegalCard title="Summary">
        <p>
          You own your store data and conversation content. We process it to
          operate the service, improve reliability, and run AI features you
          configure. We do not sell personal information. Full legal text below
          will be finalized before general availability.
        </p>
      </LegalCard>

      <LegalSection title="1. Who this applies to" id="scope">
        <p>
          This policy covers merchants who create a {BRAND.name} account,
          visitors who interact with an embedded widget on a merchant&apos;s
          site, and anyone who contacts us at{" "}
          <LegalLink href={`mailto:${BRAND.email}`}>{BRAND.email}</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect" id="collect">
        <p>
          <strong className="text-neutral-900">Account data:</strong> name,
          email, authentication identifiers, and billing details when you
          subscribe.
        </p>
        <p>
          <strong className="text-neutral-900">Widget & configuration:</strong>{" "}
          branding, allowed domains, knowledge base uploads, prompts, and model
          settings.
        </p>
        <p>
          <strong className="text-neutral-900">Conversation data:</strong>{" "}
          messages, attachments shoppers send in chat, and AI responses—stored
          for your dashboard and support workflows.
        </p>
        <p>
          <strong className="text-neutral-900">Technical data:</strong> logs,
          IP addresses, device/browser metadata, and usage metrics for security
          and performance.
        </p>
      </LegalSection>

      <LegalSection title="3. How we use information" id="use">
        <p>
          We use data to provide and secure the service, generate AI replies
          using your configured knowledge base, enforce rate limits, diagnose
          issues, and communicate product updates. We may use aggregated,
          de-identified statistics to improve the product.
        </p>
      </LegalSection>

      <LegalSection title="4. AI & third parties" id="processors">
        <p>
          AI inference and embeddings may be processed by third-party providers
          (e.g. OpenAI) under their terms. We send only what is required for the
          feature you enable. Sub-processors will be listed in our Data
          Processing Addendum for enterprise customers.
        </p>
      </LegalSection>

      <LegalSection title="5. Retention & deletion" id="retention">
        <p>
          You can delete knowledge documents and pause widgets from the
          dashboard. Account deletion requests remove or anonymize associated
          data within a reasonable period, subject to legal retention
          requirements and backup cycles.
        </p>
      </LegalSection>

      <LegalSection title="6. Security" id="security">
        <p>
          We use encryption in transit, access controls, and environment
          separation. No method is 100% secure; report concerns to{" "}
          <LegalLink href={`mailto:${BRAND.email}`}>{BRAND.email}</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection title="7. Your rights" id="rights">
        <p>
          Depending on your region you may have rights to access, correct,
          delete, or export personal data, and to object to certain processing.
          Contact us to exercise these rights.
        </p>
      </LegalSection>

      <LegalSection title="8. Changes" id="changes">
        <p>
          We may update this policy. Material changes will be posted here with a
          new effective date. Continued use after changes constitutes acceptance
          where permitted by law.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
