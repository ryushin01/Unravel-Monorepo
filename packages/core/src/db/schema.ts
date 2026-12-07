// DB 표(테이블)의 모양입니다. Drizzle ORM은 이 파일에서 타입과 마이그레이션 SQL을 만듭니다.
// 이 파일을 고치면 `yarn db:generate`로 SQL과 migrations.generated.ts를 다시 만들어 함께 커밋합니다.
import type { CaseResult, ContentDoc, Editorial, RichDoc, Step, TestCase } from "@unravel/domain";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// 정해진 값만 들어가는 열 타입(enum)입니다: 역할, 판정, 코딩 테스트 상태.
export const roleEnum = pgEnum("role", ["learner", "company", "admin"]);
export const verdictEnum = pgEnum("verdict", ["accepted", "wrong", "error", "timeout"]);
export const assessmentStatusEnum = pgEnum("assessment_status", ["open", "closed"]);

// 여러 표가 같이 쓰는 "만든 시각" 열입니다. 시간대를 함께 저장하고, 넣지 않으면 지금 시각이 들어갑니다.
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// 회사입니다.
export const companies = pgTable("companies", {
  // id는 UUID이고, 넣지 않으면 DB가 무작위로 만듭니다.
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

// 사용자입니다.
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: roleEnum("role").notNull(),
    // 회사가 지워지면 이 칸은 null이 됩니다(set null). 사용자는 남습니다.
    companyId: uuid("company_id").references(() => companies.id, { onDelete: "set null" }),
    // 비밀번호는 해시만 저장합니다.
    passwordHash: text("password_hash").notNull(),
    createdAt: createdAt(),
  },
  // 이메일은 겹칠 수 없습니다(고유 인덱스).
  (table) => [uniqueIndex("users_email_idx").on(table.email)],
);

// 문제입니다.
export const problems = pgTable(
  "problems",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    level: integer("level").notNull(),
    // jsonb는 JSON을 그대로 넣는 열입니다. $type으로 TypeScript 타입을 알려 줍니다.
    tags: jsonb("tags").$type<string[]>().notNull(),
    summary: text("summary").notNull(),
    // 문제 본문입니다. 마크다운({ type: "markdown" }) 또는 1.4.0까지의 Tiptap JSON이 들어갑니다. 둘 다 jsonb라 표를 고칠 필요가 없습니다.
    statement: jsonb("statement").$type<ContentDoc>().notNull(),
    starterCode: text("starter_code").notNull(),
    examples: jsonb("examples").$type<TestCase[]>().notNull(),
    hiddenTests: jsonb("hidden_tests").$type<TestCase[]>().notNull(),
    steps: jsonb("steps").$type<Step[]>().notNull(),
    referenceSolution: text("reference_solution").notNull().default(""),
    // 사례 하나의 시간 제한(밀리초)입니다.
    timeLimitMs: integer("time_limit_ms").notNull().default(2000),
    // 안내용 메모리 제한(MB)입니다. 브라우저 워커는 메모리를 잴 수 없어 채점에는 쓰지 않습니다(docs/judge.md).
    memoryLimitMb: integer("memory_limit_mb").notNull().default(256),
    // 모범 답안 해설입니다. 없으면 null입니다.
    editorial: jsonb("editorial").$type<Editorial>(),
    published: boolean("published").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // 주소 이름(slug)은 겹칠 수 없습니다.
  (table) => [uniqueIndex("problems_slug_idx").on(table.slug)],
);

// 코딩 테스트입니다.
export const assessments = pgTable(
  "assessments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // 회사가 지워지면 그 회사의 코딩 테스트도 함께 지워집니다(cascade).
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    durationMinutes: integer("duration_minutes").notNull(),
    inviteCode: text("invite_code").notNull(),
    status: assessmentStatusEnum("status").notNull().default("open"),
    createdAt: createdAt(),
  },
  // 초대 코드는 겹칠 수 없습니다.
  (table) => [uniqueIndex("assessments_invite_code_idx").on(table.inviteCode)],
);

// 코딩 테스트와 문제를 잇는 표입니다(여러 대 여러 관계). position은 출제 순서입니다.
export const assessmentProblems = pgTable(
  "assessment_problems",
  {
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    // 코딩 테스트에 쓰인 문제는 지울 수 없습니다(restrict).
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  // 같은 코딩 테스트에 같은 문제를 두 번 넣을 수 없습니다(두 열을 묶은 기본 키).
  (table) => [primaryKey({ columns: [table.assessmentId, table.problemId] })],
);

// 응시입니다. finishedAt이 null이면 진행 중입니다.
export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  // 한 사람은 같은 코딩 테스트에 한 번만 응시합니다.
  (table) => [uniqueIndex("attempts_assessment_user_idx").on(table.assessmentId, table.userId)],
);

// 제출입니다.
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    // 코딩 테스트 중의 제출이면 응시 id가 들어갑니다. 연습 제출이면 null입니다.
    attemptId: uuid("attempt_id").references(() => attempts.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    verdict: verdictEnum("verdict").notNull(),
    passed: integer("passed").notNull(),
    total: integer("total").notNull(),
    durationMs: integer("duration_ms").notNull(),
    // 사례별 결과입니다. 다시 볼 수 있게 통째로 저장합니다.
    results: jsonb("results").$type<CaseResult[]>().notNull(),
    createdAt: createdAt(),
  },
  // 자주 찾는 조건에 인덱스를 둡니다: "이 사용자의 최근 제출", "이 문제의 제출".
  (table) => [
    index("submissions_user_idx").on(table.userId, table.createdAt),
    index("submissions_problem_idx").on(table.problemId),
  ],
);

// 학습 노트입니다. 사용자와 문제의 쌍마다 하나입니다(두 열을 묶은 기본 키).
export const notes = pgTable(
  "notes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    body: jsonb("body").$type<RichDoc>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.problemId] })],
);
