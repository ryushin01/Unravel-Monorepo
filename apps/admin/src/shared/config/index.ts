// 환경 변수에서 읽는 설정입니다. NEXT_PUBLIC_으로 시작하는 변수만 브라우저 코드에서도 읽을 수 있습니다(빌드할 때 값이 글자로 박힙니다).
// 공개 데모인지입니다(둘러보기 버튼, 데모 안내). NEXT_PUBLIC_DEMO=1일 때만 켜집니다.
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";

// 유저 웹의 주소입니다. 백오피스에서 "유저 웹에서 보기" 링크에 씁니다.
export const webUrl = process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000";

// 정적 데모(브라우저 데모, Cloudflare Pages)인지입니다. 데이터를 방문자 브라우저의 PGlite(IndexedDB)에 둡니다.
export const isStaticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";
