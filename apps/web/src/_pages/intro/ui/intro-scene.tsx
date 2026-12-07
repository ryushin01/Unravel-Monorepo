// 인트로 화면의 배경 그림입니다. 캔버스 2D로 별, 돌아가는 지구(구에 지도를 입힌 것), 지진 점, 경위선, 테두리 눈금을 그립니다.
// 지도 이미지는 저장소 안(/intro/earth.webp)에 있어 오프라인에서도 그려집니다. 캔버스를 쓰려면 브라우저가 필요하므로 클라이언트 컴포넌트입니다.
"use client";

import { useEffect, useRef } from "react";

// 원 한 바퀴의 각도(2π 라디안)입니다. 자주 쓰여 이름을 붙였습니다.
const TAU = Math.PI * 2;
// 지구가 도는 빠르기입니다(1초에 도는 각도, 라디안).
const GLOBE_ROTATION_SPEED = 0.035;

// 씨앗(seed)이 같으면 언제나 같은 순서의 수가 나오는 난수 만들기입니다.
// Math.random()을 쓰면 새로 고칠 때마다 별 자리가 달라지고, 서버와 브라우저의 그림도 달라집니다.
function seeded(seed: number) {
  let state = seed;
  // 함수 안의 변수 state를 돌려준 함수가 계속 기억합니다(클로저).
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    // 선형 합동법이라는 간단한 난수 공식입니다. >>> 0 은 결과를 0 이상 32비트 정수로 맞춥니다.
    return state / 4294967296;
    // 2의 32제곱으로 나눠 0 이상 1 미만의 수로 바꿉니다.
  };
}

// 지진 점 하나입니다: 경도, 위도(라디안), 크기, 진하기.
type Quake = { lon: number; lat: number; size: number; alpha: number };

// 지진 점 260개의 자리를 정합니다. land는 "지도의 이 자리가 육지인지"를 알려 주는 함수입니다.
function buildQuakes(land: (u: number, v: number) => boolean): Quake[] {
  const rand = seeded(7);
  const quakes: Quake[] = [];
  while (quakes.length < 260) {
    // 필요한 수가 찰 때까지 자리를 뽑습니다.
    const u = rand();
    const v = 0.12 + rand() * 0.76;
    // 극지방(맨 위·아래)은 피해서 가운데 76%에서만 뽑습니다.
    if (!land(u, v) && rand() > 0.12) continue;
    // 육지가 아니면 대부분 버려서, 점이 육지 근처에 몰리게 합니다(바다에도 12%쯤은 남깁니다).
    quakes.push({
      lon: u * TAU,
      // 지도의 가로 위치(0~1)를 경도로, 세로 위치를 위도로 바꿉니다.
      lat: (0.5 - v) * Math.PI,
      size: 1 + rand() * 1.4,
      alpha: 0.6 + rand() * 0.4,
    });
  }
  return quakes;
}

