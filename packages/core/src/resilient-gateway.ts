import { isAppError } from "./errors";
import type { Gateway } from "./gateway";

export type ResilientOptions = {
  /** 한 번 끊긴 뒤 다시 원래 창구를 시도하기까지 기다리는 시간 */
  retryAfterMs?: number;
  now?: () => number;
  onFallback?: (error: unknown) => void;
};

export type ResilientGateway = Gateway & {
  /** 지금 대체 데이터로 답하는 중인지 */
  isFallback: () => boolean;
};

/**
 * primary(NestJS API)가 네트워크 오류·시간 초과·서버 오류로 답하지 못하면 fallback(메모리 PGlite)으로 같은 요청을 다시 한다.
 * 업무 오류(AppError: 권한·검증·없음)는 그대로 던진다. 끊긴 뒤 retryAfterMs 동안은 바로 fallback을 쓴다.
 */
export function createResilientGateway(
  primary: Gateway,
  fallback: Gateway,
  { retryAfterMs = 60_000, now = Date.now, onFallback }: ResilientOptions = {},
): ResilientGateway {
  let downUntil = 0;
  let usedFallback = false;

  async function run<R>(call: (gateway: Gateway) => Promise<R>): Promise<R> {
    if (now() < downUntil) {
      usedFallback = true;
      return call(fallback);
    }
    try {
      const result = await call(primary);
      usedFallback = false;
      return result;
    } catch (error) {
      if (isAppError(error)) throw error;
      downUntil = now() + retryAfterMs;
      usedFallback = true;
      onFallback?.(error);
      return call(fallback);
    }
  }

  const guard =
    <A extends unknown[], R>(pick: (gateway: Gateway) => (...args: A) => Promise<R>) =>
    (...args: A): Promise<R> =>
      run((gateway) => pick(gateway)(...args));

  return {
    isFallback: () => usedFallback || now() < downUntil,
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
