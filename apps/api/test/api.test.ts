import type { INestApplication } from "@nestjs/common";
import { createMemoryDb, type DbHandle, SEED_PASSWORD, seedAccounts } from "@unravel/core";
import request from "supertest";
import { createApp } from "../src/app";

let handle: DbHandle;
let app: INestApplication;

beforeAll(async () => {
  handle = await createMemoryDb();
  app = await createApp(async () => handle.db);
  await app.init();
});

afterAll(async () => {
  await app.close();
  await handle.close();
});

const server = () => app.getHttpServer();
const tokenOf = async (email: string) =>
  String(
    (
      await request(server())
        .post("/auth/login")
        .send({ email, password: SEED_PASSWORD })
        .expect(200)
    ).body.token,
  );

describe("NestJS API", () => {
  it("상태 확인과 공개 문제 목록", async () => {
    await request(server()).get("/health").expect(200, { ok: true });
    const res = await request(server()).get("/problems?level=3").expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((p: { level: number }) => p.level === 3)).toBe(true);
  });

  it("서비스 오류를 상태 코드와 한국어 문구로 돌려준다", async () => {
    const res = await request(server())
      .post("/auth/login")
      .send({ email: "x", password: "" })
      .expect(400);
    expect(res.body).toMatchObject({
      code: "VALIDATION",
      fieldErrors: { email: "이메일 형식이 아닙니다." },
    });
    await request(server()).get("/problems/none").expect(404);
    await request(server()).get("/problems/count-knots/cases").expect(401);
  });

  it("토큰으로 사용자를 알아보고 역할에 따라 막는다", async () => {
    const learner = await tokenOf(seedAccounts.learner.email);
    await request(server()).get("/auth/me").set("Authorization", `Bearer ${learner}`).expect(200);
    await request(server())
      .get("/admin/stats")
      .set("Authorization", `Bearer ${learner}`)
      .expect(403);
    const cases = await request(server())
      .get("/problems/count-knots/cases")
      .set("Authorization", `Bearer ${learner}`)
      .expect(200);
    expect(cases.body).toHaveLength(7);
  });

  it("기업 담당자는 자기 회사 코딩 테스트만 본다", async () => {
    const company = await tokenOf(seedAccounts.company.email);
    const list = await request(server())
      .get("/assessments")
      .set("Authorization", `Bearer ${company}`)
      .expect(200);
    expect(list.body.map((a: { inviteCode: string }) => a.inviteCode)).toContain("BYEOL1");
    await request(server()).get("/invites/byeol1").expect(200);
  });
});
