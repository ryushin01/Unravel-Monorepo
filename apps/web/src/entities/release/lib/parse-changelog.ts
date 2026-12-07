// CHANGELOG.md를 읽어 "버전 · 날짜 · 한 줄 요약" 목록으로 바꾸는 순수 함수입니다. RSS 피드의 릴리스 소식에 씁니다.
// 릴리스 하나의 모양입니다.
export type Release = {
  version: string;
  // 날짜는 YYYY-MM-DD 모양의 문자열입니다.
  date: string;
  // 피드에 실을 순수 텍스트 요약입니다.
  summary: string;
};

// 요약이 길어지지 않게 하는 한도입니다: 소제목마다 항목 2개, 소제목 3개, 항목 하나 140자.
const MAX_BULLETS_PER_SECTION = 2;
const MAX_SECTIONS = 3;
const MAX_BULLET_LENGTH = 140;

// 마크다운 꾸밈(굵게·코드·링크)을 걷어 낸 순수 텍스트를 만듭니다.
function plain(text: string): string {
  // 꾸밈을 차례로 걷어 냅니다. 먼저 [글자](주소) 모양의 링크에서 글자만 남깁니다. $1은 첫 번째 괄호가 잡은 부분입니다.
  // 이어서 백틱·별표·밑줄을 지우고,
  // 여러 칸 공백과 줄바꿈을 공백 하나로 줄입니다.
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 한 항목에서 첫 문장(또는 앞부분)만 쓴다. 길면 말줄임표를 붙인다. */
// 한 항목에서 첫 문장(또는 앞부분)만 씁니다. 길면 말줄임표를 붙입니다.
function lead(text: string): string {
  // 마침표로 끝나는 첫 문장을 찾습니다. 없으면 전체를 씁니다.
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
// CHANGELOG.md(Keep a Changelog 형식)를 버전별 요약으로 바꿉니다.
// "## [x.y.z] - YYYY-MM-DD" 한 절이 릴리스 하나이고, "### 수정" 같은 소제목 아래 맨 앞 "- " 항목만 읽습니다.
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  // 지금 읽고 있는 릴리스입니다. 다음 버전 제목을 만나면 마무리해 목록에 넣습니다.
  let current: {
    version: string;
    date: string;
    sections: { name: string; bullets: string[] }[];
  } | null = null;

  // 읽던 릴리스를 마무리해 목록에 넣는 함수입니다.
  const flush = () => {
    if (!current) return;
    const parts = current.sections
      // 항목이 하나도 없는 소제목은 빼고, 한도만큼만 남깁니다.
      .filter((section) => section.bullets.length)
      .slice(0, MAX_SECTIONS)
      .map(
        (section) =>
          `${section.name}: ${section.bullets.slice(0, MAX_BULLETS_PER_SECTION).map(lead).join(" ")}`,
      );
    releases.push({ version: current.version, date: current.date, summary: parts.join(" / ") });
    current = null;
  };

  // 문서를 한 줄씩 읽습니다.
  for (const line of markdown.split("\n")) {
    // 버전 제목 줄인지 봅니다. 괄호 두 개가 버전과 날짜를 잡습니다.
    const header = line.match(/^##\s+\[(\d+\.\d+\.\d+)\]\s+-\s+(\d{4}-\d{2}-\d{2})\s*$/);
    if (header?.[1] && header[2]) {
      // 새 버전을 만났으니 앞의 릴리스를 마무리하고 새로 시작합니다.
      flush();
      current = { version: header[1], date: header[2], sections: [] };
      continue;
    }
    // 첫 버전 제목이 나오기 전의 줄(문서 소개)은 건너뜁니다.
    if (!current) continue;
    // 소제목 줄인지 봅니다.
    const section = line.match(/^###\s+(.+?)\s*$/);
    if (section?.[1]) {
      current.sections.push({ name: plain(section[1]), bullets: [] });
      continue;
    }
    // 항목 줄인지 봅니다. 들여 쓴 하위 항목("  - ")은 맞지 않아 건너뜁니다.
    const bullet = line.match(/^- (.+)$/);
    // at(-1)은 배열의 마지막 요소입니다. 지금 소제목에 항목을 붙입니다.
    const last = current.sections.at(-1);
    if (bullet?.[1] && last) last.bullets.push(plain(bullet[1]));
  }
  // 마지막 릴리스는 뒤에 버전 제목이 없으므로 여기서 마무리합니다.
  flush();
  return releases;
}
