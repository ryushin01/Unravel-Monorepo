// 화면에 보여 줄 글자를 만드는 작은 도우미. 유저 웹과 백오피스가 같이 쓴다.

const dateTime = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** ISO 시각을 한국 시간 "12월 8일 오후 03:20"처럼 적는다. */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** 비율을 "42%"처럼 적는다. 나눌 수가 0이면 "—". */
export function percent(part: number, whole: number): string {
  return whole ? `${Math.round((part / whole) * 100)}%` : "—";
}

/** 숫자를 두 자리로 맞춘다. 3 → "03" */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}
