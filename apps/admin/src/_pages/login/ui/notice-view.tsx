import { DataNotice } from "@/shared/ui/index.server";
import styles from "./login.module.scss";

/** 로그인 화면 아래 안내: 주소의 오류 문구, 데모 초기화 완료, 데이터 대체 안내 */
export function NoticeView({ params }: { params: Record<string, string | string[] | undefined> }) {
  const error = typeof params.error === "string" ? params.error.slice(0, 200) : null;
  return (
    <>
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      {params.reset ? <p role="status">데모 데이터를 처음 상태로 되돌렸습니다.</p> : null}
      <DataNotice />
    </>
  );
}
