import { expect, test } from "@playwright/test";
import { demoLogin, expectNoAxeViolations, typeCode } from "./helpers";
import { WEB_FALLBACK } from "./ports";

const LOOM_SOLUTION = `function solution(tension, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += tension[i];
  let best = sum;
  for (let i = k; i < tension.length; i++) {
    sum += tension[i] - tension[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`;

test.describe("첫 화면", () => {
  test("장 아홉 개와 둘러보기 버튼이 있고 접근성 위반이 없다", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Unravel/);
    await expect(page.getByRole("heading", { level: 1, name: /Unravel/ })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "장 이동" }).getByRole("link")).toHaveCount(
      9,
    );
    await expectNoAxeViolations(page);
    await page
      .getByRole("navigation", { name: "장 이동" })
      .getByRole("link", { name: /8장/ })
      .click();
    await expect(page.getByRole("button", { name: "학습자로 둘러보기" })).toBeVisible();
    await expect(page.getByRole("link", { name: "운영자로 둘러보기 (백오피스)" })).toHaveAttribute(
      "href",
      /\/login$/,
    );
  });

  test("본문 바로가기 링크가 첫 Tab에서 보인다", async ({ page }) => {
    await page.goto("/problems");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "본문 바로가기" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  });

  test("보안 헤더와 채점 워커의 따로 된 CSP", async ({ request }) => {
    const page = await request.get("/problems");
    expect(page.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(page.headers()["x-content-type-options"]).toBe("nosniff");
    const worker = await request.get("/judge/worker.js");
    expect(worker.headers()["content-security-policy"]).toBe(
      "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
    );
  });
});

test.describe("인트로 화면", () => {
  test("START를 누르면 메인 화면으로 가고 접근성 위반이 없다", async ({ page }) => {
    await page.goto("/intro");
    await expect(page).toHaveTitle(/시작 화면/);
    await expect(page.getByRole("heading", { level: 1, name: /Unravel/i })).toBeVisible();
    // 인트로는 화면을 덮으므로 머리글·바닥글이 없다.
    await expect(page.getByRole("banner")).toHaveCount(0);
    await expectNoAxeViolations(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "본문 바로가기" })).toBeFocused();
    // 데모 안내줄의 초기화 버튼이 먼저 올 수 있어, 키보드로 START까지 Tab으로 닿는지만 본다.
    const start = page.getByRole("link", { name: /^START/ });
    for (let i = 0; i < 4 && !(await start.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(start).toBeFocused();
    await start.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1, name: /Unravel/ })).toBeVisible();
  });
});

