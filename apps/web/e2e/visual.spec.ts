import { expect, type Locator, type Page, test } from "@playwright/test";
import { z } from "zod";
import { ADMIN, adminLogin } from "./helpers";

// 시각 회귀: 유저 웹·백오피스 주요 화면(데스크톱·모바일)과 Storybook 모든 스토리를 기준 이미지와 비교한다.
// 글꼴 렌더링이 운영체제마다 달라 기준 이미지는 Linux(CI, ubuntu)에서 만든 것만 둔다.
// 그래서 visual 프로젝트는 Linux에서만 돈다(playwright.config.ts). 기준 이미지를 새로 만들 때는
// CI의 '시각 회귀 기준 이미지' 아티팩트를 내려받아 e2e/__screenshots__에 커밋한다(docs/development.md).

/** 시각 비교 전에 움직임과 글꼴을 멈춘다. */
async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // 들어올 때의 떠오르기 같은 끝이 있는 애니메이션이 끝난 뒤 찍는다(무한 반복 장식은 animations: "disabled"가 멈춤).
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 3_000)),
    ]),
  );
  await page.addStyleTag({
    content: "*, *::before, *::after { caret-color: transparent !important; }",
  });
}

/** 날짜·시각처럼 실행 때마다 바뀌는 글자를 가린다. */
function dynamic(page: Page): Locator[] {
  return [page.locator("time"), page.locator("[data-visual='dynamic']")];
}

const webScreens = [
  { name: "web-landing", path: "/" },
  { name: "web-problems", path: "/problems" },
  { name: "web-problem", path: "/problems/long-threads" },
  { name: "web-login", path: "/login" },
  { name: "web-not-found", path: "/no-such-page" },
] as const;

for (const screen of webScreens) {
  test(`유저 웹 화면: ${screen.name}`, async ({ page }) => {
    await page.goto(screen.path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settle(page);
    await expect(page).toHaveScreenshot(`${screen.name}.png`, { mask: dynamic(page) });
  });
}

// 사용자 화면은 제목이 가로로 흐르는 띠(스크롤 위치에 따라 움직임)라 픽셀 비교에서 뺀다(axe·E2E는 그대로).
const adminScreens = [
  { name: "admin-dashboard", path: "/" },
  { name: "admin-problems", path: "/problems" },
] as const;

test("백오피스 화면: 로그인·대시보드·문제 관리·문제 편집", async ({ page }) => {
  // 서버를 띄운 뒤 첫 방문만 하늘 장면이 늦게 그려지는 일이 있어(CI에서 3% 차이), 한 번 들렀다가 다시 연다.
  await page.goto(`${ADMIN}/login`);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("admin-login.png");
  await adminLogin(page);
  for (const screen of adminScreens) {
    await page.goto(`${ADMIN}${screen.path}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settle(page);
    // 대시보드 그래프·최근 제출은 오늘 날짜에 따라 바뀌므로 가린다.
    const mask = [...dynamic(page), page.locator("svg"), page.getByRole("table")];
    await expect(page).toHaveScreenshot(`${screen.name}.png`, { mask });
  }
  await page.goto(`${ADMIN}/problems`);
  await page
    .getByRole("link", { name: /긴 실만 모으기/ })
    .first()
    .click();
  await expect(
    page.getByRole("region", { name: "설명 미리보기" }).getByRole("table"),
  ).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("admin-problem-edit.png");
});

const indexSchema = z.object({
  entries: z.record(z.string(), z.object({ id: z.string(), type: z.string() })),
});

test("Storybook 모든 스토리", async ({ page, request }, testInfo) => {
  // 스토리는 화면 크기와 상관없는 부품이라 데스크톱에서만 비교한다.
  test.skip(testInfo.project.name !== "visual-desktop", "스토리는 데스크톱에서만 비교합니다.");
  const index = indexSchema.parse(await (await request.get("/storybook/index.json")).json());
  const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
  for (const story of stories) {
    await test.step(story.id, async () => {
      await page.goto(
        `/storybook/iframe.html?id=${story.id}&viewMode=story&globals=a11y.manual:!true`,
      );
      const root = page.locator("#storybook-root");
      await expect(root.locator("> *").first()).toBeAttached();
      await settle(page);
      await expect(page).toHaveScreenshot(`story-${story.id}.png`);
    });
  }
});
