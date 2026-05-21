import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "@/components/dashboard/dashboard.css";
import { DashboardShell } from "@/components/dashboard/shell";
import { getServerSession } from "@/lib/get-server-session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}
