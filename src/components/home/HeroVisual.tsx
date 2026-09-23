"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroVisual.module.scss";

interface Orb { x: number; y: number; vx: number; vy: number; r: number; phase: number; pv: number; kind: "blue" | "cyan" | "violet" | "cobalt" }
interface Particle { x: number; y: number; a: number; av: number; size: number }

const PALETTE = {
  blue:   [27, 58, 255],
  cyan:   [0, 195, 255],
  violet: [110, 40, 255],
  cobalt: [30, 100, 240],
} as const;

type Kind = keyof typeof PALETTE;

function makeOrbs(sx: number, sy: number, sw: number, sh: number): Orb[] {
  const kinds: Kind[] = ["blue", "cyan", "violet", "cobalt", "blue", "cyan", "violet", "blue"];
  return kinds.map((kind, i) => ({
    x: sx + (0.1 + Math.random() * 0.8) * sw,
    y: sy + (0.1 + Math.random() * 0.8) * sh,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.28,
    r: sw * (0.18 + Math.random() * 0.22),
    phase: (i / kinds.length) * Math.PI * 2,
    pv: 0.3 + Math.random() * 0.5,
    kind,
  }));
}

function makeParticles(sx: number, sy: number, sw: number, sh: number): Particle[] {
  return Array.from({ length: 55 }, () => ({
    x: sx + Math.random() * sw,
    y: sy + Math.random() * sh,
    a: Math.random(),
    av: 0.008 + Math.random() * 0.018,
    size: 0.8 + Math.random() * 2.2,
  }));
}

