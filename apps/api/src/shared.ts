// 컨트롤러들이 같이 쓰는 부품입니다: DB 이름표, 사용자 확인 가드, @Actor() 데코레이터, 오류 응답 필터.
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

// DB 연결을 주입할 때 쓰는 이름표(토큰)입니다. Symbol은 다른 어떤 값과도 겹치지 않는 고유한 값입니다.
export const DB = Symbol("DB");

// DB를 꺼내는 창구의 모양입니다. 처음 부를 때 연결하고 그 뒤로는 같은 연결을 돌려줍니다.
export type DbProvider = { get: () => Promise<Db> };

// Express의 요청 객체에 actor(요청한 사용자) 칸을 더한 타입입니다.
type ActorRequest = Request & { actor?: SessionUser | null };

@Injectable()
// 모든 요청에서 Authorization: Bearer 토큰을 읽어 사용자를 붙입니다. 요청을 막지는 않습니다.
// 막는 일(권한 검사)은 서비스가 역할별로 합니다. 그래서 웹이 서비스를 직접 부를 때와 규칙이 똑같습니다.
export class ActorGuard implements CanActivate {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 지금 처리 중인 HTTP 요청을 꺼냅니다.
    const request = context.switchToHttp().getRequest<ActorRequest>();
    // 헤더가 없으면 빈 글자로 둡니다.
    const header = request.headers.authorization ?? "";
    // "Bearer " 뒤의 토큰만 잘라 냅니다(7은 "Bearer "의 글자 수).
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    // 토큰이 없거나 틀리면 actor는 null이 됩니다.
    request.actor = await auth.actorFromToken(await this.db.get(), token);
    // true를 돌려주면 "통과"입니다. 이 가드는 언제나 통과시킵니다.
    return true;
  }
}

// @Actor() 데코레이터를 만듭니다. 컨트롤러 함수의 인자에 붙이면 가드가 붙여 둔 사용자를 넣어 줍니다.
export const Actor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser | null => {
    const request = context.switchToHttp().getRequest<ActorRequest>();
    // 가드가 붙인 사용자를 돌려주고, 없으면 null(로그인 안 함)입니다.
    return request.actor ?? null;
  },
);

@Catch()
// @Catch()에 아무것도 주지 않으면 모든 오류를 잡습니다.
export class AppErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    // 응답 객체를 꺼냅니다.
    const response = host.switchToHttp().getResponse<Response>();
    // 서비스가 던진 오류(AppError)는 종류에 맞는 상태 코드와 { code, message, fieldErrors } 모양으로 답합니다.
    if (isAppError(error)) {
      response
        .status(httpStatusOf[error.code])
        .json({ code: error.code, message: error.message, fieldErrors: error.fieldErrors });
      return;
    }
    // NestJS가 던진 오류(없는 주소 등)도 같은 모양으로 맞춥니다.
    if (error instanceof HttpException) {
      response
        .status(error.getStatus())
        .json({ code: "NOT_FOUND", message: error.message, fieldErrors: {} });
      return;
    }
    // 예상하지 못한 오류는 서버 로그에만 남기고, 응답에는 자세한 내용을 싣지 않습니다(내부 정보가 새지 않게).
    console.error(error);
    response
      .status(500)
      .json({ code: "INTERNAL", message: "서버 오류가 났습니다.", fieldErrors: {} });
  }
}
