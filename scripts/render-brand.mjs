// 로고(packages/ui/src/brand/logo.svg)로 두 앱의 파비콘·앱 아이콘·OG/Twitter 이미지를 만든다.
// 실행: node scripts/render-brand.mjs (헤드리스 Chromium, 네트워크 필요 없음). 결과 PNG·ICO는 커밋한다.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const logo = readFileSync(join(root, "packages/ui/src/brand/logo.svg"), "utf8");
// SVG 글자에서 로고 모양(path의 d)과 좌표 범위(viewBox)만 정규식으로 꺼냅니다.
const path = /d="([^"]+)"/.exec(logo)?.[1];
const viewBox = /viewBox="([^"]+)"/.exec(logo)?.[1];
if (!path || !viewBox) throw new Error("logo.svg에서 path·viewBox를 찾지 못했습니다.");
// 꺼낸 모양을 흰색으로 칠한 SVG를 원하는 너비로 다시 만듭니다.
const mark = (width) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}"><path fill="#fff" d="${path}"/></svg>`;
// 저장소 안 글꼴 파일의 file:// 주소입니다. 네트워크 없이 글꼴을 읽게 합니다.
const font = (file) => pathToFileURL(join(root, "packages/ui/src/fonts", file)).href;

/** 어두운 붉은 톤 바탕 위 흰 로고. 작은 크기에서도 보이도록 로고를 크게 둔다. */
const iconHtml = (
  size,
  { rounded },
) => `<!doctype html><html><body style="margin:0;background:transparent">
<div style="width:${size}px;height:${size}px;border-radius:${rounded ? Math.round(size * 0.22) : 0}px;overflow:hidden;
  display:grid;place-items:center;
  background:radial-gradient(120% 60% at 50% 110%, #d8361f 0%, #7a140a 38%, #120b09 72%);">
  <div style="margin-top:${Math.round(size * 0.06)}px">${mark(Math.round(size * (size <= 32 ? 0.84 : 0.66)))}</div>
</div></body></html>`;

// 공유 미리보기(OG/Twitter) 1200×630 카드의 HTML입니다. 첫 화면처럼 붉은 고리와 빛 원반을 CSS로 그립니다.
const ogHtml = ({ title, line, badge }) => `<!doctype html><html lang="ko"><head><style>
@font-face { font-family: Cinzel; src: url(${font("cinzel-latin.woff2")}); font-weight: 400 600; }
@font-face { font-family: "Cormorant Garamond"; font-style: italic; src: url(${font("cormorant-garamond-italic-latin.woff2")}); }
@font-face { font-family: "JetBrains Mono"; src: url(${font("jetbrains-mono-latin.woff2")}); }
body { margin: 0; }
.card { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #050303; color: #f4e8dd;
  font-family: "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
.ring { position: absolute; left: 50%; top: 300px; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%;
  border: 3px solid rgba(255, 120, 80, .85); box-shadow: 0 0 40px rgba(255, 45, 18, .7), inset 0 0 40px rgba(255, 45, 18, .35); }
.disk { position: absolute; left: -10%; right: -10%; top: 380px; height: 90px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(255,140,90,.95), rgba(216,54,31,.75) 30%, rgba(122,20,10,.35) 65%, transparent 80%); filter: blur(6px); }
.edge { position: absolute; left: 0; right: 0; top: 424px; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,200,170,.9), transparent); }
.floor { position: absolute; left: 0; right: 0; top: 425px; bottom: 0; background: linear-gradient(180deg, rgba(150,34,16,.45), rgba(20,4,2,.2)); }
.dust { position: absolute; inset: 0; background-image: radial-gradient(1.6px 1.6px at 12% 20%, #ff7b5a, transparent), radial-gradient(1.2px 1.2px at 80% 30%, #ffb199, transparent),
  radial-gradient(1.4px 1.4px at 30% 70%, #ff6a4a, transparent), radial-gradient(1px 1px at 66% 14%, #fff, transparent), radial-gradient(1.4px 1.4px at 90% 75%, #ff6a4a, transparent),
  radial-gradient(1px 1px at 45% 40%, #ffd0c0, transparent), radial-gradient(1.2px 1.2px at 6% 82%, #ff9478, transparent); }
.content { position: absolute; inset: 0; display: grid; justify-items: center; align-content: center; gap: 18px; text-align: center; }
.title { font-family: Cinzel, serif; font-size: 112px; letter-spacing: .32em; margin-right: -.32em; line-height: 1;
  text-shadow: 0 0 20px rgba(255,120,80,.6), 0 0 60px rgba(255,45,18,.45); }
.line { font-size: 34px; font-weight: 500; color: #f4e8dd; text-shadow: 0 2px 16px #000; }
.badge { font-family: "JetBrains Mono", monospace; font-size: 20px; letter-spacing: .24em; color: #ff6a4a; }
.hud { position: absolute; left: 48px; right: 48px; bottom: 34px; display: flex; justify-content: space-between;
  font-family: "JetBrains Mono", monospace; font-size: 18px; letter-spacing: .14em; color: #c3afa2; }
</style></head><body><div class="card">
<div class="dust"></div><div class="floor"></div><div class="ring"></div><div class="disk"></div><div class="edge"></div>
<div class="content">${mark(150)}<div class="title">${title}</div><div class="line">${line}</div>${badge ? `<div class="badge">${badge}</div>` : ""}</div>
<div class="hud"><span>KNOTS 12</span><span>STEP-BY-STEP</span><span>BROWSER SANDBOX</span></div>
</div></body></html>`;

