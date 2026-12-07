// 문제 엔티티의 서버 전용 공개 목록입니다. 데이터를 읽는 함수는 서버에서만 부릅니다(정적 데모에서는 catalog.demo.ts가 대신 연결됩니다).
export { getCatalog, getProblemMeta } from "./api/catalog";
