// 정적 데모 빌드에서 user-area.tsx 대신 연결되는 파일입니다. 서버가 없으므로 로그인 정보(localStorage)를 브라우저에서 읽습니다.
"use client";

import { getSession } from "@/shared/api/index.server";
import { DemoAsync } from "@/shared/ui/demo-async";
import styles from "./header.module.scss";
import { UserMenu } from "./user-menu";

// 로그인 정보를 읽은 뒤 그릴 화면을 돌려주는 함수입니다. 컴포넌트 밖에 두어 다시 그려져도 같은 함수가 쓰이게 합니다.
const load = async () => <UserMenu user={await getSession()} />;

// 읽는 동안에는 서버 화면과 같은 "…"을 보여 줍니다.
export function UserArea() {
  return <DemoAsync load={load} fallback={<span className={styles.who}>…</span>} />;
}
