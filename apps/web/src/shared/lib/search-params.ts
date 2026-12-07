// 주소의 검색어(?a=1&b=2)를 다루는 타입과 도우미입니다.
// Next.js가 페이지에 넘기는 검색어의 모양입니다. 같은 이름이 여러 번 오면(?tag=a&tag=b) 배열이 됩니다.
// Next.js 15부터 Promise로 오므로 쓰는 쪽에서 await 합니다.
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// 검색어에서 문자열 하나만 꺼냅니다. 없거나 여러 개면 undefined를 돌려줍니다.
export function stringParam(
  params: Record<string, string | string[] | undefined>,
  name: string,
): string | undefined {
  // 이름으로 값을 꺼냅니다.
  const value = params[name];
  // 문자열일 때만 돌려줍니다. 배열(같은 이름 여러 번)은 받아들이지 않습니다.
  return typeof value === "string" ? value : undefined;
}
