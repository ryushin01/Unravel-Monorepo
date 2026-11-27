import { assessmentInputSchema, inviteCodeSchema, scoreOf } from "./assessment";
import {
  caseStatusLabel,
  caseStatusSchema,
  isSameValue,
  stableStringify,
  summarize,
  verdictLabel,
  verdictSchema,
} from "./judge";
import { parseProblemFilter } from "./problem";
import { doc, p, parseRichDoc, plainText, t, ul } from "./rich-text";

describe("채점 비교", () => {
  it("객체 키 순서와 상관없이 같은 값으로 본다", () => {
    expect(isSameValue({ b: 1, a: [1, { d: 2, c: 3 }] }, { a: [1, { c: 3, d: 2 }], b: 1 })).toBe(
      true,
    );
    expect(isSameValue([1, 2], [2, 1])).toBe(false);
    expect(isSameValue(1, "1")).toBe(false);
  });

  it("undefined와 무한대도 구분해 적는다", () => {
    expect(stableStringify(undefined)).toBe("undefined");
    expect(stableStringify(Number.POSITIVE_INFINITY)).toBe("Infinity");
    expect(isSameValue(null, undefined)).toBe(false);
  });

  it("전체 판정은 시간 초과 > 실행 오류 > 오답 순으로 앞선다", () => {
    const r = (status: "passed" | "failed" | "error" | "timeout") => ({
      status,
      durationMs: 1,
      logs: [],
    });
    expect(summarize([r("passed"), r("passed")]).verdict).toBe("accepted");
    expect(summarize([r("passed"), r("failed"), r("error")]).verdict).toBe("error");
    expect(summarize([r("failed"), r("timeout"), r("error")])).toMatchObject({
      verdict: "timeout",
      passed: 0,
      total: 3,
    });
    expect(summarize([]).verdict).toBe("wrong");
  });
});

describe("서식 문서", () => {
  it("허용한 노드만 통과한다", () => {
    const valid = doc(p("안녕 ", t("굵게", "bold")), ul(["하나"]));
    expect(parseRichDoc(valid)).toEqual(valid);
    expect(() =>
      parseRichDoc({ type: "doc", content: [{ type: "image", attrs: { src: "x" } }] }),
    ).toThrow();
    expect(() =>
      parseRichDoc({
        type: "doc",
        content: [{ type: "text", text: "x", marks: [{ type: "link" }] }],
      }),
    ).toThrow();
  });

  it("평문을 뽑는다", () => {
    expect(plainText(doc(p("가", t("나", "code")), ul(["다"], ["라"])))).toBe("가나\n다\n라");
  });
});

describe("입력 검증", () => {
  it("URL 검색어에서 잘못된 난이도는 버린다", () => {
    expect(parseProblemFilter({ level: "9", q: " 스택 ", tag: ["a", "b"] })).toEqual({
      q: "스택",
      level: undefined,
      tag: undefined,
    });
    expect(parseProblemFilter({ level: "2" })).toMatchObject({ level: 2 });
  });

  it("초대 코드는 대문자로 바꿔 6자인지 본다", () => {
    expect(inviteCodeSchema.parse(" byeol1 ")).toBe("BYEOL1");
    expect(inviteCodeSchema.safeParse("ABC").success).toBe(false);
  });

  it("코딩 테스트 시간은 10~240분, 문제는 1~5개", () => {
    const base = { title: "테스트", description: "", problemSlugs: ["a"] };
    expect(assessmentInputSchema.safeParse({ ...base, durationMinutes: "60" }).success).toBe(true);
    expect(assessmentInputSchema.safeParse({ ...base, durationMinutes: 5 }).success).toBe(false);
    expect(
      assessmentInputSchema.safeParse({ ...base, durationMinutes: 60, problemSlugs: [] }).success,
    ).toBe(false);
  });

  it("점수는 문제별 최고 통과율의 평균이다", () => {
    expect(scoreOf({ a: { passed: 5, total: 5 }, b: { passed: 1, total: 2 } }, 2)).toBe(75);
    expect(scoreOf({ a: { passed: 5, total: 5 } }, 3)).toBe(33);
    expect(scoreOf({}, 0)).toBe(0);
  });
});

describe("판정 문구", () => {
  it("판정마다 예전과 같은 문구를 돌려준다", () => {
    expect(
      ["accepted", "wrong", "error", "timeout"].map((v) => verdictLabel(verdictSchema.parse(v))),
    ).toEqual(["정답", "오답", "실행 오류", "시간 초과"]);
    expect(
      ["passed", "failed", "error", "timeout"].map((v) =>
        caseStatusLabel(caseStatusSchema.parse(v)),
      ),
    ).toEqual(["통과", "실패", "실행 오류", "시간 초과"]);
  });
});
