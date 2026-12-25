import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations } from "../e2e/helpers";

const WEB = process.env.STATIC_WEB_URL ?? "https://unravel-web-ryushin01.pages.dev";
const ADMIN = process.env.STATIC_ADMIN_URL ?? "https://unravel-admin-ryushin01.pages.dev";

/** 화면 오류(처리되지 않은 예외·콘솔 오류)를 모은다. 흐름 끝에서 비어 있어야 한다. */
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

test("유저 웹: 보안 헤더와 정적 파일", async ({ request }) => {
  const home = await request.get(`${WEB}/`);
  expect(home.status()).toBe(200);
  expect(home.headers()["content-security-policy"]).toContain("'wasm-unsafe-eval'");
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  const worker = await request.get(`${WEB}/judge/worker.js`);
  expect(worker.headers()["content-security-policy"]).toBe(
    "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
  );
  for (const path of ["/sitemap.xml", "/robots.txt", "/feed.xml", "/storybook/index.html"]) {
    expect((await request.get(`${WEB}${path}`)).status(), path).toBe(200);
  }
});

test("유저 웹: 학습자 둘러보기 → 문제 풀이·제출 → 코딩 테스트 응시", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(`${WEB}/`);
  await page.getByRole("button", { name: /학습자로 둘러보기/ }).click();
  await expect(page).toHaveURL(/\/problems\/$/);
  await expect(page.getByText(/\d+문제 · 해결 \d+/)).toBeVisible();

  await page.getByRole("link", { name: /남은 실 모두 더하기/ }).click();
  await expect(page.locator("#problem-title")).toHaveText("남은 실 모두 더하기");
  await expect(page).toHaveTitle("남은 실 모두 더하기 · Unravel");
  await page.reload();
  await expect(page.locator("#problem-title")).toHaveText("남은 실 모두 더하기");
  await page.getByRole("button", { name: /제출하고 채점/ }).click();
  await expect(page.getByRole("table", { name: "내 제출 기록" }).getByRole("row")).not.toHaveCount(
    0,
  );
  await expectNoAxeViolations(page);

  await page.goto(`${WEB}/me/`);
  await expect(page.getByRole("heading", { name: /님의 학습/ })).toBeVisible();

  await page.goto(`${WEB}/tests/?code=BYEOL1`);
  await page.getByRole("button", { name: /시작/ }).first().click();
  await expect(page).toHaveURL(/\/tests\/[0-9a-f-]{36}/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test("유저 웹: 기업 담당자 둘러보기 → 코딩 테스트 만들기 → 초기화", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(`${WEB}/login/`);
  await page.getByRole("button", { name: /기업 담당자로 둘러보기/ }).click();
  await expect(page.getByRole("link", { name: "새 코딩 테스트" })).toBeVisible();

  await page.getByRole("link", { name: "새 코딩 테스트" }).click();
  await page.getByLabel(/제목/).fill("정적 데모 확인용 테스트");
  await page.locator('input[name="problemSlugs"]').first().check();
  await page.getByRole("button", { name: /만들기/ }).click();
  await expect(page).toHaveURL(/\/company\/[0-9a-f-]{36}\/?\?created=1/);
  await expect(page.getByText("코딩 테스트를 만들었습니다")).toBeVisible();

  await page.getByRole("button", { name: "데모 데이터 초기화" }).click();
  await expect(page).toHaveURL(/reset=1/);
  await page.goto(`${WEB}/problems/no-such-problem/`);
  await expect(page.getByText("찾는 페이지가 없습니다")).toBeVisible();
  expect(errors).toEqual([]);
});

test("유저 웹: 처음 온 브라우저가 탭 두 개를 동시에 열어도 둘 다 뜬다", async ({ context }) => {
  // 데모 DB를 처음 만드는 일이 두 탭에서 겹치는 경우입니다. 한 탭이 먼저 만들고 다른 탭은 그것을 읽어야 합니다.
  const tabs = [await context.newPage(), await context.newPage()];
  const errors = tabs.map(collectErrors);
  await Promise.all(tabs.map((tab) => tab.goto(`${WEB}/problems/`)));
  for (const tab of tabs) await expect(tab.getByText(/^\d+문제 · /)).toBeVisible();
  // 저장된 DB가 온전한지 다시 열어 봅니다.
  await tabs[0]?.reload();
  if (tabs[0]) await expect(tabs[0].getByText(/^\d+문제 · /)).toBeVisible();
  expect(errors.flat()).toEqual([]);
});

test("백오피스: 운영자 둘러보기 → 문제 편집·공개 전환 → 사용자·제출", async ({ page, request }) => {
  const home = await request.get(`${ADMIN}/login/`);
  expect(home.headers()["content-security-policy"]).toContain("'wasm-unsafe-eval'");
  const errors = collectErrors(page);
  await page.goto(`${ADMIN}/`);
  await expect(page).toHaveURL(/\/login\/$/);
  await page.getByRole("button", { name: "운영자로 둘러보기" }).click();
  await expect(page.getByRole("heading", { name: "운영 현황" })).toBeVisible();

  await page.goto(`${ADMIN}/problems/`);
  await page.getByRole("link", { name: /지그재그로 읽기/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /지그재그로 읽기/ })).toBeVisible();
  await expect(page.getByText("설명 미리보기")).toBeVisible();
  await page.getByLabel("유저 웹에 공개").check();
  await page.getByRole("button", { name: "저장" }).click();
  await expect(page.getByText("저장했습니다. 유저 웹에 공개됩니다.")).toBeVisible();

  await page.goto(`${ADMIN}/users/`);
  await expect(page.getByRole("heading", { name: /모든 계정/ })).toBeVisible();
  await page.goto(`${ADMIN}/submissions/`);
  await expect(page.getByRole("heading", { name: /최근 제출/ })).toBeVisible();
  await page.getByRole("button", { name: "데모 데이터 초기화" }).click();
  await expect(page.getByText("데모 데이터를 처음 상태로 되돌렸습니다.")).toBeVisible();
  expect(errors).toEqual([]);
});
