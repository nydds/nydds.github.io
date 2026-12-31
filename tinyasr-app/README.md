# TinyASR 한영 — 한국어·영어 음성 인식 PWA

기기 안에서만 도는 음성 인식 1탭 웹앱. **서버 전송 0, $0 (GitHub Pages)**.

- 라이브: https://nydds.github.io/tinyasr-app/
- 엔진: [tinyasr](https://github.com/dkaraush/tinyasr) (Apache-2.0) — WebAssembly(단일 스레드 / 스레드 빌드 자동 선택)

## 기능
- **인식 언어 토글**: 한국어(기본) / English
- **녹음 시작·정지** 1탭 버튼 — 마이크를 16 kHz PCM으로 변환해 실시간 전사
- **오디오/영상 파일 선택** — `decodeAudioData`로 디코딩 후 전사
- **모델 캐싱 상태 바** — 첫 사용 때만 다운로드(한국어 37.8 MB · English 33.4 MB), Cache API에 저장해 이후 오프라인 실행
- **결과 카드** — 전체 복사 / .txt 저장 / .srt 자막 저장(단어 타임스탬프 기반)
- **PWA** — manifest.json + sw.js(앱 셸 오프라인 캐시) + 192/512 PNG 아이콘, 다크/라이트 대응, 390px 모바일 최적화

## 오프라인·스레드 동작
GitHub Pages는 COOP/COEP 헤더를 설정할 수 없어서, `sw.js`가 모든 동일 출처 응답에
`Cross-Origin-Opener-Policy: same-origin` / `Cross-Origin-Embedder-Policy: require-corp`를 붙입니다
(tinyasr 원본 데모의 `web/sw.js` 방식). 이렇게 `crossOriginIsolated`가 되면 SharedArrayBuffer가 열려
멀티스레드 WASM(최대 4스레드)을 쓰고, 아니면 자동으로 단일 스레드 빌드로 떨어집니다.
첫 방문 때 서비스워커 등록 후 한 번 새로고침됩니다.

## 폰에서 쓰기 (Android Chrome)
1. Chrome에서 https://nydds.github.io/tinyasr-app/ 열기
2. 주소창 오른쪽 ⋮ 메뉴 → **홈 화면에 추가** → 설치/추가
3. 홈 화면 아이콘을 누르면 전체 화면 앱처럼 열립니다. 첫 녹음 때 모델을 한 번 받으면 이후엔 오프라인에서도 됩니다.

## 라이선스
Apache-2.0. 엔진·모델·WASM은 dkaraush/tinyasr에서 수정 없이 가져왔습니다 — 자세한 목록은 [NOTICE](NOTICE), 전문은 [LICENSE](LICENSE).
