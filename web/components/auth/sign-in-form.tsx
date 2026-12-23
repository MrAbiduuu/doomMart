"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Eye, EyeOff, LoaderCircle, LogIn } from "lucide-react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type FieldErrors = {
  email?: string;
  password?: string;
  form?: string;
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function getSafeCallbackUrl(value: string | null) {
  if (!value) return null;
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//")) return null;
  if (value.includes("\\")) return null;
  return value;
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = useMemo(
    () => getSafeCallbackUrl(searchParams.get("callbackUrl")),
    [searchParams]
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<string | null>(null);

  function validate() {
    const nextErrors: FieldErrors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    if (!validate()) {
      toast.warning("Please fix the highlighted fields before signing in.");
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    const toastId = toast.loading("Signing you in...");

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: callbackUrl || "/",
        rememberMe: true,
      });

      if (error) {
        const message = error.message || "Unable to sign in. Please check your details and try again.";
        setErrors({ form: message });
        toast.error(message, { id: toastId });
        return;
      }

      setNotice("Signed in successfully. Redirecting...");
      toast.success("Signed in successfully. Redirecting...", { id: toastId });
      router.push(callbackUrl || "/");
      router.refresh();
    } catch {
      const message = "Unable to sign in right now. Please try again.";
      setErrors({ form: message });
      toast.error(message, { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrors({});
    setNotice(null);
    setIsGoogleLoading(true);
    const toastId = toast.loading("Connecting to Google...");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl || "/",
        errorCallbackURL: "/sign-in",
      });

      if (error) {
        const message =
          error.message ||
          "Google sign-in is not available yet. Make sure Google OAuth is configured.";
        setErrors({ form: message });
        toast.error(message, { id: toastId });
        setIsGoogleLoading(false);
        return;
      }
      toast.success("Redirecting to Google...", { id: toastId });
      // On success, Better Auth redirects the browser to the provider.
    } catch {
      const message = "Unable to start Google sign-in right now. Please try again.";
      setErrors({ form: message });
      toast.error(message, { id: toastId });
      setIsGoogleLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Welcome back</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Sign in to DoomMart</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Access your marketplace account to explore, purchase, and manage your digital goods.
        </p>
      </div>

      {errors.form ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-[#f2b8ae]"
        >
          {errors.form}
        </div>
      ) : null}
      {notice ? (
        <div
          role="status"
          className="mb-5 rounded-lg border border-[#75c9e8]/25 bg-[#75c9e8]/10 px-4 py-3 text-sm text-[#c5eeff]"
        >
          {notice}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            required
          />
          {errors.email ? (
            <p id="email-error" className="text-xs text-[#f2b8ae]">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Password</Label>
            <span className="text-xs text-muted-foreground">Use your DoomMart password</span>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p id="password-error" className="text-xs text-[#f2b8ae]">
              {errors.password}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || isGoogleLoading}
          className="h-10 w-full bg-primary text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.9)] hover:bg-primary/90"
        >
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LogIn className="size-4" aria-hidden="true" data-icon="inline-start" />}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1 bg-primary/15" />
        <span className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">Or continue with</span>
        <div className="h-px flex-1 bg-primary/15" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={isSubmitting || isGoogleLoading}
        onClick={handleGoogleSignIn}
        className="h-10 w-full border-primary/25 bg-secondary/30 text-foreground hover:border-primary/45 hover:bg-primary/10 hover:text-primary"
      >
        {isGoogleLoading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-4" data-icon="inline-start" />}
        {isGoogleLoading ? "Connecting..." : "Continue with Google"}
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={callbackUrl ? `/sign-up?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/sign-up"}
          className="font-medium text-primary underline-offset-4 transition-colors hover:text-[#e8d5a3] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
