// 레이블 없이 직접 놓는 네이티브 <select>도 공통 선택 상자 화살표를 쓰도록 클래스 이름만 내보냅니다.
// 입력칸 컴포넌트(field.tsx)까지 끌어오지 않게 파일을 나눴습니다(번들 크기).
import styles from "./field.module.scss";

export const selectClassName = styles.select;
