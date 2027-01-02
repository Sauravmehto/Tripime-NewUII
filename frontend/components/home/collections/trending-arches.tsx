import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import { TRENDING_ARCHES } from "@/lib/home/home-collections";
import { ScrollRail } from "./scroll-rail";

/** Border colours alternate light blue, light red, across the row. */
function archBorder(index: number): string {
  return index % 2 === 0 ? "border-primary-300 ring-primary-100" : "border-[#f4a8ad] ring-[#fdecec]";
}

/** "Top Trending Destinations": arch-framed photos with the name underneath. */
export function TrendingArches() {
  return (
    <section className="bg-white py-10 sm:py-14" aria-labelledby="trending-arches-title">
      <Container>
        <Reveal>
          <h2 id="trending-arches-title" className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Top Trending Destinations
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-base">
            Explore the hottest travel spots around the globe.
          </p>
        </Reveal>

        <Reveal className="mt-6 sm:mt-8" delayMs={80}>
          <ScrollRail label="Top trending destinations">
            {TRENDING_ARCHES.map((dest, index) => (
              <Link
                key={dest.id}
                href={dest.href}
                className="group w-[40vw] shrink-0 snap-start sm:w-[28vw] md:w-[22vw] lg:w-[calc((100%-5*1rem)/6)]"
              >
                <div
                  className={cn(
                    "relative aspect-[3/4] overflow-hidden rounded-t-full border-4 bg-neutral-100 shadow-medium ring-1 transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-elevated",
                    archBorder(index),
                  )}
                >
                  <Image
                    src={dest.image}
                    alt={dest.alt}
                    fill
                    sizes="(max-width: 640px) 40vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  {/* Price slides up on hover (always shown on touch screens, which have no hover). */}
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 to-transparent px-2 pb-2.5 pt-8 text-center text-[11px] font-semibold text-white transition duration-500 [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
                    From {dest.price}
                  </div>
                </div>
                <p className="mt-3 text-center text-sm font-semibold text-ink transition group-hover:text-primary-700 sm:text-base">
                  {dest.name}
                </p>
              </Link>
            ))}
          </ScrollRail>
        </Reveal>
      </Container>
    </section>
  );
}
