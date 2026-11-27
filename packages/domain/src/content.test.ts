import {
  contentDocSchema,
  markdown,
  markdownCodeBlocks,
  richDocToMarkdown,
  toMarkdownSource,
} from "./content";
import { codeBlock, doc, h, ol, p, t, ul } from "./rich-text";

describe("richDocToMarkdown", () => {
  it("제목·목록·강조·인라인 코드·코드 블록을 마크다운으로 바꾼다", () => {
    const legacy = doc(
      p("길이가 ", t("k 이상", "bold"), "인 실만 ", t("기울임", "italic"), " ", t("x", "code")),
      h(3, "입력"),
      ul([t("lengths", "code"), ": 배열"], ["둘째"]),
      ol(["하나"], ["둘"]),
      codeBlock("const a = 1;"),
    );
    expect(richDocToMarkdown(legacy)).toBe(
      [
        "길이가 **k 이상**인 실만 *기울임* `x`",
        "### 입력",
        "- `lengths`: 배열\n- 둘째",
        "1. 하나\n2. 둘",
        "```javascript\nconst a = 1;\n```",
      ].join("\n\n"),
    );
  });

  it("글자 속 마크다운·수식·표 기호는 이스케이프해 글자 그대로 보이게 한다", () => {
    expect(richDocToMarkdown(doc(p("a*b_c $5 | [x] <y> `z`")))).toBe(
      "a\\*b\\_c \\$5 \\| \\[x\\] \\<y\\> \\`z\\`",
    );
    expect(richDocToMarkdown(doc(p("# 제목 아님")))).toBe("\\# 제목 아님");
    expect(richDocToMarkdown(doc(p("1. 목록 아님")))).toBe("1\\. 목록 아님");
    expect(richDocToMarkdown(doc(p("- 목록 아님")))).toBe("\\- 목록 아님");
  });

  it("강조 앞뒤 공백은 밖으로 빼고, 백틱이 든 코드는 더 긴 펜스로 감싼다", () => {
    expect(richDocToMarkdown(doc(p(t(" 굵게 ", "bold"), "끝")))).toBe(" **굵게** 끝");
    expect(richDocToMarkdown(doc(p(t("a`b", "code"))))).toBe("``a`b``");
    expect(richDocToMarkdown(doc(codeBlock("```\nx\n```", "")))).toBe("````\n```\nx\n```\n````");
  });
});

describe("contentDocSchema", () => {
  it("마크다운과 옛 Tiptap JSON을 함께 받고, 모르는 모양은 거절한다", () => {
    expect(contentDocSchema.parse(markdown("# 안녕"))).toEqual(markdown("# 안녕"));
    const legacy = doc(p("옛 형식"));
    expect(contentDocSchema.parse(legacy)).toEqual(legacy);
    expect(contentDocSchema.safeParse({ type: "html", source: "<b>x</b>" }).success).toBe(false);
    expect(contentDocSchema.safeParse(markdown("x".repeat(20_001))).success).toBe(false);
  });

  it("toMarkdownSource는 어느 형식이든 마크다운 원문을 돌려준다", () => {
    expect(toMarkdownSource(markdown("**a**"))).toBe("**a**");
    expect(toMarkdownSource(doc(p(t("a", "bold"))))).toBe("**a**");
  });
});

describe("markdownCodeBlocks", () => {
  it("펜스 코드 블록의 언어와 코드를 꺼낸다", () => {
    expect(
      markdownCodeBlocks("앞\n\n```javascript\nfunction solution() {}\n```\n\n````\n```\n````"),
    ).toEqual([
      { language: "javascript", code: "function solution() {}" },
      { language: "", code: "```" },
    ]);
  });
});
