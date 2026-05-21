"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthField } from "@/components/auth/auth-field";
import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthSubmit } from "@/components/auth/auth-submit";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordField } from "@/components/auth/password-field";
import { signIn } from "@/lib/auth-client";
import { Loader2 } from "@/lib/icons";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginFallback() {
  return (
    <AuthCard title="Welcome back">
      <div className="flex justify-center py-12">
        <Loader2 className="text-muted-foreground size-8 animate-spin" />
      </div>
    </AuthCard>
  );
}

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = (sp.get("next") ?? "/dashboard") as Route;

  const [loading, setLoading] = useState(false);

  async function loginWithGoogle() {
    setLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: next });
    } catch (error) {
      setLoading(false);
      const message =
        error instanceof Error ? error.message : "Google sign-in failed";
      toast.error(message);
    }
  }

  async function loginWithEmail(formData: FormData) {
    setLoading(true);
    const { error } = await signIn.email({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      callbackURL: next,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Invalid email or password");
      return;
    }
    router.push(next);
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your widgets, knowledge base, and conversations."
    >
      <div className="space-y-5">
        <GoogleButton
          label="Continue with Google"
          loading={loading}
          onClick={loginWithGoogle}
        />

        <AuthDivider />

        <form action={loginWithEmail} className="space-y-4">
          <AuthField
            id="email"
            name="email"
            label="Email"
            type="email"
            placeholder="you@store.com"
            autoComplete="email"
          />
          <PasswordField autoComplete="current-password" />
          <AuthSubmit loading={loading}>Sign in</AuthSubmit>
        </form>

        <AuthFooterLink
          prompt="New to Vendale?"
          linkLabel="Create an account"
          href="/signup"
        />
      </div>
    </AuthCard>
  );
}
