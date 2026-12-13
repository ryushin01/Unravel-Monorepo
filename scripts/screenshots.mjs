// README "핵심 화면" 15장을 공개 데모(정적 브라우저 데모)에서 다시 찍는 스크립트입니다.
// 사용: yarn screenshots [이름 …]  (예: yarn screenshots problems problem-editorial — 이름을 주면 그 장만 찍습니다)
// 주소는 STATIC_WEB_URL·STATIC_ADMIN_URL로, 저장 폴더는 SCREENSHOTS_DIR로 바꿀 수 있습니다(배포 전 로컬 확인용).
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const WEB = process.env.STATIC_WEB_URL ?? "https://unravel-web-ryushin01.pages.dev";
const ADMIN = process.env.STATIC_ADMIN_URL ?? "https://unravel-admin-ryushin01.pages.dev";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.resolve(process.env.SCREENSHOTS_DIR ?? path.join(root, "docs/screenshots"));
// 이름을 주면 그 장만 찍습니다. 바뀐 화면만 교체해 불필요한 이미지 변경을 막으려는 것입니다.
const only = new Set(process.argv.slice(2));
const wanted = (name) => only.size === 0 || only.has(name);
// 브라우저 PGlite가 처음 시드를 넣는 데(약 15MB) 시간이 걸려 조건 대기의 제한을 넉넉히 둡니다.
const TIMEOUT = 120_000;

// 글꼴이 다 들어오고, 끝이 있는 애니메이션(등장 연출)이 끝나고, 두 프레임이 지난 뒤 찍습니다.
// 고정 대기 대신 조건 대기라 기기가 느려도 덜 깨집니다. 무한 반복 애니메이션(별·원반)은 기다리지 않습니다.
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const finite = document.getAnimations().filter((animation) => {
      const end = animation.effect?.getComputedTiming().endTime;
      // 스크롤 구동(ViewTimeline) 애니메이션은 스크롤하기 전에는 끝나지 않아 기다리면 멈춥니다.
      // 끝 시각이 유한한 숫자(ms)인 시간 기반 애니메이션만 기다립니다.
      return (
        animation.playState === "running" &&
        animation.timeline instanceof DocumentTimeline &&
        typeof end === "number" &&
        Number.isFinite(end)
      );
    });
    await Promise.all(finite.map((animation) => animation.finished.catch(() => undefined)));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function shot(page, name) {
  await settle(page);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
  console.info(`찍음: ${name}.png`);
}

// 화면 크기마다 새 컨텍스트를 씁니다. 데이터(IndexedDB)가 비어 있어 매번 같은 시드에서 시작합니다.
async function newPage(browser, viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: "ko-KR" });
  const page = await context.newPage();
  page.setDefaultTimeout(TIMEOUT);
  // 촬영 중 화면 오류가 나면 알 수 있게 출력합니다.
  page.on("pageerror", (error) => console.error(`화면 오류: ${error.message}`));
  return page;
}

// 요소를 화면 위쪽(고정 머리글 아래 offset 지점)으로 스크롤합니다.
async function scrollToTop(locator, offset) {
  await locator.evaluate((element, top) => {
    window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - top);
  }, offset);
}

