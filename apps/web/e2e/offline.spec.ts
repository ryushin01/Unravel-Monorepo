import { type BrowserContext, expect, test } from "@playwright/test";
import { ADMIN, adminLogin, demoLogin, expectNoAxeViolations } from "./helpers";

// 네트워크가 끊긴 상황: 브라우저에서 localhost 밖으로 나가는 요청을 모두 막는다.
// 글꼴·아이콘·채점 워커가 모두 저장소 안에 있으므로 화면은 그대로 떠야 한다.
async function blockExternal(context: BrowserContext): Promise<string[]> {
  const blocked: string[] = [];
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return route.continue();
    blocked.push(url.href);
    return route.abort("internetdisconnected");
  });
  return blocked;
}

test.describe("오프라인", () => {
  test("유저 웹(학습자): 첫 화면·문제·채점·해설이 외부 요청 없이 동작한다", async ({
    context,
    page,
  }) => {
    const blocked = await blockExternal(context);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // 글꼴이 같은 주소에서 내려와 실제로 쓰인다.
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter((font) => font.status === "loaded")
        .map((font) => font.family.replaceAll('"', ""));
    });
    expect(loaded).toEqual(
      expect.arrayContaining(["Cinzel", "Cormorant Garamond", "JetBrains Mono"]),
    );

    await demoLogin(page, "학습자");
    await expect(page.getByRole("list", { name: "문제 목록" }).getByRole("listitem")).toHaveCount(
      30,
    );
    await page.goto("/problems/balanced-stitches");
    await page.getByRole("button", { name: "예시 실행" }).click();
    await expect(page.getByText(/예시 2개 가운데/)).toBeVisible();
    await page.getByRole("button", { name: /1단계 보기/ }).click();
    await expect(page.getByRole("heading", { name: /문제 다시 읽기/ })).toBeVisible();
    // 모범 답안 해설도 외부 요청 없이 펼친다(시드 학습자는 이 문제를 이미 맞혔다).
    await page.getByRole("button", { name: "모범 답안 해설 펼치기" }).click();
    await expect(page.getByRole("heading", { name: "접근 방법" })).toBeVisible();
    await page.goto("/me");
    await expect(page.getByRole("table", { name: "최근 제출" })).toBeVisible();
    await expectNoAxeViolations(page);
    expect(blocked).toEqual([]);
  });

  test("유저 웹(기업): 기업 콘솔과 결과 화면", async ({ context, page }) => {
    const blocked = await blockExternal(context);
    await demoLogin(page, "기업 담당자");
    await page.getByRole("link", { name: /2027 상반기 프론트엔드/ }).click();
    await expect(page.getByText("BYEOL1").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /지원자 \d+명/ })).toBeVisible();
    await expectNoAxeViolations(page);
    expect(blocked).toEqual([]);
  });

  test("백오피스: 대시보드·문제·사용자·제출", async ({ context, page }) => {
    const blocked = await blockExternal(context);
    await adminLogin(page);
    for (const [path, heading] of [
      ["/", "대시보드"],
      ["/problems", "문제 관리"],
      ["/users", "사용자"],
      ["/submissions", "제출 기록"],
    ] as const) {
      await page.goto(`${ADMIN}${path}`);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    }
    await expectNoAxeViolations(page);
    expect(blocked).toEqual([]);
  });

  test("NestJS API에 닿지 않으면 내장 시드로 보여 주고 안내한다", async ({ page }) => {
    await page.goto("http://localhost:3412/problems");
    await expect(page.getByRole("list", { name: "문제 목록" }).getByRole("listitem")).toHaveCount(
      30,
    );
    await expect(
      page.getByRole("status").filter({ hasText: "오프라인 데이터로 표시 중" }),
    ).toBeVisible();
  });

  test("PostgreSQL에 닿지 않으면 메모리 PGlite로 대신하고 안내한다", async ({ page }) => {
    await adminLogin(page, "http://localhost:3413");
    await expect(page.getByRole("heading", { level: 1, name: "대시보드" })).toBeVisible();
    await expect(
      page.getByRole("status").filter({ hasText: "오프라인 데이터로 표시 중" }),
    ).toBeVisible();
  });
});
