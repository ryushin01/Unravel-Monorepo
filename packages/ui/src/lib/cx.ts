// 클래스 이름을 공백으로 이어 붙입니다. false·null·undefined·빈 글자는 건너뜁니다.
// 예: cx(styles.button, small && styles.small, className) → small이 false면 그 자리는 빠집니다.
export function cx(...names: (string | false | null | undefined)[]): string {
  // filter(Boolean)은 "참으로 보는 값"만 남깁니다.
  return names.filter(Boolean).join(" ");
}
