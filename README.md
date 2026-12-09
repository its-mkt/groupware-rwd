# groupware-rwd

> **2026-12-09 부터 보관·참고용.** 반응형 CSS·JS(`css/rwd*`, `css/gw-*`)와 `design/` 문서는
> `C:\0.Project\itketweb.cafe24.com` 으로 옮겼다 (`preview/itketweb.cafe24.com/its/css/rwd/`, `docs/rwd/`).
> **수정은 그쪽에서만 한다.** 여기서 점검 도구(`_shots/iframe-audit.sh` 등)를 돌릴 때는 그쪽 파일을 `css/` 로 복사해 온다.

그룹웨어(https://itketweb.cafe24.com/its/) 정적 HTML 클론 (2026-12-08 수집).
개선 작업의 화면 기준용. **실제 데이터는 더미로 바꿔 두었다** (아래 '더미 데이터' 참고).

- 시작 페이지: `its/index.html` (파일로 바로 열림, 서버 불필요)
- 구조: 원본 서버 경로 그대로 (`its/`, `its2/`, `image/`). `xxx.php` → `xxx.html`, 폴더 → `index.html`
- 인코딩: 원본 EUC-KR → UTF-8 로 변환
- 같은 경로의 상세 페이지(예: `notice_read.php?UID=…`)는 대표 1건만 수집. 다른 글 링크도 그 1건으로 연결됨
- 수집하지 않은 처리용 주소(저장·삭제·로그아웃 등)로 가는 링크는 `#` 로 막아 둠
- 폼 전송·AJAX 등 서버 기능은 동작하지 않음 (화면 클론)
- `_pages.json`: 페이지 목록(로컬 파일 ↔ 원본 URL ↔ 제목)
- `_tools/`: 수집(crawl.js)·변환(build.js) 스크립트

## 받지 못한 것
- 페이지 8개 (응답이 무거워 시간 초과): crm/customer_yearly, crm/yearly_customers, crm/index_ex, crm/customer_yearly_ex,
  crm/customer_sale_list_detail, crm/Target_Reg, naver/attention, its2/work/todaywork_read_before
- 원본 서버에도 없는 자원 22개 (404) — 원본 화면에서도 깨져 있음

## 더미 데이터 (2026-12-08)
- 사람 이름(직원·외부 담당자) → 흔한 이름으로 만든 가명(예: 김민준·이서연), 사용자 ID → user001…, 고객사·기관 → 샘플기업001·샘플대학교001 등
- 표의 고객사·업체명·거래처 열, 담당자·이름 열, "고객사 : ○○" 같은 이름표 값도 찾아서 바꿈 (표시 없는 업체명 포함)
  (같은 원본은 모든 페이지에서 같은 더미로 바뀜)
- 전화번호·이메일·차량번호·사업자번호·주소 → 더미 형식, 화면의 금액(쉼표 숫자) → 자릿수만 같은 임의 숫자
- 40자 이상 본문(업무일지·회의자료 등) → "더미 텍스트입니다…" 문장, 본문에 붙여 넣은 캡처 이미지 → 회색 IMAGE
- 직원 사진·서명, 업로드 이미지 → 회색 PHOTO/SIGN/IMAGE 이미지
- 다시 만들 때 순서: build.js → `node _tools/anonymize.js .` → `_tools/placeholder-images.ps1` → `node _tools/inline2class.js` → `node _tools/width2class.js` → `node _tools/table100.js` → `node _tools/rwd.js`
- 이미 더미인 파일에 다시 돌릴 때: `EXCLUDE=<이전 대조표.json> node _tools/anonymize.js .` (이전 가명도 새 가명으로 바뀌고, 실제 이름은 가명으로 쓰지 않음). `DRY=1` 이면 파일을 쓰지 않고 개수만 보여 줌. 대조표(REPORT)는 실제 데이터가 들어 있어 저장소에 두지 않는다

## 반응형 (css/rwd.css · css/rwd.js)

원본 HTML·CSS 는 건드리지 않고 `node _tools/rwd.js` 가 모든 페이지에 넣는 두 파일로 덮어쓴다.

| 구간 | 화면 | 처리 |
|---|---|---|
| > 1280 | 데스크톱 | 원래 배치. `#wrap` 2100px·`#contents` min-width 1478px 같은 고정 폭만 풀어, 화면보다 넓은 상자·표는 줄인다 |
| ≤ 1280 | 노트북 | 위와 같고 왼쪽 메뉴를 124px 로 좁히고 시즌 장식을 숨긴다 |
| ≤ 1024 | 태블릿 | 왼쪽 메뉴 → 서랍(햄버거), 넓은 표 → 화면 폭 맞춤/가로 스크롤 |
| ≤ 768 | 휴대폰 | 목록 표 → 카드, 입력 표 → 2칸 격자, 칸 나누기 표 → 세로 |
| ≤ 480 | 작은 휴대폰 | 본문·카드 여백, 입력 표 항목명 칸 축소. 최소 지원 폭 360px |

- 고정 폭 상자(`width:1147px` 등)는 **원래 폭이 상한, 좁으면 줄어듦**(`max-width:100%`). 넓은 모니터에서 억지로 늘리지 않는다
- 점검: `bash _shots/iframe-audit.sh _shots/all-audit.txt 1440,1280,1100,820,360 결과.out` (all-audit.txt = all.txt 에서 화면 없이 경고창 후 뒤로 가기·닫기만 하는 처리용 페이지 41개를 뺀 목록, _shots/script-only.txt) — 브라우저 1개에서 폭별 iframe 으로 전 페이지 가로 넘침 측정 (개발 서버 `npx http-server . -p 4000 -c-1` 필요)

## 인라인 style → 공용 클래스 (css/gw-utils.css)

자주 쓰는 인라인 선언(색·정렬·여백·테두리·글자, 30번 이상 쓰인 84종)을 `gw-` 클래스로 옮겼다. 인라인 style 속성 27,004 → 19,720개.

- 클래스 이름: `gw-c-muted`(#666) · `gw-text-left` · `gw-pl-20` · `gw-fs-13` · `gw-b-none` 등. 색 이름은 `design/tokens.css` 기준
- 옮기지 않는 것: JS 가 읽고 바꾸는 속성(display·width·background·position 등), `this.style` 을 다루는 요소, `<script>` 안 HTML 문자열, 같은 계열이 겹치는 style(padding + padding-left), 단위 없는 값
- 안전 확인: 요소마다 "클래스일 때"와 "인라인일 때" 계산 스타일을 1920·390px 에서 비교해, 하나라도 다르면 그 요소는 인라인으로 남겼다(페이지 CSS 의 `#id td` 규칙과 부딪히는 경우 등, 6,054개)
- 도구: `node _tools/inline2class.js --map`(빈도 → `_tools/inline2class-map.json`·`css/gw-utils.css`), `VERIFY=1 node _tools/inline2class.js`(검증 표식 넣어 변환) → `bash _shots/gwu-verify.sh <목록> 1920,390 결과.out` → `node _shots/gwu-skip.js 결과.out _shots/inline2class-changed.txt`(실패 목록 `_tools/inline2class-skip.json`) → `node _tools/inline2class.js --finalize`(실패 요소는 인라인으로 되돌리고 표식 삭제)
- 원본을 새로 만든 뒤에는 위 순서를 다시 돌린다 (skip 번호는 원본 기준이라 재수집하면 다시 검증해야 한다)

## 고정 폭 → 유동 폭 클래스 (css/gw-layout.css)

400px 이상 고정 폭(`style="width:1147px"`·`width="1200"`)을 가진 상자(div·table·form·ul·p 등)를 `gw-w-1147` 클래스로 옮겼다. `.gw-w-1147 { width:1147px; max-width:100% }` — 원래 폭이 상한, 자리가 좁으면 줄어든다. 132개 파일·642개 요소.

- 옮기지 않는 것: 표 칸(td/th)·입력칸·그림(rwd.js 가 폭을 읽음), 페이지 JS 가 폭을 다루는 파일 19개, min/max-width 가 함께 있는 요소
- 안전 확인: 원본 사본(`_shots/orig`, 비교 전 `css/` 를 최신으로 맞출 것)과 나란히 띄워 비교 — 1920px 에서 크기·위치가 달라진 요소 27개와, 페이지 전체 비교(구조 경로 기준)에서 차이가 난 8개 페이지는 원래대로 되돌렸다. 1280·390px 에서 가로 넘침이 늘어난 페이지는 없다
- 도구: `node _tools/width2class.js --save-orig` → `--mark-only --root _shots/orig` → `VERIFY=1 node _tools/width2class.js` → `bash _shots/gww-verify.sh <목록> 1920,1280,390 결과.out` → `node _shots/gww-skip.js 결과.out _shots/width2class-changed.txt` → `node _tools/width2class.js --finalize`. 페이지 전체 비교: `bash _shots/page-compare.sh <목록> 1920 결과.out`

## 본문 표 폭 100% (페이지 <style>)

페이지 `<style>` 안 본문 표 규칙의 고정 폭(1000px 이상, 예: `table#set_tbl { width:1300px }`)을 `width:100%` 로 바꿨다 (27개 파일 29개 규칙). 좌우 여백이 있는 표는 `calc(100% - 여백)` 으로 넘치지 않게 했다. max-width 가 같이 있는 규칙과 2000px 이상 표(주간 견적 목록 2110px, 열이 많아 가로 스크롤 유지)는 그대로. 도구: `node _tools/table100.js [--dry]`

## 디자인 토큰

`design/` 폴더: 실제 그룹웨어에서 뽑은 디자인 규칙(`DESIGN-RULES.md`)과 토큰(`tokens.css`, `tokens.json`), 미리보기(`design/index.html`). 이 클론에서만 쓴다.
