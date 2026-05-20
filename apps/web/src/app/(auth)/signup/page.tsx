"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { signIn, signUp } from "@/lib/auth-client";
import { Eye, EyeOff, Loader2 } from "@/lib/icons";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function signupWithGoogle() {
    setLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: "/companies/new" });
    } catch (error) {
      setLoading(false);
      const message = error instanceof Error ? error.message : "Google sign-up failed";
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
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={signupWithGoogle}
          disabled={loading}
        >
          <GoogleIcon /> Continue with Google
        </Button>

        <div className="text-muted-foreground flex items-center gap-3 text-xs">
          <Separator className="flex-1" /> OR <Separator className="flex-1" />
        </div>

        <form action={signupWithEmail} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" type="text" required autoComplete="name" />
          </div>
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
                autoComplete="new-password"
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
            <p className="text-muted-foreground text-xs">Minimum 8 characters.</p>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Create account
          </Button>
        </form>

        <p className="text-muted-foreground text-center text-sm">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-foreground font-medium hover:underline"
          >
            Sign in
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
