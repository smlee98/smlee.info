# AI · 음성 구현 기록

## 2026-12-24 · AI 그룹 21개

[assistant-ui Thread](https://www.assistant-ui.com/elements/thread), [Composer](https://www.assistant-ui.com/elements/composer), [메시지 동작](https://www.assistant-ui.com/elements/message-actions), [작업 표시](https://www.assistant-ui.com/elements/tool-group), [출처](https://www.assistant-ui.com/elements/sources) 데모와 [공개 구현](https://github.com/assistant-ui/assistant-ui/tree/0a8963776303d310b7af01ccfbfca4c60330b0b4/packages/ui/src/components/react/assistant-ui/elements)을 비교했다. 대화의 위계와 동작 배치만 참고했다. 색·곡률·버튼·포커스·모션은 [기존 시스템](../../../DESIGN.md)을 공유하며 별도 테마나 라이브러리를 도입하지 않았다.

- **입력과 대화**: 첨부는 본문 위, 모델 선택은 하단 시작점, 음성과 전송·중단은 끝에 둔다. 긴 문장은 160px까지 확장한다. 사용자 말풍선만 강조하고 답변은 본문으로 읽는다. 복사 결과와 평가 상태는 버튼에서 바로 확인한다.
- **보조 정보**: 작업 과정은 사용자가 볼 수 있는 정보만 접어 두고, 필요할 때 펼친다. AgentProgress의 단계 표시와 단일 실행 동작은 유지한다. 코드는 본문과 구분하며 표와 긴 코드는 해당 영역에서 스크롤한다.
- **통합 예제**: Fast와 Max는 서로 다른 길이의 로컬 예시다. 전송 시 최근 대화로 이동하지만 이전 답변을 읽는 중에는 스크롤을 빼앗지 않는다. 승인한 초안은 대화 안에 접어 두며 새 대화에서 초기화한다. 안내 메뉴에서 연결 오류와 재시도를 체험한다. 실제 모델 요청이나 녹음은 없다.
- **호환성**: 기존 호출은 그대로 동작한다. PromptInput의 leadingTools, ChatConversation의 turnId·viewportClassName, AssistantRequest의 model은 선택 사항이다.

검수 범위: 목록 21개를 양 테마로 비교했다. verify-intelligence.mjs는 카탈로그 20개와 음성 5개, verify-extras.mjs는 별도 문서인 ThinkingIndicator를 검사한다. 입력창 강조색 5종은 320·390·820·1440px에서 확인했다. verify-assistant.mjs와 scenarios.browser.mjs scenario-assistant는 승인·초안·오류 복구·이전 기록 읽기·최신 메시지 복귀를 나눠 검사한다. install-smoke.mjs는 통합 예제 및 AI 카탈로그 20개를 포함한다. Windows Edge에서 검증했으며 모바일은 뷰포트 에뮬레이션이다.

## 초기 구현 기록

Pro 공개 데모 24종의 캡처를 2장의 접촉 시트로 만들어 직접 확인했다. `.omx/hero/intelligence-{0,1}.png`는 로컬 참조만 사용한다. 대화는 시선의 중심을 메시지로, 상황별 액션은 작고 낮은 대비의 보조 행으로 배치한다. 입력 카드는 밝은 독립 표면에 둥근 도구 막대, 실행 카드와 출처는 얇은 경계, 음성은 소형 파형과 숫자 타임코드를 사용한다. 공개 첫 데모에 노출되지 않는 세부 상태·모션을 HeroUI와 동등하다고 가정하지 않는다.

외부 전송, 실제 승인, 자동 마이크 접근은 예제 범위 밖이다. 작업 단계는 서비스가 공개하도록 작성한 상태 또는 요약만 사용한다.

## 로컬 대응과 확인한 동작

| 항목               | 소스 경로 (src/components/ui/)             | 시험한 대표 상태                                                               |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------------------ |
| AgentProgress      | agent-progress.tsx                         | 단계 렌더, 중단, 오류                                                          |
| ApprovalCard       | agent-progress.tsx                         | 미선택 비활성, 선택, Promise 승인 후 확정                                      |
| ChainOfThought     | WorkDisclosure 조합                        | Space로 공개 작업 단계 펼치기                                                  |
| ChatAttachment     | chat-content.tsx                           | 펼친 미리보기, 실패, 제거·복원                                                 |
| ChatConversation   | chat-content.tsx                           | 이전 기록, 타이머 기반 응답, 중단                                              |
| ChatListView       | chat-input.tsx                             | 한글 텍스트 검색, 현재 대화, 제거·빈 목록                                      |
| ChatLoader         | chat-format.tsx                            | 응답 대기 표시, 중지·재시작                                                    |
| ChatMessage        | chat-content.tsx                           | 화면 읽기 프로그램용 사용자·AI 이름                                            |
| ChatMessageActions | chat-content.tsx                           | Clipboard 복사, 반응 선택, 응답 다시 생성                                      |
| ChatSource         | chat-content.tsx                           | 출처 팝오버, 링크, Esc 및 포커스 복귀                                          |
| ChatTool           | chat-content.tsx                           | 결과 접고 펼치기                                                               |
| CodeBlock          | chat-format.tsx                            | 언어 레이블, 실제 복사·키보드 스크롤 가능                                      |
| Loader             | chat-format.tsx                            | 링·점·펄스·스켈레톤, 장식성 표시 구분                                          |
| Markdown           | chat-format.tsx                            | 제목·리스트·링크·GFM 표·인라인 및 펜스 코드, 원시 HTML과 이미지 제거           |
| ModelSelector      | chat-input.tsx                             | 검색과 모델 확정, 사용할 수 없는 모델 표시                                     |
| PromptInput        | chat-input.tsx                             | 합성 composition 이벤트 중 Enter 보호, Shift+Enter, Enter 전송, 로컬 첨부·중지 |
| PromptSuggestion   | chat-input.tsx                             | 제안을 입력창 값으로 이동                                                      |
| Reasoning          | agent-progress.tsx                         | 앱 공개 요약만 접고 펼치기                                                     |
| TextShimmer        | chat-format.tsx                            | 진행 종료 후 정적 텍스트, 전경색 기반 실제 반사 이동                           |
| StreamingText      | lab-text.tsx                               | 단어 단위 등장, 중단 및 초기화, 동작 줄이기                                    |
| ThinkingIndicator  | src/registry/components/thinking-indicator | 속도·안내 문구 설정과 재생·정지                                                |
| AudioPlayer        | audio-player.tsx                           | 합성 12초 WAV, 재생·일시정지, End로 탐색, 음소거                               |
| MicSelector        | voice-input.tsx                            | 모의 기기 선택, 명시적 콜백 인터페이스                                         |
| SpeechInput        | voice-input.tsx                            | 로컬 어댑터 녹음 시작·완료·취소, 결과 텍스트 입력                              |
| VoiceVisualizer    | voice-input.tsx                            | 샘플 신호 시작·중지, 무음 상태·타이머                                          |
| Waveform           | audio-player.tsx                           | SVG 파형, 네이티브 range End로 탐색, 읽을 수 있는 시각                         |

실행: Next 개발 서버를 띄운 뒤 `node design-system/tests/components/verify-intelligence.mjs`. 기본 Edge 연결 경로는 `BROWSER_EXECUTABLE`, 서버 URL은 `DESIGN_SYSTEM_URL`로 바꿀 수 있다. 라이트 1280px + 다크 390px에서 예제 25종을 캡처하고 로컬 레지스트리 설치 소스와 수평 오버플로를 검사한다. 상호작용만 다시 확인하려면 `--interactions-only`. 플레이어의 선로드 메타데이터가 hydration 전에 준비된 경우 seek 입력이 계속 비활성화되는 문제를 브라우저에서 발견했고, 오디오 ref가 재생 길이를 동기화하도록 고쳤다. 오디오 카드가 넓은 상세 화면을 가득 메우던 부분도 첫 렌더 비교 후 최대 폭을 제한했다.

미확인: 24종 전체에 대한 원본의 변형별 UI·상태·모션 일치, 모든 반응형 조합, 터치 기기, 스크린 리더 실제 낭독, 물리 키보드 IME, 실제 권한·기기 hot-plug·음성 인식과 서버 스트림·승인 처리. 권한·트랙 해제는 호출자가 공급하는 SpeechAdapter의 동작이며 데모는 테스트 데이터만 쓴다. 코드 블록은 안전한 텍스트로 표시하고 구문 강조는 포함하지 않는다. 플러그인 추가 설치 없이 저장소에 이미 있는 react-markdown/remark-gfm을 사용한다.

공개 라이트와 로컬 양 테마의 나란히 배치한 비교 시트 3장(24개 전체)을 직접 열어 확인했다. `.omx/hero/intelligence-compare-{0,1,2}.png`. 크기와 한국어 카피가 달라 픽셀 일치 시험은 아니다. 작업/승인 카드는 표면·밀도·보조 액션 위계를 유지하며, 앱 테스트에 필요한 초기 대화·권한이 없는 음성 상태는 원본과 다른 시점으로 표시한다. 전체 브라우저 스크립트와 OS 모션 감소를 추가한 상호작용 재검사가 통과했다. 모두 직접 실행한 브라우저에 한정된다.

## 통합 AI 작업 공간과 실제 서비스 연결 경계

- `/components?component=scenario-assistant`에는 제안문, IME 보호, 로컬 파일 메타데이터, 음성 샘플 텍스트, 진행 중 공개 도구 상태, Markdown 스트리밍, 중단·재시도, 사용자 선택 승인까지 한 흐름을 제공한다. 음성 데이터를 수집하거나 파일을 읽거나 전송하지 않는다.
- `useAssistantStream`의 `AssistantAdapter.stream(request, signal)`은 검증·인가된 공개 이벤트만 내보내는 `AsyncIterable<AssistantEvent>`다. `delta`는 본문에 이어 붙이고, `tool`은 ID별 최신 공개 상태로 표시한다. 시작·중단·언마운트는 AbortSignal을 전달하고 이전 실행에서 늦게 도착한 이벤트는 폐기한다. `decide(id, option, signal)`는 수동 선택에만 연결되는 별도 채널이다. 앱은 전송 인증·스키마 검사·식별자 정책을 구현해야 하며 UI 사용자 선택만을 서버 권한으로 신뢰하지 않는다.
- `createBrowserSpeechAdapter({deviceId, transcribe, limitMs})`는 마운트 시 권한을 요청하지 않는다. `SpeechInput`에서 명시적으로 녹음 시작을 누른 경우에만 getUserMedia, 권한 거부는 오류 안내, 중지·취소·시간 만료·언마운트·늦은 권한 허용은 스트림 트랙 해제. 녹음이 끝나도 사용자가 완료하기 전에는 호스트 transcribe가 호출되지 않는다. 실제 파일 전송은 어댑터가 하지 않으며, host가 자체 동의·처리 정책을 적용한다. 지원 브라우저/HTTPS, 실제 장치·사용자 권한 UI·음성 인식 품질은 별도 검증이 필요하다.
- 파형은 메모된 SVG 경로 2개와 진행 마스크를 사용한다. 재생 중 약 40ms 간격으로 오디오 위치를 읽고 일시정지·종료·탐색은 즉시 동기화한다. 기존 범위 입력/키보드·모바일 레이아웃은 유지한다.
- `node design-system/tests/components/verify-assistant.mjs`: Edge 라이트 1280px/다크 390px. 제안+샘플 음성+파일 첨부, 합성 한글 composition, 스트리밍/중단/재시도, 중복 사용자 메시지 없음, 수동 승인, 마이크 호출 0, 예외·가로 넘침 없음. 두 화면을 캡처하고 눈으로 확인했다.
- `yarn vitest run src/components/ui/browser-speech-adapter.test.ts`: 모의 장치에서 제스처 이전 미요청, 완료 전 트랙 반환, 늦은 권한 부여와 취소, 거부 시 자동 재시도 없음 4개 통과. `node design-system/tests/components/verify-intelligence.mjs --interactions-only`에서 24개 상호작용과 실제 재생 시 재생 위치/파형의 120ms 이내 일치도 재검증했다.
