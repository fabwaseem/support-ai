"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signIn } from "@/lib/auth-client";
import { Eye, EyeOff, Loader2 } from "@/lib/icons";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
          </CardHeader>
          <CardContent>
            <Loader2 className="size-4 animate-spin" />
          </CardContent>
        </Card>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = (sp.get("next") ?? "/dashboard") as Route;

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function loginWithGoogle() {
    setLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: next });
    } catch (error) {
      setLoading(false);
      const message = error instanceof Error ? error.message : "Google sign-in failed";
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
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={loginWithGoogle}
          disabled={loading}
        >
          <GoogleIcon /> Continue with Google
        </Button>

        <div className="text-muted-foreground flex items-center gap-3 text-xs">
          <Separator className="flex-1" /> OR <Separator className="flex-1" />
        </div>

        <form action={loginWithEmail} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-muted-foreground hover:text-foreground absolute right-2 top-1/2 -translate-y-1/2 p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Sign in
          </Button>
        </form>

        <p className="text-muted-foreground text-center text-sm">
          New here?{" "}
          <Link
            href="/signup"
            className="text-foreground font-medium hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mr-2 size-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 11v3.2h7.6c-.3 2-2.3 5.9-7.6 5.9-4.6 0-8.3-3.8-8.3-8.5S7.4 3.1 12 3.1c2.6 0 4.4 1.1 5.4 2.1l3.7-3.6C18.7.7 15.7-.5 12-.5 5.3-.5-.1 4.9-.1 11.6S5.3 23.7 12 23.7c6.9 0 11.5-4.8 11.5-11.6 0-.8-.1-1.4-.2-2H12z"
      />
    </svg>
  );
}
