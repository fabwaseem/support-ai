import { Footer, Navbar } from "@/components/landing";
import { LenisProvider } from "@/components/providers/lenis-provider";
import Script from "next/script";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LenisProvider>
      <div className="bg-landing-hero flex min-h-screen flex-col text-white">
        <Navbar />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
      </div>
      <Script
        src="http://localhost:3000/widget.js"
        data-widget-id="eiqCwhPzWyGQXHfs6y0ytkmU"
        strategy="afterInteractive"
      />
    </LenisProvider>
  );
}
