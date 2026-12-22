# Lyria4로 만들어 보는 겨울 음악 Class | Winter Listening Room

겨울 음악 5곡을 듣고 한국어·영어 AI 음악 프롬프트를 복사하는 수강생용 웹페이지입니다.

## 웹사이트

https://korealiebe7.github.io/winter-music/

## 현재 배포 버전

Gemini Canvas 완성본을 `index.html`에 반영했습니다. HTML 안에 스타일, 곡 정보, JavaScript가 포함되어 있어 외부 라이브러리 없이 실행됩니다. 저장소의 MP4 원본 5곡을 같은 폴더에서 재생합니다. 업로드 완료된 5곡의 상태와 배포 환경의 오류 안내도 반영했습니다. `styles.css`, `app.js`, `tracks.json`은 초기 분리 소스 참고용이며 현재 `index.html`에서 불러오지 않습니다.

## 기능

- 5곡 선택 및 네이티브 오디오 재생·일시 정지·탐색
- 곡별 한국어·영어 프롬프트 표시와 각각 복사
- 반응형 화면, 키보드 조작, 오류 및 복사 결과 안내
- AI 음악 이용 조건과 저작권 주의사항

## 배포

GitHub Pages: `main` 브랜치, `/ (root)` 폴더. `main`에 커밋하면 자동 배포됩니다. 첫 화면에서는 자동 재생하지 않으며 곡이나 재생 버튼을 눌러 시작합니다.

## 음원 파일

- `01_peppermint_parade.mp4`
- `02_frost_kissed_windowpane.mp4`
- `03_lantern_on_the_frozen_path.mp4`
- `04_winter_porch_light.mp4`
- `05_cocoa_and_falling_snow.mp4`

## 이용 권리

음원은 Gemini에서 내려받은 생성 결과입니다. 특정 곡·아티스트를 모방하지 않고 악기·분위기를 중심으로 프롬프트를 작성하세요. 상업적 이용과 재배포는 해당 서비스·모델·플랜·생성 날짜에 적용되는 실제 약관을 확인해야 합니다. 유료 구독이나 AI 생성만으로 비침해·저작권 보호·포괄적 재배포 권한이 보장되지는 않습니다. 이 자료는 수업용 예시이며 법률 자문이 아닙니다.

## 따뜻한 성탄 테마 및 글꼴

`holiday-theme.css`에서 크림·버건디·샴페인 골드·에버그린 색상과 페이퍼로지 글꼴을 적용합니다. 페이퍼로지 Regular/Medium/SemiBold/Bold/ExtraBold WOFF2 5종은 공식 배포 파일을 저장소에서 직접 제공하며, 외부 CDN 없이 로드합니다.

출처: https://github.com/Freesentation/paperlogy

페이퍼로지 저작권 및 SIL Open Font License 1.1 원문: [Paperlogy-OFL.txt](./Paperlogy-OFL.txt). 폰트 파일의 라이선스는 음악 및 웹페이지에 대한 이용 허락과 별개입니다.
