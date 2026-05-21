import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/get-server-session";
import { AppSidebar } from "./components/app-sidebar";
import { TopBar } from "./components/top-bar";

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

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <TopBar user={session.user} />
        <main className="bg-muted/20 flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
