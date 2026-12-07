/**
 * 클래스 이름을 공백으로 잇는다. false·null·undefined·빈 문자열은 건너뛴다.
 * 예: cx(styles.button, small && styles.small, className)
 */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}
