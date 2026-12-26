"use client";

import Image from "next/image";
import { useState } from "react";
import { formatINR } from "@/lib/visa/visa-flow";
import { type VisaProduct } from "@/lib/visa/visa-data";
import type { WebsiteVisaPageGrid } from "@/types";

export function VisaPopularGrid({
  items,
  labels,
}: {
  items: VisaProduct[];
  labels?: WebsiteVisaPageGrid;
}) {
  return (
    <section id={labels?.sectionId || "destinations"} className="bg-white pb-28 pt-5 sm:pt-6">
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-7 lg:px-10">
        <div className="grid gap-x-3 gap-y-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => <VisaGridCard key={item.id} item={item} labels={labels} />)}
        </div>
      </div>
    </section>
  );
}

function VisaGridCard({ item, labels }: { item: VisaProduct; labels?: WebsiteVisaPageGrid }) {
  const [imageSrc, setImageSrc] = useState(item.image);
  const fallback =
    "https://images.pexels.com/photos/3155666/pexels-photo-3155666.jpeg?auto=compress&cs=tinysrgb&w=900";

  return (
    <article className="min-w-0">
      <div className="overflow-hidden rounded-[22px] border border-neutral-200 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.12)]">
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={imageSrc}
            alt={`${item.country} visa`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
            className="object-cover"
            onError={() => {
              if (imageSrc !== fallback) setImageSrc(fallback);
            }}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
            <p className="mb-1 text-center text-[17px]">{item.flag}</p>
            <p className="text-center font-serif text-[13px] font-bold tracking-[0.04em] text-white">
              {item.country}
            </p>
            <div className="my-2 h-px bg-white/20" />
            <div className="grid grid-cols-3 gap-1 text-center text-[9px] uppercase tracking-wide text-white/70">
              <span>{labels?.typeHeader || "Type"}</span>
              <span>{labels?.validHeader || "Valid"}</span>
              <span>{labels?.feesHeader || "Fees"}</span>
            </div>
            <div className="mt-0.5 grid grid-cols-3 gap-1 text-center text-[11px] font-semibold uppercase text-white">
              <span>{item.typeLabel}</span>
              <span>{item.validLabel}</span>
              <span>{formatINR(item.feeAmount)}</span>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 px-1 text-[13px] text-ink-muted">
        {item.footerNote ? (
          item.footerNote
        ) : (
          <>
            <span className="text-ink-muted">{labels?.visaByPrefix || "Visa by"} </span>
            <span className="font-semibold text-ink">{item.visaByText.replace("Visa by ", "")}</span>
          </>
        )}
      </p>
    </article>
  );
}
