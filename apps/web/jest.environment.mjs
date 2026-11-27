// jsdom에는 Fetch API(Request·Response·Headers·fetch)가 없다. Node 24의 것을 넣고,
// 브라우저처럼 상대 주소("/api/…")를 문서 주소 기준으로 풀도록 Request만 감싼다.
import { TestEnvironment } from "jest-environment-jsdom";

export default class FetchJsdomEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context);
    const win = this.global;
    const NodeRequest = globalThis.Request;
    win.Request = class Request extends NodeRequest {
      constructor(input, init) {
        super(typeof input === "string" ? new URL(input, win.location.href) : input, init);
      }
    };
    win.Response = globalThis.Response;
    win.Headers = globalThis.Headers;
    win.fetch = globalThis.fetch;
  }
}
