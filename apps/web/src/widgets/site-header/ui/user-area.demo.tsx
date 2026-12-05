"use client";

import { getSession } from "@/shared/api/index.server";
import { DemoAsync } from "@/shared/ui/demo-async";
import styles from "./header.module.scss";
import { UserMenu } from "./user-menu";

// 정적 데모 빌드에서 user-area.tsx 대신 쓰인다. 로그인 정보(localStorage)를 브라우저에서 읽는다.
const load = async () => <UserMenu user={await getSession()} />;

export function UserArea() {
  return <DemoAsync load={load} fallback={<span className={styles.who}>…</span>} />;
}
