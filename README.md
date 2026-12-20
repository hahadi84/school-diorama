# 학교 디오라마

실제 교정과 주변 마을을 작은 3D 모형으로 둘러봅니다. 계절을 바꾸거나 등굣길을 따라 걸어 보세요.

## [율곡초의 사계 열기 ↗](https://hahadi84.github.io/school-diorama/yulgok/)

**강원특별자치도 강릉시 교동 · 500 m × 500 m · 율곡초 16판**

봄 아침 8시 30분에 학생과 차량이 움직이기 시작합니다. 화면을 끌어 회전하고 휠이나 두 손가락으로 확대하세요. ‘학교 산책’에서 눈높이로 교정을 둘러보고 ‘하교’에서 반대 방향의 움직임을 볼 수 있습니다.

|둘러볼 곳|바로 가기|
|---|---|
|교정과 원대로|[전경](https://hahadi84.github.io/school-diorama/yulgok/) · [주차장 입구](https://hahadi84.github.io/school-diorama/yulgok/#parking-entrance) · [주차장 안쪽 계단](https://hahadi84.github.io/school-diorama/yulgok/#parking-stairs) · [계단참](https://hahadi84.github.io/school-diorama/yulgok/#parking-landing) · [LED 전광판](https://hahadi84.github.io/school-diorama/yulgok/#parking-led) · [지형 단면](https://hahadi84.github.io/school-diorama/yulgok/#terrain) · [정문 옹벽](https://hahadi84.github.io/school-diorama/yulgok/#fence)|
|운동장과 후문|[후문 보도](https://hahadi84.github.io/school-diorama/yulgok/#back-wall) · [운동장 안쪽](https://hahadi84.github.io/school-diorama/yulgok/#field-side) · [주택가](https://hahadi84.github.io/school-diorama/yulgok/#houses)|

[오프라인 HTML 받기](https://github.com/hahadi84/school-diorama/releases/latest/download/Yulgok-v16.html) · [작품 설명과 조작법](schools/yulgok/README.md) · [지형 자료와 추정 근거](schools/yulgok/terrain.md)

WebGL 2 브라우저에서 실행되는 비공식 작품입니다. 공개 지도와 거리뷰에서 관찰한 비율을 바탕으로 형상을 새로 만들었습니다. 일부 가려진 구조와 높이는 추정했습니다. 인물과 차량, 이동 경로와 일과는 가상으로 연출했습니다.

## 다른 학교 만들기

|사용 환경|받을 파일|적용 방법|
|---|---|---|
|Claude|[school-diorama.zip](https://github.com/hahadi84/school-diorama/releases/latest/download/school-diorama.zip)|플러그인 또는 스킬 업로드 메뉴에서 ZIP을 등록합니다.|
|Gemini|[SKILL.md](https://github.com/hahadi84/school-diorama/releases/latest/download/SKILL.md)|맞춤설정 → 스킬 → 만들기 → 업로드에서 단일 파일을 등록합니다.|
|Codex 등 로컬 도구|[공통 스킬 폴더](skills/school-diorama/)|하위 폴더를 포함한 `school-diorama` 전체를 도구의 스킬 경로에 넣습니다.|
|지침 문서를 읽는 AI|[한국어 제작 기준서](https://github.com/hahadi84/school-diorama/releases/latest/download/School-Diorama-Guide.ko.md)|프로젝트 지침이나 대화에 첨부합니다.|
|율곡초 예시와 함께 편집|[전체 패키지 ZIP](https://github.com/hahadi84/school-diorama/releases/latest/download/School-Diorama-Naver.zip)|압축을 풀고 `START_HERE.md`부터 읽습니다.|

스킬을 선택하고 대상 학교의 네이버 지도 공유 링크를 보내세요. 지도 화면 조작과 이미지 판독이 가능한 환경에서 부지와 건물을 조사하고, 화면을 대조한 뒤에도 판단이 어려운 주요 구조만 질문하도록 구성했습니다. 실행과 화면 검증에는 각 도구의 브라우저 및 코드 실행 기능이 필요합니다.

[지도 조사 절차](skills/school-diorama/references/naver-map.md) · [모형 제작 기준](skills/school-diorama/references/production.md) · [검증 방법](skills/school-diorama/references/verification.md) · [릴리스 목록](https://github.com/hahadi84/school-diorama/releases)

## 율곡초 빌드와 검증

Node.js 22 이상을 사용합니다. 새로 내려받은 저장소의 최상위 폴더에서 실행하세요.

```sh
npm --prefix schools/yulgok ci --no-audit --no-fund
node tools/yulgok.mjs
```

검사 도구는 임시 폴더에서 빌드해 지형, 보행로, 학생과 차량 동선, 계절과 시간 전환을 검사합니다. 통과한 HTML을 `schools/yulgok/dist/`에 만들고 현재 공개 파일과 비교합니다. 실제 브라우저 화면도 별도로 확인하세요.

의도한 수정 사항을 공개 폴더에 반영할 때는 `node tools/yulgok.mjs --update`를 실행합니다. 변경된 소스와 공개본을 함께 검토합니다.

## 저장소 구성

- `schools/<학교 이름>/`에 학교별 소스와 현장 근거, 검사를 둡니다.
- `docs/<학교 이름>/index.html`에 검증한 작품을 둡니다. GitHub Pages는 `main` 브랜치의 `/docs`에서 게시합니다. 첫 화면은 율곡초로 연결됩니다.
- `skills/school-diorama/`는 공통 스킬, `Gemini/school-diorama/`는 한 파일로 읽을 수 있는 Gemini용 지침입니다.

새 학교는 별도 폴더에서 평면·높이·동선과 검사를 다시 정의합니다. 율곡초의 수치는 율곡초에서만 적용합니다. 배포 HTML에는 Three.js의 MIT 라이선스가 포함되어 있습니다.
