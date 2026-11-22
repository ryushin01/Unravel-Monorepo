@AGENTS.md

## Claude Code 전용

- 공유 브라우저(Playwright MCP)는 다른 세션과 함께 쓰므로 화면 확인은 내 탭만 열고 닫거나, `playwright` 스크립트로 따로 띄운 헤드리스 브라우저를 씁니다.
- 서버를 끌 때는 `pkill` 대신 내가 띄운 포트의 프로세스만(`lsof -ti tcp:<포트>`) 끕니다.
