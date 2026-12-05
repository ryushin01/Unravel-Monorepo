## 무엇을, 왜

<!-- 바뀐 내용과 이유를 1~3줄로 적어 주세요. PR은 작게, 목적 하나로 만듭니다. -->

## 변경 종류

- [ ] 기능 추가
- [ ] 버그 수정(고치기 전에 실패하는 테스트 포함)
- [ ] 화면·디자인 변경
- [ ] 리팩터링
- [ ] 설정·의존성·문서

## 화면 변경(있을 때)

<!-- 전·후 스크린샷이나 영상을 붙여 주세요. 유저 웹과 백오피스 중 어느 앱인지도 적어 주세요. -->

## 검사 결과

- [ ] `yarn check`(린트·타입·단위·커버리지, 빌드·번들 크기·E2E·Lighthouse)를 로컬에서 통과했습니다.
- [ ] 버전이 바뀌면 루트와 모든 앱·패키지 `package.json`, README 배지, `CHANGELOG.md`를 함께 맞췄습니다. `CHANGELOG.md`를 고쳤다면 `yarn workspace @unravel/web releases`를 다시 돌렸습니다.
- [ ] DB 스키마나 NestJS 컨트롤러를 바꿨다면 `yarn db:generate` 또는 `yarn workspace @unravel/api openapi`로 생성 파일을 함께 커밋했습니다.
- [ ] 커버리지·번들·Lighthouse 기준을 내리지 않았고, `--no-verify`·`biome-ignore`로 검사를 피하지 않았습니다.
- [ ] 비밀값을 커밋하지 않았고, 사용자 코드를 서버에서 실행하는 경로를 만들지 않았습니다.
