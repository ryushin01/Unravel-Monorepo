// 정적 데모 빌드에서 login-notice.tsx 대신 연결되는 파일입니다. 서버가 없으므로 주소의 ? 뒤 값을 브라우저에서 읽습니다.
"use client";

import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { NoticeView } from "./notice-view";

// DemoAsync가 넘겨주는 주소 정보에서 search를 꺼내 안내 화면에 넘깁니다.
const load = async ({ search }: DemoRoute) => <NoticeView params={search} />;

// 서버용 Notice와 같은 모양으로 부를 수 있게 props를 받지만 쓰지 않습니다. 이름 앞의 _는 "일부러 쓰지 않는다"는 표시입니다.
export function Notice(_props: { searchParams?: unknown }) {
  return <DemoAsync load={load} />;
}