/** PNG 여러 장을 담은 ICO(PNG 압축 항목) */
// ICO 파일은 6바이트 머리, 그림마다 16바이트 목록, 그 뒤 그림 데이터 순서로 이어 붙입니다.
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  // 종류 1 = 아이콘(ICO)입니다.
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  // 첫 그림 데이터가 시작하는 위치(머리 + 목록 뒤)입니다.
  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    // 너비·높이 칸은 1바이트라 256 이상은 0으로 적는 것이 ICO 규칙입니다.
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    // 색 깊이 32비트(투명 포함)입니다.
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    // 다음 그림은 이 그림 바로 뒤에서 시작합니다.
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

// 헤드리스 Chromium 하나를 띄워 모든 그림을 찍는 데 같이 씁니다.
const browser = await chromium.launch();
// HTML을 주어진 크기 그대로 찍어 PNG 데이터를 돌려줍니다. transparent면 바탕을 투명하게 둡니다.
async function shot(html, width, height, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  // 글꼴을 다 불러온 뒤에 찍어야 대체 글꼴로 찍히지 않습니다.
  await page.evaluate(() => document.fonts.ready);
  const data = await page.screenshot({
    omitBackground: transparent,
    clip: { x: 0, y: 0, width, height },
  });
  await page.close();
  return data;
}

const apps = {
  web: {
    title: "UNRAVEL",
    line: "엉킨 알고리즘 문제를 한 단계씩 풀어내는 학습·코딩 테스트",
    badge: "",
  },
  admin: {
    title: "UNRAVEL",
    line: "문제·해설과 코딩 테스트를 관리하는 백오피스",
    badge: "BACKOFFICE",
  },
};

// 16·32·48px 세 크기를 한 ICO 파일에 담습니다.
const favicon = ico(
  await Promise.all(
    [16, 32, 48].map(async (size) => ({
      size,
      data: await shot(iconHtml(size, { rounded: true }), size, size, true),
    })),
  ),
);
// 앱 아이콘(512px)은 둥근 모서리에 투명 바탕, 애플 아이콘은 iOS가 모서리를 깎으므로 네모로 둡니다.
const icon = await shot(iconHtml(512, { rounded: true }), 512, 512, true);
const apple = await shot(iconHtml(180, { rounded: false }), 180, 180);

for (const [app, og] of Object.entries(apps)) {
  const dir = join(root, "apps", app, "src/app");
  writeFileSync(join(dir, "favicon.ico"), favicon);
  writeFileSync(join(dir, "icon.png"), icon);
  writeFileSync(join(dir, "apple-icon.png"), apple);
  // 공유 미리보기 그림은 OG와 Twitter에 같은 것을 씁니다.
  const image = await shot(ogHtml(og), 1200, 630);
  writeFileSync(join(dir, "opengraph-image.png"), image);
  writeFileSync(join(dir, "twitter-image.png"), image);
  // 미리보기 그림의 대체 글자를 Next.js 규칙 파일(*.alt.txt)로 함께 남깁니다.
  const alt = `Unravel 로고와 ${og.line}`;
  writeFileSync(join(dir, "opengraph-image.alt.txt"), alt);
  writeFileSync(join(dir, "twitter-image.alt.txt"), alt);
  console.info(
    `[brand] apps/${app}/src/app: favicon.ico, icon.png, apple-icon.png, opengraph-image.png, twitter-image.png`,
  );
}
await browser.close();
