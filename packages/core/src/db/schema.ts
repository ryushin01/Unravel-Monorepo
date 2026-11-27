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

export const roleEnum = pgEnum("role", ["learner", "company", "admin"]);
export const verdictEnum = pgEnum("verdict", ["accepted", "wrong", "error", "timeout"]);
export const assessmentStatusEnum = pgEnum("assessment_status", ["open", "closed"]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: roleEnum("role").notNull(),
    companyId: uuid("company_id").references(() => companies.id, { onDelete: "set null" }),
    passwordHash: text("password_hash").notNull(),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)],
);

export const problems = pgTable(
  "problems",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    level: integer("level").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull(),
    summary: text("summary").notNull(),
    /** 마크다운({ type: "markdown" }) 또는 1.4.0까지의 Tiptap JSON. 둘 다 jsonb라 마이그레이션이 필요 없다. */
    statement: jsonb("statement").$type<ContentDoc>().notNull(),
    starterCode: text("starter_code").notNull(),
    examples: jsonb("examples").$type<TestCase[]>().notNull(),
    hiddenTests: jsonb("hidden_tests").$type<TestCase[]>().notNull(),
    steps: jsonb("steps").$type<Step[]>().notNull(),
    referenceSolution: text("reference_solution").notNull().default(""),
    /** 사례 하나의 시간 제한(밀리초). */
    timeLimitMs: integer("time_limit_ms").notNull().default(2000),
    /** 안내용 메모리 제한(MB). 브라우저 워커는 메모리를 잴 수 없어 채점에는 쓰지 않는다(docs/judge.md). */
    memoryLimitMb: integer("memory_limit_mb").notNull().default(256),
    /** 모범 답안 해설. 없으면 null. */
    editorial: jsonb("editorial").$type<Editorial>(),
    published: boolean("published").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("problems_slug_idx").on(table.slug)],
);

export const assessments = pgTable(
  "assessments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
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
  (table) => [uniqueIndex("assessments_invite_code_idx").on(table.inviteCode)],
);

export const assessmentProblems = pgTable(
  "assessment_problems",
  {
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [primaryKey({ columns: [table.assessmentId, table.problemId] })],
);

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
  (table) => [uniqueIndex("attempts_assessment_user_idx").on(table.assessmentId, table.userId)],
);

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
    attemptId: uuid("attempt_id").references(() => attempts.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    verdict: verdictEnum("verdict").notNull(),
    passed: integer("passed").notNull(),
    total: integer("total").notNull(),
    durationMs: integer("duration_ms").notNull(),
    results: jsonb("results").$type<CaseResult[]>().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index("submissions_user_idx").on(table.userId, table.createdAt),
    index("submissions_problem_idx").on(table.problemId),
  ],
);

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
