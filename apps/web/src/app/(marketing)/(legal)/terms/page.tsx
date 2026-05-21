import {
  LegalCard,
  LegalLink,
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page";
import { BRAND } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: `${BRAND.name} terms of service for using the platform, widgets, and AI messaging features.`,
  path: "/terms",
});

export default function TermsPage() {
  const effective = "May 20, 2026";

  return (
    <LegalPageShell
      title="Terms of Service"
      description={`Rules for using ${BRAND.name}, our dashboard, APIs, and embeddable chat widget.`}
    >
      <p className="text-sm font-medium text-neutral-500">
        Last updated: {effective}
      </p>

      <LegalCard title="Agreement">
        <p>
          By creating an account or using {BRAND.name}, you agree to these
          terms. If you use the service on behalf of a company, you represent
          that you have authority to bind that company. If you do not agree, do
          not use the service.
        </p>
      </LegalCard>

      <LegalSection title="1. The service" id="service">
        <p>
          {BRAND.name} provides software to embed an AI-powered chat widget,
          manage knowledge bases, view conversations, and configure models. We
          may update features, limits, and pricing with notice where required.
        </p>
      </LegalSection>

      <LegalSection title="2. Your responsibilities" id="responsibilities">
        <p>
          You are responsible for content you upload, prompts you set, and how
          the widget behaves on your site. You must have rights to use all
          materials you provide, comply with applicable laws (including consumer
          protection and marketing rules), and disclose AI-assisted chat where
          your jurisdiction requires it.
        </p>
        <p>
          Do not use {BRAND.name} for illegal activity, malware, harassment,
          spam, or attempts to bypass security or rate limits.
        </p>
      </LegalSection>

      <LegalSection title="3. Acceptable use" id="aup">
        <p>
          We may suspend or terminate accounts that abuse the platform, harm
          other users, or put infrastructure at risk. You may not resell access
          without a written agreement.
        </p>
      </LegalSection>

      <LegalSection title="4. AI-generated content" id="ai">
        <p>
          AI outputs may be inaccurate or incomplete. You are responsible for
          reviewing critical answers (pricing, legal, medical, or safety-related
          topics) and providing human escalation paths. {BRAND.name} does not
          guarantee specific business outcomes from widget use.
        </p>
      </LegalSection>

      <LegalSection title="5. Fees & beta" id="fees">
        <p>
          Beta tiers may be free with usage caps. Paid plans bill according to
          published pricing. Overages, taxes, and payment processor fees apply
          as stated at checkout. You may cancel according to your plan terms.
        </p>
      </LegalSection>

      <LegalSection title="6. Intellectual property" id="ip">
        <p>
          We retain rights in the platform, brand, and software. You retain
          rights in your content. You grant us a limited license to host,
          process, and display your content solely to operate the service.
        </p>
      </LegalSection>

      <LegalSection title="7. Disclaimer & liability" id="liability">
        <p>
          THE SERVICE IS PROVIDED &quot;AS IS&quot; TO THE MAXIMUM EXTENT
          PERMITTED BY LAW. WE DISCLAIM IMPLIED WARRANTIES OF MERCHANTABILITY,
          FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. OUR TOTAL
          LIABILITY FOR ANY CLAIM ARISING FROM THESE TERMS OR THE SERVICE IS
          LIMITED TO THE AMOUNT YOU PAID US IN THE TWELVE MONTHS BEFORE THE
          CLAIM, OR ONE HUNDRED U.S. DOLLARS IF YOU HAVE NOT PAID FEES.
        </p>
      </LegalSection>

      <LegalSection title="8. Indemnity" id="indemnity">
        <p>
          You will defend and indemnify us against claims arising from your
          content, your use of the widget on your properties, or your violation
          of these terms.
        </p>
      </LegalSection>

      <LegalSection title="9. Governing law" id="law">
        <p>
          These terms are governed by the laws of the jurisdiction stated in
          your order form or, if none, the laws applicable to {BRAND.name}&apos;s
          principal place of business, without regard to conflict-of-law rules.
        </p>
      </LegalSection>

      <LegalSection title="10. Contact" id="contact">
        <p>
          Questions about these terms:{" "}
          <LegalLink href={`mailto:${BRAND.email}`}>{BRAND.email}</LegalLink>.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
