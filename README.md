# 녹음 정리 (삼성노트 → Claude)

삼성노트에서 녹음 텍스트를 **공유 → 녹음정리** 한 번으로 보내면, Claude(claude-opus-5-5)가
핵심 요약 · 결정 사항 · 할 일 · 회의록으로 정리해 주는 개인용 설치형 웹앱(PWA)입니다.

## 구조

```
삼성노트 녹음 → (Galaxy AI 텍스트 변환) → 공유 버튼 → 녹음정리 앱(PWA)
   → sw.js가 공유 내용 받기 → index.html이 Claude API 호출(스트리밍) → 결과 표시·복사·공유·기록
```

| 파일 | 역할 |
|---|---|
| `index.html` | 화면, Claude 호출, 결과 표시, 최근 정리 기록(최대 30건, 기기에 저장) |
| `sw.js` | Android 공유 메뉴로 들어온 텍스트·.txt 파일 받기, 오프라인 껍데기 캐시 |
| `manifest.webmanifest` | 앱 설치 정보 + 공유 대상(share_target) 등록 |
| `icons/` | 앱 아이콘 |
| `serve.ps1` | PC에서 테스트할 때 쓰는 로컬 서버 (배포에는 필요 없음) |

## 1. 배포 (HTTPS 필요)

공유 대상 등록과 서비스워커는 HTTPS에서만 동작합니다. 가장 쉬운 방법은 GitHub Pages입니다.

1. GitHub에 새 저장소(비공개 저장소는 유료 플랜에서만 Pages 가능)를 만들고 이 폴더의 파일을 올립니다.
2. 저장소 **Settings → Pages → Branch: main / root** 저장.
3. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 주소가 생깁니다.

Netlify·Cloudflare Pages에 폴더를 끌어다 놓아도 됩니다.

## 2. 폰에 설치

1. 갤럭시에서 **Chrome**으로 배포 주소를 엽니다. (삼성 인터넷은 공유 대상 지원이 불확실해 Chrome 권장)
2. 메뉴 ⋮ → **홈 화면에 추가 → 설치**.
3. 앱을 열고 **설정**에 Anthropic API 키를 저장합니다.
   - 키는 [Claude Console](https://console.anthropic.com/)에서 발급합니다. claude.ai 구독과는 별도이며 사용량만큼 과금됩니다.
   - 키는 폰 브라우저 저장소에만 남고 Anthropic API로만 전송됩니다. 다른 사람과 공유하는 기기에서는 쓰지 마세요.
4. (선택) **공유로 받으면 바로 정리 시작**을 켜면 공유 즉시 정리가 시작됩니다.

## 3. 사용

1. 삼성노트에서 녹음 → 음성 텍스트 변환.
2. 변환된 텍스트를 선택해 **공유**(또는 노트 공유 → **텍스트**/텍스트 파일) → **녹음정리** 선택.
3. 결과를 복사하거나 다시 공유(메일·메신저·노트)합니다.

> 공유 메뉴에 앱이 안 보이면: 앱을 한 번 실행한 뒤 다시 시도하고, 그래도 없으면 텍스트를 복사해 앱에 붙여 넣으세요.
> 삼성노트가 PDF·이미지·.sdoc 형식으로만 공유하는 경우에는 텍스트를 읽지 못합니다. '텍스트' 형식으로 공유하세요.

## 바꾸고 싶을 때

- 정리 양식: `index.html`의 `SYSTEM_PROMPT`
- 모델·생각 깊이: `MODEL`, `output_config.effort` (`low`로 낮추면 빠르고 저렴, `high`로 올리면 더 꼼꼼)

## PC에서 테스트

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
그 뒤 `http://localhost:8765/` 접속.
