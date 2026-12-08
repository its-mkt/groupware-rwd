# groupware-rwd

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
- 사람 이름(직원·외부 담당자) → 가명, 사용자 ID → user001…, 고객사·기관 → 샘플기업001·샘플대학교001 등
  (같은 원본은 모든 페이지에서 같은 더미로 바뀜)
- 전화번호·이메일·차량번호·사업자번호·주소 → 더미 형식, 화면의 금액(쉼표 숫자) → 자릿수만 같은 임의 숫자
- 40자 이상 본문(업무일지·회의자료 등) → "더미 텍스트입니다…" 문장, 본문에 붙여 넣은 캡처 이미지 → 회색 IMAGE
- 직원 사진·서명, 업로드 이미지 → 회색 PHOTO/SIGN/IMAGE 이미지
- 다시 만들 때 순서: build.js → `node _tools/anonymize.js .` → `_tools/placeholder-images.ps1` → `node _tools/rwd.js`

## 디자인 토큰

`design/` 폴더: 실제 그룹웨어에서 뽑은 디자인 규칙(`DESIGN-RULES.md`)과 토큰(`tokens.css`, `tokens.json`), 미리보기(`design/index.html`). 이 클론에서만 쓴다.
