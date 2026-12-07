// "끊겨도 버티는" 창구입니다. 원래 창구(NestJS API)가 답하지 못하면 대신하는 창구(메모리 PGlite)로 같은 요청을 다시 합니다.
// 오프라인에서도 모든 화면이 뜨게 하는 핵심 부품입니다.
import { isAppError } from "./errors";
import type { Gateway } from "./gateway";

// 선택 값입니다.
export type ResilientOptions = {
  // 한 번 끊긴 뒤 다시 원래 창구를 시도하기까지 기다리는 시간입니다.
  retryAfterMs?: number;
  // 지금 시각을 돌려주는 함수입니다. 테스트에서 시간을 마음대로 움직이려고 받습니다.
  now?: () => number;
  // 대신하게 됐을 때 불리는 함수입니다(로그 남기기).
  onFallback?: (error: unknown) => void;
};

// Gateway에 "지금 대신하는 중인지"를 더한 타입입니다.
export type ResilientGateway = Gateway & {
  isFallback: () => boolean;
};

// primary가 네트워크 오류·시간 초과·서버 오류로 답하지 못하면 fallback으로 같은 요청을 다시 합니다.
// 업무 오류(AppError: 권한·검증·없음)는 "정상적으로 답한 것"이므로 그대로 던집니다.
export function createResilientGateway(
  primary: Gateway,
  fallback: Gateway,
  { retryAfterMs = 60_000, now = Date.now, onFallback }: ResilientOptions = {},
): ResilientGateway {
  // 이 시각까지는 원래 창구를 시도하지 않습니다.
  let downUntil = 0;
  // 가장 최근 요청이 대신하는 창구로 갔는지입니다.
  let usedFallback = false;

  // 요청 하나를 실행합니다.
  async function run<R>(call: (gateway: Gateway) => Promise<R>): Promise<R> {
    // 끊긴 지 얼마 안 됐으면 바로 대신하는 창구를 씁니다. 매 요청마다 3초씩 기다리지 않기 위해서입니다.
    if (now() < downUntil) {
      usedFallback = true;
      return call(fallback);
    }
    // 원래 창구를 시도합니다.
    try {
      const result = await call(primary);
      usedFallback = false;
      return result;
    } catch (error) {
      // 업무 오류는 그대로 던집니다.
      if (isAppError(error)) throw error;
      // 그 밖의 오류는 끊긴 것으로 보고, 얼마 동안은 대신하는 창구만 쓰도록 표시합니다.
      downUntil = now() + retryAfterMs;
      usedFallback = true;
      onFallback?.(error);
      return call(fallback);
    }
  }

  // 창구 함수 하나를 run으로 감싸는 도우미입니다. pick은 "창구에서 어떤 함수를 꺼낼지"를 알려 줍니다.
  const guard =
    <A extends unknown[], R>(pick: (gateway: Gateway) => (...args: A) => Promise<R>) =>
    (...args: A): Promise<R> =>
      run((gateway) => pick(gateway)(...args));

  return {
    // 대신하는 중인지 알려 줍니다. 화면이 "오프라인 데이터로 표시 중" 안내를 띄우는 데 씁니다.
    isFallback: () => usedFallback || now() < downUntil,
    // 창구의 모든 함수를 같은 방법으로 감쌉니다.
    login: guard((g) => g.login),
    demoLogin: guard((g) => g.demoLogin),
    me: guard((g) => g.me),
    listProblems: guard((g) => g.listProblems),
    getProblem: guard((g) => g.getProblem),
    getJudgeCases: guard((g) => g.getJudgeCases),
    problemStatuses: guard((g) => g.problemStatuses),
    createSubmission: guard((g) => g.createSubmission),
    listMySubmissions: guard((g) => g.listMySubmissions),
    getSubmission: guard((g) => g.getSubmission),
    getLearnerStats: guard((g) => g.getLearnerStats),
    getNote: guard((g) => g.getNote),
    saveNote: guard((g) => g.saveNote),
    listAssessments: guard((g) => g.listAssessments),
    createAssessment: guard((g) => g.createAssessment),
    getAssessment: guard((g) => g.getAssessment),
    setAssessmentStatus: guard((g) => g.setAssessmentStatus),
    getAssessmentByCode: guard((g) => g.getAssessmentByCode),
    startAttempt: guard((g) => g.startAttempt),
    getAttemptView: guard((g) => g.getAttemptView),
    finishAttempt: guard((g) => g.finishAttempt),
    adminStats: guard((g) => g.adminStats),
    adminListProblems: guard((g) => g.adminListProblems),
    adminGetProblem: guard((g) => g.adminGetProblem),
    adminSaveProblem: guard((g) => g.adminSaveProblem),
    adminListUsers: guard((g) => g.adminListUsers),
    adminListSubmissions: guard((g) => g.adminListSubmissions),
  };
}
