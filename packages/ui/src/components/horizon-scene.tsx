// 유저 웹 첫 화면의 배경, "사건의 지평선" 장면입니다(캔버스 2D).
// Event Horizon의 연출을 따라 검은 우주의 점별과 흐린 보케, 수평선에서 아래로 펼쳐지는 구리빛 강착 원반(결 무늬와 밝은 테두리), 가는 광자 고리, 별빛 번쩍임을 그립니다.
// WebGL 없이 그리며, "움직임 줄이기"를 켜면 멈춘 그림 한 장만 그립니다.
"use client";

import { type RefObject, useEffect, useRef } from "react";
import { cx } from "../lib/cx";
import styles from "./horizon-scene.module.scss";

// 장면 하나의 설정값입니다. 장(章)마다 값이 다르고, 스크롤하면 앞뒤 장의 값 사이를 부드럽게 오갑니다.
export type HorizonPreset = {
  // 고리의 반지름입니다(화면의 짧은 변에 대한 비율).
  ring: number;
  // 고리의 밝기입니다(0~1).
  ringGlow: number;
  // 수평선의 높이입니다(화면 높이에 대한 비율).
  horizon: number;
  // 수평선 위 대기 빛의 두께입니다.
  band: number;
  // 수평선 아래 구리빛 면의 세기입니다(0~1).
  floor: number;
  // 입자가 흐르는 빠르기의 배율입니다.
  speed: number;
  // 고리 위 별빛 번쩍임의 세기입니다(0~1).
  flare: number;
};

// 9개 장의 설정입니다: 0 문 앞 · 1 끌림 · 2 휘어짐 · 3 광자 고리 · 4 낙하 · 5 얽힘 · 6 시간 지연 · 7 특이점 · 8 남은 것.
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

// 두 설정 사이의 값을 구합니다. t가 0이면 a, 1이면 b, 0.5면 딱 가운데입니다(선형 보간).
function mix(a: HorizonPreset, b: HorizonPreset, t: number): HorizonPreset {
  // 숫자 하나를 섞는 작은 함수입니다.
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

// 소수 장 번호(예: 1.4)를 앞뒤 장의 설정 사이 값으로 바꿉니다.
export function presetAt(
  position: number,
  presets: HorizonPreset[] = horizonPresets,
): HorizonPreset {
  const last = presets.length - 1;
  // 범위를 벗어난 값은 0과 마지막 장 사이로 막습니다.
  const clamped = Math.min(Math.max(position, 0), last);
  // 정수 부분이 "앞 장", 소수 부분이 "얼마나 넘어왔는지"입니다.
  const index = Math.floor(clamped);
  const from = presets[index] ?? presets[0];
  const to = presets[Math.min(index + 1, last)] ?? from;
  if (!from || !to) throw new Error("장면 설정이 없습니다.");
  const t = clamped - index;
  // smoothstep이라는 공식입니다. 처음과 끝에서 천천히, 가운데에서 빠르게 변해 장면이 부드럽게 이어집니다.
  return mix(from, to, t * t * (3 - 2 * t));
}

// 씨앗이 같으면 언제나 같은 순서의 수가 나오는 난수입니다. 새로 고쳐도 별 자리가 같습니다.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// 점별 하나입니다: 위치(0~1 비율), 크기, 밝기, 색 종류, 반짝임 시작 시점, 깊이(멀고 가까움), 밝은 별인지.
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

// 별의 색 세 가지입니다(빨강·초록·파랑 값).
const STAR_TONES: [number, number, number][] = [
  // 분홍빛 흰색
  [255, 228, 220],
  // 주황
  [255, 150, 100],
  // 연보라
  [218, 170, 255],
];

// 점별을 만듭니다.
function makeStars(count: number, seed = 7): Star[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => {
    const pick = rand();
    return {
      x: rand(),
      y: rand(),
      // 세제곱을 하면 작은 값이 훨씬 많아집니다. 대부분 작은 별이고 가끔 큰 별이 나옵니다.
      size: 1 + rand() ** 3 * 1.6,
      alpha: 0.35 + rand() * 0.65,
      // 62%는 분홍빛 흰색, 28%는 주황, 10%는 연보라입니다.
      tone: pick < 0.62 ? 0 : pick < 0.9 ? 1 : 2,
      phase: rand() * Math.PI * 2,
      depth: 0.2 + rand() * 0.8,
      // 4%만 번지는 빛이 있는 밝은 별입니다.
      bright: rand() < 0.04,
    };
  });
}

