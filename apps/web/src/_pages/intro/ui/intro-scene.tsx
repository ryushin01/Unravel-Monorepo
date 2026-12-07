"use client";

import { useEffect, useRef } from "react";

// 인트로 배경: 별, 지구(캔버스 2D로 구에 지도를 입힌 것), 지진 점, 테두리 눈금.
// 지도 이미지는 저장소 안(`/intro/earth.webp`)에 있어 오프라인에서도 그려진다.

const TAU = Math.PI * 2;
const GLOBE_ROTATION_SPEED = 0.035; // 초당 회전(rad)

/** 같은 그림이 나오도록 씨앗이 있는 난수 */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Quake = { lon: number; lat: number; size: number; alpha: number };

function buildQuakes(land: (u: number, v: number) => boolean): Quake[] {
  const rand = seeded(7);
  const quakes: Quake[] = [];
  while (quakes.length < 260) {
    const u = rand();
    const v = 0.12 + rand() * 0.76;
    // 육지 근처에 몰리게 한다.
    if (!land(u, v) && rand() > 0.12) continue;
    quakes.push({
      lon: u * TAU,
      lat: (0.5 - v) * Math.PI,
      size: 1 + rand() * 1.4,
      alpha: 0.6 + rand() * 0.4,
    });
  }
  return quakes;
}