test.describe("문제", () => {
  test("난이도로 거르고 접근성 위반이 없다", async ({ page }) => {
    await page.goto("/problems");
    await expectNoAxeViolations(page);
    await page.getByLabel("난이도").selectOption("3");
    await page.getByRole("button", { name: "찾기" }).click();
    await expect(page).toHaveURL(/level=3/);
    const items = page.getByRole("list", { name: "문제 목록" }).getByRole("listitem");
    await expect(items).toHaveCount(20);
    await expect(items.first()).toContainText("Lv.3 중급");

    await page.getByLabel("난이도").selectOption("5");
    await page.getByRole("button", { name: "찾기" }).click();
    await expect(items).toHaveCount(20);
    await expect(items.first()).toContainText("Lv.5 최상급");
  });

  test("쪽을 넘기고 정렬해도 검색 조건이 이어지고, 학습자는 못 푼 문제만 볼 수 있다", async ({
    page,
  }) => {
    await page.goto("/problems");
    const list = page.getByRole("list", { name: "문제 목록" });
    await expect(list.getByRole("listitem")).toHaveCount(20);
    const pager = page.getByRole("navigation", { name: "쪽 이동" });
    await expect(pager.getByRole("link", { name: /^1\s?쪽$/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await pager.getByRole("link", { name: "다음" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText("100문제 · 2/5쪽")).toBeVisible();
    // 둘째 쪽은 21번부터 번호를 이어 붙인다(<ol start>).
    await expect(list).toHaveAttribute("start", "21");
    await expectNoAxeViolations(page);

    await page.getByLabel("정렬").selectOption("newest");
    await page.getByRole("button", { name: "찾기" }).click();
    await expect(page).toHaveURL(/sort=newest/);
    await expect(page).not.toHaveURL(/page=/);
    // 로그인하지 않았으면 내 풀이 칸이 없다.
    await expect(page.getByLabel("내 풀이")).toHaveCount(0);

    await demoLogin(page, "학습자");
    await page.goto("/problems?status=solved");
    await expect(page.getByLabel("내 풀이")).toHaveValue("solved");
    // 목록이 다 그려진 뒤에 센다(로그인 뒤 첫 화면은 데이터를 읽는 동안 비어 있을 수 있음).
    await expect(list.getByRole("listitem").first()).toBeVisible();
    const solved = await list.getByRole("listitem").count();
    expect(solved).toBeGreaterThan(0);
    await expect(list.getByText("해결", { exact: true })).toHaveCount(solved);
    await page.getByLabel("내 풀이").selectOption("unsolved");
    await page.getByRole("button", { name: "찾기" }).click();
    await expect(list.getByText("해결", { exact: true })).toHaveCount(0);
  });

  test("로그인하지 않아도 예시를 브라우저 워커에서 실행한다", async ({ page }) => {
    await page.goto("/problems/knot-marks");
    await expectNoAxeViolations(page);
    await page.getByRole("button", { name: "예시 실행" }).click();
    await expect(page.getByText("예시 2개 가운데 1개 통과")).toBeVisible();
    await expect(page.getByRole("link", { name: "로그인하고 제출하기" })).toBeVisible();
  });

  test("글자 크기 선택 상자의 화살표는 오른쪽 테두리에 붙지 않는다", async ({ page }) => {
    await page.goto("/problems/knot-marks");
    // 기본 화살표는 위치를 맞출 수 없어 직접 그립니다. 오른쪽 화살표 조각의 끝과 테두리 사이가 8px 이상이어야 합니다.
    const arrow = await page.getByLabel("글자 크기").evaluate((select) => {
      const style = getComputedStyle(select);
      const offsets = [...style.backgroundPositionX.matchAll(/- ([\d.]+)px/g)].map((m) =>
        Number(m[1]),
      );
      return {
        appearance: style.appearance,
        gap: Math.min(...offsets),
        padding: style.paddingRight,
      };
    });
    expect(arrow.appearance).toBe("none");
    expect(arrow.gap).toBeGreaterThanOrEqual(8);
    expect(Number.parseFloat(arrow.padding)).toBeGreaterThan(arrow.gap + 8);
  });

  test("모범 답안 해설은 스포일러 경고 뒤 한 번 더 확인해야 펼친다", async ({ page }) => {
    await page.goto("/problems/knot-marks");
    await expect(page.getByText(/시간 제한 2초\(사례마다\) · 메모리 256MB/)).toBeVisible();
    const editorial = page.getByRole("region", { name: "모범 답안 해설" });
    await expect(editorial.getByText(/스포일러 주의/)).toBeVisible();
    await expect(editorial.getByRole("heading", { name: "접근 방법" })).toHaveCount(0);
    await editorial.getByRole("button", { name: "해설 보기" }).click();
    await expect(editorial.getByRole("button", { name: "네, 해설을 봅니다" })).toBeFocused();
    await expectNoAxeViolations(page);
    await editorial.getByRole("button", { name: "네, 해설을 봅니다" }).click();
    await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeFocused();
    await expect(editorial.getByRole("heading", { name: "모범 답안 · JavaScript" })).toBeVisible();
    // 모범 답안은 서버에서 Shiki로 강조하고, 언어 이름표와 이름 있는 스크롤 영역을 단다.
    await expect(editorial.getByRole("region", { name: "JavaScript 코드" })).toContainText(
      "function solution(thread, mark)",
    );
    await expect(editorial.locator("figcaption", { hasText: "JavaScript" })).toBeVisible();
    await expectNoAxeViolations(page);

    // 한 번 확인했으면 다시 와도 펼친 채로 보인다(이 브라우저에 기억).
    await page.reload();
    await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeVisible();
  });

  test("문제·해설 마크다운: 표·수식(MathML)·강조한 코드·제목 앵커를 서버에서 그린다", async ({
    page,
  }) => {
    await page.goto("/problems/short-ends");
    const statement = page.getByRole("region", { name: "문제", exact: true });
    await expect(statement.getByRole("table")).toContainText("같으면 아님");
    const anchor = statement.getByRole("link", { name: "‘입력’ 제목으로 바로 가는 링크" });
    await expect(anchor).toHaveAttribute("href", "#md-statement-입력");
    await anchor.focus();
    await expect(anchor).toBeVisible();

    for (let step = 1; step <= 5; step++) {
      await page.getByRole("button", { name: new RegExp(`${step}단계 보기`) }).click();
    }
    const steps = page.getByRole("region", { name: "단계별 해설" });
    // 수식은 화면 읽기 프로그램이 읽는 MathML과 함께 나온다.
    await expect(steps.locator("math").first()).toBeAttached();
    await expect(steps.locator("annotation").first()).toHaveText("O(n)");
    const code = steps.getByRole("region", { name: "JavaScript 코드" });
    await expect(code).toContainText("function solution(lengths, k)");
    // Shiki 색: 다크 화면이므로 --shiki-dark 색이 쓰인다(글자색이 기본 글자색과 다르다).
    const keyword = code.locator("span[style]").first();
    await expect(keyword).toHaveCSS("color", /rgb\(/);
    await expectNoAxeViolations(page);
  });

  test("느린 기기에서 하이드레이션 전에 넣은 코드도 실행된다", async ({ page }) => {
    // CI처럼 바쁜 기기를 흉내 낸다. 전에는 넣은 코드가 시작 코드로 되돌아가 시작 코드가 실행됐다(typeCode가 다시 넣음).
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 20 });
    await page.goto("/problems/knot-marks");
    await typeCode(page, 'function solution() { return "typed"; }');
    await page.getByRole("button", { name: "예시 실행" }).click();
    await expect(page.getByRole("table", { name: "테스트 결과" })).toContainText('"typed"', {
      timeout: 30_000,
    });
  });

  test("무한 반복은 시간 초과로 멈추고, 워커에서는 네트워크를 쓸 수 없다", async ({ page }) => {
    await page.goto("/problems/knot-marks");
    await typeCode(page, "function solution() { while (true) {} }");
    await page.getByRole("button", { name: "예시 실행" }).click();
    await expect(page.getByRole("table", { name: "테스트 결과" })).toContainText("시간 초과", {
      timeout: 15_000,
    });

    await typeCode(
      page,
      "function solution() { return typeof fetch + ',' + typeof importScripts + ',' + typeof XMLHttpRequest; }",
    );
    await page.getByRole("button", { name: "예시 실행" }).click();
    await expect(page.getByRole("table", { name: "테스트 결과" })).toContainText(
      '"undefined,undefined,undefined"',
    );
  });

  test("학습자가 풀고 제출하면 정답 기록이 남고, 해설을 단계별로 펼치고, 노트를 저장한다", async ({
    page,
  }) => {
    await demoLogin(page, "학습자");
    await page.goto("/problems/window-total");
    await typeCode(page, LOOM_SOLUTION);
    await page.getByRole("button", { name: "제출하고 채점" }).click();
    await expect(page.getByText(/정답 — 8개 가운데 8개 통과/)).toBeVisible();
    await expect(page.getByRole("table", { name: "내 제출 기록" })).toContainText("정답");

    await page.getByRole("button", { name: /1단계 보기/ }).click();
    await expect(page.getByRole("heading", { name: /문제 다시 읽기/ })).toBeFocused();

    // 정답을 맞혔으므로 모범 답안 해설은 확인 없이 펼친다.
    const editorial = page.getByRole("region", { name: "모범 답안 해설" });
    await editorial.getByRole("button", { name: "모범 답안 해설 펼치기" }).click();
    await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeFocused();

    const note = page.getByRole("textbox", { name: "나의 노트" });
    await note.click();
    await page.keyboard.type("창을 한 칸씩 옮긴다");
    await page.getByRole("button", { name: "노트 저장" }).click();
    await expect(page.getByText("노트를 저장했습니다.")).toBeVisible();
    // 이 문제를 풀었으므로 다음에 풀 문제를 권한다(이 문제가 아닌 다른 문제).
    const next = page
      .getByRole("paragraph")
      .filter({ hasText: "다음으로 풀 문제:" })
      .getByRole("link");
    await expect(next).toBeVisible();
    await expect(next).not.toHaveAttribute("href", "/problems/window-total");
    await expectNoAxeViolations(page);

    await page.goto("/me");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("한결");
    // 다음 문제 추천과 태그별 진행(태그마다 해결 비율 막대)이 보인다.
    await expect(page.getByRole("region", { name: "다음 문제" }).getByRole("link")).toBeVisible();
    expect(
      await page.getByRole("region", { name: "태그별 진행" }).getByRole("meter").count(),
    ).toBeGreaterThan(5);
    await expectNoAxeViolations(page);
  });
});

test.describe("기업 코딩 테스트", () => {
  test("기업 담당자가 테스트를 만들고, 학습자가 응시해 제출하면 결과와 코드가 보인다", async ({
    browser,
  }) => {
    const companyPage = await (await browser.newContext()).newPage();
    await demoLogin(companyPage, "기업 담당자");
    await expectNoAxeViolations(companyPage);
    await companyPage.getByRole("link", { name: "새 코딩 테스트" }).click();

    // 빈 제목·문제 없이 만들면 오류 요약으로 초점이 간다.
    await companyPage.getByRole("button", { name: "코딩 테스트 만들기" }).click();
    await expect(
      companyPage.getByRole("alert").filter({ hasText: "입력값을 확인해 주세요." }),
    ).toBeFocused();
    await expectNoAxeViolations(companyPage);

    await companyPage.getByRole("textbox", { name: "제목 (필수)" }).fill("E2E 테스트 채용");
    // 찾기로 문제를 좁혀 고르고, 고른 순서를 바꾸고, 하나를 뺀다.
    const search = companyPage.getByRole("searchbox", { name: "문제 찾기" });
    await search.fill("남은 실");
    await expect(companyPage.getByRole("checkbox")).toHaveCount(1);
    await companyPage.getByRole("checkbox", { name: /남은 실 모두 더하기/ }).check();
    await search.fill("");
    await companyPage.getByRole("checkbox", { name: /이어진 k가닥의 가장 큰 합/ }).check();
    const picked = companyPage
      .getByRole("region", { name: /고른 문제 2\/5/ })
      .getByRole("listitem");
    await expect(picked.first()).toContainText("남은 실 모두 더하기");
    await companyPage.getByRole("button", { name: "이어진 k가닥의 가장 큰 합 위로" }).click();
    await expect(picked.first()).toContainText("이어진 k가닥의 가장 큰 합");
    await companyPage.getByRole("button", { name: "남은 실 모두 더하기 빼기" }).click();
    await expect(companyPage.getByRole("heading", { name: "고른 문제 1/5" })).toBeVisible();
    await companyPage.getByRole("button", { name: "코딩 테스트 만들기" }).click();
    await expect(companyPage.getByText("코딩 테스트를 만들었습니다.")).toBeVisible();
    const code = (await companyPage.locator("dd").first().textContent())?.trim() ?? "";
    expect(code).toMatch(/^[A-Z0-9]{6}$/);

    const learnerPage = await (await browser.newContext()).newPage();
    await demoLogin(learnerPage, "학습자");
    await learnerPage.goto("/tests");
    await learnerPage.getByRole("textbox", { name: /초대 코드/ }).fill(code);
    await learnerPage.getByRole("button", { name: "응시 시작" }).click();
    await expect(
      learnerPage.getByRole("heading", { level: 1, name: "E2E 테스트 채용" }),
    ).toBeVisible();
    await expect(
      learnerPage.getByRole("tab", { name: /이어진 k가닥의 가장 큰 합/ }),
    ).toHaveAttribute("aria-selected", "true");
    // 코딩 테스트 중에는 단계별 해설·모범 답안 해설이 없다.
    await expect(learnerPage.getByRole("region", { name: "모범 답안 해설" })).toHaveCount(0);
    await expect(learnerPage.getByText(/스포일러 주의/)).toHaveCount(0);
    await typeCode(learnerPage, LOOM_SOLUTION);
    await learnerPage.getByRole("button", { name: "제출하고 채점" }).click();
    await expect(learnerPage.getByText(/정답 — 8개 가운데 8개 통과/)).toBeVisible();
    await expectNoAxeViolations(learnerPage);
    await learnerPage.getByRole("button", { name: "제출 마치기" }).click();
    await learnerPage.getByRole("button", { name: "응시 마치기" }).click();
    await expect(learnerPage.getByText("응시를 마쳤습니다. 점수 100점")).toBeVisible();

    await companyPage.reload();
    await expect(companyPage.getByText("100점")).toBeVisible();
    await companyPage.getByText(/이어진 k가닥의 가장 큰 합 ·/).click();
    await companyPage.getByRole("button", { name: "브라우저에서 다시 채점" }).click();
    await expect(companyPage.getByText(/기록과 같습니다/)).toBeVisible();
  });
});

test("한 서버에서 받은 로그인 세션이 다른 서버(따로 시드한 메모리 DB)에서도 통한다", async ({
  page,
}) => {
  // 서버리스 데모는 인스턴스마다 메모리 DB를 따로 시드한다. 3412는 3410과 따로 시드한 서버이고, 쿠키는 포트와 무관하게 간다.
  await demoLogin(page, "기업 담당자");
  await page.goto(`${WEB_FALLBACK}/company`);
  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
