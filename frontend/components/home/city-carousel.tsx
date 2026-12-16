"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./city-carousel.module.css";

interface City {
  title: string;
  image: string;
}

/** Pexels photo (free licence). Each id was checked to load and to show the place named. */
const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

const CITIES: City[] = [
  { title: "Paris", image: pexels(1461974) },
  { title: "Spain", image: pexels(16643958) },
  { title: "Portugal", image: pexels(34930518) },
  { title: "Italy", image: pexels(532263) },
  { title: "Greece", image: pexels(16511635) },
  { title: "Croatia", image: pexels(30160278) },
  { title: "Munich", image: pexels(33361059) },
  { title: "Prague", image: pexels(29986005) },
  { title: "Poland", image: pexels(11789838) },
  { title: "Romania", image: pexels(18703670) },
  { title: "Georgia", image: pexels(17286332) },
  { title: "Armenia", image: pexels(34146317) },
  { title: "Sydney", image: pexels(2434267) },
];

const SPEED_WHEEL = 0.02;
const SPEED_DRAG = -0.1;
const AUTO_MS = 1000;
/** After a manual wheel/drag/click, wait this long before auto-rotate resumes. */
const AUTO_RESUME_MS = 3000;
const COUNT = CITIES.length;

const clamp = (p: number) => Math.max(0, Math.min(p, 100));
const activeOf = (p: number) => Math.floor((p / 100) * (COUNT - 1));
const zIndexOf = (index: number, active: number) =>
  index === active ? COUNT : COUNT - Math.abs(active - index);

export function CityCarousel() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cursorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progress = useRef(50);
  const dragged = useRef(false);
  /** Last manual wheel/drag/click, so auto-rotate steps aside while the visitor is steering. */
  const lastInteraction = useRef(0);
  const [active, setActive] = useState(() => activeOf(50));
  const [cursorOn, setCursorOn] = useState(false);

  const update = (next: number) => {
    lastInteraction.current = Date.now();
    progress.current = clamp(next);
    setActive(activeOf(progress.current));
  };

  // Auto-rotate: move to the next city every second, looping back to the first after the last.
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden || Date.now() - lastInteraction.current < AUTO_RESUME_MS) return;
      const next = (activeOf(progress.current) + 1) % COUNT;
      // aim at the middle of the next card's slot so rounding can never land on a neighbour
      progress.current = clamp(((next + 0.5) / (COUNT - 1)) * 100);
      setActive(next);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let isDown = false;
    let startX = 0;
    let moved = 0;

    const set = (next: number) => {
      lastInteraction.current = Date.now();
      progress.current = clamp(next);
      setActive(activeOf(progress.current));
    };

    // Spin on wheel, but hand scrolling back to the page once the carousel hits an end.
    const onWheel = (e: WheelEvent) => {
      const delta = e.deltaY * SPEED_WHEEL;
      const p = progress.current;
      if ((delta > 0 && p >= 100) || (delta < 0 && p <= 0)) return;
      e.preventDefault();
      set(p + delta);
    };

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const t = `translate(${e.clientX - rect.left}px, ${e.clientY - rect.top}px)`;
      cursorRefs.current.forEach((c) => c && (c.style.transform = t));
      if (!isDown) return;
      const x = e.clientX;
      moved += Math.abs(x - startX);
      set(progress.current + (x - startX) * SPEED_DRAG);
      startX = x;
      if (moved > 5) dragged.current = true;
    };
    const onDown = (e: PointerEvent) => {
      isDown = true;
      moved = 0;
      dragged.current = false;
      startX = e.clientX;
    };
    const onUp = () => {
      isDown = false;
    };

    section.addEventListener("wheel", onWheel, { passive: false });
    section.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      section.removeEventListener("wheel", onWheel);
      section.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="City breaks carousel"
      className={`${styles.section} ${reduceMotion ? styles.reduced : ""}`}
      onPointerEnter={() => setCursorOn(true)}
      onPointerLeave={() => setCursorOn(false)}
    >
      <div className={styles.header}>
        <p className={styles.eyebrow}>City breaks</p>
        <h2 className={styles.heading}>Cities worth the trip</h2>
        <p className={styles.hint}>Drag or scroll to explore</p>
      </div>

      <div className={styles.carousel}>
        {CITIES.map((city, i) => (
          <div
            key={city.title}
            role="button"
            tabIndex={0}
            aria-label={`Show ${city.title}`}
            aria-current={i === active}
            className={styles.item}
            style={
              {
                "--zIndex": zIndexOf(i, active),
                "--active": (i - active) / COUNT,
              } as CSSProperties
            }
            onClick={() => {
              if (dragged.current) return;
              update((i / COUNT) * 100 + 10);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                update((i / COUNT) * 100 + 10);
              }
            }}
          >
            <div className={styles.box}>
              <div className={styles.title}>{city.title}</div>
              <div className={styles.num}>{String(i + 1).padStart(2, "0")}</div>
              {/* eslint-disable-next-line @next/next/no-img-element -- remote host isn't configured for next/image */}
              <img className={styles.img} src={city.image} alt={city.title} loading="lazy" draggable={false} />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.layout} aria-hidden>
        <div className={styles.layoutBox}>
          Handpicked cities · curated stays
          <br />
          unforgettable journeys
          <br />
          with Tripime.
        </div>
      </div>

      {[styles.cursor, `${styles.cursor} ${styles.cursor2}`].map((cls, i) => (
        <div
          key={cls}
          aria-hidden
          ref={(el) => {
            cursorRefs.current[i] = el;
          }}
          className={`${cls} ${cursorOn ? styles.cursorVisible : ""}`}
        />
      ))}
    </section>
  );
}
