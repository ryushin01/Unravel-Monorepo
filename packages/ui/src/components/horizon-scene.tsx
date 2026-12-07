"use client";

import { type RefObject, useEffect, useRef } from "react";
import { cx } from "../lib/cx";
import styles from "./horizon-scene.module.scss";

/**
 * 사건의 지평선 장면(캔버스 2D). Event Horizon의 연출을 따라
 * 검은 우주의 점별과 흐린 보케, 수평선에서 아래로 펼쳐지는 구리빛 강착 원반(결 무늬와 밝은 테두리),
 * 어둡고 가는 광자 고리, 별빛 번쩍임을 그린다. WebGL 없이 그리며, 움직임 줄이기를 켜면 한 장만 그린다.
 */
export type HorizonPreset = {
  /** 고리 반지름(화면 짧은 변 기준 비율) */
  ring: number;
  /** 고리 밝기 0~1 */
  ringGlow: number;
  /** 원반 수평선 위치(화면 높이 비율) */
  horizon: number;
  /** 수평선 위 대기 빛의 두께(화면 높이 비율) */
  band: number;
  /** 수평선 아래 구리빛 면의 세기 0~1 */
  floor: number;
  /** 입자 속도 배율 */
  speed: number;
  /** 고리 위 별빛 번쩍임 0~1 */
  flare: number;
};

/** 9장: 0 문 앞 · 1 끌림 · 2 휘어짐 · 3 광자 고리 · 4 낙하 · 5 얽힘 · 6 시간 지연 · 7 특이점 · 8 남은 것 */
export const horizonPresets: HorizonPreset[] = [
  { ring: 0.36, ringGlow: 0.2, horizon: 0.56, band: 0.03, floor: 0.2, speed: 0.4, flare: 0 },
  { ring: 0.33, ringGlow: 0.3, horizon: 0.55, band: 0.035, floor: 0.35, speed: 0.5, flare: 0.05 },
  { ring: 0.3, ringGlow: 0.4, horizon: 0.54, band: 0.04, floor: 0.5, speed: 0.6, flare: 0.1 },
  { ring: 0.3, ringGlow: 0.95, horizon: 0.53, band: 0.04, floor: 0.45, speed: 0.9, flare: 1 },
  { ring: 0.26, ringGlow: 0.6, horizon: 0.5, band: 0.05, floor: 0.6, speed: 1.3, flare: 0.4 },
  { ring: 0.22, ringGlow: 0.5, horizon: 0.5, band: 0.05, floor: 0.7, speed: 1.5, flare: 0.2 },
  { ring: 0.37, ringGlow: 0.18, horizon: 0.56, band: 0.035, floor: 0.9, speed: 0.6, flare: 0 },
  { ring: 0.46, ringGlow: 0.2, horizon: 0.6, band: 0.03, floor: 1, speed: 0.5, flare: 0 },
  { ring: 0.3, ringGlow: 0.1, horizon: 0.66, band: 0.02, floor: 0.5, speed: 0.3, flare: 0 },
];

function mix(a: HorizonPreset, b: HorizonPreset, t: number): HorizonPreset {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    ring: l(a.ring, b.ring),
    ringGlow: l(a.ringGlow, b.ringGlow),
    horizon: l(a.horizon, b.horizon),
    band: l(a.band, b.band),
    floor: l(a.floor, b.floor),
    speed: l(a.speed, b.speed),
    flare: l(a.flare, b.flare),
  };
}

/** 소수 장 번호(예: 1.4)를 앞뒤 장면 사이 값으로 바꾼다. */
export function presetAt(
  position: number,
  presets: HorizonPreset[] = horizonPresets,
): HorizonPreset {
  const last = presets.length - 1;
  const clamped = Math.min(Math.max(position, 0), last);
  const index = Math.floor(clamped);
  const from = presets[index] ?? presets[0];
  const to = presets[Math.min(index + 1, last)] ?? from;
  if (!from || !to) throw new Error("장면 설정이 없습니다.");
  const t = clamped - index;
  // 부드럽게 이어지도록 smoothstep
  return mix(from, to, t * t * (3 - 2 * t));
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Star = {
  x: number;
  y: number;
  size: number;
  alpha: number;
  tone: 0 | 1 | 2;
  phase: number;
  depth: number;
  bright: boolean;
};

const STAR_TONES: [number, number, number][] = [
  [255, 228, 220], // 분홍빛 흰색
  [255, 150, 100], // 주황
  [218, 170, 255], // 연보라
];

function makeStars(count: number, seed = 7): Star[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => {
    const pick = rand();
    return {
      x: rand(),
      y: rand(),
      size: 1 + rand() ** 3 * 1.6,
      alpha: 0.35 + rand() * 0.65,
      tone: pick < 0.62 ? 0 : pick < 0.9 ? 1 : 2,
      phase: rand() * Math.PI * 2,
      depth: 0.2 + rand() * 0.8,
      bright: rand() < 0.04,
    };
  });
}

type Bokeh = { x: number; y: number; r: number; alpha: number; depth: number; warm: boolean };

