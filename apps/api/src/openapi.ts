import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";

/**
 * NestJS 컨트롤러에서 OpenAPI 명세를 만든다. 결과는 `openapi.json`으로 저장소에 커밋하고,
 * `openapi-typescript`가 이 파일로 `@unravel/domain`의 경로 타입(`ApiPaths`)을 만든다.
 * 응답 본문은 받는 쪽이 `@unravel/domain`의 zod 스키마로 검증하므로 명세에는 경로·메서드·매개변수만 담는다.
 */
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle("Unravel API")
    .setDescription("Unravel NestJS REST API. 응답은 @unravel/domain의 zod 스키마로 검증합니다.")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config);
}

// 본문은 서비스가 @unravel/domain의 zod 스키마로 검증하므로 명세에서는 형태를 묶지 않는다(unknown).
export const anyBody = {
  required: false,
  description: "서비스가 @unravel/domain의 zod 스키마로 검증합니다.",
  schema: {},
};

/** `{ [field]: 값 }` 모양의 본문. 값은 서비스가 검증한다. */
export function fieldBody(field: string) {
  return { ...anyBody, schema: { type: "object", properties: { [field]: {} } } };
}

/** 데코레이터 메타데이터를 쓰지 않으므로 쿼리 매개변수는 직접 적는다. 모두 생략할 수 있다. */
export function optionalQuery(name: string) {
  return { name, required: false, type: String };
}
