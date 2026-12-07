// 정적 데모(브라우저 데모) 전용 도우미입니다. 서버 빌드에서는 쓰이지 않습니다.
// 서버가 있으면 서버 액션이 revalidatePath(다시 읽기)와 redirect(주소 옮기기)를 해 주지만, 정적 데모에는 서버가 없습니다.
// 그래서 "데이터가 바뀌었으니 다시 읽어라"는 신호와 "주소를 옮겨라"를 직접 만듭니다.

// 데이터의 "판 번호"입니다. 데이터가 바뀔 때마다 1씩 올라갑니다.
let version = 0;
// 판 번호가 바뀌면 알려 달라고 등록한 함수들입니다. Set이라 같은 함수를 두 번 넣어도 하나만 남습니다.
const listeners = new Set<() => void>();

// 브라우저 DB가 바뀌었음을 알립니다. 화면(DemoAsync)이 이 신호를 받고 데이터를 다시 읽습니다.
export function invalidateDemo(): void {
  version += 1;
  // 등록된 함수를 모두 불러 "바뀌었다"고 알립니다.
  for (const listener of listeners) listener();
}

// 판 번호 구독입니다. React의 useSyncExternalStore에 그대로 넘기는 모양(구독 함수가 해제 함수를 돌려줌)입니다.
export function subscribeDemo(listener: () => void): () => void {
  listeners.add(listener);
  // 돌려주는 함수를 부르면 구독이 풀립니다. 컴포넌트가 사라질 때 React가 불러 줍니다.
  return () => listeners.delete(listener);
}

// 지금 판 번호입니다. useSyncExternalStore가 "값이 바뀌었나"를 볼 때 부릅니다.
export function demoVersion(): number {
  return version;
}

// 서버 액션의 redirect() 대신 주소를 옮깁니다.
// 로그인 상태가 바뀌는 경우가 많으므로 화면 일부만 바꾸지 않고 통째로 새로 불러와(전체 이동) 머리말까지 다시 그립니다.
export function navigateDemo(path: string): Promise<never> {
  // location.assign은 브라우저에게 그 주소로 가라고 시킵니다.
  window.location.assign(path);
  // 끝나지 않는 Promise를 돌려줍니다. 폼은 액션이 끝날 때까지 "처리 중"으로 남으므로, 이동하는 동안 버튼이 다시 눌리지 않습니다.
  return new Promise<never>(() => {});
}
