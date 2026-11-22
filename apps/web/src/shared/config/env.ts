/** 공개 데모(둘러보기 버튼·데모 안내). 배포 환경 변수 NEXT_PUBLIC_DEMO=1일 때만 켜진다. */
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";

/** 백오피스 주소(운영자로 둘러보기 링크) */
export const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3001";
