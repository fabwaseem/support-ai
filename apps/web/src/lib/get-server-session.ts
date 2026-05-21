import { headers } from "next/headers";
import { env } from "@/lib/env";

export type ServerSessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
};

export type ServerSession = {
  user: ServerSessionUser;
};

export async function getServerSession(): Promise<ServerSession | null> {
  const cookie = (await headers()).get("cookie") ?? "";
  const sessionUrl = `${env.NEXT_PUBLIC_APP_URL}/api/auth/get-session`;

  try {
    const res = await fetch(sessionUrl, {
      headers: { cookie },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as ServerSession | null;
    return data?.user ? data : null;
  } catch {
    return null;
  }
}
