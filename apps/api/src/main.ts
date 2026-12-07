// API 서버를 띄우는 시작 파일입니다. `yarn dev:api`가 이 파일을 실행합니다.
import { createApp } from "./app";

// 포트는 환경 변수 PORT, 없으면 4000입니다.
const port = Number(process.env.PORT ?? 4000);
// 파일 맨 바깥에서 await를 쓸 수 있습니다(최상위 await, ES 모듈).
const app = await createApp();
await app.listen(port);
// 어떤 DB로 떴는지 한 줄로 알려 줍니다. 접속 주소 자체는 찍지 않습니다(비밀값).
console.info(
  `[unravel-api] http://localhost:${port} (DATABASE_URL ${process.env.DATABASE_URL ? "사용" : "없음 → 메모리 PGlite"})`,
);
