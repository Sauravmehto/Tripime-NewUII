"use client";

import { useEffect, useRef } from "react";
import { AIRPORTS, CITY_DOTS, LAND, ROUTES, type LngLat } from "@/lib/home/globe-data";

type Vec = [number, number, number];

const RAD = Math.PI / 180;
const CENTER_LNG = 92;
const CENTER_LAT = 14;

function toVec([lng, lat]: LngLat): Vec {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lng * RAD), Math.sin(lat * RAD), c * Math.cos(lng * RAD)];
}

/** Great-circle interpolation; `lift` raises the middle of the arc off the surface. */
function slerp(a: Vec, b: Vec, t: number, lift = 0): Vec {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const angle = Math.acos(dot);
  if (angle < 1e-6) return a;
  const s = Math.sin(angle);
  const p = Math.sin((1 - t) * angle) / s;
  const q = Math.sin(t * angle) / s;
  const h = 1 + lift * Math.sin(Math.PI * t);
  return [(a[0] * p + b[0] * q) * h, (a[1] * p + b[1] * q) * h, (a[2] * p + b[2] * q) * h];
}

/** Add points along long edges so coastlines follow the curve of the globe. */
function densify(ring: LngLat[]): Vec[] {
  return ring.flatMap((point, i) => {
    const a = toVec(point);
    const b = toVec(ring[(i + 1) % ring.length]);
    const span = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const steps = Math.max(1, Math.ceil(span / (3 * RAD)));
    return Array.from({ length: steps }, (_, k) => slerp(a, b, k / steps));
  });
}

const LAND_VECS = LAND.map(densify);

const GRATICULE: Vec[][] = [
  ...Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 41 }, (_, j) => toVec([i * 15 - 180, -80 + j * 4])),
  ),
  ...Array.from({ length: 9 }, (_, i) =>
    Array.from({ length: 91 }, (_, j) => toVec([j * 4 - 180, -60 + i * 15])),
  ),
];

/**
 * Decorative animated globe: a gentle sway around South Asia with flight routes, moving
 * planes and pulsing city dots. Plain 2D canvas, no libraries. Pauses when off screen and
 * draws a single still frame for visitors who prefer reduced motion.
 */
export function FlightGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    let frame = 0;
    let visible = true;

    function draw(time: number) {
      if (!ctx || !size) return;
      const seconds = time / 1000;
      const lng0 = (CENTER_LNG + (reduce ? 0 : Math.sin(seconds * 0.22) * 16)) * RAD;
      const lat0 = CENTER_LAT * RAD;
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.43;

      // Camera-space coordinates: x right, y up, z towards the viewer.
      const view = ([x, y, z]: Vec): Vec => {
        const x1 = x * Math.cos(lng0) - z * Math.sin(lng0);
        const z1 = x * Math.sin(lng0) + z * Math.cos(lng0);
        return [x1, y * Math.cos(lat0) - z1 * Math.sin(lat0), y * Math.sin(lat0) + z1 * Math.cos(lat0)];
      };
      const screen = ([x, y]: Vec): [number, number] => [cx + x * r, cy - y * r];
      // Points behind the globe are pinned to the rim so filled shapes stay closed.
      const clamp = (v: Vec): Vec => {
        if (v[2] >= 0) return v;
        const len = Math.hypot(v[0], v[1]) || 1;
        return [v[0] / len, v[1] / len, 0];
      };

      ctx.clearRect(0, 0, size, size);

      // Outer glow and ocean
      const glow = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.16);
      glow.addColorStop(0, "rgba(56,189,248,0.38)");
      glow.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      const ocean = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
      ocean.addColorStop(0, "#ffffff");
      ocean.addColorStop(1, "#d8f1fc");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = ocean;
      ctx.fill();
      ctx.strokeStyle = "#a9def5";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Grid lines (front half only)
      ctx.beginPath();
      for (const line of GRATICULE) {
        let drawing = false;
        for (const point of line) {
          const v = view(point);
          if (v[2] < 0) {
            drawing = false;
            continue;
          }
          const [x, y] = screen(v);
          if (drawing) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          drawing = true;
        }
      }
      ctx.strokeStyle = "rgba(125,200,235,0.35)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Land
      ctx.fillStyle = "#ade3f8";
      ctx.strokeStyle = "#72c6ea";
      ctx.lineWidth = 1;
      ctx.lineJoin = "round";
      for (const ring of LAND_VECS) {
        const points = ring.map(view);
        if (!points.some((v) => v[2] > 0)) continue;
        ctx.beginPath();
        points.forEach((v, i) => {
          const [x, y] = screen(clamp(v));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // City dots with a slow pulse
      CITY_DOTS.concat(Object.values(AIRPORTS)).forEach((city, i) => {
        const v = view(toVec(city));
        if (v[2] < 0.08) return;
        const [x, y] = screen(v);
        const pulse = reduce ? 0 : (seconds * 0.5 + i * 0.137) % 1;
        ctx.beginPath();
        ctx.arc(x, y, 2.5 + pulse * 7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(14,116,144,${0.22 * (1 - pulse)})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "#0b5e7c";
        ctx.fill();
      });

      // Routes and the planes travelling along them
      ROUTES.forEach((route, index) => {
        const a = toVec(AIRPORTS[route.from]);
        const b = toVec(AIRPORTS[route.to]);
        const at = (t: number) => view(slerp(a, b, t, 0.05));
        const trace = (from: number, to: number) => {
          ctx.beginPath();
          for (let i = 0; i <= 32; i++) {
            const [x, y] = screen(at(from + ((to - from) * i) / 32));
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };
        if (at(0.5)[2] < 0) return;

        ctx.lineCap = "round";
        ctx.strokeStyle = route.strong ? "rgba(249,115,22,0.55)" : "rgba(249,115,22,0.3)";
        ctx.lineWidth = route.strong ? 1.8 : 1.4;
        trace(0, 1);

        const t = reduce ? 0.6 : (seconds * 0.28 + index * 0.27) % 1;
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2.4;
        trace(Math.max(0, t - 0.25), t);
        const [x, y] = screen(at(t));
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#ea580c";
        ctx.fill();
      });

      // Airport codes
      ctx.font = `600 ${Math.max(10, size * 0.022)}px system-ui, sans-serif`;
      for (const [code, position] of Object.entries(AIRPORTS)) {
        const v = view(toVec(position));
        if (v[2] < 0.15) continue;
        const [x, y] = screen(v);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.strokeText(code, x + 7, y - 6);
        ctx.fillStyle = "#475569";
        ctx.fillText(code, x + 7, y - 6);
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      size = canvas.clientWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * ratio);
      canvas.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    }

    function loop(time: number) {
      draw(time);
      frame = requestAnimationFrame(loop);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !reduce) frame = requestAnimationFrame(loop);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(canvas);
    resize();
    sync();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none block aspect-square h-auto w-full" />;
}
