import { serializeJsonLd } from "@/shared/lib";

/** 구조화 데이터(JSON-LD). 실행되는 스크립트가 아니라 데이터 블록이라 CSP의 영향을 받지 않는다. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Next.js 공식 JSON-LD 방식. serializeJsonLd가 `<`를 이스케이프한다.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
