// 주소 /problems/<slug>(문제 상세)의 라우트 파일입니다.
// 제목이 문제마다 다르므로 고정된 metadata 대신, 주소를 받아 제목을 만드는 함수(generateMetadata)를 내보냅니다.
export { ProblemPage as default, problemMetadata as generateMetadata } from "@/_pages/problem";
