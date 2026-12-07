// 화면에 보여 줄 글자를 만드는 작은 도우미입니다. 유저 웹과 백오피스가 같이 씁니다.

// 날짜 형식기는 만드는 비용이 커서 한 번만 만들어 다시 씁니다. 시간대를 서울로 고정해 서버와 브라우저가 같은 글자를 냅니다.
const dateTime = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// ISO 시각을 한국 시간 "12월 8일 오후 03:20"처럼 적습니다.
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

// 비율을 "42%"처럼 적습니다. 나눌 수가 0이면 "—"를 돌려줍니다(0으로 나누지 않습니다).
export function percent(part: number, whole: number): string {
  return whole ? `${Math.round((part / whole) * 100)}%` : "—";
}

// 숫자를 두 자리로 맞춥니다. 3 → "03"
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}
