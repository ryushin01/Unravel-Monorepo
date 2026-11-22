import styles from "./logo.module.scss";

// IEUM 무한대 아이콘(Microsoft Fluent Emoji, MIT). 원본: src/brand/favicon.svg, 라이선스: src/brand/LICENSE-fluentui-emoji.txt
const MARK_PATH =
  "M23.282 9.01c-2.34-.12-4.42.88-5.78 2.53c0 0-1.53 1.98-1.53 1.97c0 0-1.93 2.53-1.92 2.53l-1.66 2.18l-.13.17c-.95 1.27-2.63 1.98-4.4 1.46a3.92 3.92 0 0 1-2.69-2.88a3.985 3.985 0 0 1 3.87-4.9c1.21 0 2.11.51 2.73 1.05c.66.58 1.67.49 2.21-.21c.47-.61.41-1.49-.15-2.01c-3.16-2.9-9.14-2.24-11.05 1.79c-2.48 5.23 1.3 10.39 6.26 10.39c2.18 0 4.13-.97 5.42-2.53l.43-.56s1.09-1.43 1.09-1.42c0 0 1.93-2.53 1.92-2.53l1.69-2.21l.12-.15c.87-1.18 2.37-1.85 4.02-1.53c1.46.29 2.67 1.43 3.03 2.88c.66 2.63-1.32 5-3.85 5c-1.19 0-2.09-.51-2.71-1.06a1.52 1.52 0 0 0-2.21.22c-.49.64-.4 1.53.2 2.07c.93.83 2.52 1.84 4.72 1.84c4.2 0 7.55-3.69 6.98-8c-.44-3.32-3.28-5.92-6.61-6.09";

/** 아이콘만. 장식이면 label을 비운다. */
export function LogoMark({ size = 32, label }: { size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {label ? <title>{label}</title> : null}
      <rect width="32" height="32" rx="7" fill="#111214" />
      <g transform="translate(3 3) scale(.8125)">
        <path fill="#00a6ed" d={MARK_PATH} />
      </g>
    </svg>
  );
}

/** 아이콘과 UNRAVEL 글자. 화면 읽기 프로그램에는 "Unravel"로 읽힌다. */
export function Logo({ size = 28, suffix }: { size?: number; suffix?: string }) {
  return (
    <span className={styles.logo}>
      <LogoMark size={size} />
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