// className은 부모가 크기·자리를 정할 수 있게 받습니다.
export function IntroScene({ className }: { className?: string }) {
  // 캔버스 요소를 가리킬 ref입니다. 요소가 만들어지면 canvasRef.current에 들어옵니다.
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // useEffect 안의 코드는 화면이 그려진 뒤 브라우저에서만 실행됩니다. 의존성 배열이 []라 처음 한 번만 실행됩니다.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    // 2D 그리기 도구를 얻습니다. 요소가 없거나 도구를 얻지 못하면 아무것도 하지 않습니다.
    if (!canvas || !ctx) return;

    // 운영체제의 "움직임 줄이기" 설정입니다. 켜져 있으면 지구를 돌리지 않고 멈춘 그림 한 장만 그립니다.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rand = seeded(42);
    // 별 170개입니다. 위치(x, y는 0~1 비율), 반지름, 밝기, 반짝임이 시작되는 시점을 미리 정해 둡니다.
    const stars = Array.from({ length: 170 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.1,
      a: 0.25 + rand() * 0.7,
      phase: rand() * TAU,
    }));
    // 지구 테두리의 짧은 눈금 46개입니다.
    const ticks = Array.from({ length: 46 }, () => {
      // 눈금은 오른쪽 위와 왼쪽 아래, 두 군데에 몰리게 합니다.
      const cluster = rand() < 0.5 ? -1.0 : 2.3;
      return {
        angle: cluster + (rand() - 0.5) * 1.5,
        length: 3 + rand() * 6,
        alpha: 0.3 + rand() * 0.5,
      };
    });

    // 아래는 그리는 동안 계속 바뀌는 값입니다. 화면에 보이는 상태가 아니라서 useState가 아닌 일반 변수로 둡니다(바뀔 때마다 React가 다시 그릴 필요가 없습니다).
    let width = 0;
    let height = 0;
    // 기기 화소 비율입니다. 고해상도 화면에서 그림이 흐려지지 않게 하는 데 씁니다.
    let dpr = 1;
    let radius = 0;
    // 지구를 빨리 그리려고 미리 계산해 두는 표입니다. 화소마다 경도, 지도에서 읽을 줄, 밝기, 가장자리 정도, 원 안쪽인지를 담습니다.
    let globe: {
      buffer: HTMLCanvasElement;
      lon: Float32Array;
      row: Int16Array;
      shade: Float32Array;
      rim: Float32Array;
      inside: Uint8Array;
      size: number;
    } | null = null;
    // 지도 이미지의 화소 값입니다. 이미지를 다 불러오면 채워집니다.
    let texture: Uint8ClampedArray | null = null;
    const textureSize = { w: 1024, h: 512 };
    let quakes: Quake[] = [];
    // 다음 그리기 예약 번호입니다. 취소할 때 씁니다.
    let frame = 0;
    // 화면을 떠났는지 표시합니다. 떠난 뒤에는 더 그리지 않습니다.
    let disposed = false;

    // 지구의 크기가 바뀔 때마다 화소별 표를 다시 만듭니다.
    function buildGlobe() {
      const size = Math.max(2, Math.round(radius * 2));
      const count = size * size;
      // Float32Array 같은 형식 배열은 숫자만 담는 배열입니다. 일반 배열보다 빠르고 메모리를 덜 씁니다.
      const lon = new Float32Array(count);
      const row = new Int16Array(count);
      const shade = new Float32Array(count);
      const rim = new Float32Array(count);
      const inside = new Uint8Array(count);
      // 빛이 오는 방향입니다(왼쪽 위 앞).
      const light = { x: -0.86, y: -0.12, z: 0.5 };
      // 지구가 들어갈 정사각형의 모든 화소를 한 번씩 훑습니다.
      for (let py = 0; py < size; py++) {
        for (let px = 0; px < size; px++) {
          // 화소의 위치를 -1~1 범위로 바꿉니다(원의 중심이 0).
          const x = (px + 0.5 - size / 2) / (size / 2);
          const y = (py + 0.5 - size / 2) / (size / 2);
          // 중심에서의 거리 제곱이 1보다 크면 원 밖이므로 건너뜁니다.
          const d = x * x + y * y;
          if (d > 1) continue;
          // 구의 식 x² + y² + z² = 1 에서 앞쪽으로 튀어나온 정도(z)를 구합니다.
          const z = Math.sqrt(1 - d);
          const i = py * size + px;
          inside[i] = 1;
          // 이 화소가 구의 어느 경도를 보여 주는지입니다.
          lon[i] = Math.atan2(x, z);
          // 이 화소가 지도 이미지의 몇 번째 줄을 읽을지입니다(위도). 범위를 넘지 않게 마지막 줄로 막습니다.
          row[i] = Math.min(
            textureSize.h - 1,
            Math.floor((Math.acos(-y) / Math.PI) * textureSize.h),
          );
          // 면이 빛을 향할수록 밝습니다(면의 방향과 빛 방향의 내적). 등진 면은 0입니다.
          shade[i] = Math.max(0, x * light.x + y * light.y + z * light.z);
          // 가장자리일수록 커지는 값입니다. 테두리에 푸른빛을 더할 때 씁니다.
          rim[i] = (1 - z) ** 2.4;
        }
      }
      // 지구를 먼저 작은 캔버스(buffer)에 그린 뒤 화면 캔버스에 옮깁니다.
      const buffer = document.createElement("canvas");
      buffer.width = size;
      buffer.height = size;
      globe = { buffer, lon, row, shade, rim, inside, size };
    }

    // 캔버스 크기가 바뀌면 다시 맞춥니다.
    function resize() {
      if (!canvas || !ctx) return;
      // 화면에 보이는 캔버스의 크기(CSS 픽셀)를 잽니다.
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      // 고해상도 화면에서는 화소를 2배까지만 늘립니다. 그 이상은 느려지기만 합니다.
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      // 캔버스의 실제 화소 수를 늘리고, 좌표는 CSS 픽셀 기준으로 쓰도록 배율을 맞춥니다.
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 지구 반지름은 화면 높이와 너비 가운데 작은 쪽에 맞춥니다.
      radius = Math.min(height * 0.235, width * 0.3);
      buildGlobe();
      draw(performance.now());
    }

    // 한 장면을 그립니다. now는 지금 시각(밀리초)입니다.
    function draw(now: number) {
      if (!ctx || !globe) return;
      // 움직임 줄이기가 켜져 있으면 시간을 0으로 고정해 멈춘 그림을 그립니다.
      const time = reduce.matches ? 0 : now / 1000;
      // 이전 장면을 지웁니다.
      ctx.clearRect(0, 0, width, height);

      // 별을 그립니다. sin으로 밝기를 천천히 오르내리게 해 반짝이게 합니다.
      for (const star of stars) {
        const twinkle = reduce.matches ? 1 : 0.65 + 0.35 * Math.sin(time * 0.8 + star.phase);
        ctx.fillStyle = `rgba(255,255,255,${(star.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x * width, star.y * height, star.r, 0, TAU);
        ctx.fill();
      }

      // 지구의 중심(화면 가운데)과 지금까지 돈 각도입니다.
      const cx = width / 2;
      const cy = height / 2;
      const rotation = time * GLOBE_ROTATION_SPEED + 0.5;

      // 지도 이미지를 아직 못 불러왔으면 지구는 건너뛰고 별·경위선·눈금만 그립니다.
      if (texture) {
        const { buffer, lon, row, shade, rim, inside, size } = globe;
        const bctx = buffer.getContext("2d");
        if (bctx) {
          const image = bctx.createImageData(size, size);
          // 지구 한 장면의 화소를 직접 채웁니다. 화소마다 빨강·초록·파랑·투명도 네 칸을 씁니다.
          const out = image.data;
          for (let i = 0; i < inside.length; i++) {
            // 원 안쪽 화소만 계산합니다.
            if (!inside[i]) continue;
            // 이 화소의 경도에 회전 각도를 더해, 지도 이미지의 가로 위치(0~1)를 구합니다. 1을 넘으면 다시 0부터 돌게 소수 부분만 남깁니다.
            let u = ((lon[i] ?? 0) + rotation) / TAU;
            u -= Math.floor(u);
            // 지도 이미지에서 읽을 화소의 자리입니다(줄 × 너비 + 칸, 화소마다 4칸).
            const t = ((row[i] ?? 0) * textureSize.w + Math.floor(u * textureSize.w)) * 4;
            // 빛을 받는 정도를 거듭제곱해 밝은 곳과 어두운 곳의 차이를 키웁니다.
            const lit = (shade[i] ?? 0) ** 2.4;
            const edge = rim[i] ?? 0;
            const o = i * 4;
            // 지도 색을 조금 어둡게 깔고, 빛과 가장자리 정도만큼 푸른빛을 더합니다. 255를 넘지 않게 막습니다.
            out[o] = Math.min(255, (texture[t] ?? 0) * 0.55 + 14 * lit + 20 * edge + 6);
            out[o + 1] = Math.min(255, (texture[t + 1] ?? 0) * 0.55 + 40 * lit + 28 * edge + 8);
            out[o + 2] = Math.min(255, (texture[t + 2] ?? 0) * 0.6 + 170 * lit + 50 * edge + 14);
            out[o + 3] = 215 + 40 * lit;
          }
          // 완성한 화소를 작은 캔버스에 넣고, 화면 캔버스의 지구 자리에 옮겨 그립니다.
          bctx.putImageData(image, 0, 0);
          ctx.drawImage(buffer, cx - radius, cy - radius, radius * 2, radius * 2);
        }

        // 지진 점을 그립니다.
        for (const quake of quakes) {
          // 지구가 돈 만큼 점의 경도를 옮기고, 구 위의 좌표(x, y, z)로 바꿉니다.
          const l = quake.lon - rotation;
          const x = Math.cos(quake.lat) * Math.sin(l);
          const z = Math.cos(quake.lat) * Math.cos(l);
          // z가 0보다 작으면 지구 뒤쪽이라 보이지 않으므로 건너뜁니다.
          if (z <= 0.02) continue;
          const y = -Math.sin(quake.lat);
          // 가장자리로 갈수록 흐리게 해 구의 둥근 느낌을 냅니다.
          ctx.fillStyle = `rgba(255,255,255,${(quake.alpha * Math.min(1, z * 2.2)).toFixed(3)})`;
          ctx.fillRect(cx + x * radius, cy + y * radius, quake.size, quake.size);
        }
      }

      // 지구 위에 얇은 경위선을 깝니다. save()와 restore() 사이의 설정(잘라내기 등)은 밖에 영향을 주지 않습니다.
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      // clip()은 "지금부터는 이 원 안에만 그린다"는 뜻입니다.
      ctx.clip();
      ctx.strokeStyle = "rgba(160,185,255,0.07)";
      ctx.lineWidth = 0.7;
      // 위도선입니다. 구를 옆에서 보면 위도선이 납작한 타원으로 보입니다.
      for (let k = -4; k <= 4; k++) {
        const y = Math.sin((k * Math.PI) / 10) * radius;
        const w = Math.cos((k * Math.PI) / 10) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy + y, w, w * 0.12, 0, 0, TAU);
        ctx.stroke();
      }
      // 경도선입니다. 지구와 함께 돌도록 회전 각도를 더합니다.
      for (let k = 0; k < 8; k++) {
        const l = rotation + (k * Math.PI) / 8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(Math.sin(l)) * radius, radius, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();

      // 테두리 눈금을 그립니다. 지구보다 조금 바깥(1.04배)에서 시작하는 짧은 선입니다.
      ctx.lineWidth = 1;
      for (const tick of ticks) {
        const inner = radius * 1.04;
        ctx.strokeStyle = `rgba(190,210,255,${tick.alpha.toFixed(3)})`;
        ctx.beginPath();
        // 각도와 거리로 선의 시작점과 끝점을 구합니다(cos은 가로, sin은 세로).
        ctx.moveTo(cx + Math.cos(tick.angle) * inner, cy + Math.sin(tick.angle) * inner);
        ctx.lineTo(
          cx + Math.cos(tick.angle) * (inner + tick.length),
          cy + Math.sin(tick.angle) * (inner + tick.length),
        );
        ctx.stroke();
      }
    }

    // 계속 그리는 반복입니다. requestAnimationFrame은 "다음 화면을 그리기 직전에 이 함수를 불러 달라"는 예약입니다.
    function loop(now: number) {
      // 화면을 떠났으면 멈춥니다.
      if (disposed) return;
      draw(now);
      // 움직임 줄이기가 켜져 있으면 한 장만 그리고 다음 예약을 하지 않습니다.
      if (!reduce.matches) frame = requestAnimationFrame(loop);
    }

    // 지도 이미지를 불러옵니다.
    const image = new Image();
    // 다 불러오면 화소 값을 읽어 둡니다.
    image.onload = () => {
      // 화면에 붙이지 않는 캔버스에 이미지를 그려야 화소 값을 읽을 수 있습니다.
      const probe = document.createElement("canvas");
      probe.width = textureSize.w;
      probe.height = textureSize.h;
      // willReadFrequently는 "화소를 읽을 것"이라고 브라우저에 미리 알려 더 빠른 방식을 고르게 합니다.
      const pctx = probe.getContext("2d", { willReadFrequently: true });
      // 불러오는 사이에 화면을 떠났으면 그만둡니다.
      if (!pctx || disposed) return;
      pctx.drawImage(image, 0, 0, textureSize.w, textureSize.h);
      texture = pctx.getImageData(0, 0, textureSize.w, textureSize.h).data;
      const map = texture;
      // 파란색 값이 큰 자리를 육지로 보고(이 지도는 육지가 밝게 그려져 있습니다) 지진 점의 자리를 정합니다.
      quakes = buildQuakes((u, v) => {
        const i =
          (Math.floor(v * textureSize.h) * textureSize.w + Math.floor(u * textureSize.w)) * 4;
        return (map[i + 2] ?? 0) > 90;
      });
      // 이미 예약된 그리기를 취소하고 새로 시작합니다(같은 반복이 두 개 돌지 않게).
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    // src를 정하는 순간 불러오기가 시작됩니다. 그래서 onload를 먼저 붙여 둡니다.
    image.src = "/intro/earth.webp";

    // ResizeObserver는 요소의 크기가 바뀔 때 알려 줍니다. 창 크기뿐 아니라 배치가 바뀌어도 알 수 있습니다.
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    // AbortController 하나로 리스너를 한 번에 뗍니다. addEventListener에 signal을 넘겨 두면, abort()를 부를 때 리스너가 함께 떨어집니다.
    // 이전에는 이 리스너를 떼지 않아 화면을 떠난 뒤에도 남아 있었습니다.
    const listeners = new AbortController();
    // 사용자가 "움직임 줄이기"를 켜거나 끄면 바로 반영해 다시 그립니다.
    reduce.addEventListener(
      "change",
      () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(loop);
      },
      { signal: listeners.signal },
    );
    // 처음 한 번 크기를 맞추고 그립니다.
    resize();

    // useEffect가 돌려주는 함수는 화면을 떠날 때(언마운트) 실행됩니다. 예약한 그리기, 크기 감시, 리스너를 모두 정리합니다.
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
    };
  }, []);

  // ref를 넘기면 React가 이 요소를 canvasRef.current에 넣어 줍니다. 그림만 있는 꾸밈이라 글자 정보는 intro-page에 따로 있습니다.
  return <canvas ref={canvasRef} className={className} />;
}