// 유저 웹: 첫 화면·인트로와 학습자 화면
async function learner(browser) {
  const page = await newPage(browser);
  await page.goto(`${WEB}/`);
  await page
    .getByRole("heading", { level: 2, name: /THE PHOTON RING/ })
    .waitFor({ state: "attached" });
  if (wanted("landing")) await shot(page, "landing");
  if (wanted("landing-photon-ring")) {
    const ring = page.getByRole("heading", { level: 2, name: /THE PHOTON RING/ });
    await page.locator("#chapter-photon-ring").scrollIntoViewIfNeeded();
    await ring.waitFor();
    // 장 제목이 화면 세로 가운데(900px의 480px 부근)에 오게 맞춥니다. 기존 이미지와 같은 구도입니다.
    await scrollToTop(ring, 456);
    await shot(page, "landing-photon-ring");
  }
  if (wanted("intro")) {
    await page.goto(`${WEB}/intro/`);
    await page.getByRole("link", { name: /^START/ }).waitFor();
    await shot(page, "intro");
  }

  await page.goto(`${WEB}/login/`);
  await page.getByRole("button", { name: /학습자로 둘러보기/ }).click();
  await page.waitForURL(/\/problems\/$/);
  await page.getByText(/\d+문제 · 해결 \d+/).waitFor();

  if (wanted("problems")) {
    // 최상급 20문제만 보이게 거릅니다.
    await page.getByLabel("난이도").selectOption({ label: "Lv.5 최상급" });
    await page.getByRole("button", { name: "찾기" }).click();
    await page.getByText(/^20문제 · 해결/).waitFor();
    await shot(page, "problems");
  }
  // 내 학습은 제출하기 전 시드 상태로 찍습니다.
  if (wanted("me")) {
    await page.goto(`${WEB}/me/`);
    await page.getByRole("heading", { name: /님의 학습/ }).waitFor();
    await page.getByRole("heading", { name: "최근 제출" }).waitFor();
    await shot(page, "me");
  }

  if (wanted("problem-editorial") || wanted("problem")) {
    await page.goto(`${WEB}/problems/stitch-brackets/`);
    await page.locator("#problem-title").filter({ hasText: "고리 짝 맞추기" }).waitFor();
    // 시드 학습자는 이 문제를 이미 풀어 바로 펼쳐지고, 아직 못 푼 상태면 한 번 더 묻는 단계를 거칩니다.
    await page.getByRole("button", { name: /^(모범 답안 해설 펼치기|해설 보기)$/ }).click();
    const answer = page.locator("pre").filter({ hasText: "function solution" }).last();
    const confirm = page.getByRole("button", { name: "네, 해설을 봅니다" });
    await answer.or(confirm).first().waitFor();
    if (await confirm.isVisible()) await confirm.click();
    await answer.waitFor();
    if (wanted("problem-editorial")) {
      // 고정 머리글(약 74px) 아래에 "모범 답안 해설" 제목이 오게 둡니다.
      await scrollToTop(page.getByRole("heading", { name: "모범 답안 해설" }), 110);
      await shot(page, "problem-editorial");
    }
    if (wanted("problem")) {
      // 모범 답안을 편집기에 넣고 제출해 정답 화면을 만듭니다.
      const code = (await answer.textContent()) ?? "";
      await page.getByRole("textbox", { name: /풀이 코드/ }).fill(code);
      await page.getByRole("button", { name: /제출하고 채점/ }).click();
      await page.getByText(/^정답 — /).waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
      await shot(page, "problem");
    }
  }

  if (wanted("attempt")) {
    await page.goto(`${WEB}/tests/?code=BYEOL1`);
    await page.getByRole("button", { name: /시작/ }).first().click();
    await page.waitForURL(/\/tests\/[0-9a-f-]{36}/);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.getByText("남은 시간").waitFor();
    await shot(page, "attempt");
  }
  await page.context().close();
}

// 유저 웹: 기업 담당자 화면
async function company(browser) {
  if (!wanted("company")) return;
  const page = await newPage(browser);
  await page.goto(`${WEB}/login/`);
  await page.getByRole("button", { name: /기업 담당자로 둘러보기/ }).click();
  await page.getByRole("link", { name: /2027 상반기 프론트엔드 신입 코딩 테스트/ }).click();
  await page.getByRole("heading", { name: /지원자/ }).waitFor();
  await shot(page, "company");
  await page.context().close();
}

// 백오피스: 운영자 화면
async function admin(browser) {
  const names = ["admin-login", "admin-dashboard", "admin-problems", "admin-problem"];
  if (names.some(wanted) || wanted("admin-submissions")) {
    const page = await newPage(browser);
    await page.goto(`${ADMIN}/login/`);
    const enter = page.getByRole("button", { name: "운영자로 둘러보기" });
    await enter.waitFor();
    if (wanted("admin-login")) await shot(page, "admin-login");
    await enter.click();
    await page.getByRole("heading", { name: "운영 현황" }).waitFor({ state: "attached" });
    if (wanted("admin-dashboard")) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await shot(page, "admin-dashboard");
    }
    if (wanted("admin-problems") || wanted("admin-problem")) {
      await page.goto(`${ADMIN}/problems/`);
      await page.getByRole("heading", { name: /모든 문제/ }).waitFor();
      if (wanted("admin-problems")) await shot(page, "admin-problems");
      if (wanted("admin-problem")) {
        await page.getByRole("link", { name: /남은 실 모두 더하기/ }).click();
        await page.getByRole("heading", { level: 1, name: /남은 실 모두 더하기/ }).waitFor();
        await page.getByText("설명 미리보기").waitFor();
        await shot(page, "admin-problem");
      }
    }
    if (wanted("admin-submissions")) {
      await page.goto(`${ADMIN}/submissions/`);
      await page.getByRole("heading", { name: /최근 제출/ }).waitFor();
      await shot(page, "admin-submissions");
    }
    await page.context().close();
  }

  if (wanted("admin-mobile")) {
    // 좁은 화면(390×844, 배율 1)의 문제 관리입니다.
    const page = await newPage(browser, { width: 390, height: 844 });
    await page.goto(`${ADMIN}/login/`);
    await page.getByRole("button", { name: "운영자로 둘러보기" }).click();
    await page.getByRole("heading", { name: "운영 현황" }).waitFor({ state: "attached" });
    await page.goto(`${ADMIN}/problems/`);
    await page.getByRole("heading", { name: /모든 문제/ }).waitFor();
    await shot(page, "admin-mobile");
    await page.context().close();
  }
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  await learner(browser);
  await company(browser);
  await admin(browser);
} finally {
  await browser.close();
}
