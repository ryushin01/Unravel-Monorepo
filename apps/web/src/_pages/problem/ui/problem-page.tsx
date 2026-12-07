import { isAppError } from "@unravel/core";
import { formatMemoryLimit, formatTimeLimit, stableStringify } from "@unravel/domain";
import { renderProblem } from "@unravel/markdown";
import { Badge, LevelBadge, MarkdownView, Panel } from "@unravel/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { getProblemMeta } from "@/entities/problem/index.server";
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

type Params = Promise<{ slug: string }>;

async function loadProblem(slug: string) {
  // 제출 수 같은 바뀌는 값을 담으므로 요청 시점에 읽는다.
  await requestScope();
  try {
    return await api().getProblem(slug);
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }
}

export async function problemMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getProblemMeta(slug);
  return meta
    ? {
        title: meta.title,
        description: meta.summary,
        alternates: pageAlternates(`/problems/${slug}`),
      }
    : { title: "문제" };
}

export async function ProblemBody({ params }: { params: Params }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const { slug } = await params;
  const [problem, user] = await Promise.all([loadProblem(slug), getSession()]);
  // 마크다운은 서버에서 그려(remark·rehype·KaTeX·Shiki) React 요소로 넘긴다. 사용자 번들에는 파이프라인이 없다.
  const rendered = await renderProblem(problem);
  const isLearner = user?.role === "learner";
  const token = isLearner ? await sessionToken() : null;
  const [note, statuses] = isLearner
    ? await Promise.all([api().getNote(token, slug), api().problemStatuses(token)])
    : [null, null];
  const solved = statuses?.[slug] === "solved";

  const path = `/problems/${problem.slug}`;

  return (
    <div className={styles.layout}>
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
      <article className={styles.problem} aria-labelledby="problem-title">
        <header className={styles.header}>
          <p className={styles.kicker}>KNOT · {problem.slug.toUpperCase()}</p>
          <h1 id="problem-title" className={styles.title}>
            <ViewTransition name={`problem-title-${problem.slug}`}>
              <span>{problem.title}</span>
            </ViewTransition>
          </h1>
          <p className={styles.meta}>
            <LevelBadge level={problem.level} />
            {problem.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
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
          <table className={styles.examples}>
            <caption className={styles.srOnly}>입출력 예시</caption>
            <thead>
              <tr>
                <th scope="col">solution(…)에 넘기는 값</th>
                <th scope="col">돌려줄 값</th>
              </tr>
            </thead>
            <tbody>
              {problem.examples.map((example) => (
                <tr key={stableStringify(example.args)}>
                  <td>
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
          <StepsPanel slug={problem.slug} steps={rendered.steps} />
          {rendered.editorial ? (
            <p className={styles.hint}>
              단계를 다 펼쳤다면 <a href="#editorial-title">모범 답안 해설</a>로 이어서 접근
              방법·복잡도·흔한 실수를 정리해 보세요.
            </p>
          ) : null}
        </section>

        {rendered.editorial ? (
          <section aria-labelledby="editorial-title" className={styles.section}>
            <h2 id="editorial-title" className={styles.sectionTitle}>
              모범 답안 해설
            </h2>
            <EditorialPanel slug={problem.slug} editorial={rendered.editorial} solved={solved} />
          </section>
        ) : null}

        {note ? (
          <section aria-labelledby="note-title" className={styles.section}>
            <h2 id="note-title" className={styles.sectionTitle}>
              학습 노트
            </h2>
            <NoteEditor slug={problem.slug} initial={note} />
          </section>
        ) : null}

        {user ? (
          <section aria-labelledby="history-title" className={styles.section}>
            <h2 id="history-title" className={styles.sectionTitle}>
              내 제출 기록
            </h2>
            <SubmissionHistory slug={problem.slug} />
          </section>
        ) : null}
        <DataNotice />
      </article>

      <aside className={styles.solve} aria-label="코드 작성과 채점">
        <Panel title="풀이" id="solve" headingLevel={2}>
          <SolveWorkspace
            slug={problem.slug}
            starterCode={problem.starterCode}
            examples={problem.examples}
            hiddenCount={problem.hiddenCount}
            timeLimitMs={problem.timeLimitMs}
            canSubmit={isLearner}
            loginHref={`/login?next=${encodeURIComponent(`/problems/${problem.slug}`)}`}
          />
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

export function ProblemPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
      <ProblemBody params={params} />
    </Suspense>
  );
}
