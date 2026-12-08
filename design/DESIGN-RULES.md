# 그룹웨어 RWD 클론 디자인 규칙

이 폴더(`design/`)의 규칙과 토큰은 **이 클론(`C:\0.Project\groupware-rwd`)에서 쓰기 위한 것**이다. 실제 그룹웨어 서버에는 적용하지 않는다.

| 파일 | 내용 |
|---|---|
| `tokens.json` | 토큰 원본. 형식은 W3C 디자인 토큰(`$type`, `$value`)을 따름 |
| `tokens.css` | 같은 값을 CSS 변수(`--gw-*`)로 옮긴 것. 페이지에서 바로 불러 씀 |
| `index.html` | 토큰 미리보기 (색·글자·버튼·표·입력창) |

## 1. 분석 방법

- **정적 분석**: 클론의 HTML과 CSS 428개 파일을 훑어 `style=""`, `<style>`, CSS 파일, `bgcolor`/`color` 속성 값을 셌다. 어떤 값이 몇 페이지에서 쓰이는지를 기준으로 삼았다.
  - 제외: React 앱인 `its/ad-insight`, 에디터 `summernote`, 다른 세션이 만든 `css/rwd.*`
- **화면 분석**: 1920px 화면에서 대표 화면 8개를 열어 실제로 적용된(계산된) 스타일을 확인했다.
  - 메인, 업무일지, New CRM 고객사, 지출결의서, 공지사항, 직원정보, 배송, CRM

## 2. 현재 디자인의 특징

| 항목 | 현재 상태 |
|---|---|
| 화면 구조 | 고정폭 데스크톱 화면. 헤더 80px + 왼쪽 메뉴 140px + 본문(최소 1478px). `#wrap`이 2100px라 1920px 화면에서도 가로 스크롤이 생김 |
| 기본 글자 | `default.css`가 모든 요소에 `Malgun Gothic 12px / bold / #333 / 자간 -0.3px`를 줌. 그래서 화면 전체가 굵게 보임 |
| 글꼴 | 7종이 섞여 있음. 맑은 고딕(기본), Noto Sans KR(New CRM), Pretendard(왼쪽 메뉴), 나눔고딕(CRM·결재), Spoqa Han Sans Neo(결재 제목), 나눔스퀘어(큰 제목), Lato(숫자) |
| 대표색 | `#0076bd` 파랑. 링크, 강조 글자, 표 위쪽 2px 선, 페이지 번호에 쓰임 |
| 메뉴 분류색 | 왼쪽 메뉴 9개 분류에 색이 하나씩 있음 (아래 표). 이 사이트에서 가장 눈에 띄는 특징 |
| 테두리 | 1px 회색 실선. `#bbb`(207페이지)와 `#ccc`(167페이지)가 대부분 |
| 모서리 | 대부분 각진 모서리(0). 버튼만 3~6px, 공지 상자 10px |
| 표 | 거의 모든 화면이 표 중심(260페이지). 표 머리 배경이 화면마다 다름. 연파랑 `#e0f1fd`, 하늘 `#c5f2ff`, 베이지 `#f7e6bd`, 회색 `#f4f4f4`·`#f7f7f7`, 그라데이션, 이미지 |
| 버튼 | 5가지 이상이 섞여 있음. 회색 그라데이션(반경 6px), 진회색(New CRM), 브라우저 기본 버튼, 갈색 그라데이션, 이미지 버튼 |
| 입력창 | 높이 27~29px, 테두리 `#bbb` 또는 `#ccc`, 모서리 0, 글꼴은 브라우저 기본(Arial 13.3px)인 곳이 많음 |

### 메뉴 분류색

| 분류 | 토큰 | 색 |
|---|---|---|
| 퀵 메뉴 | `--gw-cat-quick` | `#028a80` |
| 업무관리 | `--gw-cat-work` | `#df862e` |
| 회의 | `--gw-cat-meeting` | `#278aca` |
| 일정관리 | `--gw-cat-schedule` | `#bb4695` |
| 게시판 | `--gw-cat-board` | `#32a56d` |
| 직원정보 | `--gw-cat-member` | `#837b3b` |
| 고객사 서비스 | `--gw-cat-customer` | `#0296b6` |
| 통계자료 | `--gw-cat-stats` | `#d56e08` |
| 관리자메뉴 | `--gw-cat-admin` | `#769204` |
| 전자결재(사이드 제목) | `--gw-cat-epay` | `#ffd8d9` |

## 3. 토큰 체계

- **primitive**: 실제로 쓰이는 값을 모아 단계 이름을 붙인 것. 예: `--gw-gray-400` = `#bbb`, `--gw-blue-500` = `#0076bd`
- **semantic**: 역할 이름. 예: `--gw-border`, `--gw-text-link`, `--gw-bg-table-head`
- 새 스타일은 **semantic을 먼저** 쓰고, 맞는 역할이 없을 때만 primitive를 쓴다. 16진수 색을 직접 쓰지 않는다.

| 분류 | 값 |
|---|---|
| 글자 크기 | 11 / **12(본문)** / 13(표 머리·메뉴) / 14 / 15 / 16 / 18 / 20 / 26 / 32 / 36 px |
| 굵기 | 400 / 500 / 700 |
| 줄 높이 | 1.2 / **1.4** / 1.6 |
| 간격 | 2 / 5 / 7 / 10 / 15 / 20 / 30 / 40 px. 5px 단위가 기본이고 2·7은 기존 표 안쪽 여백용 |
| 모서리 | 0 / 3 / 4 / 6 / 10 / 999 px |
| 그림자 | sm(작은 팝업), md(레이어 팝업, 가장 많이 씀), lg |
| 컨트롤 높이 | 24 / **28(입력·선택)** / 35(버튼) px, 표 행 36px |

