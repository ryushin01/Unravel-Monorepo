import {
  type ArgumentsHost,
  type CanActivate,
  Catch,
  createParamDecorator,
  type ExceptionFilter,
  type ExecutionContext,
  HttpException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { auth, type Db, httpStatusOf, isAppError } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import type { Request, Response } from "express";

/** DB 연결을 주입할 때 쓰는 토큰 */
export const DB = Symbol("DB");

export type DbProvider = { get: () => Promise<Db> };

type ActorRequest = Request & { actor?: SessionUser | null };

/**
 * 모든 요청에서 Authorization: Bearer 토큰을 읽어 사용자를 붙인다. 막지는 않는다.
 * 권한 검사는 서비스(@unravel/core)가 역할별로 하므로 웹의 로컬 모드와 규칙이 같다.
 */
@Injectable()
export class ActorGuard implements CanActivate {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ActorRequest>();
    const header = request.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    request.actor = await auth.actorFromToken(await this.db.get(), token);
    return true;
  }
}

export const Actor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser | null => {
    const request = context.switchToHttp().getRequest<ActorRequest>();
    return request.actor ?? null;
  },
);

/** 서비스 오류(AppError)를 { code, message, fieldErrors } 응답으로 바꾼다. 그 밖의 오류는 500. */
@Catch()
export class AppErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (isAppError(error)) {
      response
        .status(httpStatusOf[error.code])
        .json({ code: error.code, message: error.message, fieldErrors: error.fieldErrors });
      return;
    }
    if (error instanceof HttpException) {
      response
        .status(error.getStatus())
        .json({ code: "NOT_FOUND", message: error.message, fieldErrors: {} });
      return;
    }
    console.error(error);
    response
      .status(500)
      .json({ code: "INTERNAL", message: "서버 오류가 났습니다.", fieldErrors: {} });
  }
}
