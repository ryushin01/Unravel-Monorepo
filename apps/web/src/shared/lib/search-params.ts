/** Next.js가 페이지에 넘기는 주소 검색어(`?a=1&b=2`). 같은 이름이 여러 번 오면 배열이 된다. */
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** 검색어에서 문자열 하나만 꺼낸다. 없거나 여러 개면 undefined. */
export function stringParam(
  params: Record<string, string | string[] | undefined>,
  name: string,
): string | undefined {
  const value = params[name];
  return typeof value === "string" ? value : undefined;
}
