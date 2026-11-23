import { expect, test } from "@playwright/test";
import { ADMIN, adminLogin, expectNoAxeViolations } from "./helpers";

test.describe("백오피스", () => {
  test("로그인 화면과 대시보드", async ({ page }) => {
    await page.goto(`${ADMIN}/login`);
    await expectNoAxeViolations(page);
    await adminLogin(page);
    await expect(page.getByRole("heading", { level: 1, name: "대시보드" })).toBeVisible();
    await expect(page.getByRole("table", { name: "날짜별 제출과 정답 수" })).toBeAttached();
    await expectNoAxeViolations(page);
  });

  test("로그인하지 않으면 로그인 화면으로 보낸다", async ({ page }) => {
    await page.goto(`${ADMIN}/users`);
    await page.waitForURL(`${ADMIN}/login`);
  });

  test("작성 중 문제를 참고 풀이로 검증하고 공개로 저장한다", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/problems`);
    await expectNoAxeViolations(page);
    await page.getByRole("link", { name: "나선 자수 (작성 중)" }).click();
    await page.getByRole("button", { name: "참고 풀이로 테스트 검증" }).click();
    await expect(page.getByText(/참고 풀이 검증: 정답, 3개 가운데 3개 통과/)).toBeVisible();
    await page.getByRole("checkbox", { name: "유저 웹에 공개" }).check();
    await page.getByRole("button", { name: "저장", exact: true }).click();
    await expect(page.getByText(/저장했습니다. 유저 웹에 공개됩니다./)).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test("새 문제를 빈 값으로 저장하면 오류를 칸과 요약에 보여 준다", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/problems/new`);
    await page.getByRole("button", { name: "저장", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "제목 (필수)" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByRole("link", { name: "제목은 2자 이상입니다." })).toBeVisible();
  });

  test("사용자·제출 화면과 다시 채점", async ({ page }) => {
    await adminLogin(page);
    await page.goto(`${ADMIN}/users`);
    await expect(page.getByRole("table")).toContainText("hiring@byeolbit.example");
    await expectNoAxeViolations(page);
    await page.goto(`${ADMIN}/submissions`);
    await expectNoAxeViolations(page);
    await page
      .getByText(/긴 실만 모으기 · 한결/)
      .first()
      .click();
    await page.getByRole("button", { name: "브라우저에서 다시 채점" }).first().click();
    await expect(page.getByText(/다시 채점: 정답/)).toBeVisible();
  });

  test("한 서버에서 받은 로그인 세션이 다른 서버(따로 시드한 메모리 DB)에서도 통한다", async ({
    page,
  }) => {
    // 서버리스 데모는 인스턴스마다 메모리 DB를 따로 시드한다. 3413은 3411과 따로 시드한 서버이고, 쿠키는 포트와 무관하게 간다.
    await adminLogin(page);
    await page.goto("http://localhost:3413/");
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1, name: "대시보드" })).toBeVisible();
  });
});
