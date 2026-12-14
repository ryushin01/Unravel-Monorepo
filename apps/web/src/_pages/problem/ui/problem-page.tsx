// 문제 상세 화면(/problems/<slug>)입니다. 왼쪽에 문제·예시·단계별 해설·모범 답안 해설·노트·제출 기록, 오른쪽에 풀이 편집기가 있습니다.
import { isAppError } from "@unravel/core";
import {
  formatMemoryLimit,
  formatTimeLimit,
  levelLabel,
  nextProblem,
  stableStringify,
} from "@unravel/domain";
import { renderProblem } from "@unravel/markdown";
import { Badge, LevelBadge, MarkdownView, Panel } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
// ViewTransition은 React 19.3의 화면 전환 컴포넌트입니다. 목록의 문제 제목이 이 화면의 제목으로 이어지며 움직이게 합니다.
import { Suspense, ViewTransition } from "react";
import { getCatalog, getProblemMeta } from "@/entities/problem/index.server";
import { SolveWorkspace } from "@/features/solve";
import { api, getSession, requestScope, sessionToken } from "@/shared/api/index.server";
import { breadcrumbJsonLd, learningResourceJsonLd, pageAlternates, percent } from "@/shared/lib";
import { JsonLd, Loading } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { EditorialPanel } from "./editorial-panel";
import { NoteEditor } from "./note-editor";
import styles from "./problem.module.scss";
import { StepsPanel } from "./steps-panel";
import { SubmissionHistory } from "./submission-history";

// 주소의 [slug] 값은 Promise로 옵니다.
type Params = Promise<{ slug: string }>;

// 문제 하나를 읽습니다. 없으면 "찾을 수 없음" 화면으로 보냅니다.
async function loadProblem(slug: string) {
  // 제출 수처럼 계속 바뀌는 값이 들어 있으므로 "요청 시점에 읽는다"고 표시합니다(캐시하지 않습니다).
  await requestScope();
  try {
    return await api().getProblem(slug);
  } catch (error) {
    // 없는 문제이거나 공개되지 않은 문제입니다.
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }
}

