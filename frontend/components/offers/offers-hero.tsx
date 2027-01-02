"use client";

import { ArrowDown, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/contact";
import type { WebsiteOffersHero } from "@/types";

export const DEFAULT_OFFER_BACKDROPS = ["/destinations/maldives.jpg", "/destinations/bali.jpg", "/destinations/dubai.jpg"];

export function offerBackdrops(content?: WebsiteOffersHero): string[] {
  const images = content?.backdropImages?.filter(Boolean) ?? [];
  return images.length > 0 ? images : DEFAULT_OFFER_BACKDROPS;
}

interface OffersHeroProps {
  liveCount: number;
  onBrowse: () => void;
  content?: WebsiteOffersHero;
}

/** Compact page header, so the deals themselves start near the top. */
export function OffersHero({ liveCount, onBrowse, content }: OffersHeroProps) {
  const photos = offerBackdrops(content).slice(0, 3);
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0 max-w-2xl">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-100/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-primary-800">
            <Sparkles className="size-3.5" aria-hidden />
            {content?.badge || "Offers Zone"}
          </p>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted" aria-live="polite">
            {liveCount > 0 ? (
              <>
                <span className="size-2 rounded-full bg-success-500" aria-hidden />
                {liveCount} live {liveCount === 1 ? "offer" : "offers"}
              </>
            ) : null}
          </p>
        </div>
        <h1 className="mt-3 text-balance text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          {content?.title || "Travel offers, all in one place"}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
          {content?.subtitle ||
            "Current deals on holidays, stays and more. See what's included, then book with a Tripime expert."}
        </p>
        <p className="mt-3 flex items-start gap-1.5 text-xs font-medium text-ink-muted">
          <ShieldCheck className="size-4 shrink-0 text-success-700" aria-hidden />
          {content?.trustNote || "Nothing is charged online here · Price confirmed by a travel expert"}
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-4 lg:items-end">
        <div className="hidden items-end -space-x-3 pr-1 lg:flex" aria-hidden>
          {photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${src}-${i}`}
              src={src}
              alt=""
              className={cn(
                "h-20 w-28 rounded-2xl border-[3px] border-white bg-primary-100 object-cover shadow-medium",
                i === 0 && "-rotate-6",
                i === 1 && "z-10 -translate-y-1.5",
                i === 2 && "rotate-6",
              )}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBrowse}
            className={buttonClasses({ size: "lg", className: "h-11 max-w-full grow bg-primary-700 px-3 hover:bg-primary-800 sm:grow-0 sm:px-5" })}
          >
            <span className="truncate">{content?.browseLabel || "Browse offers"}</span>
            <ArrowDown className="size-4 shrink-0" aria-hidden />
          </button>
          <a
            href={whatsappLink("Hi Tripime, which travel offers are live right now? I'd like help choosing one.")}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: "outline", size: "lg", className: "h-11 max-w-full grow px-3 sm:grow-0 sm:px-5" })}
          >
            <MessageCircle className="size-4 shrink-0 text-success-700" aria-hidden />
            <span className="truncate">{content?.whatsappLabel || "WhatsApp an expert"}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