export function IntroScene({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rand = seeded(42);
    const stars = Array.from({ length: 170 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.1,
      a: 0.25 + rand() * 0.7,
      phase: rand() * TAU,
    }));
    const ticks = Array.from({ length: 46 }, () => {
      const cluster = rand() < 0.5 ? -1.0 : 2.3; // 위 오른쪽과 아래 왼쪽에 몰린다
      return {
        angle: cluster + (rand() - 0.5) * 1.5,
        length: 3 + rand() * 6,
        alpha: 0.3 + rand() * 0.5,
      };
    });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let radius = 0;
    let globe: {
      buffer: HTMLCanvasElement;
      lon: Float32Array;
      row: Int16Array;
      shade: Float32Array;
      rim: Float32Array;
      inside: Uint8Array;
      size: number;
    } | null = null;
    let texture: Uint8ClampedArray | null = null;
    const textureSize = { w: 1024, h: 512 };
    let quakes: Quake[] = [];
    let frame = 0;
    let disposed = false;

    function buildGlobe() {
      const size = Math.max(2, Math.round(radius * 2));
      const count = size * size;
      const lon = new Float32Array(count);
      const row = new Int16Array(count);
      const shade = new Float32Array(count);
      const rim = new Float32Array(count);
      const inside = new Uint8Array(count);
      // 빛은 왼쪽 위 앞에서 온다.
      const light = { x: -0.86, y: -0.12, z: 0.5 };
      for (let py = 0; py < size; py++) {
        for (let px = 0; px < size; px++) {
          const x = (px + 0.5 - size / 2) / (size / 2);
          const y = (py + 0.5 - size / 2) / (size / 2);
          const d = x * x + y * y;
          if (d > 1) continue;
          const z = Math.sqrt(1 - d);
          const i = py * size + px;
          inside[i] = 1;
          lon[i] = Math.atan2(x, z);
          row[i] = Math.min(
            textureSize.h - 1,
            Math.floor((Math.acos(-y) / Math.PI) * textureSize.h),
          );
          shade[i] = Math.max(0, x * light.x + y * light.y + z * light.z);
          rim[i] = (1 - z) ** 2.4;
        }
      }
      const buffer = document.createElement("canvas");
      buffer.width = size;
      buffer.height = size;
      globe = { buffer, lon, row, shade, rim, inside, size };
    }

    function resize() {
      if (!canvas || !ctx) return;
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      radius = Math.min(height * 0.235, width * 0.3);
      buildGlobe();
      draw(performance.now());
    }

    function draw(now: number) {
      if (!ctx || !globe) return;
      const time = reduce.matches ? 0 : now / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const twinkle = reduce.matches ? 1 : 0.65 + 0.35 * Math.sin(time * 0.8 + star.phase);
        ctx.fillStyle = `rgba(255,255,255,${(star.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x * width, star.y * height, star.r, 0, TAU);
        ctx.fill();
      }

      const cx = width / 2;
      const cy = height / 2;
      const rotation = time * GLOBE_ROTATION_SPEED + 0.5;

      if (texture) {
        const { buffer, lon, row, shade, rim, inside, size } = globe;
        const bctx = buffer.getContext("2d");
        if (bctx) {
          const image = bctx.createImageData(size, size);
          const out = image.data;
          for (let i = 0; i < inside.length; i++) {
            if (!inside[i]) continue;
            let u = ((lon[i] ?? 0) + rotation) / TAU;
            u -= Math.floor(u);
            const t = ((row[i] ?? 0) * textureSize.w + Math.floor(u * textureSize.w)) * 4;
            const lit = (shade[i] ?? 0) ** 2.4;
            const edge = rim[i] ?? 0;
            const o = i * 4;
            out[o] = Math.min(255, (texture[t] ?? 0) * 0.55 + 14 * lit + 20 * edge + 6);
            out[o + 1] = Math.min(255, (texture[t + 1] ?? 0) * 0.55 + 40 * lit + 28 * edge + 8);
            out[o + 2] = Math.min(255, (texture[t + 2] ?? 0) * 0.6 + 170 * lit + 50 * edge + 14);
            out[o + 3] = 215 + 40 * lit;
          }
          bctx.putImageData(image, 0, 0);
          ctx.drawImage(buffer, cx - radius, cy - radius, radius * 2, radius * 2);
        }

        // 지진 점(앞면만)
        for (const quake of quakes) {
          const l = quake.lon - rotation;
          const x = Math.cos(quake.lat) * Math.sin(l);
          const z = Math.cos(quake.lat) * Math.cos(l);
          if (z <= 0.02) continue;
          const y = -Math.sin(quake.lat);
          ctx.fillStyle = `rgba(255,255,255,${(quake.alpha * Math.min(1, z * 2.2)).toFixed(3)})`;
          ctx.fillRect(cx + x * radius, cy + y * radius, quake.size, quake.size);
        }
      }

      // 지구에 얇게 깐 경위선
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = "rgba(160,185,255,0.07)";
      ctx.lineWidth = 0.7;
      for (let k = -4; k <= 4; k++) {
        const y = Math.sin((k * Math.PI) / 10) * radius;
        const w = Math.cos((k * Math.PI) / 10) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy + y, w, w * 0.12, 0, 0, TAU);
        ctx.stroke();
      }
      for (let k = 0; k < 8; k++) {
        const l = rotation + (k * Math.PI) / 8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(Math.sin(l)) * radius, radius, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();

      // 테두리 눈금
      ctx.lineWidth = 1;
      for (const tick of ticks) {
        const inner = radius * 1.04;
        ctx.strokeStyle = `rgba(190,210,255,${tick.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tick.angle) * inner, cy + Math.sin(tick.angle) * inner);
        ctx.lineTo(
          cx + Math.cos(tick.angle) * (inner + tick.length),
          cy + Math.sin(tick.angle) * (inner + tick.length),
        );
        ctx.stroke();
      }
    }

    function loop(now: number) {
      if (disposed) return;
      draw(now);
      if (!reduce.matches) frame = requestAnimationFrame(loop);
    }

    const image = new Image();
    image.onload = () => {
      const probe = document.createElement("canvas");
      probe.width = textureSize.w;
      probe.height = textureSize.h;
      const pctx = probe.getContext("2d", { willReadFrequently: true });
      if (!pctx || disposed) return;
      pctx.drawImage(image, 0, 0, textureSize.w, textureSize.h);
      texture = pctx.getImageData(0, 0, textureSize.w, textureSize.h).data;
      const map = texture;
      quakes = buildQuakes((u, v) => {
        const i =
          (Math.floor(v * textureSize.h) * textureSize.w + Math.floor(u * textureSize.w)) * 4;
        return (map[i + 2] ?? 0) > 90;
      });
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    image.src = "/intro/earth.webp";

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    // 화면을 떠날 때 abort() 한 번으로 리스너를 뗀다(전에는 떼지 않아 화면을 떠난 뒤에도 남았다).
    const listeners = new AbortController();
    reduce.addEventListener(
      "change",
      () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(loop);
      },
      { signal: listeners.signal },
    );
    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} />;
}
