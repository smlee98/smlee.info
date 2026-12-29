# 컴포넌트 갤러리 검수 · 2026-12-23

## 현재 범위

- 서비스 경로: /components. [공식 전체 분류](https://heroui.com/en/docs/react/components)의 18개 그룹을 한국어로 표시한다. 등급별 목록·뱃지, 디자인 시스템/인터랙션 탭, 외부 원본 버튼은 없다. 원본 출처와 비교 상태는 [진행표](STATUS.md)에서 확인한다.
- 원본 카탈로그 148종과 기존 MDX 데모 12종을 하나의 목록에서 검색한다. 예: 버튼에 BookmarkButton·CopyButton, AI에 ThinkingIndicator, 차트에 GitHubContributions. 기존 상세 URL과 하단 설정은 유지했다.
- src/features/system/data/groups.ts: 분류 순서와 기존 데모 매핑. catalog.json: 이름·slug·분류·한글 검색어. examples/: 실행 및 복사용 TSX. settings.tsx와 options.ts: 설정과 복사할 코드의 기본값 동기화. src/components/ui/: 배포용 프리미티브. src/styles/system.css: 실험실 전용 토큰과 모션 설정. src/styles/panels.css: 실제 패널과 표시기에 필요한 전환.
- Button은 기존 size·variant·asChild·ref와 네이티브 클릭을 유지하고 tertiary, destructive-soft, loading을 추가했다. 단일 Select는 기존 문자열 계약을 유지하고 배열은 별도 다중 선택 조합으로 처리한다. 날짜는 로컬 달력 날짜와 시간을 구별한다. 외부 데이터·권한이 필요한 UI는 로컬 데이터를 사용한다. HeroUI 런타임, 추가 패키지, 원본의 이미지나 예제 코드는 배포하지 않는다.

## 재현

저장소 루트에서 실행한다. 새 예제 추가 시 catalog.json과 examples/를 수정하고 `node design-system/scripts/sync.mjs`로 지연 로더를 갱신한다. 예제 소스와 배포용 JSON은 두 벌로 관리하지 않는다. UI나 예제 변경 뒤 반드시 `yarn registry:build`를 실행한다. 상세의 코드 복사는 /r/demo-{slug}.json을 사용하므로 재생성하지 않으면 이전 코드가 보인다. src/scripts/system-registry.mts에서 import를 따라 UI·훅·npm·모션 CSS 의존성을 등록한다. 로컬에서 설치 명령을 확인할 때는 배포 전인 smlee.info 대신 로컬 레지스트리 URL을 사용한다.

```sh
yarn registry:build
yarn registry:validate
yarn check-types
yarn lint
yarn test:run
git diff --check
yarn dev -p 3174
```

별도 셸에서 아래 검사를 수행한다. 루트에서 `yarn install`로 설치한 Playwright와 로컬 Chromium 계열 브라우저를 사용한다. 별도로 영상 앱을 설치할 필요는 없다. 동시에 여러 브라우저를 실행하면 개발 서버의 최초 컴파일이 길어질 수 있어 개별 실행을 권장한다.

```sh
node design-system/tests/components/core.browser.mjs
node design-system/tests/components/verify-inputs.mjs
node design-system/tests/components/ui-panels.browser.mjs
node design-system/tests/components/verify-charts.mjs
node design-system/tests/components/verify-intelligence.mjs
node design-system/tests/components/verify-assistant.mjs
node design-system/tests/showcase/scenarios.browser.mjs
node design-system/tests/showcase/gallery.browser.mjs
node design-system/scripts/compare.mjs
```

| 범위 | 확인한 내용 |
|---|---|
| 공통 28 | Space·외부 해제·터치 취소/탭·로딩 폭·그룹 방향키·평점·툴바·상태값·기본 표시 구조·날짜 필터 표·선택·열 너비·스크롤 마스크. 분류와 한글 검색, 코드 복사, 목록 포커스 복귀, 모션 토글. |
| 입력 46 | 폼·날짜와 시간·색상·선택·컨트롤·편집 셀. 프로필 변경 및 초기화, 한글 조합 중 Enter와 다중 선택, 3개 시간대, 윤일. [상세](../components/inputs.md) |
| 탐색 등 42 | 모바일 키보드와 터치, 패널 중첩·초점 복귀·스냅, 파일 트리, 그리드 편집, 칸반 순서 변경. [상세](../components/panels.md) |
| 차트 8 | 키보드 툴팁, 값 표, 음수·백분율, 밝은 데스크톱과 어두운 모바일. [상세](../components/charts.md) |
| 대화·음성 24 | 입력 조합, 취소·복사·검색, 오디오 재생·탐색, 로컬 음성 상태. [상세](../components/intelligence.md) |
| 통합 160 | 1440px 라이트, 360px 다크 터치·모션 감소. 18개 그룹, 160개 고유 slug, 외부 이동과 등급 표시 부재, 기존 설정 노출, 가로 넘침과 브라우저 오류 검사. |

## 시각 검수와 잔여 작업

1. 참조를 다시 수집할 때는 [관찰 기록](SURVEY.md)을 확인하고 `node design-system/scripts/survey.mjs`를 실행한다. 로컬 갤러리 검수 뒤 `node design-system/scripts/compare.mjs`로 .omx/hero/pairs/에 원본(왼쪽)과 로컬(오른쪽) 24종 단위 비교 시트를 만든다. 캡처·측정 원본은 로컬 전용이다. 전체 148종을 라이트 시트로 대조했다. 좌우 예제 박스가 달라 축소 비율도 다르므로 픽셀·폰트 일치를 판단하는 자료는 아니다.
2. 버튼은 원본 기본 높이 36px, 수평 패딩 16px, 아이콘 간격 8px, 눌림 0.97, 변환 250ms를 따랐다. 전경 대비와 기존 사이트 글꼴 때문에 색상과 글자 폭에 차이가 있다. 공개 데모에서 Popover 진입은 가이드 예시 200ms가 아닌 150ms로 관찰했다. 대표 8종 중 입력 4종은 [입력 기록](../components/inputs.md), 나머지 패널 3종은 [패널 기록](../components/panels.md)을 참조한다.
3. 반복 개선: 브라우저 기본 녹색 측정 막대와 첨부 진행률을 상태색으로 통일했다. 입력 그룹과 텍스트 영역의 경계·배경을 통일하고 빈 사이드바·닫기 예제를 실제 상태가 보이게 변경했다. 데이터 그리드의 기본 슬라이더는 열 경계 핸들로 바꾸고 포인터 이동과 Home/End·화살표를 확인했다. HoloCard는 포인터 방향에 반응하는 표면으로 수정했다.
4. [2차 검수](FINISH.md): 148개 양쪽 모션 첫 조작 수집, [모션 관측](../motion/MOTION.md), [격리 소비자 설치](../components/install.md), 본문 직접 편집, 주간 시간표, 데이터 그리드·칸반, 음성 자원 해제, 화면 예제 7종을 추가했다. 외부 연동과 실기기 등 검증 한계는 마감 문서에 구분했다.
