import { createMemoryDb, type DbHandle } from "../db/client";
import { createLocalGateway } from "../gateway";

// RSS 피드의 pubDate와 사이트맵의 lastmod는 문제의 updatedAt에서 온다. 서버리스 인스턴스마다 따로 시드해도
// 같은 값이어야 요청마다 피드 항목이 "새 글"로 바뀌지 않는다.
let first: DbHandle;
let second: DbHandle;

beforeAll(async () => {
  first = await createMemoryDb();
  // 시드 시각이 달라도 결과가 같아야 하므로 잠깐 기다렸다가 두 번째를 시드한다.
  await new Promise((resolve) => setTimeout(resolve, 20));
  second = await createMemoryDb();
});

afterAll(async () => {
  await first.close();
  await second.close();
});

describe("문제 수정 시각", () => {
  it("공개 문제 목록에 ISO 형식 updatedAt이 있다", async () => {
    const gateway = createLocalGateway(async () => first.db);
    const list = await gateway.listProblems();
    expect(list.length).toBeGreaterThan(0);
    for (const problem of list) {
      expect(new Date(problem.updatedAt).toISOString()).toBe(problem.updatedAt);
    }
  });

  it("따로 시드한 두 메모리 DB에서 문제마다 같은 updatedAt이고, 시드 시각이 아니라 고정 날짜다", async () => {
    const a = await createLocalGateway(async () => first.db).listProblems();
    const b = await createLocalGateway(async () => second.db).listProblems();
    const dates = (list: typeof a) => list.map((p) => `${p.slug}:${p.updatedAt}`).sort();
    expect(dates(b)).toEqual(dates(a));
    for (const problem of a) {
      expect(Date.parse(problem.updatedAt)).toBeLessThan(Date.parse("2026-12-31"));
      expect(problem.updatedAt.startsWith("2026-11-")).toBe(true);
    }
  });

  it("문제마다 수정 시각이 달라 피드에서 순서가 정해진다", async () => {
    const list = await createLocalGateway(async () => first.db).listProblems();
    expect(new Set(list.map((p) => p.updatedAt)).size).toBe(list.length);
  });
});
