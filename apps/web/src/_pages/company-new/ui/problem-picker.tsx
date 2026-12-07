"use client";

// 코딩 테스트에 낼 문제를 고르는 칸입니다. 문제가 100개라 찾기·난이도 묶음·고른 순서 바꾸기를 둡니다.
// 폼 값은 두 가지입니다. 체크박스(problemSlugs)는 자바스크립트가 준비되기 전에도 값을 보내고(목록 순서),
// "고른 문제" 목록의 숨은 입력(problemOrder)은 사용자가 정한 순서를 보냅니다. 서버 액션은 순서가 있으면 순서를 씁니다.
import type { Level, ProblemSummary } from "@unravel/domain";
import { Button, SelectField, StatusMessage, TextField } from "@unravel/ui";
import { useState } from "react";
import styles from "./manage.module.scss";

// 한 코딩 테스트에 낼 수 있는 문제 수입니다(서비스의 검증과 같은 값).
const MAX = 5;

export function ProblemPicker({
  problems,
  levels,
  error,
}: {
  problems: ProblemSummary[];
  // 난이도와 그 이름입니다. 값만 가져오면 번들이 커져 서버 화면이 만들어 넘깁니다.
  levels: { level: Level; label: string }[];
  // 서버가 돌려준 "문제" 칸의 오류 문구입니다.
  error?: string;
}) {
  // 고른 문제의 주소 이름을 고른 순서대로 담습니다.
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Level | "">("");

  // 주소 이름으로 문제를 바로 찾으려고 Map을 만듭니다.
  const bySlug = new Map(problems.map((p) => [p.slug, p]));
  // 난이도 숫자로 이름을 찾습니다.
  const labelOf = new Map(levels.map((l) => [l.level, l.label]));
  const full = selected.length >= MAX;
  // 찾는 말은 제목·태그에서 대소문자 없이 찾습니다.
  const q = query.trim().toLowerCase();
  const visible = problems.filter(
    (p) =>
      (level === "" || p.level === level) &&
      (!q || `${p.title} ${p.tags.join(" ")}`.toLowerCase().includes(q)),
  );

  // 체크하면 끝에 더하고, 풀면 뺍니다.
  const toggle = (slug: string, on: boolean) =>
    setSelected((prev) => (on ? [...prev, slug] : prev.filter((s) => s !== slug)));
  // index번째를 delta만큼 옮깁니다(-1은 위로, 1은 아래로).
  const move = (index: number, delta: number) =>
    setSelected((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + delta, 0, item);
      return next;
    });

  return (
    // 체크박스 묶음은 <fieldset>과 <legend>로 감싸야 화면 읽기 프로그램이 "무엇에 대한 선택인지"를 읽어 줍니다.
    <fieldset
      id="field-problemSlugs"
      className={styles.fieldset}
      aria-describedby={error ? "problems-error" : "problems-hint"}
      aria-invalid={error ? true : undefined}
    >
      <legend>문제 고르기 (필수, 1~{MAX}개)</legend>
      <p id="problems-hint" className={styles.hint}>
        지원자는 고른 순서대로 문제를 봅니다. 응시 중에는 단계별 해설이 보이지 않습니다.
      </p>

      {/* 고른 문제와 출제 순서입니다. */}
      <section aria-labelledby="picked-title">
        <h3 id="picked-title">
          고른 문제 {selected.length}/{MAX}
        </h3>
        {selected.length ? (
          <ol>
            {selected.map((slug, index) => {
              const problem = bySlug.get(slug);
              const title = problem?.title ?? slug;
              return (
                <li key={slug}>
                  {/* 이 숨은 입력이 출제 순서를 보냅니다. */}
                  <input type="hidden" name="problemOrder" value={slug} />
                  <span>
                    {title}
                    {problem ? (
                      <span className={styles.meta}>{labelOf.get(problem.level)}</span>
                    ) : null}
                  </span>
                  {/* 버튼 이름에 제목을 넣어, 화면 읽기 프로그램 사용자도 무엇을 옮기는지 알 수 있게 합니다. */}
                  <span>
                    <Button
                      variant="quiet"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={`${title} 위로`}
                    >
                      위로
                    </Button>
                    <Button
                      variant="quiet"
                      disabled={index === selected.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={`${title} 아래로`}
                    >
                      아래로
                    </Button>
                    <Button
                      variant="quiet"
                      onClick={() => toggle(slug, false)}
                      aria-label={`${title} 빼기`}
                    >
                      빼기
                    </Button>
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className={styles.hint}>아래 목록에서 문제를 고르세요.</p>
        )}
      </section>

      {/* 찾기 칸입니다(공용 입력칸, 위아래로 놓임). name이 없어 폼 값으로 보내지 않습니다. */}
      <div>
        <TextField
          label="문제 찾기"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="제목·태그"
        />
        <SelectField
          label="난이도"
          value={String(level)}
          options={[
            { value: "", label: "전체" },
            ...levels.map((l) => ({ value: String(l.level), label: l.label })),
          ]}
          onChange={(event) => {
            // 고른 값을 난이도 목록에서 다시 찾아 Level 타입으로 바꿉니다(없으면 전체).
            const value = Number(event.target.value);
            setLevel(levels.find((l) => l.level === value)?.level ?? "");
          }}
        />
      </div>
      {/* 찾은 문제 수와 다 골랐다는 안내를 화면 읽기 프로그램에 알립니다. */}
      <StatusMessage>
        {`${visible.length}문제를 찾았습니다.${full ? ` ${MAX}개를 모두 골랐습니다. 다른 문제를 고르려면 하나를 빼세요.` : ""}`}
      </StatusMessage>

      {/* 난이도마다 묶어서 보여 줍니다. 묶음마다 legend가 있어 화면 읽기 프로그램이 묶음 이름을 읽습니다. */}
      {levels.map(({ level: l, label }) => {
        const group = visible.filter((p) => p.level === l);
        if (!group.length) return null;
        return (
          <fieldset key={l}>
            <legend>
              {label} · {group.length}문제
            </legend>
            <ul className={styles.checks}>
              {group.map((problem) => {
                const checked = selected.includes(problem.slug);
                return (
                  <li key={problem.slug}>
                    {/* <label>로 감싸면 글자를 눌러도 체크됩니다(누를 수 있는 넓이가 넓어집니다). */}
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        name="problemSlugs"
                        value={problem.slug}
                        checked={checked}
                        // 다섯 개를 다 골랐으면 고르지 않은 문제는 막습니다.
                        disabled={full && !checked}
                        onChange={(event) => toggle(problem.slug, event.target.checked)}
                      />
                      <span>
                        {problem.title}
                        <span className={styles.meta}>{problem.tags.join(", ")}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
      {error ? (
        <p id="problems-error" className={styles.error}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