// 흐린 빛망울(보케) 하나입니다.
type Bokeh = { x: number; y: number; r: number; alpha: number; depth: number; warm: boolean };

// 보케를 만듭니다. 70%는 따뜻한 색입니다.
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

// 원반의 결 무늬 한 줄입니다: 세로 위치, 가로 위치, 길이, 밝기, 흐르는 빠르기.
type Streak = { t: number; x: number; len: number; alpha: number; speed: number };

// 결 무늬를 만듭니다. 수평선 가까이는 촘촘하고 아래로 갈수록 성깁니다(원근감).
function makeStreaks(count: number, seed = 99): Streak[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    // 거듭제곱으로 0에 가까운 값(수평선 근처)이 더 많이 나오게 합니다.
    t: rand() ** 1.9,
    x: rand(),
    len: 0.12 + rand() * 0.5,
    alpha: 0.03 + rand() * 0.09,
    speed: 0.004 + rand() * 0.012,
  }));
}

// 받는 값입니다.
export type HorizonSceneProps = {
  // 장 위치를 담은 ref입니다(스크롤에 따라 바뀜). ref로 받으면 값이 바뀌어도 이 컴포넌트를 다시 그리지 않고, 그리기 반복이 매 장면 최신 값을 읽습니다.
  positionRef?: RefObject<number>;
  // ref가 없을 때 쓰는 고정 위치입니다(Storybook 등).
  position?: number;
  // 입자 수입니다.
  density?: number;
  className?: string;
};