export function HeroVisual() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, t = 0;
    let w = 0, h = 0, dpr = 1;
    let sx = 0, sy = 0, sw = 0, sh = 0;
    let orbs: Orb[] = [];
    let particles: Particle[] = [];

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
      sw = w * 0.74; sh = h * 0.76;
      sx = (w - sw) / 2; sy = h * 0.06;
      orbs = makeOrbs(sx, sy, sw, sh);
      particles = makeParticles(sx, sy, sw, sh);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // ── Room background ─────────────────────────────────────────────────
      ctx.fillStyle = "#060810";
      ctx.fillRect(0, 0, w, h);

      // Ambient blue bloom from the screen
      const bloom = ctx.createRadialGradient(w/2, sy + sh*0.5, 0, w/2, sy + sh*0.5, w*0.68);
      const bp = 0.85 + Math.sin(t * 0.4) * 0.1;
      bloom.addColorStop(0,   `rgba(27,58,255,${0.18 * bp})`);
      bloom.addColorStop(0.5, `rgba(27,58,255,${0.06 * bp})`);
      bloom.addColorStop(1,   "rgba(0,0,0,0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      // ── Screen panel ────────────────────────────────────────────────────
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();

      // Rich deep-blue base (not pure black)
      ctx.fillStyle = "#020520";
      ctx.fillRect(sx, sy, sw, sh);

      // Base colour wash — wide low-opacity fill so nothing is ever fully black
      const wash = ctx.createRadialGradient(sx+sw*0.5, sy+sh*0.4, 0, sx+sw*0.5, sy+sh*0.5, sw*0.75);
      wash.addColorStop(0, "rgba(20,40,140,0.4)");
      wash.addColorStop(1, "rgba(5,8,35,0.0)");
      ctx.fillStyle = wash;
      ctx.fillRect(sx, sy, sw, sh);

      // ── Orbs (screen content) — screen blend for light addition ─────────
      ctx.globalCompositeOperation = "screen";
      for (const orb of orbs) {
        const [r, g, b] = PALETTE[orb.kind];
        const pulse = 0.72 + Math.sin(t * orb.pv + orb.phase) * 0.22;
        const alpha = 0.62 * pulse;
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0,   `rgba(${r},${g},${b},${alpha})`);
        grad.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.5})`);
        grad.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      // ── Glowing particles ─────────────────────────────────────────────
      for (const p of particles) {
        const pa = 0.3 + Math.sin(p.a) * 0.5;
        if (pa < 0.05) continue;
        ctx.fillStyle = `rgba(160,210,255,${pa * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        // Soft halo on larger particles
        if (p.size > 1.6) {
          const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
          halo.addColorStop(0, `rgba(100,180,255,${pa * 0.2})`);
          halo.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ── Horizontal sweep line ─────────────────────────────────────────
      const sweepY = sy + ((t * 16) % (sh + 50)) - 25;
      const swG = ctx.createLinearGradient(0, sweepY - 18, 0, sweepY + 18);
      swG.addColorStop(0,   "rgba(80,160,255,0)");
      swG.addColorStop(0.5, "rgba(80,160,255,0.12)");
      swG.addColorStop(1,   "rgba(80,160,255,0)");
      ctx.fillStyle = swG;
      ctx.fillRect(sx, sy, sw, sh);

      // ── LED pixel grid ────────────────────────────────────────────────
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 0.6;
      const cols = 52, rows = 29;
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo(sx + c * sw/cols, sy);
        ctx.lineTo(sx + c * sw/cols, sy + sh);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + r * sh/rows);
        ctx.lineTo(sx + sw, sy + r * sh/rows);
        ctx.stroke();
      }

      // Inner edge vignette (darkens corners of the screen)
      const vig = ctx.createRadialGradient(sx+sw/2, sy+sh/2, sh*0.2, sx+sw/2, sy+sh/2, sw*0.7);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(sx, sy, sw, sh);

      ctx.restore(); // end screen clip

      // ── Screen bezel + glow edge ─────────────────────────────────────
      ctx.save();
      ctx.shadowColor = "rgba(27,58,255,0.8)";
      ctx.shadowBlur = 22;
      ctx.strokeStyle = "rgba(60,100,255,0.55)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx, sy, sw, sh);
      ctx.shadowBlur = 0;

      // Corner bracket markers
      const cl = Math.min(sw, sh) * 0.052;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(140,200,255,0.9)";
      ([
        [sx, sy, 1, 1], [sx+sw, sy, -1, 1],
        [sx, sy+sh, 1, -1], [sx+sw, sy+sh, -1, -1],
      ] as [number,number,number,number][]).forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx*cl, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy*cl);
        ctx.stroke();
      });
      ctx.restore();

      // ── Floor glow ────────────────────────────────────────────────────
      const floorTop = sy + sh;
      const refG = ctx.createLinearGradient(0, floorTop, 0, floorTop + h * 0.1);
      refG.addColorStop(0,   `rgba(27,58,255,${0.08 * bp})`);
      refG.addColorStop(0.5, `rgba(10,20,120,0.02)`);
      refG.addColorStop(1,   "rgba(6,8,16,0)");
      ctx.fillStyle = refG;
      ctx.fillRect(sx * 0.5, floorTop, sw * 1.5, h * 0.1);

      // ── Room corner vignette ──────────────────────────────────────────
      const rv = ctx.createRadialGradient(w/2, h/2, h*0.15, w/2, h/2, w*0.72);
      rv.addColorStop(0, "rgba(0,0,0,0)");
      rv.addColorStop(1, "rgba(0,0,0,0.7)");
      ctx.fillStyle = rv;
      ctx.fillRect(0, 0, w, h);

      // ── Advance simulation ────────────────────────────────────────────
      if (!reduced) {
        for (const orb of orbs) {
          orb.x += orb.vx; orb.y += orb.vy;
          if (orb.x < sx - orb.r*0.3) orb.vx =  Math.abs(orb.vx);
          if (orb.x > sx+sw+orb.r*0.3) orb.vx = -Math.abs(orb.vx);
          if (orb.y < sy - orb.r*0.3) orb.vy =  Math.abs(orb.vy);
          if (orb.y > sy+sh+orb.r*0.3) orb.vy = -Math.abs(orb.vy);
        }
        for (const p of particles) {
          p.a += p.av;
        }
        t += 0.018;
        raf = requestAnimationFrame(draw);
      }
    };

    const ro = new ResizeObserver(resize);
    resize(); ro.observe(wrap); draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <div ref={wrapRef} className={styles.visual} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.visual__canvas} />
      <div className={styles.visual__grain} />
    </div>
  );
}
