// NestJS API를 한 파일로 묶는다. 워크스페이스 패키지(@unravel/*)는 TS 원본이라 함께 묶고, 나머지는 node_modules에서 읽는다.
// 생성자 주입은 @Inject(토큰)으로 적어 두어 데코레이터 메타데이터(emitDecoratorMetadata) 없이 동작한다.
import { build } from "esbuild";

await build({
  entryPoints: ["src/main.ts"],
  outfile: "dist/main.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  // Node.js 24가 이해하는 문법은 낮추지 않고 그대로 둡니다.
  target: "node24",
  sourcemap: true,
  plugins: [
    {
      name: "external-packages",
      setup(b) {
        // 점이나 슬래시로 시작하지 않는 경로(= 패키지 이름)를 가져올 때마다 불립니다.
        b.onResolve({ filter: /^[^./]/ }, (args) =>
          // 우리 패키지는 묶고(undefined = 기본 처리), 바깥 패키지는 묶지 않고 실행 때 node_modules에서 읽게 둡니다.
          args.path.startsWith("@unravel/") ? undefined : { path: args.path, external: true },
        );
      },
    },
  ],
  logLevel: "info",
});
