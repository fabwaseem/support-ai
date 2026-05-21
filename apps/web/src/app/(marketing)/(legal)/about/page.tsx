import {
  LegalCard,
  LegalCta,
  LegalList,
  LegalPageShell,
  LegalSection,
} from "@/components/legal/legal-page";
import { BRAND } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: `Learn about ${BRAND.name}—${BRAND.tagline} AI chat for ecommerce sales and customer support.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalPageShell
      title={`About ${BRAND.name}`}
      description={`We build AI chat that helps stores ${BRAND.tagline.toLowerCase()}`}
    >
      <LegalSection title="Our mission">
        <p>
          {BRAND.name} exists so every online store can offer instant, accurate
          help—before and after purchase—without hiring a 24/7 team. Shoppers get
          answers from your real catalog and policies; you get transcripts and
          insights to sell more and support faster.
        </p>
      </LegalSection>

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
        <LegalCard title="Embed once">
          <p>
            One script tag on Shopify, WordPress, or any site. Branded bubble,
            your colors, your domains.
          </p>
        </LegalCard>
        <LegalCard title="Know your business">
          <p>
            Upload PDFs, docs, and custom text. RAG retrieval keeps replies
            grounded in what you actually sell and promise.
          </p>
        </LegalCard>
        <LegalCard title="Stay in control">
          <p>
            Pick models, tune prompts, review every conversation, and pause
            widgets anytime from one dashboard.
          </p>
        </LegalCard>
      </div>

      <LegalSection title="Who we serve">
        <p>
          DTC brands, marketplaces, and agencies managing multiple merchants use{" "}
          {BRAND.name} to deflect repetitive questions, guide buyers toward
          checkout, and scale support without losing tone or policy accuracy.
        </p>
        <LegalList
          items={[
            "Pre-purchase: sizing, shipping, bundles, and product fit",
            "Post-purchase: returns, order status, and warranty questions",
            "Internal: one knowledge base per widget, per brand, per environment",
          ]}
        />
      </LegalSection>

      <LegalSection title="Built for commerce">
        <p>
          Unlike generic chatbots, {BRAND.name} is designed around storefront
          workflows—product context, handoff when a human is needed, file
          uploads in chat, and origin allowlisting so only your domains can call
          the API.
        </p>
      </LegalSection>

      <div className="flex flex-wrap gap-3 pt-2">
        <LegalCta href="/signup" label="Get started free" />
        <LegalCta href="/contact" label="Contact us" variant="outline" />
      </div>
    </LegalPageShell>
  );
}
