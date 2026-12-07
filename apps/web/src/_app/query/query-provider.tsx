// TanStack Query를 앱 전체에서 쓸 수 있게 감싸는 컴포넌트입니다. 훅(useState)을 쓰므로 클라이언트 컴포넌트입니다.
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

// QueryClient는 "불러온 데이터를 기억해 두는 저장소"입니다.
export function Providers({ children }: { children: ReactNode }) {
  // useState에 함수를 넘기면 처음 그릴 때 한 번만 실행됩니다. 다시 그려져도 같은 저장소를 계속 씁니다.
  // 파일 맨 위에 const로 두지 않는 이유: 서버에서는 여러 사람의 요청이 같은 모듈을 쓰므로 데이터가 섞일 수 있습니다.
  const [client] = useState(
    // staleTime 30초 동안은 같은 데이터를 다시 요청하지 않고, 실패하면 한 번만 다시 시도합니다.
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
