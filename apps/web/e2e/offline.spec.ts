import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, typeCode } from "./helpers";
import { ADMIN, ADMIN_FALLBACK, WEB, WEB_FALLBACK } from "./ports";

// 포트폴리오는 바깥이 끊겨도 화면이 비거나 깨지면 안 된다. 두 환경에서 모든 라우트와 주요 상태를 돌며
// 내용이 뜨는지, axe(WCAG 2.2 AA) 위반이 없는지, 브라우저가 localhost 밖으로 요청하지 않는지 확인한다.
// - 로컬 실행: .env·DB·API 없이(NEXT_PUBLIC_DEMO=1, 메모리 PGlite) 띄운 3410(웹)·3411(백오피스)
// - 배포본에서 API·DB가 끊김: API_URL이 닿지 않는 3412(웹), DATABASE_URL이 닿지 않는 3413(백오피스).
//   같은 메모리 시드로 대신하고 "오프라인 데이터로 표시 중" 안내(role=status)를 띄운다.
// 두 환경 모두 브라우저에서 localhost 밖으로 나가는 요청을 끊는다(완전 오프라인: 글꼴·KaTeX·Shiki 결과 포함).

type Env = { name: string; web: string; admin: string; fallback: boolean };

const ENVS: Env[] = [
  {
    name: "로컬 실행(.env 없음)",
    web: WEB,
    admin: ADMIN,
    fallback: false,
  },
  {
    name: "API·DB 끊김(배포본 대체)",
    web: WEB_FALLBACK,
    admin: ADMIN_FALLBACK,
    fallback: true,
  },
];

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

/** localhost 밖으로 나가는 요청을 모두 끊고, 끊은 주소를 모은다. */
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

/** 쪽 제목(h1)이 보이고, 대체 환경이면 오프라인 안내가 뜨며, axe 위반이 없다. */
async function expectScreen(page: Page, env: Env, heading: string | RegExp) {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  const notice = page.getByRole("status").filter({ hasText: "오프라인 데이터로 표시 중" });
  if (env.fallback) {
    await expect(notice).toBeVisible();
    // 대체 중에 한 저장·제출은 원래 서버에 남지 않으므로, 안내가 그 사실을 말해야 한다.
    await expect(notice).toContainText("서버에 저장되지 않아");
  } else await expect(notice).toHaveCount(0);
  await expectNoAxeViolations(page);
}

async function demoLogin(page: Page, env: Env, role: "학습자" | "기업 담당자") {
  await page.goto(`${env.web}/login`);
  await page.getByRole("button", { name: `${role}로 둘러보기` }).click();
  await page.waitForURL(role === "학습자" ? "**/problems" : "**/company");
}

async function adminLogin(page: Page, env: Env) {
  await page.goto(`${env.admin}/login`);
  await expectNoAxeViolations(page);
  await page.getByRole("button", { name: "운영자로 둘러보기" }).click();
  await page.waitForURL(`${env.admin}/`);
}

/** 불러온 글꼴 이름(같은 주소에서 내려온 것만 불러와진다) */
async function loadedFonts(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((font) => font.status === "loaded")
      .map((font) => font.family.replaceAll('"', ""));
  });
}

