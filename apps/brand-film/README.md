# 매일 쓰는 화면이라면 · SMLEE — From Complexity to Clarity

홈에서는 40초 영상이 화면에 들어오면 무음으로 반복 재생돼요. 영상을 클릭하거나 탭하면 멈추고, 다시 누르면 이어서 재생돼요. 영상 하단의 툴바에서 재생을 제어하고 전체 화면으로 보거나 1080p MP4를 내려받을 수 있어요. 동작 줄이기나 데이터 절약을 설정하면 포스터만 보여 줘요. 웹용 영상에서는 오디오 트랙을 빼고, Master와 Preview에는 소리를 남겨요.

## 준비

루트의 yarn install과 별도로 **이 디렉터리에서** 실행한다. Node 24, npm 11로 검증했다. React 19.2.7은 홈페이지와 같은 버전이며, Remotion 패키지 버전은 모두 4.0.549로 맞췄다. npm ci에 루트 yarn.lock은 사용하지 않는다.

```sh
cd apps/brand-film
npm ci
npm run film:studio
```

Chrome Headless Shell은 Windows Playwright 캐시에서 우선 찾고, 없으면 Remotion의 브라우저 설치 경로를 사용한다. CHROME_PATH로 실행 파일을 지정할 수 있다. 기본 FILM_GL=angle, GPU가 없는 환경에서는 swangle로 바꾸고 FILM_WORKERS=1로 낮춘다. 지정 GPU/브라우저가 달라지면 다시 스틸 검수한다. Blender는 필요 없다. FFmpeg와 FFprobe는 설치 패키지에 포함된다. 공개 배포 전 [Remotion 라이선스](https://www.remotion.dev/license)를 사용 주체에 맞게 확인한다.

## 제작 순서

```sh
npm run check-types
npm run film:concepts
npm run film:styleframes
npm run film:animatic
npm run film:contact-sheet -- Animatic
npm run film:preview
npm run film:contact-sheet
npm run film:encode:web
npm run film:render:4k
npm run film:contact-sheet -- Master
npm run film:qa
```

- film:render는 preview → styleframes → encode:web 단축 명령이다. 웹용 파일을 덮어쓴다. 마스터는 1080p 확대가 아니라 별도 4K 컴포지션이다.
- film:verify는 UI 텍스처가 포함된 498번 프레임을 두 번 렌더링해 PNG 전체 바이트를 비교하고 4K 엔딩을 저장한다. film:qa는 이를 다시 수행하고 모든 출력물을 디코딩하므로 각 출력물이 먼저 있어야 한다.
- film:contact-sheet는 0–39초 각 정초를 왼쪽부터 5칸씩, 전환은 4/8/14/20/26/32/36초 각각 ±0.5초를 가로 11칸씩 출력한다. 12fps 애니매틱만 가장 가까운 프레임을 쓴다.
- 플레이어 테스트는 저장소 루트에서 `yarn dev --hostname 127.0.0.1 --port 3007` 실행 후 이 폴더에서 `npm run film:browser`. 다른 서버는 FILM_BASE_URL, 다른 Chromium 브라우저는 BROWSER_PATH, 스크린샷은 FILM_SCREENSHOTS=1. 실제 기기 테스트는 별도다.

## 수정 지점

- src/content.ts: 인명, 실제 종료일 기준 경력, 프로젝트, 문구와 문장별 노출 시간·위치. 근무 기간은 루트의 src/utils/employment-period.ts를 공유한다. 확인 원본은 src/features/portfolio/data/{user.ts,experiences.tsx,projects.ts}. 프로젝트 수치를 변경할 땐 원본과 홈 화면 설명부터 확인한다.
- src/index.tsx: Study, Animatic(768×432/12), Preview(1920×1080/30), Master(3840×2160/60). src/Film.tsx는 프레임과 조판, src/motion.ts는 가속과 감속, src/choreography.tsx는 카메라와 장면 연결, src/sets.tsx는 인터페이스와 문서 세트, src/studio.tsx는 자체 스윕 메시와 HDR 반사 패널을 소유한다. 38초 이후 연출 시간은 고정된다.
- scripts/assets.mjs: 로컬 [Pretendard 1.3.9 / OFL-1.1](https://github.com/orioncactus/pretendard)과 포트폴리오의 w-corp-genai-rag/01.webp 두 영역을 준비한다. 1600×1000 원본이 바뀌면 크롭 좌표와 민감 정보 노출 여부를 재검수한다. 영상에 별도 외부 폰트 요청은 없다.
- scripts/score.mjs: 직접 합성한 스테레오 48kHz 스코어. 변경 후 `node scripts/score.mjs`로 다시 생성한다. 타이밍 수정 시 화면 설명, scripts/qa.mjs의 동기 지점, scripts/sheets.mjs의 컷도 동기화한다.

## 출력

| 용도                         | 상대 경로                                                          |
| ---------------------------- | ------------------------------------------------------------------ |
| 조형 비교 / 10개 대표 스틸   | renders/studies.png · renders/styleframes/board.png                |
| 애니매틱 / 1080p 사운드      | renders/Animatic.mp4 · renders/Preview.mp4                         |
| 4K 60p 마스터 / 키비주얼     | renders/Master.mp4 · renders/KeyVisual.png                         |
| 스토리보드 / 전환 검수       | renders/contact-sheets/{Preview,Master}-{story,cuts}.png           |
| 무음 웹·모바일 영상과 포스터 | ../../public/brand-film/{film.mp4,film.webm,mobile.mp4,poster.jpg} |
| 검증                         | renders/qa.json · renders/browser-*.png                            |

renders와 입력 에셋 복사본은 로컬 생성물이다. 제작 감사·레퍼런스·사운드·회고는 저장소의 로컬 전용 docs에 보관한다. 공개 페이지는 원본 프로젝트의 ./public/brand-film에 있는 버전만 사용한다.
