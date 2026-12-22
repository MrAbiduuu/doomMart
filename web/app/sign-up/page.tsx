import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your DoomMart account and start exploring premium digital products.",
};

function SignUpFormFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-5 w-32 rounded bg-primary/10" />
      <div className="h-9 w-full rounded-lg bg-primary/10" />
      <div className="h-9 w-full rounded-lg bg-primary/10" />
      <div className="h-9 w-full rounded-lg bg-primary/10" />
      <div className="h-10 w-full rounded-lg bg-primary/15" />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <AuthShell
      eyebrow="Create Your Account"
      title="Start building your collection."
      description="Join DoomMart to discover premium digital assets, support independent creators, and equip your next project with confidence."
      footer={
        <p>
          Already part of DoomMart?{" "}
          <span className="text-muted-foreground/80">Sign in to continue.</span>
        </p>
      }
    >
      <Suspense fallback={<SignUpFormFallback />}>
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
