import { expect, test } from "@playwright/test";
import { z } from "zod";
import { expectNoAxeViolations } from "./helpers";

// 접근성 전수 검사: 공개 문제 100개마다 문제 설명, 단계별 해설을 모두 펼친 상태, 모범 답안 해설을 펼친 상태를
// axe(WCAG 2.2 AA)로 검사한다. 마크다운 본문(표·수식·코드)의 대비·이름·구조 문제를 문제마다 잡는다.
// 다른 화면·상태는 web·admin·offline·storybook 검사가 맡는다.

const textSchema = z.string();
const LEVELS = [1, 2, 3, 4, 5] as const;

// 난이도마다 테스트 하나로 나눠 워커 여러 개가 함께 돌게 한다. 문제 목록은 ?level=로 거른다.
for (const level of LEVELS) {
  test(`Lv.${level} 문제 20개: 설명·모든 단계·모범 답안 해설에 axe 위반이 없다`, async ({
    page,
    request,
  }) => {
    test.setTimeout(300_000);
    const html = textSchema.parse(await (await request.get(`/problems?level=${level}`)).text());
    const slugs = [
      ...new Set([...html.matchAll(/href="\/problems\/([a-z0-9-]+)"/g)].map((m) => m[1] ?? "")),
    ];
    expect(slugs.length).toBe(20);
    for (const slug of slugs) {
      await test.step(slug, async () => {
        await page.goto(`/problems/${slug}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const reveal = page.getByRole("button", { name: /단계 보기/ });
        // 펼치기는 화면 전환(<ViewTransition>)이라 클릭 직후에는 이전 버튼이 잠깐 남고,
        // 앞 단계의 전환 움직임(약 0.25초) 중에 누른 클릭은 브라우저가 페이지로 넘기지 않는다.
        // 그래서 누른 버튼의 이름이 바뀔 때까지 다시 눌러 본다.
        while ((await reveal.count()) > 0) {
          const name = (await reveal.first().textContent()) ?? "";
          await expect(async () => {
            const button = page.getByRole("button", { name, exact: true });
            if ((await button.count()) > 0) await button.click({ timeout: 1000 });
            await expect(button).toHaveCount(0, { timeout: 1000 });
          }).toPass();
        }
        await expect(page.getByText("모든 단계를 펼쳤습니다.")).toBeVisible();
        const editorial = page.getByRole("region", { name: "모범 답안 해설" });
        await editorial.getByRole("button", { name: "해설 보기" }).click();
        await editorial.getByRole("button", { name: "네, 해설을 봅니다" }).click();
        await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeVisible();
        await expectNoAxeViolations(page);
      });
    }
  });
}
