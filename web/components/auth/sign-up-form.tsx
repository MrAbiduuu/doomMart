"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Eye, EyeOff, LoaderCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type FieldErrors = {
  name?: string;
  email?: string;
  profileImage?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function getPasswordIssues(password: string) {
  const issues: string[] = [];
  if (password.length < 6) issues.push("at least 6 characters");
  if (!/[A-Z]/.test(password)) issues.push("one uppercase letter");
  if (!/[a-z]/.test(password)) issues.push("one lowercase letter");
  return issues;
}

function getSafeCallbackUrl(value: string | null) {
  if (!value) return null;
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//")) return null;
  if (value.includes("\\")) return null;
  return value;
}

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = useMemo(
    () => getSafeCallbackUrl(searchParams.get("callbackUrl")),
    [searchParams]
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<string | null>(null);

  const passwordIssues = getPasswordIssues(password);
  const passwordStrength = 3 - passwordIssues.length;

  function validate() {
    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();
    const normalizedEmail = email.trim();
    const normalizedProfileImage = profileImage.trim();

    if (!trimmedName) {
      nextErrors.name = "Name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (trimmedName.length > 80) {
      nextErrors.name = "Name must be 80 characters or fewer.";
    }

    if (!normalizedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!normalizedProfileImage) {
      nextErrors.profileImage = "Profile photo URL is required.";
    } else if (!isValidHttpUrl(normalizedProfileImage)) {
      nextErrors.profileImage = "Enter a valid image URL starting with http or https.";
    }

    const issues = getPasswordIssues(password);
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (issues.length > 0) {
      nextErrors.password = `Password must include ${issues.join(", ")}.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    if (!validate()) {
      toast.warning("Please fix the highlighted fields before creating your account.");
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    const toastId = toast.loading("Creating your account...");

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: profileImage.trim(),
        callbackURL: callbackUrl || "/",
      });

      if (error) {
        const message =
          error.message ||
          "Unable to create your account. Please review your details and try again.";
        setErrors({ form: message });
        toast.error(message, { id: toastId });
        return;
      }

      setNotice("Account created successfully. Redirecting...");
      toast.success("Account created successfully. Redirecting...", { id: toastId });
      router.push(callbackUrl || "/");
      router.refresh();
    } catch {
      const message = "Unable to create your account right now. Please try again.";
      setErrors({ form: message });
      toast.error(message, { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setErrors({});
    setNotice(null);
    setIsGoogleLoading(true);
    const toastId = toast.loading("Connecting to Google...");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackUrl || "/",
        errorCallbackURL: "/sign-up",
      });

      if (error) {
        const message =
          error.message ||
          "Google sign-up is not available yet. Make sure Google OAuth is configured.";
        setErrors({ form: message });
        toast.error(message, { id: toastId });
        setIsGoogleLoading(false);
        return;
      }
      toast.success("Redirecting to Google...", { id: toastId });
      // On success, Better Auth redirects the browser to the provider.
    } catch {
      const message = "Unable to start Google sign-up right now. Please try again.";
      setErrors({ form: message });
      toast.error(message, { id: toastId });
      setIsGoogleLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Join DoomMart</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Create your account</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Start exploring premium digital products and build your DoomMart collection.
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
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            required
          />
          {errors.name ? (
            <p id="name-error" className="text-xs text-[#f2b8ae]">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            required
          />
          {errors.email ? (
            <p id="signup-email-error" className="text-xs text-[#f2b8ae]">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="profileImage">Profile photo URL</Label>
          <Input
            id="profileImage"
            name="profileImage"
            type="url"
            autoComplete="url"
            placeholder="https://example.com/your-photo.jpg"
            value={profileImage}
            onChange={(event) => setProfileImage(event.target.value)}
            aria-invalid={Boolean(errors.profileImage)}
            aria-describedby={errors.profileImage ? "profile-image-error" : "profile-image-help"}
            required
          />
          {errors.profileImage ? (
            <p id="profile-image-error" className="text-xs text-[#f2b8ae]">
              {errors.profileImage}
            </p>
          ) : (
            <p id="profile-image-help" className="text-xs text-muted-foreground">
              Use a direct image link. You can update this later in your profile.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <Input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "signup-password-error" : "password-requirements"}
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
          <div className="flex gap-1.5 pt-1" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={[
                  "h-1 flex-1 rounded-full transition-colors",
                  index < passwordStrength ? "bg-primary" : "bg-primary/15",
                ].join(" ")}
              />
            ))}
          </div>
          {errors.password ? (
            <p id="signup-password-error" className="text-xs text-[#f2b8ae]">
              {errors.password}
            </p>
          ) : (
            <p id="password-requirements" className="text-xs leading-5 text-muted-foreground">
              At least 6 characters, including one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              aria-pressed={showConfirmPassword}
            >
              {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p id="confirm-password-error" className="text-xs text-[#f2b8ae]">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <p className="rounded-lg border border-primary/12 bg-secondary/25 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
          New accounts start as buyer accounts. Seller access is requested separately after sign-in.
        </p>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || isGoogleLoading}
          className="h-10 w-full bg-primary text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.9)] hover:bg-primary/90"
        >
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <UserPlus className="size-4" aria-hidden="true" data-icon="inline-start" />}
          {isSubmitting ? "Creating account..." : "Create account"}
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
        onClick={handleGoogleSignUp}
        className="h-10 w-full border-primary/25 bg-secondary/30 text-foreground hover:border-primary/45 hover:bg-primary/10 hover:text-primary"
      >
        {isGoogleLoading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-4" data-icon="inline-start" />}
        {isGoogleLoading ? "Connecting..." : "Continue with Google"}
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={callbackUrl ? `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/sign-in"}
          className="font-medium text-primary underline-offset-4 transition-colors hover:text-[#e8d5a3] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
