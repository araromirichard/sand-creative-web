"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroPlexus.module.scss";

/**
 * Animated "network / plexus" hero background: nodes drifting randomly with
 * lines drawn between nearby ones. Recoloured to the site theme
 * (ink + electric-blue on warm paper). Pure canvas, DPR-aware, pauses when
 * the tab is hidden or the hero scrolls out of view, and renders a single
 * static frame for `prefers-reduced-motion`.
 */

type Kind = "ink" | "accent" | "faint";
interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: Kind;
}

const LINK_DIST = 150;
const MAX_SPEED = 0.42;
const JITTER = 0.012;

function makeNodes(w: number, h: number): Node[] {
  const count = Math.round(Math.min(Math.max((w * h) / 5200, 90), 260));
  return Array.from({ length: count }, (_, i) => {
    const a = Math.random() * Math.PI * 2;
    const s = MAX_SPEED * (0.25 + Math.random() * 0.75);
    const roll = Math.random();
    const kind: Kind = roll < 0.55 ? "ink" : roll < 0.78 ? "faint" : "accent";
    const hub = i % 9 === 0;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      r: hub ? 3.4 + Math.random() * 2.6 : 1.3 + Math.random() * 1.9,
      kind: hub && kind === "faint" ? "ink" : kind,
    };
  });
}

export function HeroPlexus() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let nodes: Node[] = [];
    let raf = 0;
    let running = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = makeNodes(w, h);
      if (!running) draw(false);
    };

    const step = () => {
      for (const n of nodes) {
        n.vx += (Math.random() - 0.5) * JITTER;
        n.vy += (Math.random() - 0.5) * JITTER;
        const sp = Math.hypot(n.vx, n.vy);
        if (sp > MAX_SPEED) {
          n.vx = (n.vx / sp) * MAX_SPEED;
          n.vy = (n.vy / sp) * MAX_SPEED;
        }
        n.x += n.vx;
        n.y += n.vy;
        // wrap around the edges
        if (n.x < -20) n.x = w + 20;
        else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        else if (n.y > h + 20) n.y = -20;
      }
    };

    const draw = (animate: boolean) => {
      ctx.clearRect(0, 0, w, h);

      // links
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]!;
          const b = nodes[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist >= LINK_DIST) continue;
          const t = 1 - dist / LINK_DIST;
          const accented = a.kind === "accent" || b.kind === "accent";
          ctx.strokeStyle = accented
            ? `rgba(27, 58, 255, ${t * 0.22})`
            : `rgba(24, 23, 21, ${t * 0.16})`;
          ctx.lineWidth = accented ? 0.9 : 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // nodes — rendered as little glass beads: soft translucent body,
      // bright rim, offset specular highlight.
      for (const n of nodes) {
        const isAccent = n.kind === "accent";
        const base = isAccent ? [27, 58, 255] : [30, 28, 25];
        const [cr, cg, cb] = base;
        const R = n.r + 1.4;

        const body = ctx.createRadialGradient(
          n.x - n.r * 0.35,
          n.y - n.r * 0.35,
          n.r * 0.1,
          n.x,
          n.y,
          R,
        );
        const a0 = n.kind === "faint" ? 0.18 : isAccent ? 0.42 : 0.5;
        body.addColorStop(0, `rgba(255,255,255,${n.kind === "faint" ? 0.25 : 0.6})`);
        body.addColorStop(0.35, `rgba(${cr},${cg},${cb},${a0})`);
        body.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.beginPath();
        ctx.arc(n.x, n.y, R, 0, Math.PI * 2);
        ctx.fillStyle = body;
        ctx.fill();

        // glass rim
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = isAccent
          ? "rgba(120, 150, 255, 0.55)"
          : "rgba(255, 255, 255, 0.45)";
        ctx.stroke();

        // specular highlight
        if (n.kind !== "faint") {
          ctx.beginPath();
          ctx.arc(n.x - n.r * 0.4, n.y - n.r * 0.42, Math.max(0.6, n.r * 0.32), 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.fill();
        }
      }

      if (animate) {
        step();
        raf = requestAnimationFrame(() => draw(true));
      }
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(() => draw(true));
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const io = new IntersectionObserver(
      ([e]) => (e && e.isIntersecting ? start() : stop()),
      { threshold: 0 },
    );

    const ro = new ResizeObserver(resize);
    resize();
    ro.observe(wrap);
    io.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.plexus} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.plexus__canvas} />
    </div>
  );
}
