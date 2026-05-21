export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-landing-theme="light"
      className="landing-section-light bg-landing-muted flex min-h-full flex-1 flex-col"
    >
      {children}
    </div>
  );
}
