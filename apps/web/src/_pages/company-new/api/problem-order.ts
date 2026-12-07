// 코딩 테스트 만들기 폼에서 고른 문제를 출제 순서대로 꺼냅니다(서버 액션과 데모 액션이 함께 씁니다).

// "고른 문제" 목록의 숨은 입력(problemOrder)이 있으면 그 순서를, 없으면(자바스크립트 준비 전) 체크박스 값을 씁니다.
// 같은 문제가 두 번 들어오지 않게 Set으로 거릅니다. 개수·형식 검사는 서비스의 zod 스키마가 합니다.
export function problemSlugsFrom(form: FormData): FormDataEntryValue[] {
  const order = form.getAll("problemOrder");
  return [...new Set(order.length ? order : form.getAll("problemSlugs"))];
}
