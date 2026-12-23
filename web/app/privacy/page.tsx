import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DoomMart collects, uses, and protects your data.",
};

const SECTIONS = [
  {
    title: "What we collect",
    body: "Account details (name, email, profile image), order and payment references, the products you buy or sell, reviews you write, and the messages you send through our support and AI assistant features.",
  },
  {
    title: "How we use it",
    body: "To run your account, deliver purchases, process payments through Stripe, show your orders and earnings, keep the marketplace safe, and improve DoomMart.",
  },
  {
    title: "Payments",
    body: "Card details are entered on Stripe's hosted checkout and are never stored by DoomMart. We only keep safe references such as the payment intent or checkout session id.",
  },
  {
    title: "Sharing",
    body: "We share data with service providers that make DoomMart work (for example Stripe for payments). We do not sell your personal data.",
  },
  {
    title: "Your choices",
    body: "You can update your profile from your dashboard, and you can contact us to request a copy or deletion of your account data.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-[65svh]">
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground">Privacy Policy</h1>
        <p className="mt-3 text-muted-foreground">
          We collect only what we need to run the marketplace, and we handle it carefully. This page summarizes how.
        </p>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((section) => (
            <article key={section.title}>
              <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{section.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted-foreground">
          Questions about your data? Reach us through the{" "}
          <a href="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
            contact page
          </a>
          .
        </p>
      </section>
    </main>
  );
}