## 4. 요소별 규칙

### 헤더·왼쪽 메뉴
- 헤더 높이는 `--gw-header-height`(80px), 메뉴 폭은 `--gw-side-width`(140px)로 둔다.
- 메뉴 분류 제목은 **분류색 배경 + 흰 글자 13px**. 분류색은 메뉴와 그 분류의 화면 포인트에만 쓰고, 일반 버튼이나 본문에는 쓰지 않는다.
- 메뉴 항목은 흰 배경, 아래 1px `--gw-border-light`, 안쪽 여백 7px. hover 하면 글자를 `--gw-text-link-hover`로 바꾼다.

### 페이지 제목
- 페이지 제목은 `--gw-fs-page`(26px), 굵기 700, `--gw-text`.
- 영역 제목(예: 주요일정, 주간일정)은 `--gw-fs-section`(20px).
- 경로(홈 > 그룹웨어 > …)는 12px `--gw-text-subtle`.

### 표
- 표 머리: 배경 `--gw-bg-table-head`, 글자 12~13px 700, 위아래 여백 10px, 가운데 정렬.
- 목록 표는 머리 위쪽에 2px `--gw-border-accent` 선을 둘 수 있다 (CRM 방식).
- 칸 테두리는 1px `--gw-border-light`, 행 높이는 `--gw-row-height`(36px), 안쪽 여백은 `7px 10px`.
- 정렬: 글은 왼쪽, 숫자·금액은 오른쪽(`--gw-font-numeric`, `font-variant-numeric: tabular-nums`), 날짜·상태·번호는 가운데.
- 강조 행은 `--gw-bg-highlight`(노랑). 본부·팀별 행 색(업무일지)은 지금처럼 화면 전용 색으로 둔다.
- 데이터가 없으면 한 칸으로 합쳐 가운데에 "등록된 ○○이(가) 없습니다."

### 버튼
기존의 여러 버튼을 아래 3종으로 정리한다.

| 종류 | 배경 | 글자 | 테두리 | 쓰는 곳 |
|---|---|---|---|---|
| 주 버튼 | `--gw-bg-brand` | 흰색 | 같은 색 | 저장·등록·일지쓰기 등 화면당 1개 |
| 보조 버튼 | `--gw-gray-50` | `--gw-text` | `--gw-border` | 검색·보기·초기화 등 대부분 |
| 진한 버튼 | `--gw-gray-700` | 흰색 | `--gw-gray-750` | 신규등록 등 목록 상단 동작 |

- 높이는 `--gw-control-md`(28px), 큰 버튼은 `--gw-control-lg`(35px). 좌우 여백 10px, 모서리 `--gw-radius-sm`(3px), 글자 12px.
- 삭제처럼 되돌릴 수 없는 동작은 보조 버튼에 글자만 `--gw-text-danger`.

### 입력창·선택 상자
- 높이 `--gw-control-md`(28px), 테두리 1px `--gw-border`, 모서리 0, 좌우 여백 5~10px.
- 글꼴은 브라우저 기본(Arial) 대신 `font: inherit`로 본문과 맞춘다.
- 포커스되면 테두리를 `--gw-border-accent`로 바꾼다.

### 페이지 번호
- 기본: 1px `--gw-border` 상자, 글자 `--gw-gray-550`.
- 현재 페이지: 배경 `--gw-blue-800`, 글자 흰색 (`a.pagenation_cur` 방식).

### 달력
- 일요일·공휴일 글자 `--gw-red`, 토요일 `--gw-blue-day`.
- 칸 배경 `--gw-gray-75`, 오늘 `--gw-green-today`, 공휴일 칸 `--gw-pink-holiday`.

### 팝업·레이어
- 흰 배경, 그림자 `--gw-shadow-md`, 모서리 `--gw-radius-lg`(6px).

### 상태 글자
- 미결재 건수처럼 확인이 필요한 숫자는 `--gw-text-danger`.
- 메인의 외근·휴가 영역 머리는 `--gw-green-soft` / `--gw-cyan-soft` / `--gw-yellow-soft`를 그대로 쓴다.

## 5. 사용 방법

```html
<link rel="stylesheet" href="/design/tokens.css">
```

```css
.my-table th { background: var(--gw-bg-table-head); border: 1px solid var(--gw-border-light); }
.my-btn { height: var(--gw-control-md); border-radius: var(--gw-radius-sm); }
```

- 페이지 HTML에는 아직 넣지 않았다. 적용은 다음 개선 작업에서 한다.
- `css/rwd.css`, `css/rwd.js`, `_tools/rwd.js`는 반응형 작업 세션 담당이므로 이 토큰 작업으로 고치지 않는다. 그쪽에서 `var(--gw-*)`를 가져다 쓰는 것은 자유.

## 6. 정리하면서 정한 것

관측값 그대로가 아니라 표준으로 하나를 고른 부분이다. 바꾸고 싶으면 `tokens.json`과 `tokens.css`를 함께 고친다.

- **기본 글꼴**: 7종 중 `Pretendard → Noto Sans KR → 맑은 고딕` 순서로 정했다. 최근에 고친 메뉴가 Pretendard이고, New CRM은 Noto를 쓰고 있어서다.
- **기본 굵기**: 지금은 전부 bold지만, 표준은 본문 400, 제목·표 머리 700으로 둔다.
- **표 머리 배경**: 7가지 중 메인의 연파랑 `#e0f1fd`를 표준으로 정했다. 대표색과 같은 계열이기 때문이다.
- **버튼**: 5종 이상을 3종(주·보조·진한)으로 줄였다.
- **간격**: 관측값이 5px 단위라 4px 단위로 바꾸지 않고 5px 단위를 유지했다.
