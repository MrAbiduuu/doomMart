import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for buying and selling on DoomMart.",
};

const SECTIONS = [
  {
    title: "Your account",
    body: "You are responsible for the activity on your account and for keeping your credentials safe. Accounts can be buyers, sellers, or admins, and roles may change after review.",
  },
  {
    title: "Buying",
    body: "Digital products are delivered after Stripe confirms your payment. Because downloads are delivered instantly, purchases are generally final - contact support if something is wrong with a file.",
  },
  {
    title: "Selling",
    body: "Sellers must apply and be approved before listing. You must own the rights to everything you upload. Listings are reviewed, and rejected or archived products cannot be sold. The platform keeps a 10% commission from each sale.",
  },
  {
    title: "Reviews",
    body: "Only buyers who purchased a product can review it, once per product. Reviews must be honest and must not contain abuse or spam.",
  },
  {
    title: "Acceptable use",
    body: "Do not upload malware, infringe copyright, attempt to bypass access controls, or misuse the AI assistant. We may remove content or suspend accounts that break these rules.",
  },
  {
    title: "Changes",
    body: "We may update these terms as DoomMart evolves. Continued use of the marketplace means you accept the current version.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-[65svh]">
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground">Terms of Service</h1>
        <p className="mt-3 text-muted-foreground">The short version of the rules for using DoomMart.</p>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((section) => (
            <article key={section.title}>
              <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{section.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
