"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { buttonClasses } from "@/components/ui/button";
import { HELPLINE_DISPLAY, telLink, whatsappLink } from "@/lib/contact";
import type { WebsitePackagesFinalCta } from "@/types";

export function PackagesCta({ content }: { content?: WebsitePackagesFinalCta }) {
  const pathname = usePathname();

  // Already on /packages the link would go nowhere, so take the visitor back
  // to the top of the page instead.
  function handleExplore(e: MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/packages") return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <section className="border-t border-neutral-200 bg-ink py-10 text-white sm:py-12">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary-300">
                {content?.eyebrow || "Still deciding?"}
              </p>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
                {content?.title || "Talk it through with a Tripime expert"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {content?.subtitle ||
                  "Share budget, dates, and who's travelling — get an itinerary you can react to. No obligation. Packages are enquiry-based so pricing fits your group."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={telLink()}
                className={buttonClasses({
                  variant: "secondary",
                  size: "lg",
                  className: "bg-white text-ink hover:bg-neutral-100",
                })}
              >
                <Phone className="size-4" aria-hidden />
                {content?.callLabel || HELPLINE_DISPLAY}
              </a>
              <a
                href={whatsappLink("Hi Tripime, I'd like help planning a holiday package.")}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/30 bg-ink text-white hover:bg-neutral-800",
                })}
              >
                <MessageCircle className="size-4" aria-hidden />
                {content?.whatsappLabel || "WhatsApp"}
              </a>
              <Link
                href="/packages"
                onClick={handleExplore}
                className={buttonClasses({ variant: "accent", size: "lg" })}
              >
                {content?.exploreLabel || "Explore packages"}
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
