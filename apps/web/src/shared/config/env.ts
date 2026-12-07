// 환경 변수를 읽어 이름 붙인 값으로 내보냅니다. 화면 코드가 process.env를 곳곳에서 직접 읽지 않게 한곳에 모았습니다.
// NEXT_PUBLIC_으로 시작하는 변수는 빌드할 때 값이 글자 그대로 박혀 브라우저에서도 읽을 수 있습니다.
// 공개 데모인지 여부입니다(둘러보기 버튼·데모 안내). 배포 환경 변수 NEXT_PUBLIC_DEMO=1일 때만 켜집니다.
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";

// 백오피스 주소입니다("운영자로 둘러보기" 링크). 없으면 로컬 개발 주소를 씁니다.
export const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://localhost:3001";

// 정적 데모(브라우저 데모, Cloudflare Pages)인지 여부입니다. 데이터를 방문자 브라우저 안의 PGlite(IndexedDB)에 둡니다.
// NEXT_PUBLIC_STATIC_DEMO=1로 빌드할 때만 켜집니다.
export const isStaticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";
