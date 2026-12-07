// 독의 계정 영역입니다. 서버에서 로그인 정보를 읽어 AccountItem에 넘깁니다.
import { getSession } from "@/shared/api/index.server";
import { AccountItem } from "./account-item";

// async 서버 컴포넌트입니다. 쿠키를 읽으므로 요청 시점에 그려지고, 부르는 쪽이 Suspense로 감쌉니다.
export async function Account() {
  return <AccountItem user={await getSession()} />;
}
