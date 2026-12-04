import { doc, markdown, p, richDocToMarkdown, t } from "@unravel/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { renderContent, renderMarkdown } from "./index";

async function html(source: string, headingOffset = 0) {
  return renderToStaticMarkup(await renderMarkdown(source, { idPrefix: "t", headingOffset }));
}

describe("마크다운 파이프라인", () => {
  it("표·강조·인라인 코드를 그린다(한국어 옆 강조 포함)", async () => {
    const out = await html("**'이상'**이므로 `x`\n\n| 입력 | 출력 |\n| --- | --- |\n| 1 | 2 |");
    expect(out).toContain("<strong>&#x27;이상&#x27;</strong>이므로");
    expect(out).toContain("<code>x</code>");
    expect(out).toContain("<table><thead><tr><th>입력</th><th>출력</th>");
  });

  it("수식은 KaTeX HTML과 함께 화면 읽기 프로그램용 MathML을 낸다", async () => {
    const out = await html("시간은 $O(n \\log n)$입니다.\n\n$$\n\\frac{a}{b}\n$$");
    expect(out).toContain(
      '<span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML">',
    );
    expect(out).toContain('<annotation encoding="application/x-tex">O(n \\log n)</annotation>');
    expect(out).toContain('class="katex-html" aria-hidden="true"');
    expect(out).toContain('<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">');
    expect(out).toContain('style="height:1em;vertical-align:-0.25em"');
  });

  it("코드 블록은 Shiki 색 변수와 언어 이름표·이름 있는 스크롤 영역을 갖는다", async () => {
    const out = await html(
      "```javascript\nconst a = 1;\n```\n\n```\n그냥 글\n```\n\n```rust\nfn main() {}\n```",
    );
    expect(out).toContain('<figcaption class="codeLang">JavaScript</figcaption>');
    expect(out).toContain('role="region" aria-label="JavaScript 코드" tabindex="0"');
    expect(out).toMatch(/style="--shiki-dark:#[0-9A-F]{6};--shiki-light:#[0-9A-F]{6}"/);
    expect(out).toContain('<figcaption class="codeLang">텍스트</figcaption>');
    // 강조 문법이 없는 언어도 이름표를 달고 글자 그대로 보인다.
    expect(out).toContain('<figcaption class="codeLang">rust</figcaption>');
    expect(out).toContain("fn main() {}");
  });

  it("제목은 단계만큼 내리고, 접두사 붙은 id와 접근 가능한 이름의 앵커 링크를 단다", async () => {
    const out = await html("## 입력", 1);
    expect(out).toBe(
      '<h3 id="md-t-입력">입력<a class="headingAnchor" href="#md-t-입력"><span class="srOnly">‘입력’ 제목으로 바로 가는 링크</span><span aria-hidden="true">#</span></a></h3>',
    );
  });

  it("idPrefix는 영문 소문자·숫자·하이픈만 받는다", async () => {
    await expect(renderMarkdown("a", { idPrefix: 'x" onclick=' })).rejects.toThrow();
  });

  it("옛 Tiptap JSON 본문도 같은 결과로 그린다", async () => {
    const legacy = doc(p("길이가 ", t("k 이상", "bold"), "인 실만 ", t("lengths", "code")));
    const fromLegacy = renderToStaticMarkup(await renderContent(legacy, { idPrefix: "a" }));
    const fromMarkdown = renderToStaticMarkup(
      await renderContent(markdown(richDocToMarkdown(legacy)), { idPrefix: "a" }),
    );
    expect(fromLegacy).toBe(fromMarkdown);
    expect(fromLegacy).toBe("<p>길이가 <strong>k 이상</strong>인 실만 <code>lengths</code></p>");
  });
});

describe("XSS: 백오피스 입력은 걸러진다", () => {
  it.each([
    ["script 태그", "<script>alert(1)</script>", /<script/i],
    ["이벤트 속성", '<img src="x" onerror="alert(1)">', /onerror|<img/i],
    ["인라인 HTML 이벤트", '<a href="#" onclick="alert(1)">x</a>', /onclick/i],
    ["iframe", '<iframe src="https://evil.example"></iframe>', /<iframe/i],
    ["style 태그", "<style>body{display:none}</style>", /<style/i],
    ["svg 이벤트", '<svg onload="alert(1)"></svg>', /onload/i],
  ])("%s를 버린다", async (_name, source, forbidden) => {
    expect(await html(source)).not.toMatch(forbidden);
  });

  it.each([
    ["javascript:", "[누르기](javascript:alert(1))"],
    ["대소문자 섞은 javascript:", "[누르기](JaVaScRiPt:alert(1))"],
    ["data:", "[누르기](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)"],
    ["vbscript:", "[누르기](vbscript:msgbox(1))"],
    ["자동 링크", "<javascript:alert(1)>"],
    ["참조 링크", "[누르기][x]\n\n[x]: javascript:alert(1)"],
  ])("%s 링크의 주소를 지운다", async (_name, source) => {
    const out = await html(source);
    expect(out).toContain("<a>");
    expect(out).not.toMatch(/href=/i);
  });

  it("이미지는 그리지 않는다(바깥 주소는 오프라인에서 깨지고 javascript:도 막는다)", async () => {
    expect(await html("![그림](javascript:alert(1)) ![b](https://example.com/a.png)")).not.toMatch(
      /<img|<link|javascript:|example\.com/i,
    );
  });

  it("안전한 링크는 남긴다", async () => {
    expect(await html("[문서](https://example.com) [위로](#md-t-x)")).toContain(
      '<a href="https://example.com">문서</a> <a href="#md-t-x">위로</a>',
    );
  });

  it("KaTeX의 \\href·\\htmlClass·\\htmlStyle은 링크·속성을 만들지 않는다", async () => {
    const out = await html(
      "$\\href{javascript:alert(1)}{x}$ $\\htmlClass{evil}{y}$ $\\htmlStyle{background:url(x)}{z}$",
    );
    // 원문(TeX)은 MathML annotation 안의 글자로만 남고, 링크·class·style 속성은 생기지 않는다.
    expect(out).not.toMatch(/<a |href=|class="evil"|style="background/i);
  });

  it("KaTeX CSS가 모양을 주는 클래스(줄·첨자 배치·접두사 붙은 이름)는 정화 뒤에도 남는다", async () => {
    const out = await html("$\\overline{AB} + \\underline{x} + x_i^2$");
    // 0.18부터 내부 클래스에 katex- 접두사가 붙었다(base → katex-base, strut → katex-strut).
    expect(out).toContain('class="katex-base"');
    expect(out).toContain('class="katex-strut"');
    // 지워지면 \overline·\underline의 줄이 보이지 않고 첨자 세로 배치가 어긋난다.
    expect(out).toContain('class="overline-line"');
    expect(out).toContain('class="underline-line"');
    expect(out).toContain('class="vlist-t vlist-t2"');
  });

  it("코드 블록 언어 이름에 넣은 마크업은 글자로만 보인다", async () => {
    const out = await html("```<img/src=x/onerror=alert(1)>\nx\n```");
    expect(out).not.toMatch(/<img|onerror/i);
    expect(out).toContain('<figcaption class="codeLang">코드</figcaption>');
  });

  it("제목 글자에 넣은 따옴표·꺾쇠는 id·이름에서 글자로 다뤄진다", async () => {
    const out = await html('## "><img src=x onerror=alert(1)>');
    expect(out).not.toMatch(/<img|onerror="/i);
  });
});
