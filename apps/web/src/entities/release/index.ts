// 릴리스(버전 소식) 엔티티의 공개 목록입니다. releases는 CHANGELOG.md에서 스크립트로 만든 목록입니다.
export type { Release } from "./lib/parse-changelog";
export { releases } from "./model/releases.generated";
