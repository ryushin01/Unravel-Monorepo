import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { releases } from "../model/releases.generated";
import { parseChangelog } from "./parse-changelog";

const sample = `# 변경 기록

## [1.2.0] - 2026-11-24

### 추가

- **피드**: \`/feed.xml\` 로 [소식](https://example.com)을 낸다. 둘째 문장은 잘린다.
  - 들여쓴 항목은 읽지 않는다
- 사이트맵

### 수정

- 오류를 고쳤다

## [1.1.0] - 2026-11-22

첫 공개 버전입니다.

### 바뀜

- 화면을 바꿈
`;

describe("CHANGELOG 읽기", () => {
  it("릴리스마다 버전·날짜와 소제목별 첫 문장 요약을 만든다", () => {
    expect(parseChangelog(sample)).toEqual([
      {
        version: "1.2.0",
        date: "2026-11-24",
        summary: "추가: 피드: /feed.xml 로 소식을 낸다. 사이트맵 / 수정: 오류를 고쳤다",
      },
      { version: "1.1.0", date: "2026-11-22", summary: "바뀜: 화면을 바꿈" },
    ]);
  });

  it("마크다운 꾸밈과 링크 주소는 요약에 남지 않는다", () => {
    const [release] = parseChangelog(sample);
    expect(release?.summary).not.toMatch(/[`*]|https?:|\]\(/);
  });

  it("긴 항목은 140자에서 잘라 말줄임표를 붙인다", () => {
    const long = `## [1.0.0] - 2026-01-01\n\n### 추가\n\n- ${"가".repeat(300)}\n`;
    const [release] = parseChangelog(long);
    expect(release?.summary).toBe(`추가: ${"가".repeat(140)}…`);
  });

  it("버전 절이 없으면 빈 목록", () => {
    expect(parseChangelog("# 변경 기록\n\n내용 없음")).toEqual([]);
  });
});

describe("releases.generated.ts", () => {
  it("CHANGELOG.md와 같다(고쳤다면 `yarn workspace @unravel/web releases`로 다시 만든다)", () => {
    const changelog = readFileSync(resolve(process.cwd(), "../../CHANGELOG.md"), "utf8");
    expect(releases).toEqual(parseChangelog(changelog));
  });
});
