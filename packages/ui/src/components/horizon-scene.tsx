"use client";

import { type RefObject, useEffect, useRef } from "react";
import styles from "./horizon-scene.module.scss";

/**
 * 붉은 사건의 지평선 장면(캔버스 2D). Event Horizon의 연출을 따라
 * 붉은 먼지 입자, 가운데를 가로지르는 납작한 강착 원반, 빛나는 광자 고리, 별빛 번쩍임을 그린다.
 * WebGL 없이 그리며, 움직임 줄이기를 켜면 한 장만 그린다.
 */
export type HorizonPreset = {
  /** 고리 반지름(화면 짧은 변 기준 비율) */
  ring: number;
  /** 고리 밝기 0~1 */
  ringGlow: number;
  /** 원반 수평선 위치(화면 높이 비율) */
  horizon: number;
  /** 원반 두께(화면 높이 비율) */
  band: number;
  /** 수평선 아래를 채우는 붉은 면의 세기 0~1 */
  floor: number;
  /** 입자 속도 배율 */
  speed: number;
  /** 고리 위 별빛 번쩍임 0~1 */
  flare: number;
};

export const horizonPresets: HorizonPreset[] = [
  { ring: 0.36, ringGlow: 0.25, horizon: 0.58, band: 0.06, floor: 0.15, speed: 0.4, flare: 0 },
  { ring: 0.3, ringGlow: 0.45, horizon: 0.55, band: 0.08, floor: 0.55, speed: 0.6, flare: 0.1 },
  { ring: 0.33, ringGlow: 1, horizon: 0.6, band: 0.07, floor: 0.2, speed: 1, flare: 1 },
  { ring: 0.24, ringGlow: 0.7, horizon: 0.5, band: 0.05, floor: 0.35, speed: 1.4, flare: 0.4 },
  { ring: 0.42, ringGlow: 0.35, horizon: 0.62, band: 0.04, floor: 0.75, speed: 0.8, flare: 0 },
  { ring: 0.5, ringGlow: 0.2, horizon: 0.66, band: 0.03, floor: 1, speed: 0.5, flare: 0 },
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

type Particle = {
  angle: number;
  radius: number;
  size: number;
  speed: number;
  hue: number;
  alpha: number;
  tilt: number;
};

function makeParticles(count: number, seed = 7): Particle[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: count }, () => ({
    angle: rand() * Math.PI * 2,
    radius: 0.15 + rand() ** 0.7 * 1.25,
    size: 0.4 + rand() ** 3 * 2.2,
    speed: 0.02 + rand() * 0.06,
    hue: rand() < 0.82 ? 8 + rand() * 16 : 30 + rand() * 20,
    alpha: 0.25 + rand() * 0.75,
    tilt: 0.25 + rand() * 0.75,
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
  density = 900,
  className,
}: HorizonSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const particles = makeParticles(density);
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
      const cx = width / 2 + pointer.x * 18;
      const horizonY = height * p.horizon + pointer.y * 10;
      const cy = horizonY - short * 0.04;
      const ringR = short * p.ring;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#050303";
      ctx.fillRect(0, 0, width, height);

      // 수평선 아래 붉은 면(원반을 비스듬히 본 모습)
      if (p.floor > 0.01) {
        const floor = ctx.createLinearGradient(0, horizonY, 0, height);
        floor.addColorStop(0, `rgba(214, 62, 30, ${0.55 * p.floor})`);
        floor.addColorStop(0.35, `rgba(150, 34, 16, ${0.45 * p.floor})`);
        floor.addColorStop(1, `rgba(40, 8, 4, ${0.3 * p.floor})`);
        ctx.fillStyle = floor;
        ctx.fillRect(0, horizonY, width, height - horizonY);
      }

      ctx.globalCompositeOperation = "lighter";

      // 먼지 입자: 원반 둘레를 납작한 타원으로 돈다.
      for (const particle of particles) {
        const angle = particle.angle + time * particle.speed * p.speed;
        const r = particle.radius * Math.max(width, height) * 0.62;
        const x = cx + Math.cos(angle) * r - pointer.x * particle.size * 6;
        const y = cy + Math.sin(angle) * r * particle.tilt * 0.62 - pointer.y * particle.size * 4;
        if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 2 + particle.angle * 13);
        ctx.fillStyle = `hsla(${particle.hue}, 100%, ${58 + particle.size * 8}%, ${particle.alpha * twinkle * 0.8})`;
        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 고리 뒤 붉은 안개
      const haze = ctx.createRadialGradient(cx, cy, ringR * 0.2, cx, cy, ringR * 1.6);
      haze.addColorStop(0, `rgba(160, 30, 14, ${0.22 * p.ringGlow})`);
      haze.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // 광자 고리
      ctx.save();
      ctx.shadowColor = "rgba(255, 60, 20, 0.95)";
      ctx.shadowBlur = 28 * p.ringGlow + 4;
      ctx.strokeStyle = `rgba(255, ${90 + 60 * p.ringGlow}, ${60 + 40 * p.ringGlow}, ${0.25 + 0.6 * p.ringGlow})`;
      ctx.lineWidth = 1.2 + 3.2 * p.ringGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 강착 원반: 화면을 가로지르는 납작한 붉은 띠
      const bandH = height * p.band;
      ctx.save();
      ctx.translate(cx, horizonY);
      ctx.scale(1, bandH / (width * 0.5));
      const disk = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.75);
      disk.addColorStop(0, "rgba(255, 120, 70, 0.95)");
      disk.addColorStop(0.18, "rgba(240, 70, 34, 0.85)");
      disk.addColorStop(0.55, "rgba(170, 30, 14, 0.55)");
      disk.addColorStop(1, "rgba(60, 8, 4, 0)");
      ctx.fillStyle = disk;
      ctx.beginPath();
      ctx.arc(0, 0, width * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 원반의 밝은 테두리 선
      const edge = ctx.createLinearGradient(0, 0, width, 0);
      edge.addColorStop(0, "rgba(255, 90, 50, 0)");
      edge.addColorStop(0.5, "rgba(255, 190, 150, 0.85)");
      edge.addColorStop(1, "rgba(255, 90, 50, 0)");
      ctx.fillStyle = edge;
      ctx.fillRect(0, horizonY - bandH * 0.5, width, 1);

      // 별빛 번쩍임(고리 왼쪽 위): 밝은 점과 가로로 번지는 빛줄기
      if (p.flare > 0.02) {
        const fx = cx - ringR * 0.6;
        const fy = cy - ringR * 0.58;
        const pulse = 0.85 + 0.15 * Math.sin(time * 1.7);
        const core = ctx.createRadialGradient(fx, fy, 0, fx, fy, short * 0.035);
        core.addColorStop(0, `rgba(255, 250, 245, ${p.flare * pulse})`);
        core.addColorStop(0.25, `rgba(255, 210, 190, ${0.55 * p.flare})`);
        core.addColorStop(1, "rgba(255, 120, 80, 0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(fx, fy, short * 0.035, 0, Math.PI * 2);
        ctx.fill();
        const streak = ctx.createLinearGradient(fx - short * 0.12, fy, fx + short * 0.12, fy);
        streak.addColorStop(0, "rgba(255, 140, 110, 0)");
        streak.addColorStop(0.5, `rgba(255, 235, 225, ${0.6 * p.flare * pulse})`);
        streak.addColorStop(1, "rgba(255, 140, 110, 0)");
        ctx.fillStyle = streak;
        ctx.fillRect(fx - short * 0.12, fy - 0.75, short * 0.24, 1.5);
      }

      // 가장자리 어둡게
      ctx.globalCompositeOperation = "source-over";
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        short * 0.3,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.75,
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.75)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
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
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, [density, position, positionRef]);

  return (
    <canvas ref={canvasRef} className={[styles.canvas, className].filter(Boolean).join(" ")} />
  );
}
