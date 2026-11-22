/** 공개 데모(둘러보기 버튼, 데모 안내). 배포 환경 변수 NEXT_PUBLIC_DEMO=1일 때만 켜진다. */
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";

/** 유저 웹 주소(백오피스에서 문제 미리 보기 링크) */
export const webUrl = process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000";
