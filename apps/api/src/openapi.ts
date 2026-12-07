// API 명세(OpenAPI)를 만드는 도우미입니다.
import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";

// NestJS 컨트롤러에서 명세를 뽑아냅니다. 결과는 openapi.json으로 커밋하고, openapi-typescript가 그 파일로 경로 타입(ApiPaths)을 만듭니다.
// 응답 본문은 받는 쪽이 @unravel/domain의 zod 스키마로 검증하므로, 명세에는 주소·메서드·매개변수만 담습니다.
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  // 문서의 제목·설명·버전을 정하고, "Bearer 토큰으로 인증한다"고 적습니다.
  const config = new DocumentBuilder()
    .setTitle("Unravel API")
    .setDescription("Unravel NestJS REST API. 응답은 @unravel/domain의 zod 스키마로 검증합니다.")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config);
}

// 요청 본문의 모양을 명세에서는 정하지 않습니다(아무 값). 서비스가 zod로 검증하기 때문입니다.
export const anyBody = {
  required: false,
  description: "서비스가 @unravel/domain의 zod 스키마로 검증합니다.",
  schema: {},
};

// { 이름: 값 } 모양의 본문입니다. [field]는 변수의 값을 속성 이름으로 쓰는 문법입니다.
export function fieldBody(field: string) {
  return { ...anyBody, schema: { type: "object", properties: { [field]: {} } } };
}

// ? 뒤에 붙는 선택 매개변수입니다. 데코레이터 메타데이터를 쓰지 않으므로 직접 적어 줍니다.
export function optionalQuery(name: string) {
  return { name, required: false, type: String };
}
