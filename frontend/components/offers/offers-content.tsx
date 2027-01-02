"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, ClipboardCheck, Copy, MessageCircle, Phone, Search, ShieldCheck, Ticket } from "lucide-react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";
import { HELPLINE_DISPLAY, telLink, whatsappLink } from "@/lib/contact";
import type { WebsiteOffersContactBand, WebsiteOffersFaqSection, WebsiteOffersHowSection } from "@/types";

const STEPS = [
  { icon: Search, title: "Pick an offer", body: "Browse by category or scroll the list. Open Details to see everything that is included." },
  { icon: ClipboardCheck, title: "Check the terms", body: "Look at the validity date, any minimum booking amount and the terms before you decide." },
  { icon: Copy, title: "Copy the code", body: "If an offer has a coupon code, copy it with one tap and keep it ready for booking." },
  { icon: Ticket, title: "Book or ask us", body: "Use the offer's button, or message a Tripime expert to confirm price and availability." },
];

const FAQS = [
  {
    q: "How do I use a coupon code?",
    a: "Copy the code from the offer card and share it with the Tripime expert when you book or enquire. Only offers that show a code need one.",
  },
  {
    q: "Can I combine two offers?",
    a: "It depends on the offer. The terms on each offer say whether it can be combined. If it is not mentioned, ask us before you book.",
  },
  {
    q: "What happens when an offer expires?",
    a: "Expired offers are marked as ended and can no longer be used. The end date is on the card. If one has just ended, ask an expert whether a similar deal is available.",
  },
  {
    q: "How do bank offers work?",
    a: "Bank offers apply to the cards or accounts named on the offer, often with a minimum booking value. Check the terms on the offer for the details.",
  },
  {
    q: "Is the price final?",
    a: "Prices on packages are starting prices. A Tripime travel expert confirms the final price and availability before you pay anything.",
  },
];

export function HowOffersWork() {
  return <HowOffersWorkSection />;
}

export function HowOffersWorkSection({ content }: { content?: WebsiteOffersHowSection }) {
  const steps = content?.steps?.length ? content.steps : STEPS.map((step, i) => ({
    stepLabel: `Step ${i + 1}`,
    title: step.title,
    body: step.body,
  }));
  return (
    <section aria-labelledby="how-offers-title" className="mt-10">
      <h2 id="how-offers-title" className="text-lg font-bold text-ink sm:text-xl">
        {content?.title || "How offers work"}
      </h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ stepLabel, title, body }, i) => {
          const Icon = STEPS[i]?.icon ?? Ticket;
          return (
          <motion.li
            key={`${title}-${i}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="relative flex gap-3 sm:block"
          >
            {/* timeline connector: down the left on phones, across the top on wide screens */}
            {i < STEPS.length - 1 ? (
              <>
                <span aria-hidden className="absolute -bottom-5 left-[1.35rem] top-11 w-px bg-primary-200 sm:hidden" />
                {/* on wide screens the line draws itself in, step by step */}
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.55, delay: 0.25 + i * 0.25, ease: "easeInOut" }}
                  className="absolute -right-5 left-11 top-[1.35rem] hidden h-0.5 origin-left bg-primary-200 lg:block"
                />
              </>
            ) : null}
            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-primary-50 text-primary-700">
              <Icon className="size-5" aria-hidden />
              <span
                aria-hidden
                className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary-700 text-[11px] font-bold text-white ring-2 ring-canvas"
              >
                {i + 1}
              </span>
            </span>
            <div className="min-w-0 sm:mt-3">
              <p className="text-xs font-semibold text-ink-subtle">{stepLabel || `Step ${i + 1}`}</p>
              <h3 className="text-sm font-bold text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{body}</p>
            </div>
          </motion.li>
          );
        })}
      </ol>
      <p className="mt-6 flex items-start gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-800">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        {content?.trustNote ||
          "Nothing is charged online here. A Tripime expert confirms the final price and availability first."}
      </p>
    </section>
  );
}

export function OffersFaq() {
  return <OffersFaqSection />;
}

export function OffersFaqSection({ content }: { content?: WebsiteOffersFaqSection }) {
  const reduceMotion = !!useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const items = content?.items?.length
    ? content.items.map((item) => ({ q: item.question, a: item.answer }))
    : FAQS;
  return (
    <section aria-labelledby="offers-faq-title" className="mt-10">
      <h2 id="offers-faq-title" className="text-lg font-bold text-ink sm:text-xl">
        {content?.title || "Questions about offers"}
      </h2>
      <div className="mt-3 divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {items.map(({ q, a }, i) => {
          const isOpen = open === i;
          return (
            <div key={q}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`offers-faq-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
                >
                  {q}
                  <ChevronDown
                    className={cn("size-4 shrink-0 text-ink-muted transition-transform", isOpen && "rotate-180")}
                    aria-hidden
                  />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`offers-faq-${i}`}
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm text-ink-muted">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function OffersContactBand({ className }: { className?: string }) {
  return <OffersContactBandSection className={className} />;
}

export function OffersContactBandSection({
  className,
  content,
}: {
  className?: string;
  content?: WebsiteOffersContactBand;
}) {
  return (
    <section
      aria-label="Ask an expert about offers"
      className={cn(
        "relative isolate overflow-hidden rounded-3xl bg-primary-900 p-6 text-white shadow-elevated sm:p-9 lg:flex lg:items-center lg:justify-between lg:gap-6",
        className,
      )}
    >
      {/* decorative photo behind the brand overlay */}
      <Image
        src={content?.backgroundImageUrl || "/showcase/andaman.jpg"}
        alt=""
        fill
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="-z-20 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-primary-900/95 via-primary-900/80 to-primary-800/55" />
      <div>
        <h2 className="text-lg font-bold sm:text-xl">{content?.title || "Not sure which offer fits?"}</h2>
        <p className="mt-1 max-w-xl text-sm text-white/85">
          {content?.subtitle ||
            "Tell us where you want to go and when. A Tripime expert will share the best current price and any offer that applies."}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 lg:mt-0 lg:shrink-0">
        <a
          href={whatsappLink("Hi Tripime, which travel offers are live right now? I'd like help choosing one.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-dark px-5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MessageCircle className="size-4" aria-hidden />
          {content?.whatsappLabel || "WhatsApp us"}
        </a>
        <a
          href={telLink()}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 px-5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-95"
        >
          <Phone className="size-4" aria-hidden />
          {content?.callLabel || HELPLINE_DISPLAY}
        </a>
        <Link
          href="/packages"
          className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-95"
        >
          {content?.browsePackagesLabel || "Browse packages"}
        </Link>
      </div>
    </section>
  );
}

/** Used by the page so the content sections are never missing, even with no live offers. */
export function OffersContent({
  how,
  faq,
  contactBand,
}: {
  how?: WebsiteOffersHowSection;
  faq?: WebsiteOffersFaqSection;
  contactBand?: WebsiteOffersContactBand;
}) {
  return (
    <Container className="pb-10">
      <HowOffersWorkSection content={how} />
      <OffersFaqSection content={faq} />
      <OffersContactBandSection className="mt-10" content={contactBand} />
    </Container>
  );
}
