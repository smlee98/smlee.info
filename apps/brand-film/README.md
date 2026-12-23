# 이승민 브랜드 필름

홈에서 재생하는 버전은 **V5**예요. [V5 제작·검수 기록](review/v5/README.md)에서 Blender 원화 제작, 영상 렌더링, 홈 재생 검사 방법을 확인할 수 있어요.

## 이전 버전: 연결되는 일 — V3

반복해서 입력하는 일에서 시작해, 답변의 근거를 열어 보고 업무 도구를 직접 구성하는 화면까지 이어지는 50초짜리 무음 필름이에요. 홈의 기존 플레이어만 사용해요. 이력서·포트폴리오의 역할과 수치는 루트의 `src/features/portfolio/data/{user,projects,document-content}.ts`를 기준으로 대조해요. 모델이나 엔진을 개발했다는 뜻이 아니에요.

## 다시 렌더하기

프로젝트 루트와 별개의 npm 패키지예요. 검수 환경은 Windows, Node 24.18.0, npm 11.16.0, Remotion 4.0.549, Three 0.187.0, Pretendard 1.3.9예요. 로컬 Chromium을 쓰려면 `CHROME_PATH`에 실행 파일을 지정하세요. 기본값은 Windows의 Playwright headless shell, 없으면 Remotion의 Chrome이에요. GPU 드라이버에 따라 `FILM_GL`을 바꿀 수 있어요(기본 angle). 동시 렌더 수는 `FILM_WORKERS`(기본 3)로 정해요.

```sh
cd apps/brand-film
npm ci
npm run check-types
npm run film:mark
npm run film:proof
npm run film:preview
node scripts/sheets.mjs Draft
node scripts/qa.mjs Draft
npm run film:master
npm run film:encode:web
npm run film:contact-sheet
npm run film:qa
```

- `src/timeline.json`: 장면 경계, 문장, 동작의 기준 시각을 초 단위로 관리해요. `src/index.tsx`의 두 컴포지션은 같은 경과 시간에 같은 그래픽을 그려요. 세부 동작은 각 장면에서 프레임 번호가 아닌 초 단위로 보간해요.
- `src/Film.tsx`는 로컬 폰트·심볼 로딩을 기다리고, `stage.ts`는 장면을 선택해요. `draw.ts`의 좌표계(1920×1080), 마스크, 재질과 보간식을 공유해요. `npm run film:studio`로 프레임별로 볼 수 있어요.
- `src/opening.ts` (0–17초): 단어 릴 → 질문 밑줄 → 자동화 트랙 → 세 모듈 → 정렬된 바 → 검색선.
- `src/knowledge.ts` (17–31초): 질문이 지나는 문서 중 두 장만 밝아지고, 발췌한 줄이 답변으로 모여 원문에 연결돼요. 답변은 점으로 압축돼 다음 질문에 자리를 내줘요.
- `src/identity.ts` (31–50초): 업무 동사가 도구로 바뀌고, 목적부터 결과까지 이어진 두 경로가 S의 위아래 곡선으로 모여요. 47초부터 이름·직무·주소를 고정해요.
- `src/studio.tsx`의 기존 S 메시와 반사 조명을 `src/mark.tsx`에서 같은 카메라로 분리 렌더해요. 두 투명 레이어의 위치를 보간하므로 회전하는 모델을 매 프레임 다시 그리지 않아요. 모델이나 조명을 바꿨다면 `film:mark`를 다시 실행하세요. 다른 물체는 2D 경로와 그라디언트로 그려요. 제작용 public에는 이 두 레이어와 서체만 필요해요. 레퍼런스 영상, 실사, UI 캡처, 목업, 사운드트랙은 사용하지 않아요.

## 검수와 사이트 연결

출력 디렉터리는 `renders/v3/`예요. 사이트에 자동 복사하지 않아요.

1. `style.jpg`, `seams.jpg`, `detail.jpg`에서 대표 컷, 경계, 세부 동작을 보고 초안을 렌더해요. Draft와 Master 각각의 `-story.jpg`는 1초 간격, `-cuts.jpg`는 여섯 경계 전후 1.25초를 0.25초 간격으로 보여줘요.
2. `qa-Draft.json`, `qa.json`에서 프레임 수와 타임스탬프, 무음, BT.709, yuv420p, faststart(MP4), 전 프레임 디코딩 및 빈 화면 여부를 확인해요. 밝기 변화가 큰 구간은 전환과 대조하고 마지막 3초는 압축 노이즈와 실제 움직임을 구분해요.
3. Master는 1080p60 H.264 CRF 14, 웹은 1080p30 H.264 CRF 19 및 VP9 CRF 24, 모바일은 960×540p30 H.264 CRF 17이에요. 포스터는 48초 락업이에요. 검수가 끝나면 다음 네 파일만 복사해요. 사이트 경로와 화면 낭독용 요약은 `src/features/portfolio/data/brand-film.ts`에 있어요.

```powershell
# apps/brand-film에서 실행
New-Item -ItemType Directory -Force ../../public/brand-film/v3
Copy-Item -LiteralPath renders/v3/film.mp4,renders/v3/film.webm,renders/v3/mobile.mp4,renders/v3/poster.jpg -Destination ../../public/brand-film/v3/
# 루트에서 yarn dev 실행 후 별도 터미널에서
$env:FILM_BASE_URL = "http://localhost:3000/"
$env:FILM_SCREENSHOTS = "1"
npm run film:browser
```

브라우저 검사는 Edge 또는 `BROWSER_PATH`에 지정한 Chromium을 사용해요. 화면 안팎에서의 재생·정지, 클릭과 터치, 키보드 포커스, 전체 화면, 다운로드 파일 일치, 자동 반복, 모션 줄이기·데이터 절약, 미디어 응답 실패를 확인해요. 루트에서는 `yarn check-types`, `yarn lint`, `yarn test:run`으로 검증해요.
