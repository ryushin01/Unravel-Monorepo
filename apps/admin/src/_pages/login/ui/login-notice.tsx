// 로그인 화면 아래의 안내입니다. 서버에서 주소의 ? 뒤 값을 읽어 안내 화면(NoticeView)에 넘깁니다.
import { NoticeView } from "./notice-view";

// Next.js 16에서 주소의 ? 뒤 값(searchParams)은 Promise로 옵니다.
type Search = Promise<Record<string, string | string[] | undefined>>;

// 값을 읽는 부분만 따로 떼어 Suspense 안에 두면, 로그인 화면의 나머지는 미리 만들어 둘 수 있습니다.
export async function Notice({ searchParams }: { searchParams: Search }) {
  return <NoticeView params={await searchParams} />;
}
