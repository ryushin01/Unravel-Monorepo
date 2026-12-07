import { gatewayFromEnv } from "./env-gateway";

// 환경 변수로 데이터 창구를 고르는지, 닿지 않는 API·DB에서 메모리 시드로 대신하는지 본다.
// gatewayFromEnv·getDb는 프로세스마다 한 번 만든 창구·DB를 globalThis에 기억하므로 경우마다 지운다.

afterEach(async () => {
  globalThis.__unravelGateway = undefined;
  const db = globalThis.__unravelDb;
  globalThis.__unravelDb = undefined;
  await (await db)?.close();
});

describe("gatewayFromEnv", () => {
  it("API_URL·DATABASE_URL이 없으면 메모리 PGlite 시드를 쓰고 대체 안내를 띄우지 않는다", async () => {
    const app = gatewayFromEnv({});
    expect(app.mode).toBe("memory");
    expect(await app.isFallback()).toBe(false);
    expect((await app.gateway.listProblems()).length).toBe(100);
    // 같은 프로세스에서는 같은 창구를 다시 쓴다.
    expect(gatewayFromEnv({ API_URL: "http://127.0.0.1:9" })).toBe(app);
  });

  it("API_URL에 닿지 않으면 메모리 시드로 대신하고 대체 중이라고 알린다", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const app = gatewayFromEnv({ API_URL: "http://127.0.0.1:9" });
    expect(app.mode).toBe("api");
    expect(await app.isFallback()).toBe(false);
    expect((await app.gateway.getProblem("knot-marks")).title).toBe("매듭 표시 세기");
    expect(await app.isFallback()).toBe(true);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("API에 닿지 않아"));
    warn.mockRestore();
  });

  it("DATABASE_URL에 닿지 않으면 메모리 PGlite로 대신한다", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const app = gatewayFromEnv({ DATABASE_URL: "postgres://unravel:none@127.0.0.1:9/unravel" });
    expect(app.mode).toBe("database");
    expect((await app.gateway.listProblems({ level: 1 })).length).toBe(20);
    expect(await app.isFallback()).toBe(true);
    warn.mockRestore();
  });
});
