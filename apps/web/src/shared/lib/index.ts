// shared/lib의 공개 목록입니다. 다른 폴더에서는 "@/shared/lib"로만 가져옵니다(파일 경로를 직접 적지 않습니다).
// 이렇게 하면 안쪽 파일을 옮기거나 나눠도 가져다 쓰는 쪽은 고칠 필요가 없습니다.
export { buildRssFeed, escapeXml, type FeedChannel, type FeedItem } from "./feed";
export { formatDateTime, pad2, percent } from "./format";
export {
  EDITOR_FONT_SIZES,
  readDraft,
  readEditorFont,
  readNumber,
  writeDraft,
  writeEditorFont,
  writeNumber,
} from "./prefs";
export { type SearchParams, stringParam } from "./search-params";
export {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  pageAlternates,
  serializeJsonLd,
  websiteJsonLd,
} from "./structured-data";
// useStoredNumber(브라우저 전용 훅, "use client")는 일부러 여기서 내보내지 않습니다.
// 이 목록은 서버 컴포넌트도 가져오는데, "use client" 모듈이 섞여 있으면 Next.js가 목록을 가져오는 화면마다
// 그 훅과 그것이 쓰는 모듈(js-cookie 등)을 브라우저 번들에 실어 번들이 커집니다(1.9.1에서 잰 값: 약 5 kB).
// 쓰는 쪽(클라이언트 컴포넌트)은 "@/shared/lib/use-stored-number"로 직접 가져옵니다.
