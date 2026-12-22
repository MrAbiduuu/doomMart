import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, AtSign, BriefcaseBusiness, CircleHelp, Mail, MessageSquareText, ShieldCheck } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the DoomMart team about marketplace support, creator partnerships, or general questions.",
};

const topics = [
  { icon: CircleHelp, title: "Marketplace help", detail: "Questions about browsing, an order, or using a digital product? Include the product name so we can point you in the right direction." },
  { icon: BriefcaseBusiness, title: "Creator enquiries", detail: "Thinking about sharing your work on DoomMart? Tell us a little about what you create and what you would like to know." },
  { icon: ShieldCheck, title: "Privacy and account", detail: "For account or privacy requests, write from the email address associated with your account when possible." },
];

export default function ContactPage() {
  return (
    <main>
      <section className="relative isolate overflow-hidden border-b border-primary/20" aria-labelledby="contact-heading">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="dm-float-slow absolute -top-32 left-[52%] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.16),transparent_68%)] blur-2xl" />
          <div className="dm-float absolute -bottom-48 right-[-5rem] size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.14),transparent_70%)] blur-2xl" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-secondary/50 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
              <MessageSquareText className="size-3.5 text-[#75c9e8]" aria-hidden="true" /> We are listening
            </p>
          </Reveal>
          <Reveal delay={100} y={26}>
            <h1 id="contact-heading" className="mt-7 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Let’s talk about <span className="bg-gradient-to-r from-[#7ed7a8] via-[#75c9e8] to-[#c5eeff] bg-clip-text text-transparent">what you’re making.</span>
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">Need a hand, have an idea, or want to build with us? Send a note and we’ll make sure it reaches the right place.</p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8" aria-label="Contact details and ways we can help">
        <div>
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Get in touch</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">One inbox, a few good ways to start.</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">Share the context that will help us understand your message. We welcome questions from shoppers, creators, and partners.</p>
          </Reveal>
          <Reveal delay={100}>
            <a href="mailto:hello@doommart.com" className="group mt-7 flex items-center gap-4 rounded-2xl border border-primary/25 bg-card/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-secondary text-primary"><Mail className="size-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-xs font-medium tracking-wide text-muted-foreground">Email the team</span>
                <span className="mt-1 block truncate font-semibold text-foreground group-hover:text-primary">hello@doommart.com</span>
              </span>
              <ArrowRight className="ml-auto size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </Reveal>
          <Reveal delay={180}>
            <div className="mt-8 rounded-2xl border border-primary/15 bg-secondary/25 p-5 sm:p-6">
              <div className="flex items-center gap-3"><AtSign className="size-4 text-[#75c9e8]" aria-hidden="true" /><h3 className="text-sm font-semibold">A helpful note</h3></div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Please avoid sending passwords or payment card details by email. For an order question, include the order reference if you have it.</p>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 rounded-2xl border border-primary/15 bg-card/50 p-5 sm:p-6">
              <h3 className="text-sm font-semibold">Have a question about an order, license, or seller account?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Send us a message and include any details that can help us understand your question.</p>
            </div>
          </Reveal>
        </div>

        <div className="space-y-4">
          <Reveal>
            <form action="mailto:hello@doommart.com" method="post" encType="text/plain" className="rounded-2xl border border-primary/20 bg-card/70 p-5 shadow-[0_20px_60px_-42px_rgba(117,201,232,0.35)] sm:p-7">
              <div className="mb-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Send a message</p>
                <h2 className="mt-2 text-xl font-semibold">How can we help?</h2>
              </div>
              <div className="space-y-5">
                <div>
                  <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">Your Name</label>
                  <input id="contact-name" name="Your Name" type="text" autoComplete="name" required className="h-11 w-full rounded-lg border border-input bg-background/70 px-3 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring/30" />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">Your Email</label>
                  <input id="contact-email" name="Your Email" type="email" autoComplete="email" required className="h-11 w-full rounded-lg border border-input bg-background/70 px-3 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring/30" />
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">How can we help?</label>
                  <textarea id="contact-message" name="Message" rows={6} required className="w-full resize-y rounded-lg border border-input bg-background/70 px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary/60 focus:ring-2 focus:ring-ring/30" />
                </div>
                <Button type="submit" className="h-11 w-full bg-primary text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary/90 sm:w-auto sm:px-6">
                  Send Message <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
                </Button>
              </div>
            </form>
          </Reveal>
          {topics.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <Reveal key={topic.title} delay={index * 100}>
                <article className="group flex gap-4 rounded-2xl border border-primary/15 bg-card/60 p-5 transition-all duration-300 hover:border-primary/35 hover:bg-card sm:gap-5 sm:p-6">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-secondary/70 text-primary transition-colors group-hover:border-primary/40"><Icon className="size-5" aria-hidden="true" /></div>
                  <div><h3 className="font-semibold">{topic.title}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{topic.detail}</p></div>
                </article>
              </Reveal>
            );
          })}
          <Reveal delay={300}>
            <div className="flex flex-col gap-4 rounded-2xl border border-primary/25 bg-secondary/70 p-5 sm:flex-row sm:items-center sm:justify-between dark:bg-[linear-gradient(130deg,rgba(16,61,46,0.6),rgba(16,37,30,0.75))] sm:p-6">
              <div><p className="text-sm font-semibold">Ready to find your next tool?</p><p className="mt-1 text-sm text-muted-foreground">Explore the collection while we get your message.</p></div>
              <Button render={<Link href="/explore" />} nativeButton={false} className="w-fit bg-primary text-primary-foreground hover:bg-primary/90">Explore <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" /></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