export function HorizonScene({
  positionRef,
  position = 0,
  density = 1400,
  className,
}: HorizonSceneProps) {
  // 캔버스 요소를 가리키는 ref입니다.
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 화면이 뜬 뒤 브라우저에서만 실행됩니다.
  useEffect(() => {
    const canvas = canvasRef.current;
    // 2D 그리기 도구를 얻습니다. 얻지 못하면 아무것도 하지 않습니다.
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    // 운영체제의 "움직임 줄이기" 설정입니다.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // 별·보케·결 무늬를 한 번만 만들어 둡니다.
    const stars = makeStars(density);
    const bokeh = makeBokeh(Math.max(8, Math.round(density / 30)));
    const streaks = makeStreaks(Math.round(density / 8));
    // 마우스 위치입니다. tx·ty는 목표 위치, x·y는 그쪽으로 천천히 따라가는 지금 위치입니다.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    // 그리는 동안 바뀌는 값입니다. 화면에 보이는 상태가 아니라서 일반 변수로 둡니다.
    let width = 0;
    let height = 0;
    let frame = 0;
    let time = 0;
    let last = performance.now();
    // 지금 그리고 있는 설정입니다. 목표 설정을 천천히 따라갑니다.
    let current = presetAt(positionRef?.current ?? position);

    // 캔버스 크기를 화면에 맞춥니다.
    const resize = () => {
      // 고해상도 화면에서 흐려지지 않게 화소를 늘리되 2배까지만 합니다.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // 좌표는 CSS 픽셀 기준으로 쓰도록 배율을 맞춥니다.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // 한 장면을 그립니다. p는 지금 설정입니다.
    const draw = (p: HorizonPreset) => {
      // 화면의 짧은 변입니다. 크기의 기준으로 씁니다.
      const short = Math.min(width, height);
      // 중심은 마우스를 조금 따라 움직입니다(살짝 입체감이 납니다).
      const cx = width / 2 + pointer.x * 14;
      const horizonY = height * p.horizon + pointer.y * 8;
      const cy = horizonY;
      const ringR = short * p.ring;
      // 원반 면의 세기입니다(최소 0.25).
      const surface = 0.25 + 0.75 * p.floor;
      // 수평선이 가운데가 살짝 솟은 곡선이 되게 하는 값입니다.
      const bulge = height * 0.014;
      const edgeEnd = horizonY + bulge * 0.5;
      const edgeCtrl = horizonY - bulge * 2;

      // 하늘을 칠합니다. 위는 거의 검정, 수평선 쪽으로 갈수록 붉은 갈색입니다.
      ctx.globalCompositeOperation = "source-over";
      // 위에서 아래로 색이 변하는 그러데이션을 만듭니다.
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#060203");
      sky.addColorStop(0.65, "#0e0504");
      sky.addColorStop(1, "#1b0a07");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 흐린 보케를 그립니다. 가운데가 진하고 가장자리로 갈수록 투명한 원입니다.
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

      // 수평선 위의 대기 빛입니다. 원을 그리고 세로로 납작하게 눌러 타원으로 만듭니다.
      // save()와 restore() 사이의 변형(이동·늘이기)은 밖에 영향을 주지 않습니다.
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

      // 광자 고리 뒤의 옅은 안개입니다.
      const haze = ctx.createRadialGradient(cx, cy, ringR * 0.6, cx, cy, ringR * 1.45);
      haze.addColorStop(0, `rgba(120, 24, 12, ${0.1 * p.ringGlow})`);
      haze.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, horizonY);

      // 구리빛 강착 원반입니다. 수평선에서 화면 아래까지 펼쳐진 면입니다.
      const below = height - horizonY;
      const copper = ctx.createLinearGradient(0, horizonY - bulge, 0, height);
      copper.addColorStop(0, `rgba(226, 118, 56, ${0.95 * surface})`);
      copper.addColorStop(0.035, `rgba(176, 66, 26, ${0.93 * surface})`);
      copper.addColorStop(0.16, `rgba(122, 28, 14, ${0.9 * surface})`);
      copper.addColorStop(0.5, `rgba(66, 12, 8, ${0.88 * surface})`);
      copper.addColorStop(1, `rgba(22, 5, 4, ${0.92 * surface})`);
      // 위쪽이 곡선(수평선)인 도형을 그려 채웁니다. quadraticCurveTo는 조절점 하나로 그리는 곡선입니다.
      ctx.beginPath();
      ctx.moveTo(0, edgeEnd);
      ctx.quadraticCurveTo(width / 2, edgeCtrl, width, edgeEnd);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = copper;
      ctx.fill();

      // 결 무늬(원반이 도는 줄무늬)를 그립니다. clip()으로 방금 그린 원반 안에만 그려지게 합니다.
      ctx.save();
      ctx.clip();
      // "lighter"는 색을 더해 밝게 만드는 합성 방식입니다. 빛이 겹칠수록 밝아집니다.
      ctx.globalCompositeOperation = "lighter";
      for (const streak of streaks) {
        // 아래로 갈수록(가까울수록) 길고 굵게 그립니다.
        const y = horizonY + streak.t * below;
        const len = streak.len * width * (0.5 + streak.t);
        // 시간에 따라 오른쪽으로 흐르고, 화면 밖으로 나가면 다시 왼쪽에서 들어옵니다.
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

      // 원반의 밝은 테두리 선입니다. 가운데가 가장 밝고 양 끝은 투명합니다.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const edge = ctx.createLinearGradient(0, 0, width, 0);
      edge.addColorStop(0, "rgba(255, 170, 100, 0)");
      edge.addColorStop(0.25, `rgba(255, 190, 120, ${0.45 * surface})`);
      edge.addColorStop(0.5, `rgba(255, 226, 178, ${0.92 * surface})`);
      edge.addColorStop(0.75, `rgba(255, 190, 120, ${0.45 * surface})`);
      edge.addColorStop(1, "rgba(255, 170, 100, 0)");
      ctx.strokeStyle = edge;
      // shadowBlur로 선 주위에 빛이 번지게 합니다.
      ctx.shadowColor = "rgba(255, 130, 60, 0.8)";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, edgeEnd);
      ctx.quadraticCurveTo(width / 2, edgeCtrl, width, edgeEnd);
      ctx.stroke();
      ctx.restore();

      // 점별을 그립니다.
      ctx.globalCompositeOperation = "lighter";
      for (const star of stars) {
        // 별이 천천히 오른쪽으로 흐릅니다. 깊이가 큰(가까운) 별일수록 빨리 움직입니다.
        const x = (star.x * width + time * star.depth * 1.2 * p.speed) % width;
        const px = x - pointer.x * star.depth * 10;
        const py = star.y * height - pointer.y * star.depth * 6;
        // sin으로 밝기를 오르내리게 해 반짝이게 합니다.
        const twinkle = 0.6 + 0.4 * Math.sin(time * 1.6 + star.phase);
        // 수평선 아래의 별은 원반에 묻혀 흐려집니다.
        const dim = py > horizonY ? 0.5 : 1;
        const tone = STAR_TONES[star.tone] ?? STAR_TONES[0];
        if (!tone) continue;
        const [r, g, b] = tone;
        const alpha = star.alpha * twinkle * dim;
        // 밝은 별에는 번지는 빛을 먼저 그립니다.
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

      // 광자 고리입니다. 가늘고 어두운 선 하나와, 그 바깥의 넓고 옅은 선 하나를 겹칩니다.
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

      // 별빛 번쩍임입니다(고리 왼쪽 위). 밝은 점과 가로로 번지는 빛줄기를 그립니다. 세기가 거의 0이면 건너뜁니다.
      if (p.flare > 0.02) {
        const fx = cx - ringR * 0.62;
        const fy = cy - ringR * 0.78;
        // 빛이 천천히 숨 쉬듯 밝아졌다 어두워집니다.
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

      // 가장자리와 위쪽을 어둡게 덮습니다(비네트). 글자가 놓이는 가운데로 눈이 가게 합니다.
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

    // 계속 그리는 반복입니다.
    const loop = (now: number) => {
      // 지난 장면과의 시간 차(초)입니다. 탭이 잠들었다 깨어나도 한 번에 많이 건너뛰지 않게 0.05초로 막습니다.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      // 마우스의 지금 위치가 목표 위치를 5%씩 따라갑니다. 뚝뚝 끊기지 않고 미끄러지듯 움직입니다.
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      // 스크롤 위치에 맞는 목표 설정을 구하고, 지금 설정이 그쪽으로 조금씩 다가가게 합니다.
      const target = presetAt(positionRef?.current ?? position);
      current = mix(current, target, Math.min(1, dt * 4));
      draw(current);
      // 다음 화면을 그리기 직전에 다시 불러 달라고 예약합니다.
      frame = requestAnimationFrame(loop);
    };

    // 마우스가 움직이면 목표 위치를 -1~1 범위로 적어 둡니다.
    const onPointer = (event: PointerEvent) => {
      pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    // 그리기를 (다시) 시작합니다. 크기가 바뀌거나, 탭이 다시 보이거나, 움직임 설정이 바뀔 때 불립니다.
    const start = () => {
      cancelAnimationFrame(frame);
      resize();
      // 움직임 줄이기가 켜져 있거나 탭이 가려져 있으면 한 장만 그리고 멈춥니다. 보이지 않는 탭에서 계속 그리며 배터리를 쓰지 않습니다.
      if (reduce.matches || document.hidden) {
        draw(presetAt(positionRef?.current ?? position));
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    // 캔버스 크기가 바뀌면 다시 시작합니다.
    const observer = new ResizeObserver(start);
    observer.observe(canvas);
    // 리스너 세 개에 같은 signal을 넘기면, 정리할 때 abort() 한 번으로 모두 떨어집니다. 하나씩 떼다 빠뜨릴 일이 없습니다.
    const listeners = new AbortController();
    const { signal } = listeners;
    // passive: true는 "이 리스너는 기본 동작을 막지 않는다"는 약속이라 브라우저가 기다리지 않습니다.
    window.addEventListener("pointermove", onPointer, { passive: true, signal });
    document.addEventListener("visibilitychange", start, { signal });
    reduce.addEventListener("change", start, { signal });
    start();

    // 화면을 떠날 때 예약·크기 감시·리스너를 모두 정리합니다.
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
    };
  }, [density, position, positionRef]);

  // 그림만 있는 꾸밈 요소입니다. 쓰는 쪽이 aria-hidden으로 감쌉니다.
  return <canvas ref={canvasRef} className={cx(styles.canvas, className)} />;
}
