export type Release = {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  /** 피드에 실을 순수 텍스트 요약 */
  summary: string;
};

const MAX_BULLETS_PER_SECTION = 2;
const MAX_SECTIONS = 3;
const MAX_BULLET_LENGTH = 140;

/** 마크다운 꾸밈(굵게·코드·링크)을 걷어 낸 순수 텍스트 */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 한 항목에서 첫 문장(또는 앞부분)만 쓴다. 길면 말줄임표를 붙인다. */
function lead(text: string): string {
  const sentence = text.match(/^(.+?[.。])(\s|$)/)?.[1] ?? text;
  const cut =
    sentence.length > MAX_BULLET_LENGTH
      ? `${sentence.slice(0, MAX_BULLET_LENGTH).trimEnd()}…`
      : sentence;
  return cut;
}

/**
 * CHANGELOG.md(Keep a Changelog)를 버전별 요약으로 바꾼다.
 * `## [x.y.z] - YYYY-MM-DD` 한 절이 릴리스 하나이고, `### 수정` 같은 소제목 아래 최상위 `- ` 항목만 읽는다.
 */
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let current: {
    version: string;
    date: string;
    sections: { name: string; bullets: string[] }[];
  } | null = null;

  const flush = () => {
    if (!current) return;
    const parts = current.sections
      .filter((section) => section.bullets.length)
      .slice(0, MAX_SECTIONS)
      .map(
        (section) =>
          `${section.name}: ${section.bullets.slice(0, MAX_BULLETS_PER_SECTION).map(lead).join(" ")}`,
      );
    releases.push({ version: current.version, date: current.date, summary: parts.join(" / ") });
    current = null;
  };

  for (const line of markdown.split("\n")) {
    const header = line.match(/^##\s+\[(\d+\.\d+\.\d+)\]\s+-\s+(\d{4}-\d{2}-\d{2})\s*$/);
    if (header?.[1] && header[2]) {
      flush();
      current = { version: header[1], date: header[2], sections: [] };
      continue;
    }
    if (!current) continue;
    const section = line.match(/^###\s+(.+?)\s*$/);
    if (section?.[1]) {
      current.sections.push({ name: plain(section[1]), bullets: [] });
      continue;
    }
    const bullet = line.match(/^- (.+)$/);
    const last = current.sections.at(-1);
    if (bullet?.[1] && last) last.bullets.push(plain(bullet[1]));
  }
  flush();
  return releases;
}
