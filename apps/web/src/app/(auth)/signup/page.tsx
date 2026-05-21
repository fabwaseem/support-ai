"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthField } from "@/components/auth/auth-field";
import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthSubmit } from "@/components/auth/auth-submit";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordField } from "@/components/auth/password-field";
import { signIn, signUp } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function signupWithGoogle() {
    setLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/companies/new",
      });
    } catch (error) {
      setLoading(false);
      const message =
        error instanceof Error ? error.message : "Google sign-up failed";
      toast.error(message);
    }
  }

  async function signupWithEmail(formData: FormData) {
    setLoading(true);
    const { error } = await signUp.email({
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      callbackURL: "/companies/new",
    });
    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Could not sign you up");
      return;
    }
    router.push("/companies/new");
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start free—embed AI sales and support on your site in minutes."
    >
      <div className="space-y-5">
        <GoogleButton
          label="Continue with Google"
          loading={loading}
          onClick={signupWithGoogle}
        />

        <AuthDivider />

        <form action={signupWithEmail} className="space-y-4">
          <AuthField
            id="name"
            name="name"
            label="Full name"
            autoComplete="name"
            placeholder="Alex Rivera"
          />
          <AuthField
            id="email"
            name="email"
            label="Email"
            type="email"
            placeholder="you@store.com"
            autoComplete="email"
          />
          <PasswordField
            autoComplete="new-password"
            hint="Minimum 8 characters."
          />
          <AuthSubmit loading={loading}>Create account</AuthSubmit>
        </form>

        <p className="text-muted-foreground text-center text-xs leading-relaxed">
          By signing up you agree to our{" "}
          <Link href="/terms" className="text-foreground font-medium hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-foreground font-medium hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        <AuthFooterLink
          prompt="Already have an account?"
          linkLabel="Sign in"
          href="/login"
        />
      </div>
    </AuthCard>
  );
}
