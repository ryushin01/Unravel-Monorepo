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
export { useStoredNumber } from "./use-stored-number";
