"use client";

import { getSession } from "@/shared/api/index.server";
import { DemoAsync } from "@/shared/ui/demo-async";
import { AccountItem } from "./account-item";

// 정적 데모 빌드에서 account.tsx 대신 쓰인다. 로그인 정보(localStorage)를 브라우저에서 읽는다.
const load = async () => <AccountItem user={await getSession()} />;

export function Account() {
  return <DemoAsync load={load} />;
}
