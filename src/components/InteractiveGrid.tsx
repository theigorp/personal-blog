import { useEffect, useRef } from "react";

/**
 * Calm engineering grid behind the home headline, drawn on one canvas.
 *
 * - A soft spotlight reveals part of the grid and eases smoothly toward the
 *   cursor (no overshoot); the lines drift a few px the opposite way.
 * - One gentle ripple ring on load and on click: it nudges the lines a little
 *   and brightens them faintly as it passes, then fades.
 * Respects prefers-reduced-motion (static grid) and pauses when off screen.
 */

const CELL = 32;
const SAMPLE = 14; // px between sampled points along each line
const MASK_RX = 460;
const MASK_RY = 320;
const RIPPLE_SPEED = 0.28; // px per ms
const RIPPLE_LIFE = 2600; // ms
const RIPPLE_WIDTH = 40;

type Ripple = { x: number; y: number; born: number; amp: number };

export function InteractiveGrid({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const lineColor = css.getPropertyValue("--ring").trim() || "#a0aec0";
    const accent = css.getPropertyValue("--highlight").trim() || "#4a5568";

    let w = 0;
    let h = 0;
    const resize = () => {
      const box = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.width;
      h = box.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rest = () => {
      const box = wrap.getBoundingClientRect();
      const heading = wrap.parentElement?.querySelector("h1")?.getBoundingClientRect();
      if (!heading) return { x: w * 0.35, y: h * 0.45 };
      return {
        x: heading.left - box.left + heading.width * 0.35,
        y: heading.top - box.top + heading.height * 0.5,
      };
    };

    const r0 = rest();
    const spot = { x: r0.x, y: r0.y };
    let target = { ...r0 };
    const ripples: Ripple[] = [];
    const start = performance.now();

    const addRipple = (x: number, y: number, amp: number, now: number) => {
      ripples.push({ x, y, born: now, amp });
      if (ripples.length > 3) ripples.shift();
    };

    // Ripple strength at a point: a smooth bump around the travelling ring.
    const ringAt = (px: number, py: number, now: number) => {
      let push = 0;
      let glow = 0;
      let ux = 0;
      let uy = 0;
      for (const r of ripples) {
        const age = now - r.born;
        const ex = px - r.x;
        const ey = py - r.y;
        const d = Math.sqrt(ex * ex + ey * ey) || 1;
        const off = d - age * RIPPLE_SPEED;
        if (off > RIPPLE_WIDTH * 3 || off < -RIPPLE_WIDTH * 3) continue;
        const life = 1 - age / RIPPLE_LIFE;
        const fade = life * life;
        const bump = Math.exp(-(off * off) / (2 * RIPPLE_WIDTH * RIPPLE_WIDTH));
        const f = r.amp * fade * bump;
        push += f;
        ux += (ex / d) * f;
        uy += (ey / d) * f;
        glow += fade * bump;
      }
      return { dx: ux, dy: uy, push, glow: Math.min(glow, 1) };
    };

    const parallax = () => ({
      x: -(spot.x / Math.max(w, 1) - 0.5) * 18,
      y: -(spot.y / Math.max(h, 1) - 0.5) * 12,
    });

    const strokeLines = (now: number, ox: number, oy: number, bent: boolean) => {
      ctx.beginPath();
      for (let x = ox; x <= w + CELL; x += CELL) {
        if (!bent) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          continue;
        }
        for (let y = -SAMPLE; y <= h + SAMPLE; y += SAMPLE) {
          const r = ringAt(x, y, now);
          if (y === -SAMPLE) ctx.moveTo(x + r.dx, y + r.dy);
          else ctx.lineTo(x + r.dx, y + r.dy);
        }
      }
      for (let y = oy; y <= h + CELL; y += CELL) {
        if (!bent) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          continue;
        }
        for (let x = -SAMPLE; x <= w + SAMPLE; x += SAMPLE) {
          const r = ringAt(x, y, now);
          if (x === -SAMPLE) ctx.moveTo(x + r.dx, y + r.dy);
          else ctx.lineTo(x + r.dx, y + r.dy);
        }
      }
    };

    const draw = (now: number) => {
      const intro = reduced ? 1 : Math.min((now - start - 150) / 1100, 1);
      ctx.clearRect(0, 0, w, h);
      if (intro <= 0) return;
      const ease = 1 - Math.pow(1 - intro, 3);
      const off = parallax();
      const ox = (((off.x % CELL) + CELL) % CELL) - CELL;
      const oy = (((off.y % CELL) + CELL) % CELL) - CELL;
      const bent = ripples.length > 0;

      // Grid lines.
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.4 * ease;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;
      strokeLines(now, ox, oy, bent);
      ctx.stroke();

      // Faint brightening of intersections as a ripple passes.
      if (bent) {
        ctx.fillStyle = accent;
        for (let x = ox; x <= w + CELL; x += CELL) {
          for (let y = oy; y <= h + CELL; y += CELL) {
            const r = ringAt(x, y, now);
            if (r.glow < 0.05) continue;
            ctx.globalAlpha = r.glow * 0.55 * ease;
            ctx.beginPath();
            ctx.arc(x + r.dx, y + r.dy, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Spotlight mask: only a soft patch stays visible.
      ctx.globalCompositeOperation = "destination-in";
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.scale(1, MASK_RY / MASK_RX);
      const mask = ctx.createRadialGradient(0, 0, 0, 0, 0, MASK_RX);
      mask.addColorStop(0, "rgba(0,0,0,1)");
      mask.addColorStop(0.35, "rgba(0,0,0,0.85)");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mask;
      ctx.fillRect(-MASK_RX, -MASK_RX, MASK_RX * 2, MASK_RX * 2);
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    };

    if (reduced) {
      draw(performance.now());
      const onResizeStatic = () => {
        resize();
        const r = rest();
        spot.x = r.x;
        spot.y = r.y;
        draw(performance.now());
      };
      window.addEventListener("resize", onResizeStatic);
      return () => window.removeEventListener("resize", onResizeStatic);
    }

    let frame = 0;
    let last = performance.now();
    let visible = true;
    let introRippled = false;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 40);
      last = now;
      // Smooth exponential ease toward the target (no bounce).
      const t = 1 - Math.exp(-dt / 420);
      spot.x += (target.x - spot.x) * t;
      spot.y += (target.y - spot.y) * t;

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (rp && now - rp.born > RIPPLE_LIFE) ripples.splice(i, 1);
      }

      if (!introRippled && now - start > 600) {
        introRippled = true;
        const r = rest();
        addRipple(r.x, r.y, 4, now);
      }

      draw(now);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);

    const local = (e: PointerEvent) => {
      const box = wrap.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const { x, y } = local(e);
      if (y < -80 || y > h + 80) {
        target = rest();
        return;
      }
      target = {
        x: Math.min(Math.max(x, 0), w),
        y: Math.min(Math.max(y, h * 0.25), h * 0.75),
      };
    };

    const onDown = (e: PointerEvent) => {
      const { x, y } = local(e);
      if (y < -40 || y > h + 40) return;
      addRipple(x, y, 5, performance.now());
    };

    const onLeave = () => {
      target = rest();
    };

    const onResize = () => {
      resize();
      target = rest();
      spot.x = target.x;
      spot.y = target.y;
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(wrap);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={`pointer-events-none absolute -z-10 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
