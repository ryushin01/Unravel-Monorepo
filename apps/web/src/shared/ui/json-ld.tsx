// 구조화 데이터(JSON-LD)를 페이지에 심는 컴포넌트입니다.
import { serializeJsonLd } from "@/shared/lib";

// 실행되는 스크립트가 아니라 데이터 블록이라 보안 헤더(CSP)의 스크립트 제한을 받지 않습니다.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // React는 보통 글자를 자동으로 이스케이프하지만, JSON은 그대로 들어가야 합니다. serializeJsonLd가 위험한 글자(<)를 미리 바꿔 둡니다.
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Next.js 공식 JSON-LD 방식. serializeJsonLd가 `<`를 이스케이프한다.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
