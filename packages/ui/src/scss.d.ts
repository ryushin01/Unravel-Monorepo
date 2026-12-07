// TypeScript에게 "*.module.scss 파일을 가져오면 클래스 이름 표가 온다"고 알려 주는 타입 선언입니다. 이 선언이 없으면 SCSS를 import할 때 타입 오류가 납니다.
declare module "*.module.scss" {
  const classes: { readonly [key: string]: string };
  export default classes;
}
// 일반 CSS 파일은 값 없이 가져오기만 합니다(import "….css").
declare module "*.css";
