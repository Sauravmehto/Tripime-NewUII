"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./city-carousel.module.css";

interface City {
  title: string;
  image: string;
}

const CITIES: City[] = [
  {
    title: "Paris",
    image:
      "https://media.istockphoto.com/id/949299844/it/foto/vista-prospettica-dellesterno-delledificio-contemporaneo.jpg?s=612x612&w=0&k=20&c=_DR1aRHuTEV3EYBJo1ZXq1pF4SgwB9EVWQLaBj4sC5g=",
  },
  {
    title: "Warsaw",
    image:
      "https://media.istockphoto.com/id/1150545984/it/foto/palazzo-moderno-di-lusso-con-piscina.jpg?s=612x612&w=0&k=20&c=Pbrai_VGc9tUviMCF1UaBErdS1YGyIVWsD29jzMZwTY=",
  },
  {
    title: "Madrid",
    image:
      "https://media.istockphoto.com/id/1214351345/it/foto/guardando-direttamente-lo-skyline-del-quartiere-finanziario-nel-centro-di-londra-immagine-di.jpg?s=612x612&w=0&k=20&c=oNNbPzPvcQ-4RA6AeatNIxHQIafBiXmDRtUUY0Ska-I=",
  },
  {
    title: "Sydney",
    image:
      "https://media.istockphoto.com/id/904390980/it/foto/foto-di-architettura-contemporanea-astratta.jpg?s=612x612&w=0&k=20&c=_P4Wmx5nq5MeDuimpNklKCBlrLovmCyd9lfiMKeJZDs=",
  },
  {
    title: "Istanbul",
    image:
      "https://media.istockphoto.com/id/130408311/it/foto/piscina-allesterno-della-casa-moderna-al-crepuscolo.jpg?s=612x612&w=0&k=20&c=ZoVjx7uDjoHKmpM1ayW6UR1SQOoYh_xx-QMG_qeOYs0=",
  },
  {
    title: "Prague",
    image:
      "https://media.istockphoto.com/id/1299954175/it/foto/villa-cubica-moderna.jpg?s=612x612&w=0&k=20&c=DhGhb3c1E3DW_fbrWJ_R_Zh0Lbwu6syFeRLsKlZ9no8=",
  },
  {
    title: "Munich",
    image:
      "https://media.istockphoto.com/id/926689776/it/foto/vista-ad-angolo-basso-dei-grattacieli-di-new-york.jpg?s=612x612&w=0&k=20&c=DmEB0Ty7ZwDnBoU5SuA8FNevOp4G1UcECw5aS4vA9A8=",
  },
  {
    title: "Venice",
    image:
      "https://media.istockphoto.com/id/1191376167/it/foto/villa-dellisola.jpg?s=612x612&w=0&k=20&c=PKslWo4FdbjinohKQlK_oWL34jqAsnzMTdy2bxEAf-I=",
  },
  {
    title: "Oslo",
    image:
      "https://media.istockphoto.com/id/184316397/it/foto/londra-edifici-aziendali.jpg?s=612x612&w=0&k=20&c=XqrRxEPzFnwRFk7PQrCiu9-FPfCTPyMe5BKKaxYXCs8=",
  },
  {
    title: "London",
    image:
      "https://media.istockphoto.com/id/184619832/it/foto/distretto-finanziario-al-crepuscolo-londra.jpg?s=612x612&w=0&k=20&c=RAThrJOBY6vhlT6-kQpu9-9jLEzWToYfdw46S8B0Mu0=",
  },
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
