# Brand Film V5 — Studio

[시안 A·B와 최종 원화](lighting.jpg) · [오브젝트 16종](objects.jpg) · [V4/V5 장면 비교](comparison.jpg) · [RPA·문서·결과 비교](details.jpg)

## 화면 검수

기존 V4에서 카피와 장면 순서, 타이포그래피, 50초 타임라인과 엔딩 S는 유지했어요. V4 원본 영상은 그대로 두고, 홈페이지 데이터의 네 경로만 V5로 바꿨어요.

- **V4 확대본**: 타일 표면의 명암과 흰 기호 사이에 물리적인 접점이 없었어요. 문서의 꺾인 부분, 파형과 돋보기의 두께도 빛에 반응하지 않았어요.
- **시안**: 구체·체크·문서·분석 아이콘·과녁을 각각 1024×1024로 렌더링했어요. A는 넓은 확산광에서 인레이와 바탕의 대비가 약했고, B는 사각 반사가 구체의 곡률보다 먼저 보였어요. C에서 반사광을 옆과 뒤로 옮기고 과녁에 화살을 더했어요.
- **첫 전체 렌더 후**: 작은 화면에서 펜과 타일의 파랑이 겹치고 흰색이 회색으로 가라앉았어요. D의 최종 렌더에서는 타원형 키라이트와 넓은 보조광을 조정하고, 펜은 밝은 하늘색으로 바꿨어요. 타일은 중심이 약간 솟아 있고 앞·뒤 모서리 반경이 다른 단면으로 다시 모델링했어요. 종이 접힘, 인용 부호 끝, 스위치 손잡이의 이중 경계도 확대해서 수정했어요.
- **최종본**: 두 번째 전체 렌더를 인코딩하고 실제 WebM에서 V4와 같은 프레임을 추출해 비교했어요. [토스 그래픽 시스템 제작기](https://toss.tech/article/1st-graphic-designer)의 작은 화면에서의 식별성과 [Apple Icon Composer](https://developer.apple.com/icon-composer/)의 레이어별 반사·음영을 참고했어요. 외부 이미지나 모델을 영상에 넣지는 않았어요.

## 기술과 파일

- `scripts/v5/studio.py`: Blender 4.5 LTS / Cycles. 레진, 세라믹, 종이, 금속, 렌즈를 별도 재질로 만들고 실제 메시의 베벨과 면광원으로 음영을 냈어요. 1024px 주요 원화와 512px 보조 원화, 448px 롤링 보간용 자세까지 투명 PNG 67장을 생성해요. 앱 아이콘은 7개 각도, 토글은 11개 위치를 각각 렌더링해요.
- `src/v4/index.tsx`, `art.ts`, `opening.ts`, `controls.ts`, `knowledge.ts`, `agent.ts`: 기존 장면에서 V5를 선택하면 해당 플레이트를 합성해요. 타이포그래피, 연결선, 얇은 UI 트랙, 진행 링 등은 2D로 남겼어요. 브라우저에서 3D 엔진을 실행하지 않아요.
- `scripts/v4/{render,encode,verify,compare,playback}.mjs`: V4와 V5 공용. 환경변수를 지정하지 않으면 이전 V4가 기본값이에요. `scripts/v5/boards.mjs`는 작업용 비교 시트를 만들어요.
- 로컬 작업물: `renders/v5/Studio.blend` (편집 가능한 장면 14개), `renders/v5/transparent-plates.zip` (PNG 67장), `renders/v5/qa.json`, `renders/v5/film-playback.json`. 앱 내부의 `public`과 `renders`는 Git 추적 대상이 아니에요.
- 사이트 제공 파일: 저장소 루트의 `public/brand-film/v5/{film.webm,film.mp4,mobile.mp4,poster.jpg}`만 사용해요. 참조 이미지, Blender 파일, 원화와 비교 시트는 배포 경로에 넣지 않아요.

## 재현하기

`apps/brand-film`에서 실행해요. 기존 npm 의존성, Blender 4.5.4, Chromium이 필요해요. 필요하면 `CHROME_PATH`(렌더), `BROWSER_PATH`(검증)를 지정해요. 작업 환경은 Radeon RX 7800 XT, HIP였고 CPU에서는 `$env:FILM_DEVICE = 'CPU'`로 바꿀 수 있어요.

```powershell
npm ci
$env:FILM_VERSION = 'v5'
$bl = 'blender'
& $bl -b --factory-startup --python-exit-code 1 -P scripts/v5/studio.py -- AB 1024 24 sphere check page report target
& $bl -b --factory-startup --python-exit-code 1 -P scripts/v5/studio.py -- final
& $bl -b --factory-startup --python-exit-code 1 -P scripts/v5/studio.py -- library
Compress-Archive -Path public/v5/*.png -DestinationPath renders/v5/transparent-plates.zip -CompressionLevel NoCompression -Force
node scripts/v5/boards.mjs
npm run check-types
node scripts/v4/render.mjs proof
node scripts/v4/render.mjs Master
node scripts/v4/encode.mjs
node scripts/v4/verify.mjs
if (!(Test-Path renders/v4/film.webm)) {
  $env:FILM_VERSION = 'v4'
  node scripts/v4/render.mjs Master
  node scripts/v4/encode.mjs
  $env:FILM_VERSION = 'v5'
}
node scripts/v4/compare.mjs
node scripts/v4/playback.mjs
```

검수 후 앱의 `renders/v5`에서 사이트용 네 파일만 루트의 `public/brand-film/v5`로 복사해요. 원본 S의 두 플레이트가 없으면 기존 Three 장면으로 자동 생성해요.

## 검증 범위

세 배포 영상 모두 30fps, 50초, 무음, 1,500프레임이에요. 전체 디코딩과 타임스탬프 검사에서 빈 프레임이나 누락이 없었어요. 1080p WebM 브라우저 재생에서 드롭 0개, 360px 뷰포트에서 540p MP4 재생 중 4개, 0.25배속 전환 6개 구간에서 0개였어요. 실제 휴대폰 측정은 아니에요.

로컬 홈에서 데스크톱과 Pixel 7 에뮬레이션으로 클릭·탭, 무음 반복, 전체 화면, MP4 다운로드 파일 일치, 화면 밖 정지, 동작 줄이기·데이터 절약·로드 실패 시 포스터를 확인했어요. 루트에서 `yarn dev`를 실행한 뒤 별도 터미널에서 `apps/brand-film`으로 이동해 `npm run film:browser`로 다시 검사할 수 있어요. 기본 주소가 아닌 경우 `FILM_BASE_URL`을 지정해요.
