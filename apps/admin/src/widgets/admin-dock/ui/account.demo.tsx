// 정적 데모 빌드에서 account.tsx 대신 연결되는 파일입니다. 로그인 정보(localStorage)를 브라우저에서 읽습니다.
"use client";

import { getSession } from "@/shared/api/index.server";
import { DemoAsync } from "@/shared/ui/demo-async";
import { AccountItem } from "./account-item";

// 컴포넌트 밖에 두어 다시 그려져도 같은 함수가 쓰이게 합니다.
const load = async () => <AccountItem user={await getSession()} />;

export function Account() {
  return <DemoAsync load={load} />;
}
