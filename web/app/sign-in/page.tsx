import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your DoomMart account to access your marketplace experience.",
};

function SignInFormFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-5 w-28 rounded bg-primary/10" />
      <div className="h-9 w-full rounded-lg bg-primary/10" />
      <div className="h-9 w-full rounded-lg bg-primary/10" />
      <div className="h-10 w-full rounded-lg bg-primary/15" />
    </div>
  );
}

export default function SignInPage() {
  return (
    <AuthShell
      eyebrow="Secure Access"
      title="Return to the marketplace."
      description="Sign in to continue discovering premium digital products, managing your account, and picking up where you left off."
      footer={
        <p>
          New to DoomMart?{" "}
          <span className="text-muted-foreground/80">Create an account to get started.</span>
        </p>
      }
    >
      <Suspense fallback={<SignInFormFallback />}>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
