import { cx } from "../lib/cx";
import styles from "./logo.module.scss";

// Unravel 로고: 아래로 향한 쉐브론. 사용 허락을 받은 로고(thelastreviews)의 원본 SVG를 그대로 쓴다.
// 원본 파일: src/brand/logo.svg (viewBox 0 0 1054.37 718, fill #fff). 여기서는 같은 path를 색만 바꿔 그린다.
export const LOGO_VIEWBOX = "0 0 1054.37 718";
export const LOGO_PATH =
  "m0 0 527.19 185.77L1054.37 0 702.9 342.71 527.2 717.93v.07l-.01-.04-.02.04v-.07l-175.7-375.22L0 0z";

/** 어두운(붉은 톤) 바탕은 흰색, 밝은 바탕은 어두운 색 판을 쓴다. */
const fillOf = { light: "#ffffff", dark: "#120b09" } as const;

export type LogoTone = keyof typeof fillOf;

/** 로고 모양만. label을 주면 이미지로 읽히고(대체 텍스트), 비우면 장식으로 숨긴다. */
export function LogoMark({
  size = 28,
  label,
  tone = "light",
}: {
  size?: number;
  label?: string;
  tone?: LogoTone;
}) {
  return (
    <svg
      width={Math.round(size * (1054.37 / 718))}
      height={size}
      viewBox={LOGO_VIEWBOX}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {label ? <title>{label}</title> : null}
      <path fill={fillOf[tone]} d={LOGO_PATH} />
    </svg>
  );
}

/** 로고와 UNRAVEL 글자. 화면 읽기 프로그램에는 "Unravel"(뒤에 붙는 말 포함)로 읽힌다. */
export function Logo({
  size = 22,
  suffix,
  tone = "light",
}: {
  size?: number;
  suffix?: string;
  tone?: LogoTone;
}) {
  return (
    <span className={cx(styles.logo, tone === "dark" && styles.dark)}>
      <LogoMark size={size} tone={tone} />
      <span className={styles.word} aria-hidden="true">
        UNRAVEL
      </span>
      <span className={styles.srOnly}>Unravel{suffix ? ` ${suffix}` : ""}</span>
      {suffix ? (
        <span className={styles.suffix} aria-hidden="true">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
