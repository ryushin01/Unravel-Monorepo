// 로그인 화면 아래 안내의 화면 부분입니다: 주소로 전달된 오류 문구, 데모 초기화 완료, 오프라인 데이터 안내.
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./login.module.scss";

export function NoticeView({ params }: { params: Record<string, string | string[] | undefined> }) {
  // 주소의 값은 누구나 바꿀 수 있으므로 글자인지 확인하고 200자에서 자릅니다.
  const error = typeof params.error === "string" ? params.error.slice(0, 200) : null;
  return (
    <>
      {/* 오류는 바로 읽어 주도록 role="alert"로 보여 줍니다. */}
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      {/* 데모 데이터를 초기화하고 돌아왔을 때(?reset=1)의 안내입니다. */}
      {params.reset ? <p role="status">데모 데이터를 처음 상태로 되돌렸습니다.</p> : null}
      <DataNotice />
    </>
  );
}
