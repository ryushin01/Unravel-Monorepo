// 머리말의 로그인 영역입니다. 서버에서 로그인 정보를 읽어 UserMenu에 넘깁니다.
// 정적 데모 빌드에서는 user-area.demo.tsx가 이 파일 대신 연결됩니다.
import { getSession } from "@/shared/api/index.server";
import { UserMenu } from "./user-menu";

// async 서버 컴포넌트입니다. 컴포넌트 안에서 바로 await로 데이터를 읽을 수 있습니다.
export async function UserArea() {
  return <UserMenu user={await getSession()} />;
}
