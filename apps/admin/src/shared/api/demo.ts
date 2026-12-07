// 정적 데모(브라우저 데모) 전용 도우미입니다. 서버 빌드에서는 쓰이지 않습니다.
// 서버 액션의 revalidatePath·redirect가 하던 일을 대신합니다: "데이터가 바뀌었으니 다시 읽어라"고 알리고, 주소를 옮깁니다.

// 데이터가 바뀔 때마다 1씩 올리는 번호(판)입니다.
let version = 0;
// 번호가 바뀌면 알려 달라고 등록한 함수들입니다. Set이라 같은 함수가 두 번 들어가지 않습니다.
const listeners = new Set<() => void>();

// 브라우저 DB가 바뀌었음을 알립니다. DemoAsync가 화면 데이터를 다시 읽습니다.
export function invalidateDemo(): void {
  version += 1;
  // 등록된 함수를 모두 부릅니다.
  for (const listener of listeners) listener();
}

// 번호가 바뀔 때 부를 함수를 등록합니다. 돌려주는 함수를 부르면 등록이 풀립니다.
// React의 useSyncExternalStore가 요구하는 모양(구독 함수가 해제 함수를 돌려줌)입니다.
export function subscribeDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// 지금 번호를 돌려줍니다.
export function demoVersion(): number {
  return version;
}

// 서버 액션의 redirect() 대신 주소를 옮깁니다. 로그인 상태가 바뀌는 경우가 많아, 페이지를 새로 불러 머리말까지 다시 그립니다.
export function navigateDemo(path: string): Promise<never> {
  window.location.assign(path);
  // 끝나지 않는 Promise를 돌려줍니다. 이동하는 동안 폼이 "처리 중" 상태로 남아 버튼이 다시 눌리지 않습니다.
  return new Promise<never>(() => {});
}
