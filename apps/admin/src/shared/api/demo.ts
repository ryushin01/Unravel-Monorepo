// 정적 데모(브라우저 데모) 전용 도우미. 서버 빌드에서는 쓰이지 않는다.
// 서버 액션의 revalidatePath·redirect 대신, 바뀐 데이터를 다시 읽으라고 알리고 주소를 옮긴다.

let version = 0;
const listeners = new Set<() => void>();

/** 브라우저 DB가 바뀌었음을 알린다. DemoAsync가 화면 데이터를 다시 읽는다. */
export function invalidateDemo(): void {
  version += 1;
  for (const listener of listeners) listener();
}

/** 데이터 판(version) 구독. useSyncExternalStore에 넘긴다. */
export function subscribeDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function demoVersion(): number {
  return version;
}

/**
 * 서버 액션의 redirect() 대신 주소를 옮긴다. 로그인 상태가 바뀌는 경우가 많아 새로 불러오기(전체 이동)로 머리말까지 다시 그린다.
 * 돌아오지 않는 Promise를 돌려 폼이 이동하는 동안 처리 중 상태로 남게 한다.
 */
export function navigateDemo(path: string): Promise<never> {
  window.location.assign(path);
  return new Promise<never>(() => {});
}