function makeBokeh(count: number, seed = 31): Bokeh[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    r: 5 + rand() ** 2 * 20,
    alpha: 0.03 + rand() * 0.07,
    depth: 0.4 + rand() * 0.8,
    warm: rand() < 0.7,
  }));
}

type Streak = { t: number; x: number; len: number; alpha: number; speed: number };

/** 원반 결 무늬: 수평선 가까이는 촘촘하고 아래로 갈수록 성기다(원근). */
function makeStreaks(count: number, seed = 99): Streak[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    t: rand() ** 1.9,
    x: rand(),
    len: 0.12 + rand() * 0.5,
    alpha: 0.03 + rand() * 0.09,
    speed: 0.004 + rand() * 0.012,
  }));
}

export type HorizonSceneProps = {
  /** 장 위치를 담은 ref(스크롤에 따라 바뀜). 없으면 position을 쓴다. */
  positionRef?: RefObject<number>;
  position?: number;
  /** 입자 수 */
  density?: number;
  className?: string;
};

export function HorizonScene({
  positionRef,
  position = 0,
  density = 1400,
  className,
}: HorizonSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = makeStars(density);
    const bokeh = makeBokeh(Math.max(8, Math.round(density / 30)));
    const streaks = makeStreaks(Math.round(density / 8));
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let last = performance.now();
    let current = presetAt(positionRef?.current ?? position);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (p: HorizonPreset) => {
      const short = Math.min(width, height);
      const cx = width / 2 + pointer.x * 14;
      const horizonY = height * p.horizon + pointer.y * 8;
      const cy = horizonY;
      const ringR = short * p.ring;
      const surface = 0.25 + 0.75 * p.floor;
      const bulge = height * 0.014;
      const edgeEnd = horizonY + bulge * 0.5;
      const edgeCtrl = horizonY - bulge * 2;

      // 하늘: 위는 거의 검정, 수평선 쪽으로 갈수록 붉은 갈색.
      ctx.globalCompositeOperation = "source-over";
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#060203");
      sky.addColorStop(0.65, "#0e0504");
      sky.addColorStop(1, "#1b0a07");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 흐린 보케
      for (const b of bokeh) {
        const x = b.x * width - pointer.x * b.depth * 14;
        const y = b.y * height - pointer.y * b.depth * 9;
        const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
        const c = b.warm ? "255, 120, 90" : "200, 150, 255";
        g.addColorStop(0, `rgba(${c}, ${b.alpha})`);
        g.addColorStop(1, `rgba(${c}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2);
      }

      // 수평선 위 대기 빛(납작한 타원)
      ctx.save();
      ctx.translate(cx, horizonY);
      ctx.scale(1, Math.max(p.band * height, 4) / (width * 0.5));
      const atmo = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.62);
      atmo.addColorStop(0, `rgba(230, 110, 55, ${0.4 * surface})`);
      atmo.addColorStop(0.5, `rgba(150, 50, 24, ${0.22 * surface})`);
      atmo.addColorStop(1, "rgba(60, 12, 6, 0)");
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(0, 0, width * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 광자 고리 뒤 안개
      const haze = ctx.createRadialGradient(cx, cy, ringR * 0.6, cx, cy, ringR * 1.45);
      haze.addColorStop(0, `rgba(120, 24, 12, ${0.1 * p.ringGlow})`);
      haze.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, horizonY);

      // 구리빛 강착 원반: 수평선에서 아래로 펼쳐진 면
      const below = height - horizonY;
      const copper = ctx.createLinearGradient(0, horizonY - bulge, 0, height);
      copper.addColorStop(0, `rgba(226, 118, 56, ${0.95 * surface})`);
      copper.addColorStop(0.035, `rgba(176, 66, 26, ${0.93 * surface})`);
      copper.addColorStop(0.16, `rgba(122, 28, 14, ${0.9 * surface})`);
      copper.addColorStop(0.5, `rgba(66, 12, 8, ${0.88 * surface})`);
      copper.addColorStop(1, `rgba(22, 5, 4, ${0.92 * surface})`);
      ctx.beginPath();
      ctx.moveTo(0, edgeEnd);
      ctx.quadraticCurveTo(width / 2, edgeCtrl, width, edgeEnd);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = copper;
      ctx.fill();

      // 결 무늬(원반이 도는 줄무늬)
      ctx.save();
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      for (const streak of streaks) {
        const y = horizonY + streak.t * below;
        const len = streak.len * width * (0.5 + streak.t);
        const drift = (streak.x + time * streak.speed * p.speed * (0.4 + streak.t)) % 1.3;
        const x = drift * width - len * 0.3;
        const g = ctx.createLinearGradient(x, 0, x + len, 0);
        const a = streak.alpha * surface * (1 - streak.t * 0.6);
        g.addColorStop(0, "rgba(255, 150, 80, 0)");
        g.addColorStop(0.5, `rgba(255, 160, 90, ${a})`);
        g.addColorStop(1, "rgba(255, 150, 80, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, len, 0.6 + streak.t * 1.4);
      }
      ctx.restore();

      // 원반의 밝은 테두리 선
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const edge = ctx.createLinearGradient(0, 0, width, 0);
      edge.addColorStop(0, "rgba(255, 170, 100, 0)");
      edge.addColorStop(0.25, `rgba(255, 190, 120, ${0.45 * surface})`);
      edge.addColorStop(0.5, `rgba(255, 226, 178, ${0.92 * surface})`);
      edge.addColorStop(0.75, `rgba(255, 190, 120, ${0.45 * surface})`);
      edge.addColorStop(1, "rgba(255, 170, 100, 0)");
      ctx.strokeStyle = edge;
      ctx.shadowColor = "rgba(255, 130, 60, 0.8)";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, edgeEnd);
      ctx.quadraticCurveTo(width / 2, edgeCtrl, width, edgeEnd);
      ctx.stroke();
      ctx.restore();

      // 점별: 수평선 아래에서는 원반에 묻혀 흐려진다.
      ctx.globalCompositeOperation = "lighter";
      for (const star of stars) {
        const x = (star.x * width + time * star.depth * 1.2 * p.speed) % width;
        const px = x - pointer.x * star.depth * 10;
        const py = star.y * height - pointer.y * star.depth * 6;
        const twinkle = 0.6 + 0.4 * Math.sin(time * 1.6 + star.phase);
        const dim = py > horizonY ? 0.5 : 1;
        const tone = STAR_TONES[star.tone] ?? STAR_TONES[0];
        if (!tone) continue;
        const [r, g, b] = tone;
        const alpha = star.alpha * twinkle * dim;
        if (star.bright) {
          const glow = ctx.createRadialGradient(px, py, 0, px, py, 5);
          glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
          glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = glow;
          ctx.fillRect(px - 5, py - 5, 10, 10);
        }
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fillRect(px, py, star.size, star.size);
      }

      // 광자 고리: 가늘고 어둡다. 아래쪽은 원반 위로 희미하게 비친다.
      ctx.save();
      ctx.shadowColor = "rgba(255, 70, 30, 0.85)";
      ctx.shadowBlur = 12 * p.ringGlow + 4;
      ctx.strokeStyle = `rgba(206, ${64 + 40 * p.ringGlow}, ${40 + 20 * p.ringGlow}, ${0.14 + 0.5 * p.ringGlow})`;
      ctx.lineWidth = 1 + 1.4 * p.ringGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 90, 50, ${0.03 + 0.07 * p.ringGlow})`;
      ctx.lineWidth = 8 + 10 * p.ringGlow;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * 1.015, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 별빛 번쩍임(고리 왼쪽 위): 밝은 점과 가로로 번지는 빛줄기
      if (p.flare > 0.02) {
        const fx = cx - ringR * 0.62;
        const fy = cy - ringR * 0.78;
        const pulse = 0.85 + 0.15 * Math.sin(time * 1.7);
        const core = ctx.createRadialGradient(fx, fy, 0, fx, fy, short * 0.03);
        core.addColorStop(0, `rgba(255, 250, 245, ${p.flare * pulse})`);
        core.addColorStop(0.25, `rgba(255, 210, 190, ${0.5 * p.flare})`);
        core.addColorStop(1, "rgba(255, 120, 80, 0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(fx, fy, short * 0.03, 0, Math.PI * 2);
        ctx.fill();
        const streak = ctx.createLinearGradient(fx - short * 0.1, fy, fx + short * 0.1, fy);
        streak.addColorStop(0, "rgba(255, 140, 110, 0)");
        streak.addColorStop(0.5, `rgba(255, 235, 225, ${0.55 * p.flare * pulse})`);
        streak.addColorStop(1, "rgba(255, 140, 110, 0)");
        ctx.fillStyle = streak;
        ctx.fillRect(fx - short * 0.1, fy - 0.5, short * 0.2, 1);
      }

      // 가장자리와 위쪽 어둡게
      ctx.globalCompositeOperation = "source-over";
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        short * 0.4,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.78,
      );
      vignette.addColorStop(0, "rgba(4,1,1,0)");
      vignette.addColorStop(1, "rgba(4,1,1,0.82)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
      const top = ctx.createLinearGradient(0, 0, 0, height * 0.22);
      top.addColorStop(0, "rgba(4,1,1,0.7)");
      top.addColorStop(1, "rgba(4,1,1,0)");
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, width, height * 0.22);
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const target = presetAt(positionRef?.current ?? position);
      current = mix(current, target, Math.min(1, dt * 4));
      draw(current);
      frame = requestAnimationFrame(loop);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const start = () => {
      cancelAnimationFrame(frame);
      resize();
      if (reduce.matches || document.hidden) {
        draw(presetAt(positionRef?.current ?? position));
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(start);
    observer.observe(canvas);
    // 리스너 세 개에 같은 signal을 넘기면, 정리할 때 abort() 한 번으로 모두 떨어진다(하나씩 떼다 빠뜨릴 일이 없다).
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("pointermove", onPointer, { passive: true, signal });
    document.addEventListener("visibilitychange", start, { signal });
    reduce.addEventListener("change", start, { signal });
    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
    };
  }, [density, position, positionRef]);

  return <canvas ref={canvasRef} className={cx(styles.canvas, className)} />;
}