// 브라우저 탭 제목과 설명을 만듭니다. 문제마다 달라서 함수로 만듭니다(generateMetadata).
export async function problemMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  // 제목은 캐시된 값에서 읽습니다. 머리말이 본문을 기다리게 하지 않기 위해서입니다.
  const meta = await getProblemMeta(slug);
  // 문제를 찾았으면 제목·설명·대표 주소를, 못 찾았으면 기본 제목을 돌려줍니다.
  return meta
    ? {
        title: meta.title,
        description: meta.summary,
        alternates: pageAlternates(`/problems/${slug}`),
      }
    : { title: "문제" };
}

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function ProblemBody({ params }: { params: Params }) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  const { slug } = await params;
  // 문제와 로그인 정보는 서로 기다릴 필요가 없어 동시에 읽습니다.
  const [problem, user] = await Promise.all([loadProblem(slug), getSession()]);
  // 마크다운(문제 설명·해설)을 서버에서 React 요소로 바꿉니다(remark·rehype·KaTeX·Shiki). 이 무거운 도구들이 브라우저 번들에 들어가지 않습니다.
  const rendered = await renderProblem(problem);
  // 학습자만 노트와 풀이 상태를 가집니다.
  const isLearner = user?.role === "learner";
  const token = isLearner ? await sessionToken() : null;
  // 학습자일 때만 노트와 풀이 상태를 동시에 읽습니다. 아니면 둘 다 null입니다.
  // 학습자에게만 노트·풀이 상태·문제 목록(다음 문제 추천용)을 동시에 읽습니다.
  const [note, statuses, catalog] = isLearner
    ? await Promise.all([api().getNote(token, slug), api().problemStatuses(token), getCatalog()])
    : [null, null, null];
  // 이 문제를 이미 풀었는지입니다. ?.는 statuses가 null이어도 오류 없이 undefined를 돌려줍니다.
  const solved = statuses?.[slug] === "solved";
  // 이 문제 다음에 풀 문제입니다: 같은 난이도·같은 태그를 먼저, 그다음 한 단계 위(domain/learning.ts).
  const next = catalog && statuses ? nextProblem(catalog, statuses, problem) : null;

  // 구조화 데이터에 쓸 이 문제의 주소입니다.
  const path = `/problems/${problem.slug}`;

  return (
    <div className={styles.layout}>
      {/* 검색 엔진용 구조화 데이터입니다: "학습 자료"와 "위치 경로(Unravel > 문제 > 제목)". */}
      <JsonLd
        data={learningResourceJsonLd({
          name: problem.title,
          description: problem.summary,
          path,
          level: problem.level,
          tags: problem.tags,
          dateModified: problem.updatedAt,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Unravel", path: "/" },
          { name: "문제", path: "/problems" },
          { name: problem.title, path },
        ])}
      />
      {/* <article>은 그 자체로 완결된 글이라는 뜻입니다. aria-labelledby로 제목과 연결합니다. */}
      <article className={styles.problem} aria-labelledby="problem-title">
        <header className={styles.header}>
          <p className={styles.kicker}>KNOT · {problem.slug.toUpperCase()}</p>
          <h1 id="problem-title" className={styles.title}>
            {/* 문제 목록의 제목과 같은 name입니다. 이름이 같은 두 요소를 브라우저가 이어서 움직여 줍니다. */}
            {/* 전역 스타일이 "움직임 줄이기"를 켠 사람에게는 이 움직임을 끕니다. */}
            <ViewTransition name={`problem-title-${problem.slug}`}>
              <span>{problem.title}</span>
            </ViewTransition>
          </h1>
          <p className={styles.meta}>
            <LevelBadge level={problem.level} />
            {/* 태그마다 배지를 하나씩 그립니다. */}
            {problem.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
            {/* percent는 제출이 0건이면 "—"를 돌려줍니다. */}
            <span className={styles.rate}>
              제출 {problem.submissionCount} · 정답률{" "}
              {percent(problem.acceptedCount, problem.submissionCount)}
            </span>
            <span className={styles.rate}>
              시간 제한 {formatTimeLimit(problem.timeLimitMs)}(사례마다) · 메모리{" "}
              {formatMemoryLimit(problem.memoryLimitMb)}
            </span>
          </p>
        </header>

        {/* 영역마다 <section>과 제목(h2)을 두고 aria-labelledby로 이어, 화면 읽기 프로그램이 영역 이름으로 옮겨 다닐 수 있게 합니다. */}
        <section aria-labelledby="statement-title" className={styles.section}>
          <h2 id="statement-title" className={styles.sectionTitle}>
            문제
          </h2>
          <MarkdownView>{rendered.statement}</MarkdownView>
        </section>

        <section aria-labelledby="examples-title" className={styles.section}>
          <h2 id="examples-title" className={styles.sectionTitle}>
            예시
          </h2>
          {/* 입출력 예시는 "넘기는 값 – 돌려줄 값"의 표입니다. */}
          <table className={styles.examples}>
            <caption className="visuallyHidden">입출력 예시</caption>
            <thead>
              <tr>
                <th scope="col">solution(…)에 넘기는 값</th>
                <th scope="col">돌려줄 값</th>
              </tr>
            </thead>
            <tbody>
              {problem.examples.map((example) => (
                // stableStringify는 값을 언제나 같은 글자로 바꿉니다. 예시마다 넘기는 값이 달라 key로 쓸 수 있습니다.
                <tr key={stableStringify(example.args)}>
                  <td>
                    {/* 인자가 여러 개면 쉼표로 이어 solution(a, b)처럼 보이게 합니다. */}
                    <code>{example.args.map((a) => stableStringify(a)).join(", ")}</code>
                  </td>
                  <td>
                    <code>{stableStringify(example.expected)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.hint}>
            제출하면 숨은 테스트 {problem.hiddenCount}개까지 채점합니다.
          </p>
        </section>

        <section aria-labelledby="steps-title" className={styles.section}>
          <h2 id="steps-title" className={styles.sectionTitle}>
            단계별 해설
          </h2>
          {/* 단계별 해설입니다. 몇 단계까지 펼쳤는지는 브라우저에 기억합니다. */}
          <StepsPanel slug={problem.slug} steps={rendered.steps} />
          {/* 모범 답안 해설이 있는 문제에서만 그쪽으로 가는 안내를 보여 줍니다. */}
          {rendered.editorial ? (
            <p className={styles.hint}>
              단계를 다 펼쳤다면 <a href="#editorial-title">모범 답안 해설</a>로 이어서 접근
              방법·복잡도·흔한 실수를 정리해 보세요.
            </p>
          ) : null}
        </section>

        {/* 모범 답안 해설이 있을 때만 영역을 그립니다. */}
        {rendered.editorial ? (
          <section aria-labelledby="editorial-title" className={styles.section}>
            <h2 id="editorial-title" className={styles.sectionTitle}>
              모범 답안 해설
            </h2>
            <EditorialPanel slug={problem.slug} editorial={rendered.editorial} solved={solved} />
          </section>
        ) : null}

        {/* 학습자에게만 노트 영역을 보여 줍니다(note는 학습자가 아니면 null입니다). */}
        {note ? (
          <section aria-labelledby="note-title" className={styles.section}>
            <h2 id="note-title" className={styles.sectionTitle}>
              학습 노트
            </h2>
            <NoteEditor slug={problem.slug} initial={note} />
          </section>
        ) : null}

        {/* 로그인한 사람에게만 제출 기록을 보여 줍니다. 기록은 브라우저에서 TanStack Query로 불러옵니다. */}
        {user ? (
          <section aria-labelledby="history-title" className={styles.section}>
            <h2 id="history-title" className={styles.sectionTitle}>
              내 제출 기록
            </h2>
            <SubmissionHistory slug={problem.slug} />
          </section>
        ) : null}
        {/* 학습자에게 다음에 풀 문제를 권합니다. 링크라 키보드로도 바로 갈 수 있습니다. */}
        {next ? (
          <p className={styles.hint}>
            다음으로 풀 문제: <Link href={`/problems/${next.slug}`}>{next.title}</Link> (Lv.
            {next.level} {levelLabel[next.level]})
          </p>
        ) : null}
        <DataNotice />
      </article>

      {/* <aside>는 본문 옆의 보조 영역입니다. 넓은 화면에서는 오른쪽에 붙어 따라옵니다. */}
      <aside className={styles.solve} aria-label="코드 작성과 채점">
        <Panel title="풀이" id="solve" headingLevel={2}>
          <SolveWorkspace
            slug={problem.slug}
            starterCode={problem.starterCode}
            examples={problem.examples}
            hiddenCount={problem.hiddenCount}
            timeLimitMs={problem.timeLimitMs}
            // 학습자만 제출할 수 있습니다. 예시 실행은 누구나 할 수 있습니다.
            canSubmit={isLearner}
            // 로그인 뒤 이 문제로 돌아오도록 주소를 붙입니다. encodeURIComponent는 주소 안의 /나 ? 같은 글자를 안전한 글자로 바꿉니다.
            loginHref={`/login?next=${encodeURIComponent(`/problems/${problem.slug}`)}`}
          />
          {/* 기업 계정으로 들어온 사람에게는 왜 제출 버튼이 없는지 알려 줍니다. */}
          {user && !isLearner ? (
            <p className={styles.hint}>
              제출 기록은 학습자 계정에만 남습니다. 예시 실행은 누구나 할 수 있습니다.
            </p>
          ) : null}
        </Panel>
      </aside>
    </div>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다. 본문이 준비될 때까지 "문제를 불러오는 중"을 보여 줍니다.
export function ProblemPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
      <ProblemBody params={params} />
    </Suspense>
  );
}