for (const env of ENVS) {
  test.describe(`오프라인 · ${env.name}`, () => {
    // 화면을 여러 개 도는 긴 흐름이라 시간을 넉넉히 둔다.
    test.describe.configure({ timeout: 240_000 });

    let blocked: string[] = [];
    test.beforeEach(async ({ context }) => {
      blocked = await blockExternal(context);
    });
    test.afterEach(() => {
      expect(blocked).toEqual([]);
    });

    test("유저 웹(로그인 전): 첫 화면·문제·해설·수식·코드·피드·없는 쪽", async ({ page }) => {
      await page.goto(`${env.web}/`);
      await expect(page.getByRole("heading", { level: 1, name: /Unravel/ })).toBeVisible();
      await expectNoAxeViolations(page);
      expect(await loadedFonts(page)).toEqual(
        expect.arrayContaining(["Bellefair", "Cormorant Garamond", "JetBrains Mono"]),
      );

      // 인트로: 글꼴·지구 지도·고리 이미지가 저장소 안에서 내려와 외부 요청이 없다
      await page.goto(`${env.web}/intro`);
      await expect(page.getByRole("heading", { level: 1, name: /Unravel/i })).toBeVisible();
      await expectNoAxeViolations(page);
      expect(await loadedFonts(page)).toEqual(expect.arrayContaining(["League Gothic"]));

      await page.goto(`${env.web}/problems`);
      await expectScreen(page, env, "문제");
      // 100문제를 한 쪽에 20개씩 다섯 쪽으로 나눠 보여 줍니다.
      await expect(page.getByRole("list", { name: "문제 목록" }).getByRole("listitem")).toHaveCount(
        20,
      );
      await expect(page.getByText("100문제 · 1/5쪽")).toBeVisible();
      await page.goto(`${env.web}/problems?level=5`);
      await expect(page.getByRole("list", { name: "문제 목록" }).getByRole("listitem")).toHaveCount(
        20,
      );

      // 문제: 마크다운 표·제목 앵커, 단계별 해설의 수식(KaTeX 글꼴·MathML)·Shiki 코드, 모범 답안 해설
      await page.goto(`${env.web}/problems/short-ends`);
      await expectScreen(page, env, "자투리 골라내기");
      const statement = page.getByRole("region", { name: "문제", exact: true });
      await expect(statement.getByRole("table")).toContainText("같으면 아님");
      await page.getByRole("button", { name: "예시 실행" }).click();
      await expect(page.getByText(/예시 2개 가운데 \d개 통과/)).toBeVisible();
      for (let step = 1; step <= 5; step++) {
        await page.getByRole("button", { name: new RegExp(`${step}단계 보기`) }).click();
      }
      const steps = page.getByRole("region", { name: "단계별 해설" });
      await expect(steps.locator("annotation").first()).toHaveText("O(n)");
      await expect(steps.getByRole("region", { name: "JavaScript 코드" })).toContainText(
        "function solution(lengths, k)",
      );
      expect(await loadedFonts(page)).toEqual(expect.arrayContaining(["KaTeX_Math"]));
      const editorial = page.getByRole("region", { name: "모범 답안 해설" });
      await editorial.getByRole("button", { name: "해설 보기" }).click();
      await editorial.getByRole("button", { name: "네, 해설을 봅니다" }).click();
      await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeFocused();
      await expectNoAxeViolations(page);

      await page.goto(`${env.web}/login`);
      await expectScreen(page, env, "들어가기");

      for (const path of ["/feed.xml", "/sitemap.xml", "/robots.txt"]) {
        const response = await page.request.get(`${env.web}${path}`);
        expect(response.status(), path).toBe(200);
        expect((await response.text()).length, path).toBeGreaterThan(50);
      }
      // 피드는 최신순 50건까지라 가장 최근 문제가 들어 있다.
      expect(await page.request.get(`${env.web}/feed.xml`).then((r) => r.text())).toContain(
        "겹쳐 널린 천의 넓이",
      );

      const missing = await page.goto(`${env.web}/no-such-page`);
      expect(missing?.status()).toBe(404);
      await expectScreen(page, env, "찾는 페이지가 없습니다");

      await page.goto(`${env.web}/storybook/index.html`);
      await expect(page.locator("#storybook-preview-iframe")).toBeAttached();
    });

    test("유저 웹(학습자): 제출·채점·기록·노트·내 학습·초대 코드 화면", async ({ page }) => {
      await demoLogin(page, env, "학습자");
      await expectScreen(page, env, "문제");

      await page.goto(`${env.web}/problems/window-total`);
      await typeCode(page, LOOM_SOLUTION);
      await page.getByRole("button", { name: "제출하고 채점" }).click();
      await expect(page.getByText(/정답 — 8개 가운데 8개 통과/)).toBeVisible();
      await expect(page.getByRole("table", { name: "내 제출 기록" })).toContainText("정답");
      const note = page.getByRole("textbox", { name: "나의 노트" });
      await note.click();
      await page.keyboard.type("오프라인에서도 저장");
      await page.getByRole("button", { name: "노트 저장" }).click();
      await expect(page.getByText("노트를 저장했습니다.")).toBeVisible();
      await expectNoAxeViolations(page);

      await page.goto(`${env.web}/me`);
      await expectScreen(page, env, /님의 학습/);
      await expect(page.getByRole("table", { name: "최근 제출" })).toContainText(
        "이어진 k가닥의 가장 큰 합",
      );

      await page.goto(`${env.web}/tests`);
      await expectScreen(page, env, "코딩 테스트 응시");
    });

    test("유저 웹(기업·응시): 테스트 만들기·응시·채점·결과·다시 채점", async ({ browser }) => {
      const companyContext = await browser.newContext();
      const companyBlocked = await blockExternal(companyContext);
      const company = await companyContext.newPage();
      await demoLogin(company, env, "기업 담당자");
      await expectScreen(company, env, "코딩 테스트");
      await company.getByRole("link", { name: "새 코딩 테스트" }).click();
      await expectScreen(company, env, "새 코딩 테스트");
      await company.getByRole("textbox", { name: "제목 (필수)" }).fill("오프라인 채용");
      await company.getByRole("checkbox", { name: /이어진 k가닥의 가장 큰 합/ }).check();
      await company.getByRole("button", { name: "코딩 테스트 만들기" }).click();
      await expect(company.getByText("코딩 테스트를 만들었습니다.")).toBeVisible();
      await expectScreen(company, env, "오프라인 채용");
      const code = (await company.locator("dd").first().textContent())?.trim() ?? "";

      const learnerContext = await browser.newContext();
      const learnerBlocked = await blockExternal(learnerContext);
      const learner = await learnerContext.newPage();
      await demoLogin(learner, env, "학습자");
      await learner.goto(`${env.web}/tests`);
      await learner.getByRole("textbox", { name: /초대 코드/ }).fill(code);
      await learner.getByRole("button", { name: "응시 시작" }).click();
      await expectScreen(learner, env, "오프라인 채용");
      await expect(learner.getByRole("tabpanel")).toContainText("이어진 k가닥의 가장 큰 합");
      await typeCode(learner, LOOM_SOLUTION);
      await learner.getByRole("button", { name: "제출하고 채점" }).click();
      await expect(learner.getByText(/정답 — 8개 가운데 8개 통과/)).toBeVisible();
      await learner.getByRole("button", { name: "제출 마치기" }).click();
      await learner.getByRole("button", { name: "응시 마치기" }).click();
      await expect(learner.getByText("응시를 마쳤습니다. 점수 100점")).toBeVisible();
      await expectNoAxeViolations(learner);

      await company.reload();
      await expect(company.getByText("100점")).toBeVisible();
      await company.getByText(/이어진 k가닥의 가장 큰 합 ·/).click();
      await company.getByRole("button", { name: "브라우저에서 다시 채점" }).click();
      await expect(company.getByText(/기록과 같습니다/)).toBeVisible();
      await expectNoAxeViolations(company);

      expect([...companyBlocked, ...learnerBlocked]).toEqual([]);
      await companyContext.close();
      await learnerContext.close();
    });

    test("백오피스: 모든 화면·미리보기·검증·다시 채점", async ({ page }) => {
      await adminLogin(page, env);
      await expectScreen(page, env, "대시보드");
      expect(await loadedFonts(page)).toEqual(expect.arrayContaining(["Geist"]));

      await page.goto(`${env.admin}/problems`);
      await expectScreen(page, env, "문제 관리");
      await page
        .getByRole("link", { name: /자투리 골라내기/ })
        .first()
        .click();
      await expectScreen(page, env, "자투리 골라내기");
      // 서버 미리보기: 시드의 표와 단계 4의 수식·코드가 그대로 그려진다.
      await expect(
        page.getByRole("region", { name: "설명 미리보기" }).getByRole("table"),
      ).toContainText("같으면 아님");
      await expect(
        page.getByRole("region", { name: "4단계 본문 미리보기" }).locator("annotation").first(),
      ).toHaveText("O(n)");
      await page.getByRole("button", { name: "참고 풀이로 테스트 검증" }).click();
      await expect(page.getByText(/참고 풀이 검증: 정답/)).toBeVisible();

      await page.goto(`${env.admin}/problems/new`);
      await expectScreen(page, env, "새 문제");

      await page.goto(`${env.admin}/users`);
      await expectScreen(page, env, "사용자");
      await expect(page.getByText("hiring@byeolbit.example")).toBeVisible();

      await page.goto(`${env.admin}/submissions`);
      await expectScreen(page, env, "제출 기록");
      await page
        .getByText(/남은 실 모두 더하기 · 한결/)
        .first()
        .click();
      await page.getByRole("button", { name: "브라우저에서 다시 채점" }).first().click();
      await expect(page.getByText(/다시 채점: 정답/)).toBeVisible();

      const missing = await page.goto(`${env.admin}/no-such-page`);
      expect(missing?.status()).toBe(404);
      await expectScreen(page, env, "찾는 페이지가 없습니다");
    });
  });
}
