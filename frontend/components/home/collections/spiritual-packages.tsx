import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { SPIRITUAL_PACKAGES } from "@/lib/home/home-collections";
import { ScrollRail } from "./scroll-rail";

/** "Spiritual Packages": intro block on the left, pilgrimage cards on the right. */
export function SpiritualPackages() {
  return (
    <section
      className="relative isolate overflow-hidden bg-orange-50/70 py-7 sm:py-14"
      aria-labelledby="spiritual-title"
    >
      {/* Faint Om watermark pattern */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(circle,#c2410c_1.5px,transparent_1.5px)] [background-size:22px_22px]"
        aria-hidden
      />

      <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 sm:gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <Reveal className="flex items-center gap-3 sm:gap-4 lg:block">
          <div
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-orange-400 to-red-500 text-2xl text-white shadow-medium sm:size-16 sm:text-3xl lg:size-20 lg:text-4xl"
            aria-hidden
          >
            ॐ
          </div>
          <div>
            <h2 id="spiritual-title" className="text-[1.35rem] font-bold leading-tight tracking-tight text-ink sm:text-3xl lg:mt-4">
              Spiritual <br className="hidden lg:block" />
              Packages
            </h2>
            <p className="mt-1 hidden text-sm text-ink-muted sm:block lg:mt-2">
              Darshan, stays and transfers arranged so you can focus on the journey.
            </p>
            <Link
              href="/packages?q=Spiritual"
              className="mt-4 hidden min-h-11 items-center gap-2 rounded-full bg-linear-to-r from-orange-500 to-red-500 px-5 text-sm font-semibold text-white shadow-medium transition hover:shadow-elevated hover:brightness-110 lg:inline-flex"
            >
              View all packages <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <ScrollRail
            className="min-w-0"
            label="Spiritual packages"
            trackClassName="grid grid-flow-col auto-cols-[62%] gap-2.5 touch-pan-x overscroll-x-contain [-webkit-overflow-scrolling:touch] pl-1 pr-4 scroll-pl-1 sm:flex sm:gap-4 sm:pl-0.5 sm:pr-1 sm:scroll-pl-0"
          >
            {SPIRITUAL_PACKAGES.map((pkg) => (
              <article
                key={pkg.id + pkg.name}
                className="group w-auto shrink-0 snap-start rounded-xl border border-orange-100 bg-white p-1.5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-elevated sm:w-[42vw] sm:rounded-2xl sm:p-2 md:w-[30vw] lg:w-[calc((100%-3*1rem)/4)]"
              >
                <Link href={pkg.href} className="block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-neutral-100 sm:aspect-[16/11] sm:rounded-xl">
                    <Image
                      src={pkg.image}
                      alt={pkg.alt}
                      fill
                      sizes="(max-width: 640px) 68vw, (max-width: 1024px) 40vw, 22vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur sm:left-2 sm:top-2 sm:px-2 sm:py-1 sm:text-[11px]">
                      <Clock className="size-3" aria-hidden />
                      {pkg.duration}
                    </span>
                  </div>
                  <div className="px-1 pb-1 pt-2.5 sm:px-1.5 sm:pb-1.5 sm:pt-3">
                    <h3 className="truncate text-[15px] font-bold text-ink sm:text-base">{pkg.name}</h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      From <span className="font-semibold text-ink">{pkg.price}</span>
                    </p>
                    <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-primary-600 group-hover:text-primary-800 sm:mt-3 sm:text-xs">
                      Book now
                      <ArrowRight className="size-3.5 transition group-hover:translate-x-1" aria-hidden />
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </ScrollRail>
          <Link
            href="/packages?q=Spiritual"
            className="mt-3.5 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-orange-500 to-red-500 px-4 text-[13px] font-semibold text-white shadow-medium sm:mt-4 sm:min-h-11 sm:px-5 sm:text-sm lg:hidden"
          >
            View all packages <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
