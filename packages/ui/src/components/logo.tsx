// Unravel 로고입니다(아래로 향한 쉐브론). 사용 허락을 받은 로고의 원본 SVG path를 그대로 씁니다.
// 원본 파일은 src/brand/logo.svg(viewBox 0 0 1054.37 718, 흰색)이고, 여기서는 같은 path를 색만 바꿔 그립니다.
import { cx } from "../lib/cx";
import styles from "./logo.module.scss";

// 로고의 좌표계와 모양(path)입니다. 다른 곳(백오피스의 유리 로고)에서도 같은 모양을 쓰도록 내보냅니다.
export const LOGO_VIEWBOX = "0 0 1054.37 718";
export const LOGO_PATH =
  "m0 0 527.19 185.77L1054.37 0 702.9 342.71 527.2 717.93v.07l-.01-.04-.02.04v-.07l-175.7-375.22L0 0z";

// 어두운 바탕에는 흰색 로고(light), 밝은 바탕에는 어두운 로고(dark)를 씁니다.
const fillOf = { light: "#ffffff", dark: "#120b09" } as const;

// keyof typeof로 위 객체의 키("light" | "dark")를 타입으로 씁니다. 색을 더하면 타입도 저절로 늘어납니다.
export type LogoTone = keyof typeof fillOf;

// 로고 모양만 그립니다. label을 주면 이미지로 읽히고(대체 텍스트), 비우면 꾸밈으로 숨깁니다.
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
      // 높이(size)에 원본 비율을 곱해 너비를 정합니다.
      width={Math.round(size * (1054.37 / 718))}
      height={size}
      viewBox={LOGO_VIEWBOX}
      // 이름이 있으면 role="img"로 "이미지"임을 알리고, 없으면 aria-hidden으로 숨깁니다.
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {/* <title>은 SVG의 대체 텍스트입니다. */}
      {label ? <title>{label}</title> : null}
      <path fill={fillOf[tone]} d={LOGO_PATH} />
    </svg>
  );
}

// 로고와 UNRAVEL 글자입니다. 화면 읽기 프로그램에는 "Unravel"(뒤에 붙는 말 포함) 한 번만 읽힙니다.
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
      {/* 눈에 보이는 글자는 숨기고, 아래의 visuallyHidden 글자를 대신 읽게 합니다(자간을 넓힌 대문자는 한 글자씩 읽힐 수 있습니다). */}
      <span className={styles.word} aria-hidden="true">
        UNRAVEL
      </span>
      <span className="visuallyHidden">Unravel{suffix ? ` ${suffix}` : ""}</span>
      {suffix ? (
        <span className={styles.suffix} aria-hidden="true">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
