# 디자인 시스템

[디자인 원칙](../DESIGN.md) · [컴포넌트 갤러리](docs/components/SHOWCASE.md) · [블록](docs/blocks/BLOCKS.md) · [모션](docs/motion/MOTION.md) · [검수 순서](docs/verification/VERIFICATION.md)

## 어디를 수정하나요?

| 작업                           | 위치                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------- |
| 컴포넌트 예제와 분류           | [예제](../src/features/system/examples/)와 [카탈로그](../src/features/system/data/catalog.json) |
| 블록                           | [블록 소스](../src/features/system/blocks/)와 [목록](../src/features/system/data/showcase.ts)   |
| 원본과 자체 구현 구분          | [UI 무결성 검사](../src/scripts/ui-integrity.test.ts)와 [SML](../src/components/sml/)           |
| 예제 동기화와 모션 보고서 생성 | [scripts/](scripts/)                                                                            |
| 검수 기준과 측정 기록          | [docs/](docs/)                                                                                  |

## 브라우저 검수

저장소 루트에서 `yarn install --immutable`로 검수 도구를 설치해요. 영상 제작 앱을 따로 설치할 필요는 없어요. Windows에서는 기본으로 Edge를 사용해요. 다른 Chromium 계열 브라우저를 쓰려면 `CHROME_PATH`에 실행 파일 경로를 지정하세요.

`yarn dev --hostname 127.0.0.1 --port 3174`로 개발 서버를 시작하고 다른 터미널에서 검사할 화면에 맞춰 실행하세요.

```sh
node design-system/tests/showcase/showcase-upgrade.browser.mjs
node design-system/tests/components/core.browser.mjs
node design-system/tests/blocks/blocks.browser.mjs
node design-system/tests/accessibility/foundations.browser.mjs
```

검색과 상세 복귀는 `tests/showcase/`, 개별 예제는 `tests/components/`, 블록은 `tests/blocks/`에서 확인해요. 디자인 기준과 접근성 검사는 `tests/accessibility/`, 공용 검증 함수는 `tests/shared/`에 있어요. 캡처와 측정 결과는 로컬 `.omx/`에 저장해요.

## 예제 갱신

카탈로그의 항목이 바뀌면 `node design-system/scripts/sync.mjs`로 지연 로더를 갱신해요. 배포할 예제 코드나 컴포넌트가 바뀌면 `yarn registry:build`로 설치 파일을 다시 만들고 `yarn registry:validate`로 확인하세요.
