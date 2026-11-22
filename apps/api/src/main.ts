import { createApp } from "./app";

const port = Number(process.env.PORT ?? 4000);
const app = await createApp();
await app.listen(port);
console.info(
  `[unravel-api] http://localhost:${port} (DATABASE_URL ${process.env.DATABASE_URL ? "사용" : "없음 → 메모리 PGlite"})`,
);
