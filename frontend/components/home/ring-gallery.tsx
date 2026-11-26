"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./ring-gallery.module.css";

interface RingPhoto {
  title: string;
  id: string;
}

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=500&h=750&q=70&auto=format&fit=crop`;

const PHOTOS: RingPhoto[] = [
  { title: "Pragser Wildsee, Italy", id: "1501785888041-af3ef285b470" },
  { title: "Above the Clouds", id: "1506905925346-21bda4d32df4" },
  { title: "Queenstown, New Zealand", id: "1469521669194-babb45599def" },
  { title: "The Dolomites, Italy", id: "1508739773434-c26b3d09e071" },
  { title: "Phi Phi, Thailand", id: "1589394815804-964ed0be2eb5" },
  { title: "Railay Beach, Thailand", id: "1552465011-b4e21bf6e79a" },
  { title: "Tuscany at Sunset", id: "1518098268026-4e89f1a2cd8e" },
  { title: "Coastal Road Trip", id: "1531219432768-9f540ce91ef3" },
  { title: "Sierra Nevada, USA", id: "1491555103944-7c647fd857e6" },
  { title: "Ha Long Bay, Vietnam", id: "1528127269322-539801943592" },
  { title: "Annapurna, Nepal", id: "1589802829985-817e51171b92" },
  { title: "The Matterhorn", id: "1486870591958-9b9d0d1dda99" },
];

const COUNT = PHOTOS.length;
const WHEEL_THRESHOLD = 40;
const WHEEL_COOLDOWN_MS = 220;
const DRAG_STEP_PX = 70;
const START_STEP = Math.floor(COUNT / 2);
const AUTO_MS = 1000;
/** After a manual drag/click/arrow, wait this long before auto-rotate resumes. */
const AUTO_RESUME_MS = 3000;

const nowMs = () => Date.now();
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;

export function RingGallery() {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLElement | null>(null);
  // `step` counts rotations without wrapping, so the ring keeps turning the same way forever
  // instead of spinning back after the last photo. The visible photo is step mod COUNT.
  const stepRef = useRef(START_STEP);
  const dragged = useRef(false);
  const lastInteraction = useRef(0);
  const [step, setStep] = useState(START_STEP);
  const index = wrap(step);

  const go = (next: number) => {
    if (next === stepRef.current) return;
    lastInteraction.current = nowMs();
    stepRef.current = next;
    setStep(next);
  };

  // Auto-rotate: one photo every second.
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden || nowMs() - lastInteraction.current < AUTO_RESUME_MS) return;
      stepRef.current += 1;
      setStep(stepRef.current);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  // Jump to photo `i` by the shortest way round.
  const goTo = (i: number) => {
    const diff = wrap(i - wrap(stepRef.current) + Math.floor(COUNT / 2)) - Math.floor(COUNT / 2);
    go(stepRef.current + diff);
  };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    let acc = 0;
    let lockUntil = 0;
    let isDown = false;
    let startX = 0;
    let dragAcc = 0;

    // Sideways wheel / trackpad swipes rotate the ring. Vertical scrolling is never intercepted,
    // because the ring loops forever and would otherwise trap the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockUntil) return;
      acc += e.deltaX;
      if (Math.abs(acc) >= WHEEL_THRESHOLD) {
        go(stepRef.current + Math.sign(acc));
        acc = 0;
        lockUntil = now + WHEEL_COOLDOWN_MS;
      }
    };

    const onDown = (e: PointerEvent) => {
      isDown = true;
      dragged.current = false;
      startX = e.clientX;
      dragAcc = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDown) return;
      dragAcc += e.clientX - startX;
      startX = e.clientX;
      if (Math.abs(dragAcc) > 5) dragged.current = true;
      while (Math.abs(dragAcc) >= DRAG_STEP_PX) {
        // dragging left brings the next card round
        go(stepRef.current + (dragAcc < 0 ? 1 : -1));
        dragAcc -= Math.sign(dragAcc) * DRAG_STEP_PX;
      }
    };
    const onUp = () => {
      isDown = false;
    };

    panel.addEventListener("wheel", onWheel, { passive: false });
    panel.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      panel.removeEventListener("wheel", onWheel);
      panel.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(stepRef.current + 1);
    if (e.key === "ArrowLeft") go(stepRef.current - 1);
  };

  return (
    <section
      ref={panelRef}
      aria-label="Travel moments gallery"
      aria-roledescription="carousel"
      className={`${styles.panel} ${reduceMotion ? styles.reduced : ""}`}
      onKeyDown={onKeyDown}
    >
      <div className={styles.header}>
        <p className={styles.eyebrow}>Travel moments</p>
        <h2 className={styles.heading}>Moments from the road</h2>
        <p className={styles.hint}>Drag or tap a photo to rotate</p>
      </div>

      <div
        className={styles.ring}
        style={{ "--cards": COUNT, "--rotate": step / COUNT } as CSSProperties}
      >
        {PHOTOS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            data-title={p.title}
            aria-label={p.title}
            aria-current={i === index}
            tabIndex={i === index ? 0 : -1}
            className={styles.card}
            style={{ "--card-i": i } as CSSProperties}
            onClick={() => {
              if (!dragged.current) goTo(i);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- remote host isn't configured for next/image */}
            <img className={styles.img} src={photo(p.id)} alt="" loading="lazy" draggable={false} />
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <button type="button" onClick={() => go(step - 1)} aria-label="Previous photo">
          ◁
        </button>
        <span className={styles.count} aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")}
        </span>
        <button type="button" onClick={() => go(step + 1)} aria-label="Next photo">
          ▷
        </button>
      </div>
    </section>
  );
}
