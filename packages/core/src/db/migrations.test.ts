import { PGlite } from "@electric-sql/pglite";
import { migrations } from "./migrations.generated";

const apply = (client: PGlite, sql: string) =>
  client.exec(sql.replaceAll("--> statement-breakpoint", ""));

describe("마이그레이션 0001", () => {
  it("3단계 난이도를 5단계로 옮기고 시간·메모리 제한 기본값과 빈 해설을 넣는다", async () => {
    const [init, levels] = migrations;
    if (!init || !levels) throw new Error("마이그레이션이 두 개 이상이어야 합니다.");
    const client = new PGlite();
    await apply(client, init.sql);
    // 예전(3단계) 데이터: 1 입문, 2 중급, 3 심화
    const legacy: [string, number][] = [
      ["a-intro", 1],
      ["b-middle", 2],
      ["c-deep", 3],
    ];
    for (const [slug, level] of legacy) {
      await client.query(
        `insert into problems (slug, title, level, tags, summary, statement, starter_code, examples, hidden_tests, steps)
         values ($1, $1, $2, '[]', '', '{}', '', '[]', '[]', '[]')`,
        [slug, level],
      );
    }
    await apply(client, levels.sql);
    const { rows } = await client.query<{
      slug: string;
      level: number;
      time_limit_ms: number;
      memory_limit_mb: number;
      editorial: unknown;
    }>("select slug, level, time_limit_ms, memory_limit_mb, editorial from problems order by slug");
    expect(rows).toEqual([
      { slug: "a-intro", level: 1, time_limit_ms: 2000, memory_limit_mb: 256, editorial: null },
      { slug: "b-middle", level: 3, time_limit_ms: 2000, memory_limit_mb: 256, editorial: null },
      { slug: "c-deep", level: 4, time_limit_ms: 2000, memory_limit_mb: 256, editorial: null },
    ]);
    await client.close();
  });
});
