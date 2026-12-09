/* ==========================================================================
   그룹웨어 반응형(RWD) 보조 스크립트
   - 모든 페이지에 _tools/rwd.js 가 자동으로 연결한다
   - 1) 왼쪽 메뉴(#side)를 모바일 서랍 메뉴로 열고 닫는 버튼
   - 2) 화면보다 넓은 고정폭 블록·표를 화면 폭에 맞추고, 그래도 넓으면 가로 스크롤로 감싼다
   - 1024px 초과(데스크톱)에서는 모바일 변환을 되돌리고, 화면보다 넓은 고정폭 상자·표만 맞춘다 (fitDesktop)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__gwRwd) return;
  window.__gwRwd = true;

  var BP = 1024;
  var doc = document, root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(max-width: ' + BP + 'px)') : null;
  function isMobile() { return mq ? mq.matches : (window.innerWidth <= BP); }

  root.classList.add('rwd');

  /* 레이아웃 틀 없이 표·폼이 바로 놓인 옛 화면(팝업 등)은 좌우 여백을 준다 */
  function markPlain() {
    var b = doc.body;
    if (!b || doc.getElementById('side')) return;
    var w = doc.getElementById('wrap');
    if (w) { root.classList.add('rwd-has-wrap'); return; }
    for (var c = b.firstElementChild; c; c = c.nextElementSibling) {
      if (/^(TABLE|FORM|CENTER)$/.test(c.tagName)) { root.classList.add('rwd-plain'); return; }
    }
  }

  /* ---------------- 서랍 메뉴 ---------------- */
  function setupNav() {
    var side = doc.getElementById('side');
    if (!side || doc.querySelector('.rwd-nav-btn')) return;
    root.classList.add('rwd-has-side');
    if (doc.getElementById('header')) root.classList.add('rwd-has-header');

    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'rwd-nav-btn';
    btn.setAttribute('aria-label', '메뉴 열기');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'side');
    btn.innerHTML = '<i aria-hidden="true"></i>';

    var dim = doc.createElement('div');
    dim.className = 'rwd-nav-dim';
    dim.setAttribute('aria-hidden', 'true');

    doc.body.appendChild(dim);
    doc.body.appendChild(btn);

    function set(open) {
      root.classList.toggle('rwd-nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      if (open) {
        var f = side.querySelector('a[href], button, dt');
        if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      }
    }
    btn.addEventListener('click', function () { set(!root.classList.contains('rwd-nav-open')); });
    dim.addEventListener('click', function () { set(false); });
    doc.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && root.classList.contains('rwd-nav-open')) { set(false); btn.focus(); }
    });
    side.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (a && !/^(#|javascript:)/i.test(a.getAttribute('href') || '')) set(false);
    });
    // 지금 보고 있는 페이지의 메뉴를 표시하고, 그 분류를 펼쳐 둔다
    try {
      var here = location.pathname.replace(/\/index\.html?$/, '/');
      var links = side.querySelectorAll('dd a[href]');
      for (var li = 0; li < links.length; li++) {
        // href="#"·javascript: 링크는 주소가 지금 페이지로 잡히므로 제외
        if (/^(#|javascript:)/i.test(links[li].getAttribute('href') || '')) continue;
        var lp = links[li].pathname ? links[li].pathname.replace(/\/index\.html?$/, '/') : '';
        if (lp && lp === here) {
          links[li].classList.add('rwd-current');
          links[li].setAttribute('aria-current', 'page');
          var dl = links[li].closest('dl');
          if (dl) dl.classList.add('active');
          break;
        }
      }
    } catch (e) {}
    // 퀵 메뉴 접기·펴기 (서랍 메뉴 ≤1024 에서만, 사용자 요청 2026-12-09)
    //  - 원본 side.php 는 퀵 메뉴를 항상 펼쳐 두므로 dl.active 는 건드리지 않고 rwd-q-closed 클래스로만 숨긴다 (PC 는 원래대로)
    //  - 처음엔 접힘, 접기·펴기 상태는 localStorage 에 기억 (원본이 새로고침마다 지우는 menuOpen_* 와 다른 이름). 지금 페이지가 퀵 메뉴에 있으면 펼친다
    var qdt = doc.getElementById('qmenu'), qdl = qdt && qdt.parentElement;
    if (qdl && qdl.tagName === 'DL') {
      var QKEY = 'rwdQmenuClosed';
      var setQ = function (closed) {
        qdl.classList.toggle('rwd-q-closed', closed);
        qdt.setAttribute('aria-expanded', closed ? 'false' : 'true');
      };
      // 처음(기억값 없음)엔 접어 둔다 — 다른 분류와 같게 (사용자 요청 2026-12-09). 펼쳐 둔 적이 있으면('0') 펼침
      var stored = true;
      try { stored = localStorage.getItem(QKEY) !== '0'; } catch (e) {}
      setQ(stored && !qdl.querySelector('a.rwd-current'));
      qdt.setAttribute('role', 'button');
      qdt.addEventListener('click', function (e) {
        if (!isMobile() || (e.target.closest && e.target.closest('a'))) return; // [편집] 링크는 그대로
        var closed = !qdl.classList.contains('rwd-q-closed');
        setQ(closed);
        try { localStorage.setItem(QKEY, closed ? '1' : '0'); } catch (e2) {}
      });
    }
    var onChange = function () { if (!isMobile()) set(false); };
    if (mq && mq.addEventListener) mq.addEventListener('change', onChange);
    else window.addEventListener('resize', onChange);
    setupQuick(side);
  }

  // 휴대폰(≤768)에서는 헤더 빠른 링크(전자결재 미결재건·로그아웃 등)를 서랍 메뉴 맨 위 세로 목록으로 옮긴다.
  // 원래 a 를 그대로 옮겨 onclick 이 유지되고, 768 초과로 돌아가면 표시해 둔 자리로 되돌린다.
  function setupQuick(side) {
    var quick = doc.querySelector('#header div.quick');
    if (!quick || side.querySelector('.rwd-quick')) return;
    var box = doc.createElement('div');
    box.className = 'rwd-quick';
    side.insertBefore(box, side.firstChild);
    var items = [];
    var as = quick.querySelectorAll('a');
    for (var i = 0; i < as.length; i++) {
      if (as[i].textContent.replace(/\s+/g, '') === '|') continue; // 구분선 겸 링크(span>a "|")는 빼고
      var mark = doc.createElement('span');
      mark.className = 'rwd-qmark';
      mark.hidden = true;
      as[i].parentNode.insertBefore(mark, as[i]);
      items.push({ a: as[i], mark: mark });
    }
    var mq768 = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;
    function place() {
      var inSide = mq768 ? mq768.matches : window.innerWidth <= 768;
      for (var j = 0; j < items.length; j++) {
        if (inSide) box.appendChild(items[j].a);
        else items[j].mark.parentNode.insertBefore(items[j].a, items[j].mark.nextSibling);
      }
      root.classList.toggle('rwd-quick-in-side', inSide && items.length > 0);
    }
    place();
    if (mq768 && mq768.addEventListener) mq768.addEventListener('change', place);
    else window.addEventListener('resize', place);
  }

  /* ---------------- 넓은 요소 맞추기 ---------------- */
  var touched = [];          // 인라인 스타일을 바꾼 요소 (데스크톱 복귀 시 되돌림)
  var busy = false;

  function remember(el) {
    if (el.__rwdOrig === undefined) {
      el.__rwdOrig = el.getAttribute('style');
      touched.push(el);
    }
  }
  function restoreAll() {
    for (var i = 0; i < touched.length; i++) {
      var el = touched[i];
      if (el.__rwdOrig === null) el.removeAttribute('style');
      else el.setAttribute('style', el.__rwdOrig);
      el.__rwdOrig = undefined;
    }
    touched = [];
  }

  function avail(el) {
    // 부모의 실제 콘텐츠 폭 (패딩 제외)
    var p = el.parentElement;
    while (p && getComputedStyle(p).display === 'contents') p = p.parentElement;
    if (!p) return window.innerWidth;
    var cs = getComputedStyle(p);
    var w = p.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    if (p === doc.body || p === root) w = Math.min(w, root.clientWidth);
    return w > 0 ? w : 0;
  }

  // 표 안의 표는 바깥 칸이 안쪽 표 때문에 넓어져 있으므로, 가장 바깥 표가 놓인 자리의 폭과 화면 폭으로 제한한다
  function viewAvail(t) {
    var a = avail(t), top = t, up;
    while (top.parentElement && (up = top.parentElement.closest('table'))) top = up;
    if (top !== t) a = Math.min(a, avail(top));
    var px = top.parentElement;
    if (px && px.classList.contains('rwd-x')) a = Math.min(a, avail(px));
    return Math.min(a, root.clientWidth);
  }

  var SKIP = /^(SCRIPT|STYLE|LINK|META|BR|HR|OPTION|svg|path|IMG|INPUT|SELECT|TEXTAREA|BUTTON|IFRAME|CANVAS|VIDEO|TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|COL|COLGROUP|CAPTION)$/;

  // 요소의 오른쪽 끝이 부모 콘텐츠 영역(또는 화면) 오른쪽보다 나가는가
  function overRight(el) {
    var p = el.parentElement;
    if (!p) return false;
    var pr = p.getBoundingClientRect(), pcs = getComputedStyle(p);
    var right = Math.min(pr.right - (parseFloat(pcs.paddingRight) || 0) - (parseFloat(pcs.borderRightWidth) || 0), root.clientWidth);
    return el.getBoundingClientRect().right > right + 1;
  }

  function fitBlocks(scope) {
    var els = scope.getElementsByTagName('*');
    // 위에서 아래로: 부모가 먼저 줄어야 자식 폭 계산이 맞다
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (SKIP.test(el.tagName)) continue;
      if (el.closest('#side, .rwdt-view, .rwdt-sheet, .rwd-x, .rwd-nav-btn, #header, td, th')) continue;
      var w = el.offsetWidth;
      if (!w) continue;
      var a = avail(el);
      if (w <= a + 1) {
        // 폭은 맞지만 좌우 여백까지 더하면 넘치는 블록 (width:100% + margin 등)
        // 폭이 넉넉해도 큰 왼쪽 여백(margin-left:150px 등)으로 오른쪽이 넘칠 수 있어 오른쪽 끝도 본다
        if (w + 20 <= a && !overRight(el)) continue;
        var c0 = getComputedStyle(el);
        if (c0.position === 'absolute' || c0.position === 'fixed' || c0.display.indexOf('inline') === 0) continue;
        var ml0 = Math.max(parseFloat(c0.marginLeft) || 0, 0), mr0 = Math.max(parseFloat(c0.marginRight) || 0, 0);
        if (ml0 + mr0 > 0 && w + ml0 + mr0 > a + 1) {
          remember(el);
          // 여백은 없애지 않고 남는 만큼만 줄인다 (오른쪽 여백 먼저)
          var room = Math.max(a - w, 0);
          var mr1 = Math.min(mr0, Math.max(room - ml0, 0)), ml1 = Math.min(ml0, room - mr1);
          el.style.setProperty('margin-left', Math.floor(ml1) + 'px', 'important');
          el.style.setProperty('margin-right', Math.floor(mr1) + 'px', 'important');
        }
        continue;
      }
      var cs = getComputedStyle(el);
      if (cs.position === 'absolute' || cs.position === 'fixed') continue;
      if (cs.display.indexOf('inline') === 0 && cs.display !== 'inline-block' && cs.display !== 'inline-flex') continue;
      remember(el);
      el.style.setProperty('max-width', '100%', 'important');
      el.style.setProperty('min-width', '0', 'important');
      el.style.setProperty('box-sizing', 'border-box');
      if (cs.float !== 'none' && el.offsetWidth > a + 1) el.style.setProperty('float', 'none', 'important');
      // 큰 왼쪽/오른쪽 안쪽 여백(padding-left:720px 등)으로 자리를 잡은 요소
      if ((parseFloat(cs.paddingLeft) || 0) > a / 2) el.style.setProperty('padding-left', '0', 'important');
      if ((parseFloat(cs.paddingRight) || 0) > a / 2) el.style.setProperty('padding-right', '0', 'important');
      // 좌우 여백 때문에 아직 넘치면 여백을 없앤다
      var ml = parseFloat(cs.marginLeft) || 0, mr = parseFloat(cs.marginRight) || 0;
      if (ml > 0 || mr > 0) {
        if (el.offsetWidth + ml + mr > a + 1) {
          el.style.setProperty('margin-left', '0', 'important');
          el.style.setProperty('margin-right', '0', 'important');
        }
      }
    }
  }

  function colCount(t) {
    var r = t.rows && t.rows[0];
    if (!r) return 0;
    var n = 0;
    for (var i = 0; i < r.cells.length; i++) n += r.cells[i].colSpan || 1;
    return n;
  }

  /* 제목 줄 + 내용 줄로 된 "칸 나누기" 표(오늘 외근/휴가, 3개월 달력 등)는
     휴대폰에서 [제목1, 내용1, 제목2, 내용2 ...] 순서로 세로로 쌓는다 */
  var panelTables = [];
  function stackPanels(scope) {
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.classList.contains('rwd-panels') || t.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      var rows = t.rows;
      if (rows.length !== 2) continue;
      var h = rows[0].cells, b = rows[1].cells;
      if (h.length < 2 || h.length > 4 || h.length !== b.length) continue;
      var ok = true, blocks = 0;
      for (var k = 0; k < h.length; k++) {
        if (h[k].tagName !== 'TH' || (h[k].colSpan || 1) !== 1 || (b[k].colSpan || 1) !== 1) { ok = false; break; }
        // 내용 칸 안에 표나 여러 줄짜리 블록이 들어 있어야 "칸 나누기" 표로 본다 (빈 칸은 허용)
        if (b[k].querySelector('table, div, ul, dl')) blocks++;
        else if (b[k].textContent.trim().length > 40) { ok = false; break; }
      }
      if (!ok || !blocks) continue;
      // 너무 좁아지는 경우에만 (이미 화면에 잘 맞으면 그대로)
      var need = 0;
      for (var m = 0; m < b.length; m++) need = Math.max(need, b[m].scrollWidth);
      if (t.offsetWidth <= avail(t) + 1 && need * b.length <= t.offsetWidth * 1.05 && b.length * 260 <= t.offsetWidth) continue;
      t.classList.add('rwd-panels');
      panelTables.push(t);
      unwrapX(t); // 앞서 가로 스크롤로 감쌌다면 풀어 준다
      for (var n = 0; n < h.length; n++) {
        remember(h[n]); remember(b[n]);
        h[n].style.order = String(n * 2);
        b[n].style.order = String(n * 2 + 1);
      }
      remember(t);
      t.style.setProperty('width', '100%', 'important');
      t.style.setProperty('margin-left', '0', 'important');
    }
  }
  function unstackPanels() {
    for (var i = 0; i < panelTables.length; i++) panelTables[i].classList.remove('rwd-panels');
    panelTables = [];
    for (var j = 0; j < cardTables.length; j++) cardTables[j].classList.remove('rwd-cards', 'rwd-cards-2');
    var fits = doc.querySelectorAll('table.rwd-fit');
    for (var z = 0; z < fits.length; z++) fits[z].classList.remove('rwd-fit');
    cardTables = [];
    for (var k = 0; k < formTables.length; k++) formTables[k].classList.remove('rwd-form');
    formTables = [];
    for (var q = 0; q < flowTables.length; q++) flowTables[q].classList.remove('rwd-flow');
    flowTables = [];
  }

  function unwrapX(t) {
    var pw = t.parentElement;
    if (pw && pw.classList.contains('rwd-x') && pw.children.length === 1) {
      pw.parentNode.insertBefore(t, pw);
      pw.parentNode.removeChild(pw);
    }
  }

  /* "항목명 | 값 | 항목명 | 값" 입력·보기 표 → 휴대폰에서 2칸(항목명 | 값) 격자로 */
  var formTables = [];
  function formify(scope) {
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (/rwd-(cards|panels|form|nocard)/.test(t.className) || t.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      var rows = t.rows, multi = 0, good = 0, wide = 0, tdRows = 0, bad = false;
      if (rows.length < 2) continue;
      // 첫 줄이 모두 TH 이고 다음 줄이 모두 TD 면 목록 표(제목 줄 + 자료 줄)이므로 제외
      var allTh = function (row) { if (row.parentElement && row.parentElement.tagName === 'THEAD' && row.cells.length) return true; for (var x = 0; x < row.cells.length; x++) if (row.cells[x].tagName !== 'TH') return false; return row.cells.length > 0; };
      var allTd = function (row) { for (var x = 0; x < row.cells.length; x++) if (row.cells[x].tagName !== 'TD') return false; return row.cells.length > 0; };
      if (rows[0].cells.length >= 3 && allTh(rows[0]) && allTd(rows[1])) continue;
      // 첫 줄이 입력칸 없는 TH 3칸 이상이면 목록의 제목 줄로 본다
      if (rows[0].cells.length >= 3 && allTh(rows[0]) && !rows[0].querySelector('input, select, textarea')) continue;
      for (var r = 0; r < rows.length; r++) {
        var cs = rows[r].cells;
        if (cs.length < 2) continue;
        if (cs.length > 6) { bad = true; break; }
        multi++;
        var pat = true, hasTd = false;
        for (var c = 0; c < cs.length; c++) {
          if ((cs[c].rowSpan || 1) > 1) { bad = true; break; }
          var want = c % 2 === 0 ? 'TH' : 'TD';
          if (cs[c].tagName === 'TD') hasTd = true;
          // 항목명 칸이 TD 로 된 표도 있다: 짝수 칸이 짧은 글자면 항목명으로 본다
          // 값 칸이 TH 로 된 경우도 있어 짝수(항목명) 칸만 엄격히 본다
          if (want === 'TH' && cs[c].tagName !== 'TH') {
            // 단, 숫자가 2개 이상인 글(시간 09:00~10:08, 차량번호 K5 14마1004 등)은 항목명이 아니라 값이다
            // (제목 줄 없는 목록 표를 입력 양식으로 오인해 칸이 엇갈리는 것 방지 — 메인 외근일정)
            var lt = cellText(cs[c]);
            if (lt.length <= 12 && !/\d.*\d/.test(lt) && !cs[c].querySelector('input, select, textarea, table')) continue;
            pat = false;
          }
        }
        if (bad) break;
        if (pat && cs.length >= 2) good++;
        if (hasTd) tdRows++;
        if (cs.length >= 4) wide++;
      }
      if (bad || multi < 2 || good / multi < 0.7 || !wide || !tdRows) continue;
      unwrapX(t);
      remember(t);
      t.style.setProperty('width', '100%', 'important');
      t.style.setProperty('min-width', '0', 'important');
      t.classList.add('rwd-form');
      formTables.push(t);
    }
  }

  /* 제목 줄 없는 목록 표(모든 칸이 TD, 줄마다 칸 수가 같은 4~6칸, 예: 메인 외근일정)
     → rwd-rows. 좁은 휴대폰(≤480)에서 한 건을 한 덩어리로, 칸 사이에서 줄바꿈 (rwd.css) */
  function rowify(scope) {
    var on = doc.querySelectorAll('table.rwd-rows');
    for (var o = 0; o < on.length; o++) on[o].classList.remove('rwd-rows');
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (/rwd-(cards|panels|form|flow|matrix|nocard)/.test(t.className) || t.closest('#side, #header, .rwdt-view, .rwdt-sheet')) continue;
      if (t.querySelector('th, table, input, select, textarea, td[rowspan], td[colspan]')) continue;
      var rows = t.rows, n = rows.length ? rows[0].cells.length : 0, same = 0;
      if (rows.length < 3 || n < 4 || n > 6) continue;
      for (var r = 0; r < rows.length; r++) if (rows[r].cells.length === n) same++;
      if (same / rows.length < 0.9) continue;
      // 숫자 칸이 절반 이상이면 열 비교가 필요한 숫자표(제목 줄이 TD 인 통계 등)이므로 표 그대로 둔다
      var filled = 0, nums = 0;
      for (var r2 = 0; r2 < rows.length; r2++) for (var c2 = 0; c2 < rows[r2].cells.length; c2++) {
        var tx = cellText(rows[r2].cells[c2]);
        if (!tx) continue;
        filled++;
        if (NUM.test(tx) || tx === '-') nums++;
      }
      if (filled && nums / filled >= 0.5) continue;
      t.classList.add('rwd-rows');
    }
  }

  /* 칸이 많은 목록 표 → 휴대폰에서 행마다 "항목명 : 값" 카드로 */
  var cardTables = [];
  var CAL = /^(일|월|화|수|목|금|토|sun|mon|tue|wed|thu|fri|sat)$/i;
  function cellText(c) { return (c.textContent || '').replace(/\s+/g, ' ').trim(); }
  /* 목록 표의 제목 줄 찾기: TH 한 줄, 또는 두 단 제목(rowspan/colspan, TD 로 된 것 포함).
     돌려주는 labels 는 실제 열마다의 이름 (두 단이면 "결재현황 팀장") */
  function findHead(rows) {
    var isHeadCell = function (c, strict) {
      if (c.tagName === 'TH' || (c.parentElement.parentElement && c.parentElement.parentElement.tagName === 'THEAD')) return true;
      if (strict) return false;
      return cellText(c).length <= 14 && !c.querySelector('input, select, textarea, img, table');
    };
    for (var r0 = 0; r0 < Math.min(rows.length - 1, 3); r0++) {
      var c0 = rows[r0].cells;
      // 위의 한 칸짜리 제목 줄 (전체 폭을 차지하는 colspan 제목 "출 장 보 고 서" 등도 포함)
      if (c0.length === 1) continue;
      var maxRs = 1, strictOk = true, looseOk = true;
      for (var a = 0; a < c0.length; a++) {
        maxRs = Math.max(maxRs, c0[a].rowSpan || 1);
        if (!isHeadCell(c0[a], true)) strictOk = false;
        if (!isHeadCell(c0[a], false)) looseOk = false;
      }
      // TD 로 된 제목 줄은 두 단 제목(rowspan 이 있는 경우)일 때만 인정 — 자료 줄과 헷갈리지 않게
      if (!strictOk && !(looseOk && maxRs > 1)) {
        if (c0.length >= 4) return null;
        continue;
      }
      var end = r0 + maxRs - 1;
      if (end >= rows.length - 1) return null;
      for (var e2 = r0 + 1; e2 <= end; e2++) for (var a2 = 0; a2 < rows[e2].cells.length; a2++) if (!isHeadCell(rows[e2].cells[a2], strictOk)) return null;
      // 칸 자리 격자로 열 이름 만들기
      var grid = [];
      for (var rr = r0; rr <= end; rr++) {
        var line = grid[rr - r0] = grid[rr - r0] || [], col = 0, cs = rows[rr].cells;
        for (var k = 0; k < cs.length; k++) {
          while (line[col] !== undefined) col++;
          var cspan = cs[k].colSpan || 1, rspan = Math.min(cs[k].rowSpan || 1, end - rr + 1), txt = cellText(cs[k]);
          for (var y = 0; y < rspan; y++) {
            var ln = grid[rr - r0 + y] = grid[rr - r0 + y] || [];
            for (var x = 0; x < cspan; x++) ln[col + x] = { t: txt, top: y === 0, wide: cspan > 1 };
          }
          col += cspan;
        }
      }
      var n = 0;
      for (var g = 0; g < grid.length; g++) n = Math.max(n, grid[g].length);
      if (n < 4) { if (strictOk && c0.length >= 4) return null; continue; }
      var labels = [];
      for (var cc = 0; cc < n; cc++) {
        var parts = [];
        for (var g2 = 0; g2 < grid.length; g2++) {
          var cell = grid[g2][cc];
          if (cell && cell.top && cell.t && parts.indexOf(cell.t) < 0) parts.push(cell.t);
        }
        labels.push(parts.join(' '));
      }
      return { start: r0, end: end, labels: labels };
    }
    return null;
  }

  /* 숫자표(사람·기간 × 숫자, design/MOBILE-TABLES.md B 유형) → 카드 대신 첫 열 고정 가로 스크롤
     - 칸 8개 이상 + 첫 열을 뺀 자료 칸의 60% 이상이 숫자면 숫자표로 본다
     - 카드로 바꾸면 사람 1명이 수십 줄이 되고 기간끼리 비교할 수 없기 때문
     - 첫 열(두 단 제목이면 rowspan 칸 포함) → rwd-stick, 처음 한 번 이번 달 열로 스크롤 */
  function matrixify(scope) {
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.classList.contains('rwd-matrix')) continue;
      if (/rwd-(cards|form|panels|flow|nocard)/.test(t.className) || t.closest('#side, #header, .rwdt-view, .rwdt-sheet, .rwd-cards')) continue;
      if (t.querySelector('table')) continue;
      var rows = t.rows;
      if (rows.length < 3) continue;
      var hd = findHead(rows);
      if (!hd || hd.labels.length < 8) continue;
      var filled = 0, nums = 0, body = 0;
      for (var r = hd.end + 1; r < rows.length; r++) {
        var cs = rows[r].cells;
        if (cs.length < 4) continue;
        body++;
        for (var c = 1; c < cs.length; c++) {
          var tx = cellText(cs[c]);
          if (!tx) continue;
          filled++;
          if (NUM.test(tx) || /^-$/.test(tx)) nums++;
        }
      }
      if (body < 2 || filled < 8 || nums / filled < 0.6) continue;
      // 칸마다 시작 열 번호 (rowspan·colspan 격자 기준)
      var taken = [], at = [];
      for (var r2 = 0; r2 < rows.length; r2++) {
        var col = 0, cs2 = rows[r2].cells;
        taken[r2] = taken[r2] || [];
        at[r2] = [];
        for (var k = 0; k < cs2.length; k++) {
          while (taken[r2][col]) col++;
          at[r2][k] = (cs2[k].colSpan || 1) === 1 ? col : -1;
          var rs = cs2[k].rowSpan || 1, cspan = cs2[k].colSpan || 1;
          for (var y = 0; y < rs; y++) { taken[r2 + y] = taken[r2 + y] || []; for (var x = 0; x < cspan; x++) taken[r2 + y][col + x] = 1; }
          col += cspan;
        }
      }
      // 첫 열이 번호(No)면 고정해도 무엇인지 알 수 없으므로 다음 열(이름·키워드)까지 고정
      var two = /^(no|번호|순번|순서)$/i.test(hd.labels[0]);
      // 열별 숫자 비율: 숫자가 절반 미만인 열(이름·카테고리 등)은 글이므로 왼쪽 정렬
      var cnt = {}, cntN = {};
      for (var r3 = hd.end + 1; r3 < rows.length; r3++) {
        for (var k3 = 0; k3 < rows[r3].cells.length; k3++) {
          var c3 = at[r3][k3], tx3 = cellText(rows[r3].cells[k3]);
          if (c3 < 0 || !tx3) continue;
          cnt[c3] = (cnt[c3] || 0) + 1;
          if (NUM.test(tx3) || tx3 === '-') cntN[c3] = (cntN[c3] || 0) + 1;
        }
      }
      for (var r4 = 0; r4 < rows.length; r4++) {
        for (var k4 = 0; k4 < rows[r4].cells.length; k4++) {
          var c4 = at[r4][k4], cel4 = rows[r4].cells[k4];
          if (c4 === 0) cel4.classList.add('rwd-stick');
          else if (c4 === 1 && two) cel4.classList.add('rwd-stick', 'rwd-stick2');
          if (c4 > 0 && r4 > hd.end && cnt[c4] && (cntN[c4] || 0) / cnt[c4] < 0.5) cel4.classList.add('rwd-txt');
        }
      }
      t.classList.add('rwd-matrix', 'rwd-nocard', 'rwd-keep');
      var wrap = t.parentElement;
      if (!wrap || !wrap.classList.contains('rwd-x')) {
        wrap = doc.createElement('div');
        wrap.className = 'rwd-x rwd-x-hint';
        t.parentNode.insertBefore(wrap, t);
        wrap.appendChild(t);
      }
      // 둘째 고정 열은 첫 열 폭만큼 오른쪽에서 멈춘다 (숫자표 모양이 적용된 뒤의 폭으로 잰다)
      if (two) {
        var first = t.querySelector('.rwd-stick:not(.rwd-stick2)');
        var lw = first ? first.offsetWidth : 0;
        var s2 = t.querySelectorAll('.rwd-stick2');
        for (var q = 0; q < s2.length; q++) { remember(s2[q]); s2[q].style.setProperty('left', lw + 'px', 'important'); }
      }
      // 처음 한 번만 이번 달 열로 (사용자가 옮긴 자리는 다시 맞출 때 건드리지 않는다)
      if (!wrap.__rwdFocused) {
        wrap.__rwdFocused = true;
        var m = new Date().getMonth() + 1, re = new RegExp('^0?' + m + '월');
        var heads = t.querySelectorAll('th, td');
        for (var h = 0; h < heads.length && h < 200; h++) {
          if (!re.test(cellText(heads[h]))) continue;
          var stick = t.querySelector('.rwd-stick');
          var sw = stick ? stick.offsetWidth : 0;
          (function (w, left) { setTimeout(function () { w.scrollLeft = Math.max(left, 0); }, 0); })(wrap, heads[h].offsetLeft - sw - 8);
          break;
        }
      }
    }
  }

  /* 카드 칸 앞뒤 공백 걷기: 게시판 목록 제목 뒤 `</a>&nbsp;&nbsp;<?=$new?>` 처럼 새 글 표시가 비어도 남는
     &nbsp; 가 줄바꿈된 제목 아래 빈 줄을 만든다 (2026-12-09). 칸 맨 앞·맨 끝 글자만 다루고 중간 공백은 둔다 */
  function trimEdges(cell) {
    var WS = /^[\s ]*$/;
    function edge(last) {
      var n = last ? cell.lastChild : cell.firstChild;
      while (n && n.nodeType === 3 && WS.test(n.nodeValue)) { var p = last ? n.previousSibling : n.nextSibling; cell.removeChild(n); n = p; }
      if (n && n.nodeType === 3) n.nodeValue = last ? n.nodeValue.replace(/[\s ]+$/, '') : n.nodeValue.replace(/^[\s ]+/, '');
    }
    edge(true); edge(false);
  }

  /* 카드 아코디언 (사용자 요청 2026-12-09): 사람마다 카드가 7줄씩 이어지는 목록은 화면이 너무 길어진다.
     카드로 바뀐 표 중 아래 목록만, 접힌 상태엔 머리 한 줄(제목·보조·오른쪽 값)만 보이고 누르면 나머지 칸을 펼친다
     - title/sub/aside 는 칸 이름표(data-label). aside 는 접혔을 때 짧게(시:분) 보이도록 data-short 를 단다
     - 칸 안 링크(이름 → 일지 보기)는 그대로 이동, 그 밖을 누르면 펼침/접힘
     - short(글) → 접혔을 때 aside 에 보일 짧은 값 (없으면 끝의 시:분)
     - keep: 펼치면 aside 칸 원문도 이름표 카드 줄로 보인다 / openSingle: 한 건뿐이면 처음부터 펼침 */
  function shortTime(s) { var m = s.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*$/); return m ? m[1] + ':' + m[2] : s.trim(); }
  var CARD_ACC = [
    { sel: 'table#todaywork_list_tbl', title: '이름', sub: ['소속팀'], aside: '작성시간' },
    // 직원 휴가관리: 관리자에겐 전 직원(1인 카드 약 630px)이 나온다. 접으면 이름 · 남은 연차
    { sel: 'table#leaveTbl', title: '이름', sub: [], aside: '휴가현황', keep: true, openSingle: true,
      short: function (s) { var m = s.match(/연차\s*남은일수\s*:\s*(-?[\d.]+)/); return m ? '남은 연차 ' + (+m[1]) + '일' : ''; } }
  ];
  function cardAccordion(scope) {
    if (window.innerWidth > 768) return;
    for (var i = 0; i < CARD_ACC.length; i++) {
      var cf = CARD_ACC[i], t = scope.querySelector(cf.sel);
      if (!t || !t.classList.contains('rwd-cards')) continue;
      t.classList.add('rwd-acc');
      var rows = t.querySelectorAll('tr:not(.rwd-head)'), accRows = [];
      for (var r = 0; r < rows.length; r++) {
        var tr = rows[r];
        if (tr.__rwdAcc) continue;
        var title = null;
        for (var c = 0; c < tr.cells.length; c++) {
          var td = tr.cells[c], lb = td.getAttribute('data-label');
          td.classList.remove('rwd-acc-title', 'rwd-acc-sub', 'rwd-acc-aside', 'rwd-acc-more');
          if (lb === cf.title) { td.classList.add('rwd-acc-title'); title = td; }
          else if (cf.sub.indexOf(lb) >= 0) td.classList.add('rwd-acc-sub');
          else if (lb === cf.aside) {
            td.classList.add('rwd-acc-aside');
            td.classList.toggle('rwd-acc-keep', !!cf.keep);
            td.setAttribute('data-short', (cf.short || shortTime)(td.textContent || ''));
          } else td.classList.add('rwd-acc-more');
        }
        if (!title) continue; // '등록된 업무일지가 없습니다' 같은 안내 줄
        tr.__rwdAcc = true;
        tr.classList.add('rwd-acc-row');
        tr.setAttribute('aria-expanded', 'false');
        accRows.push(tr);
        tr.addEventListener('click', function (ev) {
          if (window.innerWidth > 768 || ev.target.closest('a, button, input, select, textarea')) return;
          var open = !this.classList.contains('rwd-acc-open');
          this.classList.toggle('rwd-acc-open', open);
          this.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
      if (cf.openSingle && accRows.length === 1 && t.querySelectorAll('tr.rwd-acc-row').length === 1) {
        accRows[0].classList.add('rwd-acc-open');
        accRows[0].setAttribute('aria-expanded', 'true');
      }
    }
  }

  function cardify(scope) {
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.classList.contains('rwd-cards') || t.classList.contains('rwd-panels') || t.classList.contains('rwd-nocard')) continue;
      if (t.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-cards')) continue;
      if (/cal/i.test(t.id + ' ' + t.className)) continue;
      var rows = t.rows;
      if (rows.length < 2) continue;
      var hd = findHead(rows);
      if (!hd) continue;
      var hi = hd.end, labels = hd.labels, n = labels.length;
      if (n < (t.__rwdSqueezed ? 3 : 5)) continue;
      var calLike = 0;
      for (var l = 0; l < labels.length; l++) if (CAL.test(labels[l])) calLike++;
      if (calLike >= 5) continue;
      // 내용 줄 검사: 위 줄에서 내려온 합친 칸(rowspan)까지 쳐서 칸 수가 맞는 행,
      // 또는 한 칸이 전체를 덮는 행(구분 줄·자료 없음)만 허용. 각 칸의 실제 열 번호를 기록해 둔다
      var ok = true, bodyRows = 0, sumRows = 0, carry = [], colOf = [], odd = 0;
      for (var b = hi + 1; b < rows.length && ok; b++) {
        var bc = rows[b].cells, col = 0, place = [];
        var snap = carry.slice();
        if (bc.length === 1 && (bc[0].colSpan || 1) >= n) { colOf.push(null); continue; }
        for (var k = 0; k < bc.length; k++) {
          while (carry[col] > 0) col++;
          if (bc[k].querySelector('table')) { ok = false; break; }
          place.push(col);
          var cspan = bc[k].colSpan || 1, rspan = bc[k].rowSpan || 1;
          for (var z2 = 0; z2 < cspan; z2++) if (rspan > 1) carry[col + z2] = rspan; 
          col += cspan;
        }
        while (carry[col] > 0) col++;
        if (!ok) break;
        // 칸 수가 다른 줄(합계·안내 줄 등)은 구분 줄로 보여 주고, 너무 많으면 포기
        if (col !== n) { carry = snap; for (var c3 = 0; c3 < n; c3++) if (carry[c3] > 0) carry[c3]--; colOf.push(null); odd++; continue; }
        for (var cc = 0; cc < n; cc++) if (carry[cc] > 0) carry[cc]--;
        // 여러 칸을 합친 칸이 둘 이상인 줄(영업담당별 요약 줄 등)은 칸 수는 맞아도 머리칸과 뜻이 안 맞으므로
        // 이름표 없는 요약 줄로 보여 준다 (구분 줄 개수에는 세지 않음)
        var wide = 0;
        for (var w2 = 0; w2 < bc.length; w2++) if ((bc[w2].colSpan || 1) > 1) wide++;
        if (wide >= 2) { colOf.push(null); sumRows++; continue; }
        colOf.push(place);
        bodyRows++;
      }
      if (!ok || !(bodyRows + sumRows) || odd > Math.max(2, (bodyRows + sumRows) * 0.25)) continue;
      // 화면에 이미 잘 맞으면 그대로 둔다
      var va = viewAvail(t);
      if (!t.__rwdSqueezed && t.offsetWidth <= va + 1 && t.scrollWidth <= va + 1) {
        var maxH = 0;
        for (var q = hi + 1; q < Math.min(rows.length, hi + 6); q++) maxH = Math.max(maxH, rows[q].offsetHeight);
        if (maxH < 90) continue;
      }
      unwrapX(t);
      for (var hr = hd.start; hr <= hi; hr++) rows[hr].classList.add('rwd-head');
      for (var d = hi + 1; d < rows.length; d++) {
        var cells = rows[d].cells, place2 = colOf[d - hi - 1];
        if (!place2) {
          // 구분·요약 줄: 이름표 없이, 빈 칸은 숨긴다
          for (var e0 = 0; e0 < cells.length; e0++) {
            cells[e0].setAttribute('data-label', '');
            if (!cellText(cells[e0]) && !cells[e0].querySelector('img, input, select, textarea, button')) cells[e0].classList.add('rwd-blank');
          }
          var firstCell = cells[0];
          for (var e1 = 0; e1 < cells.length; e1++) if (!cells[e1].classList.contains('rwd-blank')) { firstCell = cells[e1]; break; }
          firstCell.classList.add('rwd-section');
          continue;
        }
        for (var e = 0; e < cells.length; e++) {
          cells[e].setAttribute('data-label', labels[place2[e]] || '');
          trimEdges(cells[e]);
          if ((cells[e].rowSpan || 1) > 1) cells[e].classList.add('rwd-group');
          if (!cellText(cells[e]) && !cells[e].querySelector('img, input, select, button, a')) cells[e].classList.add('rwd-empty');
        }
      }
      remember(t);
      t.style.setProperty('width', '100%', 'important');
      t.style.setProperty('min-width', '0', 'important');
      // 항목이 많고 값이 모두 짧으면(월별 O/X 등) 카드 안을 2열로
      var maxLen = 0, sample = 0;
      for (var v = hi + 1; v < rows.length && sample < 20; v++) {
        if (rows[v].cells.length < 2) continue;
        sample++;
        for (var w2 = 1; w2 < rows[v].cells.length; w2++) maxLen = Math.max(maxLen, cellText(rows[v].cells[w2]).length);
      }
      t.classList.toggle('rwd-cards-2', n >= 8 && maxLen <= 12);
      t.classList.add('rwd-cards');
      cardTables.push(t);
    }
  }

  /* 화면 폭에 맞춘 표인데 칸이 너무 좁아 글자가 세로로 쪼개지면(3줄 이상, 폭 56px 미만)
     차라리 가로 스크롤 + 최소 폭으로 되돌린다 */
  function squeezeGuard(scope) {
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (/rwd-(cards|form|panels|flow|nocard)/.test(t.className) || t.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x, .rwd-cards, .rwd-form')) continue;
      if (t.querySelector('table')) continue; // 안쪽 표가 있는 틀 표는 건너뛰고 안쪽 표를 본다
      var squeezed = 0, rows = t.rows;
      for (var r = 0; r < Math.min(rows.length, 30) && squeezed < 2; r++) {
        for (var c = 0; c < rows[r].cells.length; c++) {
          var cel = rows[r].cells[c], txt = cellText(cel);
          if (txt.length < 4 || cel.querySelector('table')) continue;
          var cs = getComputedStyle(cel), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
          var cw = cel.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
          if (cw < 56 && cel.clientHeight > lh * 2.6) { squeezed++; (t.__rwdSq = t.__rwdSq || []).push(cel); }
        }
      }
      if (!squeezed) continue;
      // 칸이 3개 이하(항목명 | 값 폼 등)는 스크롤 대신 짧은 항목명을 한 줄로 고정
      if (colCount(t) <= 3) {
        var sq = t.__rwdSq || [];
        for (var q2 = 0; q2 < sq.length; q2++) {
          if (cellText(sq[q2]).length > 12) continue;
          remember(sq[q2]);
          sq[q2].style.setProperty('white-space', 'nowrap', 'important');
          sq[q2].style.setProperty('word-break', 'keep-all', 'important');
        }
        t.__rwdSq = null;
        continue;
      }
      t.__rwdSq = null;
      if (squeezed < 2) continue;
      // 여러 칸짜리 바깥 표(달력 등)의 칸 안에 든 표라면, 눌린 원인은 바깥 표이므로 바깥 표를 스크롤로
      var outer = null, pc = t.parentElement ? t.parentElement.closest('td, th') : null;
      while (pc) {
        if (pc.parentElement && pc.parentElement.cells && pc.parentElement.cells.length > 1) outer = pc.closest('table');
        var ot = pc.closest('table');
        pc = ot && ot.parentElement ? ot.parentElement.closest('td, th') : null;
      }
      if (outer) {
        if (outer.closest('.rwd-x') || /rwd-(cards|form|panels)/.test(outer.className)) continue;
        var ow = doc.createElement('div');
        ow.className = 'rwd-x rwd-x-hint';
        outer.parentNode.insertBefore(ow, outer);
        ow.appendChild(outer);
        remember(outer);
        outer.style.setProperty('min-width', Math.min(Math.max(colCount(outer) * 120, 560), 1600) + 'px', 'important');
        outer.classList.add('rwd-keep');
        continue;
      }
      // 먼저 칸 수가 적어도 카드로 바꿔 본다
      t.__rwdSqueezed = true;
      cardify(t.parentElement);
      if (t.classList.contains('rwd-cards')) continue;
      var cols = colCount(t);
      var wrap = doc.createElement('div');
      wrap.className = 'rwd-x rwd-x-hint';
      t.parentNode.insertBefore(wrap, t);
      wrap.appendChild(t);
      remember(t);
      t.style.setProperty('min-width', Math.min(Math.max(cols * 88, 520), 1600) + 'px', 'important');
      t.classList.add('rwd-keep');
    }
  }

  /* 표 안의 줄바꿈 금지 칸·글자를 풀어 폭 av 안에 들어오면 true. 안 들어오면 원래대로 되돌리고 false */
  function relaxNowrap(tb, av) {
    var els = tb.querySelectorAll('th, td, span, a, b, font, nobr, div, label');
    var changed = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('table') !== tb && el.tagName !== 'NOBR') continue;
      var ws = getComputedStyle(el).whiteSpace;
      if (ws !== 'nowrap' && ws !== 'pre') continue;
      changed.push([el, el.getAttribute('style')]);
      el.style.setProperty('white-space', 'normal', 'important');
      el.style.setProperty('word-break', 'keep-all', 'important');
    }
    if (changed.length && tb.offsetWidth <= av + 1) {
      for (var k = 0; k < changed.length; k++) {
        var e = changed[k][0];
        if (e.__rwdOrig === undefined) { e.__rwdOrig = changed[k][1]; touched.push(e); }
      }
      return true;
    }
    for (var j = 0; j < changed.length; j++) {
      if (changed[j][1] === null) changed[j][0].removeAttribute('style');
      else changed[j][0].setAttribute('style', changed[j][1]);
    }
    return false;
  }

  function fitTables(scope) {
    var tables = Array.prototype.slice.call(scope.getElementsByTagName('table'));
    // 1) 안쪽 표부터: 칸보다 넓은 고정폭 표는 100% 로
    for (var i = tables.length - 1; i >= 0; i--) {
      var t = tables[i];
      if (t.closest('#side, .rwdt-view, .rwdt-sheet, #header') || t.classList.contains('rwd-keep')) continue; // 가로 스크롤로 되돌린 표는 다시 줄이지 않는다
      var a = viewAvail(t);
      if (!a || t.offsetWidth <= a + 1) continue;
      remember(t);
      t.classList.add('rwd-fit');
      t.style.setProperty('width', '100%', 'important');
      t.style.setProperty('min-width', '0', 'important');
      t.style.setProperty('margin-left', '0', 'important');
      t.style.setProperty('margin-right', '0', 'important');
      if (getComputedStyle(t).float !== 'none') t.style.setProperty('float', 'none', 'important');
    }
    // 1-2) 폭은 맞는데 좌우 여백 때문에 오른쪽이 잘리는 표
    for (var y = 0; y < tables.length; y++) {
      var ty = tables[y];
      if (ty.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x')) continue;
      var py = ty.parentElement;
      if (!py) continue;
      var pr = py.getBoundingClientRect(), pcs = getComputedStyle(py);
      var right = pr.right - (parseFloat(pcs.paddingRight) || 0) - (parseFloat(pcs.borderRightWidth) || 0);
      var tr = ty.getBoundingClientRect();
      if (tr.right > Math.min(right, root.clientWidth) + 1) {
        var tcs = getComputedStyle(ty);
        if ((parseFloat(tcs.marginLeft) || 0) > 0 || (parseFloat(tcs.marginRight) || 0) > 0) {
          remember(ty);
          ty.style.setProperty('margin-left', '0', 'important');
          ty.style.setProperty('margin-right', '0', 'important');
        }
      }
    }
    // 1-3) 고정폭 입력칸(width:800px 등)이 표를 밀어내면 입력칸을 칸 폭에 맞춘다
    for (var u = 0; u < tables.length; u++) {
      var tu = tables[u];
      if (tu.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x')) continue;
      var au = viewAvail(tu);
      if (!au || tu.offsetWidth <= au + 1) continue;
      var fields = tu.querySelectorAll('textarea, select, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="image"])');
      for (var fu = 0; fu < fields.length; fu++) {
        var fd = fields[fu];
        if (fd.offsetWidth < Math.min(240, au * 0.6)) continue;
        remember(fd);
        fd.style.setProperty('width', '100%', 'important');
        fd.style.setProperty('min-width', '0', 'important');
        fd.style.setProperty('box-sizing', 'border-box', 'important'); // 안쪽 여백(padding-left 등)만큼 칸 밖으로 삐져나오지 않게
      }
      if (tu.offsetWidth <= au + 1) continue;
      // 고정폭 상자(span width:430px, div 고정폭), 큰 그림, 줄바꿈 금지 글자도 칸 폭에 맞춘다
      var boxes = tu.querySelectorAll('div, span, p, font, pre, img, ul, form, label');
      for (var bu = 0; bu < boxes.length; bu++) {
        var bx = boxes[bu];
        if (bx.querySelector('table') || bx.closest('table') !== tu || bx.classList.contains('rwd-banner')) continue; // 배너는 rwd.css 가 맞춤
        if (bx.offsetWidth < Math.min(240, au * 0.6)) continue;
        var bcs = getComputedStyle(bx);
        remember(bx);
        if (bx.tagName === 'IMG') {
          bx.style.setProperty('max-width', '100%', 'important');
          bx.style.setProperty('height', 'auto', 'important');
          continue;
        }
        if (bcs.display.indexOf('inline') === 0 && bcs.display !== 'inline-block') continue;
        bx.style.setProperty('width', 'auto', 'important');
        bx.style.setProperty('min-width', '0', 'important');
        bx.style.setProperty('max-width', '100%', 'important');
        if (bcs.whiteSpace === 'nowrap' || bcs.whiteSpace === 'pre') bx.style.setProperty('white-space', bcs.whiteSpace === 'pre' ? 'pre-wrap' : 'normal', 'important');
        // 칸이 적은 표(본문 칸)는 안쪽 글자 전체를, 칸 많은 표는 글자만 있는 상자만 글자 단위 줄바꿈
        if (!bx.children.length || colCount(tu) <= 3) bx.style.setProperty('overflow-wrap', 'anywhere', 'important');
      }
      // 칸이 적은 표인데도 여전히 넘치면 (띄어쓰기 없는 긴 낱말 + keep-all) 칸 글자도 글자 단위 줄바꿈
      if (tu.offsetWidth > au + 1 && colCount(tu) <= 3) {
        // 붙여넣은 본문의 white-space:pre / nowrap 은 줄바꿈되게
        var pres = tu.querySelectorAll('[style*="white-space"], pre, nobr');
        for (var pu = 0; pu < pres.length; pu++) {
          var pws = getComputedStyle(pres[pu]).whiteSpace;
          if (pws !== 'pre' && pws !== 'nowrap') continue;
          remember(pres[pu]);
          pres[pu].style.setProperty('white-space', pws === 'pre' ? 'break-spaces' : 'normal', 'important');
        }
        for (var ru = 0; ru < tu.rows.length; ru++) {
          for (var cu = 0; cu < tu.rows[ru].cells.length; cu++) {
            var cel = tu.rows[ru].cells[cu];
            remember(cel);
            cel.style.setProperty('overflow-wrap', 'anywhere', 'important');
          }
        }
      }
    }
    // 2) 바깥 표: 그래도 넘치면 가로 스크롤로 감싼다
    for (var j = 0; j < tables.length; j++) {
      var tb = tables[j];
      if (tb.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x')) continue;
      if (tb.parentElement && tb.parentElement.closest('table')) continue;
      var av = avail(tb);
      if (!av || tb.offsetWidth <= av + 1) continue;
      // 조금(48px 이하)만 넘치면 줄바꿈 금지(nowrap) 칸을 풀어 본다 — 13~35px 때문에 옆으로 밀어야 하는 표 방지 (2026-12-09 전 페이지 점검)
      if (tb.offsetWidth - av <= 48 && relaxNowrap(tb, av)) continue;
      var wrap = doc.createElement('div');
      wrap.className = 'rwd-x rwd-x-hint';
      tb.parentNode.insertBefore(wrap, tb);
      wrap.appendChild(tb);
      // 칸이 많은 표는 너무 찌그러지지 않게 최소 폭을 준다
      var cols = colCount(tb);
      if (cols >= 6) {
        remember(tb);
        tb.style.setProperty('min-width', Math.min(cols * 84, 1400) + 'px', 'important');
      }
    }
  }

  function fitWide(scope) {
    // 표가 아닌데도 넘치는 블록(고정폭 div 안 그림 등)은 스크롤로 감싼다
    var els = scope.querySelectorAll('div, form, ul, center, fieldset, section, article');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x, td, th')) continue;
      var cs = getComputedStyle(el);
      if (cs.position === 'absolute' || cs.position === 'fixed') continue;
      var a = avail(el);
      if (!a || el.scrollWidth <= a + 2 || el.offsetWidth > a + 1) continue;
      // 자식이 넘치는 블록: 스크롤 가능하게
      if (cs.overflowX === 'visible') {
        var kid = el.firstElementChild, over = false;
        for (; kid; kid = kid.nextElementSibling) {
          var kc = getComputedStyle(kid);
          if (kc.position === 'absolute' || kc.position === 'fixed') continue;
          if (kid.offsetWidth > a + 2) { over = true; break; }
        }
        if (over) { remember(el); el.style.setProperty('overflow-x', 'auto'); }
      }
    }
  }

  /* 가로로 넘치는 flex 줄은 줄바꿈, 넘치는 grid 는 화면 폭에 맞는 칸 수로 */
  function fitFlex(scope) {
    var els = scope.querySelectorAll('div, form, ul, nav, section, header, footer, li, p');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length < 2 || el.closest('#side, .rwdt-view, .rwdt-sheet, .rwd-x, .rwd-nav-btn')) continue;
      var cs = getComputedStyle(el);
      // 넘치지는 않아도 차트 칸이 너무 좁은 grid(2열 이상)는 한 줄에 하나
      if (cs.display.indexOf('grid') >= 0 && cs.gridTemplateColumns.split(' ').length >= 2 && window.innerWidth <= 768 &&
          el.querySelector('canvas, svg') && el.firstElementChild && el.firstElementChild.offsetWidth < 300) {
        remember(el);
        el.style.setProperty('grid-template-columns', 'minmax(0, 1fr)', 'important');
        continue;
      }
      if (el.scrollWidth <= el.clientWidth + 2 && el.offsetWidth <= avail(el) + 1) continue;
      if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') continue; // 일부러 가로 스크롤인 곳
      if (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0 && cs.flexWrap === 'nowrap') {
        remember(el);
        el.style.setProperty('flex-wrap', 'wrap', 'important');
        el.style.setProperty('row-gap', cs.rowGap && cs.rowGap !== 'normal' ? cs.rowGap : '8px');
        el.style.setProperty('max-width', '100%', 'important');
      } else if (cs.display.indexOf('grid') >= 0 && cs.gridTemplateColumns.split(' ').length >= 2) {
        var min = Math.max(110, Math.min(220, Math.floor((avail(el) - 28) / 2)));
        // 차트가 든 칸은 넓어야 읽히므로 한 줄에 하나
        if (el.querySelector('canvas, svg, .chart, [id*="chart" i]')) min = Math.max(min, avail(el) - 4);
        remember(el);
        el.style.setProperty('grid-template-columns', 'repeat(auto-fill, minmax(' + min + 'px, 1fr))', 'important');
        el.style.setProperty('max-width', '100%', 'important');
      }
    }
  }

  /* 체크박스·라디오로 채운 선택 격자 표 → 칸을 줄바꿈되는 흐름으로 */
  var flowTables = [];
  function flowChecks(scope) {
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (/rwd-(cards|panels|form|flow)/.test(t.className) || t.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      if (t.querySelector('table')) continue;
      var cells = t.querySelectorAll('td, th'), withBox = 0, total = 0;
      for (var k = 0; k < cells.length; k++) {
        if (!cellText(cells[k]) && !cells[k].querySelector('input')) continue;
        total++;
        if (cells[k].querySelector('input[type="checkbox"], input[type="radio"]') && cellText(cells[k]).length <= 30) withBox++;
      }
      if (total < 4 || withBox / total < 0.8) continue;
      if (t.offsetWidth <= viewAvail(t) + 1 && t.scrollWidth <= viewAvail(t) + 1) continue;
      unwrapX(t);
      t.classList.add('rwd-flow');
      flowTables.push(t);
    }
  }

  /* 작은 손질: 글자가 잘리는 입력칸, 글자가 세로로 쪼개지는 좁은 float 칸 */
  function fitControls(scope) {
    var vw0 = root.clientWidth, k0, el0, cs0, r0;
    // a) 휴대폰에서 16px 미만 입력칸은 누르면 화면이 확대되므로 16px 로 (페이지 CSS 가 !important 여도)
    var inps = scope.querySelectorAll('input, select, textarea');
    for (k0 = 0; k0 < inps.length; k0++) {
      el0 = inps[k0];
      if (/^(checkbox|radio|button|submit|image|reset|file|hidden)$/.test(el0.type) || el0.closest('#side, .rwdt-view, .rwdt-sheet')) continue;
      // 업무일지 목록 검색 막대는 버튼과 크기를 맞추려고 14px 로 둔다 (사용자 결정 2026-12-08, iPhone 확대 감수 — rwd.css)
      if (el0.closest('div.sch > .sch_left')) continue;
      if (parseFloat(getComputedStyle(el0).fontSize) < 16) { remember(el0); el0.style.setProperty('font-size', '16px', 'important'); }
    }
    // b) 12px 미만 글자는 12px 로 (읽기 어려움)
    var tw = doc.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false), tn, seen = [];
    while ((tn = tw.nextNode())) {
      // 한 글자는 구분 기호(·|>)가 많아 건너뛰되, 경로의 "홈" 같은 한글·영문·숫자 한 글자는 넣는다
      if (!tn.nodeValue || tn.nodeValue.trim().length < 2 && !/[가-힣A-Za-z0-9]/.test(tn.nodeValue)) continue;
      el0 = tn.parentElement;
      if (!el0 || el0.__rwdFont || el0.closest('#side, .rwdt-view, .rwdt-sheet, script, style, .screen-reader-only, .sr-only')) continue;
      el0.__rwdFont = true; seen.push(el0);
      var fs0 = parseFloat(getComputedStyle(el0).fontSize);
      if (fs0 && fs0 < 12 && el0.offsetWidth) { remember(el0); el0.style.setProperty('font-size', '12px', 'important'); }
    }
    for (k0 = 0; k0 < seen.length; k0++) seen[k0].__rwdFont = false;
    // c) 데스크톱 좌표로 놓여 화면 밖에 있는 떠 있는 버튼(left:1000px 등)은 화면 오른쪽 안으로
    var flo0 = scope.querySelectorAll('div, a, span, button, ul');
    for (k0 = 0; k0 < flo0.length; k0++) {
      el0 = flo0[k0];
      cs0 = getComputedStyle(el0);
      if (cs0.position !== 'fixed' && cs0.position !== 'absolute') continue;
      if (el0.closest('#side, .rwdt-view, .rwdt-sheet, .rwd-x, nav')) continue;
      r0 = el0.getBoundingClientRect();
      if (!r0.width || r0.width > vw0 * 0.6 || r0.left < vw0 - 2) continue; // 화면 밖(오른쪽)으로 완전히 나간 것만
      remember(el0);
      if (cs0.position === 'absolute') {
        // absolute 는 오른쪽으로만 옮기면 배너·제목 위에 겹치므로 글 흐름 안에 오른쪽 정렬로 둔다
        el0.style.setProperty('position', 'static', 'important');
        // 내용 폭만큼만 차지하며 오른쪽에 붙도록(테두리가 줄 전체로 늘어나지 않게)
        el0.style.setProperty('display', 'table', 'important');
        el0.style.setProperty('margin', '6px 0 6px auto', 'important');
        continue;
      }
      el0.style.setProperty('left', 'auto', 'important');
      el0.style.setProperty('right', '12px', 'important');
    }
    // j) 글자 크기보다 줄높이가 작은 글(큰 글씨 + 물려받은 px 줄높이)은 줄바꿈되면 겹치므로 줄높이를 글자에 맞춘다
    var lw = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null), tn, seenL = [];
    while ((tn = lw.nextNode())) {
      el0 = tn.parentElement;
      if (!el0 || seenL.indexOf(el0) >= 0 || !tn.textContent.trim()) continue;
      seenL.push(el0);
      cs0 = getComputedStyle(el0);
      var fsz = parseFloat(cs0.fontSize), lhv = parseFloat(cs0.lineHeight);
      if (fsz > 26 && !el0.closest('#side, .rwdt-view, .rwdt-sheet')) {
        // 데스크톱용 큰 제목(32~40px)은 휴대폰에서 낱말 중간이 끊기므로 24px 로 줄이고 낱말 단위로 감싼다
        remember(el0);
        el0.style.setProperty('font-size', '24px', 'important');
        el0.style.setProperty('word-break', 'keep-all', 'important');
        fsz = 24;
      }
      if (!lhv || fsz < 15 || lhv >= fsz * 1.1) continue;
      remember(el0);
      el0.style.setProperty('line-height', '1.3', 'important');
    }
    // k) 위아래 여백이 큰 inline 버튼(a.nreg 등)은 줄이 바뀌면 윗줄 위에 겹쳐 그려지므로 inline-block 으로 바꾼다
    var ib = scope.querySelectorAll('a, span, label');
    for (k0 = 0; k0 < ib.length; k0++) {
      el0 = ib[k0];
      cs0 = getComputedStyle(el0);
      if (cs0.display !== 'inline' || el0.closest('#side, .rwdt-view, .rwdt-sheet')) continue;
      if (parseFloat(cs0.paddingTop) + parseFloat(cs0.paddingBottom) < 8 && !(parseFloat(cs0.borderTopWidth) && parseFloat(cs0.paddingTop) >= 3)) continue;
      remember(el0);
      el0.style.setProperty('display', 'inline-block', 'important');
      el0.style.setProperty('margin-top', '4px', 'important');
    }
    // k2) 휴대폰 터치 영역 40px (rwd.css 버튼·입력칸과 같은 기준, 2026-12-09)
    //     이미지만 든 링크(이전·다음 달 13×19, 검색·글쓰기 gif 등)와 버튼 모양 글자 링크(a.nreg·a.reg·a.creg 등)가
    //     실제로 40px 보다 작을 때만, 이미지·글자 크기는 두고 누르는 영역만 넓힌다 (배너처럼 큰 이미지 링크는 건드리지 않음)
    var tl = scope.querySelectorAll('a');
    for (k0 = 0; k0 < tl.length; k0++) {
      el0 = tl[k0];
      if (el0.closest('#side, #header, nav, .rwdt-view, .rwdt-sheet, .rwd-main-tabs, .rwd-cal-tabs')) continue;
      if (!el0.hasAttribute('href') && !el0.hasAttribute('onclick')) continue;
      var im0 = el0.children.length === 1 && el0.children[0].tagName === 'IMG' && !el0.textContent.trim() ? el0.children[0] : null;
      cs0 = getComputedStyle(el0);
      if (!im0 && !(cs0.display === 'inline-block' && el0.children.length === 0 &&
          (parseFloat(cs0.borderTopWidth) > 0 || cs0.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs0.paddingTop) >= 5))) continue;
      r0 = (im0 || el0).getBoundingClientRect();
      if (!r0.width || r0.height >= 39.5) continue;
      remember(el0);
      el0.style.setProperty('display', 'inline-flex', 'important');
      el0.style.setProperty('align-items', 'center', 'important');
      el0.style.setProperty('justify-content', 'center', 'important');
      el0.style.setProperty('min-height', '40px', 'important');
      el0.style.setProperty('box-sizing', 'border-box', 'important');
      el0.style.setProperty('vertical-align', 'middle', 'important');
      if (im0) el0.style.setProperty('min-width', '40px', 'important');
    }
    // l)안쪽 여백이 0 인 표 칸은 글자가 옆 칸·화면 끝에 붙으므로 좌우 4px 를 준다
    var pc = scope.querySelectorAll('table.rwd-fit > * > tr > td, table.rwd-fit > * > tr > th, table.rwd-keep > * > tr > td');
    for (k0 = 0; k0 < pc.length; k0++) {
      el0 = pc[k0];
      if (!el0.textContent.trim() || el0.closest('.rwdt-view, .rwdt-sheet, table.rwdt-src, table.rwd-nocard')) continue;
      cs0 = getComputedStyle(el0);
      if (parseFloat(cs0.paddingLeft) > 1 || parseFloat(cs0.paddingRight) > 1) continue;
      remember(el0);
      el0.style.setProperty('padding-left', '4px', 'important');
      el0.style.setProperty('padding-right', '4px', 'important');
    }
    // m) 카드·폼으로 바뀐 칸의 테두리 없는 입력칸은 칸 선이 사라져 입력칸인지 알 수 없으므로 테두리를 그린다
    var bf = scope.querySelectorAll('table.rwd-form input, table.rwd-cards input, table.rwd-form textarea, table.rwd-cards textarea');
    for (k0 = 0; k0 < bf.length; k0++) {
      el0 = bf[k0];
      if (/^(checkbox|radio|hidden|button|submit|image|reset|file)$/i.test(el0.type) || el0.readOnly && el0.tagName === 'INPUT' && !el0.placeholder) continue;
      cs0 = getComputedStyle(el0);
      if (cs0.borderTopStyle !== 'none' && parseFloat(cs0.borderTopWidth) > 0) continue;
      remember(el0);
      el0.style.setProperty('border', '1px solid #c9ced6', 'important');
      el0.style.setProperty('border-radius', '0', 'important');
      el0.style.setProperty('padding-left', '8px', 'important');
      el0.style.setProperty('box-sizing', 'border-box', 'important');
      var cell = el0.closest('td, th');
      if (cell && cell.querySelectorAll('input:not([type=hidden]), select, textarea').length === 1) el0.style.setProperty('width', '100%', 'important');
    }
    // n) 버튼 묶음 칸 | 검색칸 이 나란한 배치용 표 줄은 둘 다 눌리므로 위아래로 쌓는다
    var tr2 = scope.querySelectorAll('tr');
    for (k0 = 0; k0 < tr2.length; k0++) {
      var rw = tr2[k0], cl = rw.cells;
      if (cl.length !== 2 || rw.closest('#side, .rwdt-view, .rwdt-sheet, table.rwd-cards, table.rwd-form, table.rwd-nocard, table.rwd-panels, .rwd-x')) continue;
      var nb0 = cl[0].querySelectorAll('a, button, input[type=button], input[type=submit]').length;
      var nb1 = cl[1].querySelectorAll('a, button, input[type=button], input[type=submit]').length;
      var f0 = cl[0].querySelector('input[type=text], input:not([type]), select'), f1 = cl[1].querySelector('input[type=text], input:not([type]), select');
      if (!((nb0 >= 4 && f1) || (nb1 >= 4 && f0))) continue;
      if (cl[0].querySelector('table') || cl[1].querySelector('table')) continue;
      for (var q0 = 0; q0 < 2; q0++) {
        remember(cl[q0]);
        cl[q0].style.setProperty('display', 'block', 'important');
        cl[q0].style.setProperty('width', 'auto', 'important');
        cl[q0].style.setProperty('padding-bottom', '6px', 'important');
        cl[q0].style.setProperty('text-align', 'left', 'important');
      }
    }
    // o) 요일(일~토) 7칸 달력은 칸이 70px 아래로 줄면 날짜·추가 버튼·일정이 겹치므로 칸당 110px 를 지키고 가로로 민다
    var cals = scope.querySelectorAll('table');
    for (k0 = 0; k0 < cals.length; k0++) {
      var ct = cals[k0];
      if (ct.closest('#side, .rwdt-view, .rwdt-sheet') || /rwd-(cards|form|nocard)/.test(ct.className)) continue;
      var wk = null;
      for (var r9 = 0; r9 < Math.min(ct.rows.length, 3); r9++) {
        var cc = ct.rows[r9].cells;
        if (cc.length === 7 && /^일/.test(cc[0].textContent.trim()) && /^토/.test(cc[6].textContent.trim())) { wk = cc; break; }
      }
      if (!wk || ct.offsetWidth >= 7 * 110) continue;
      // 날짜 숫자만 있는 작은 달력(날짜 고르기)은 제외하고, 칸 안에 일정 글이 든 달력만
      var busy = false;
      for (var r8 = 0; r8 < ct.rows.length && !busy; r8++) for (var c8 = 0; c8 < ct.rows[r8].cells.length; c8++) if (ct.rows[r8].cells[c8].textContent.replace(/\s+/g, '').length > 8) { busy = true; break; }
      if (!busy) continue;
      remember(ct);
      ct.classList.add('rwd-keep');
      ct.style.setProperty('min-width', '770px', 'important');
      ct.style.setProperty('table-layout', 'fixed', 'important');
      // 달력만 따로 가로 스크롤 상자에 넣는다. 상자 폭을 화면 폭(vw)으로 묶어야
      // 바깥 표가 770px 로 늘지 않아 제목·버튼이 오른쪽으로 밀리지 않는다
      var cw = ct.parentElement;
      if (!cw || !cw.classList.contains('rwd-x')) {
        cw = doc.createElement('div');
        cw.className = 'rwd-x rwd-x-hint';
        ct.parentNode.insertBefore(cw, ct);
        cw.appendChild(ct);
      }
      remember(cw);
      cw.style.setProperty('width', 'calc(100vw - 32px)', 'important');
      cw.style.setProperty('max-width', 'calc(100vw - 32px)', 'important');
      // 바깥 스크롤 상자가 그래도 넘치면(칸 여백 등) 넘친 만큼 더 줄인다
      var osc = cw.parentElement;
      while (osc && osc !== document.body) { var oox = getComputedStyle(osc).overflowX; if (oox === 'auto' || oox === 'scroll') break; osc = osc.parentElement; }
      if (osc && osc !== document.body && osc.scrollWidth > osc.clientWidth + 1) {
        var nw = cw.offsetWidth - (osc.scrollWidth - osc.clientWidth) - 2;
        if (nw > 200) { cw.style.setProperty('width', nw + 'px', 'important'); cw.style.setProperty('max-width', nw + 'px', 'important'); }
      }
    }
    // p) 메인 주간 일정표의 종류(연차·납품·회의…)에 색을 붙이기 위한 표시
    var evs = scope.querySelectorAll('tbody.schedule dl > dt');
    for (k0 = 0; k0 < evs.length; k0++) {
      var et = evs[k0].textContent.replace(/\s+/g, '');
      // 일정 내용(링크 title)은 dd 끝에 붙여 보여 주고, 동행자가 있으면 이름 옆에 이어 붙인다
      var edd = evs[k0].nextElementSibling, ea = edd && edd.querySelector('a[title]');
      if (ea && ea.title.trim()) edd.setAttribute('data-purpose', ea.title.trim());
      if (edd && ea && edd.textContent.replace(ea.textContent, '').trim()) edd.classList.add('rwd-with');
      evs[k0].setAttribute('data-ev',/연차|반차|휴가|오전|오후|반반|병가|경조/.test(et) ? 'leave' : /납품|배송/.test(et) ? 'deliver' : /회의|미팅/.test(et) ? 'meet' : /A\/?S|점검|수리/i.test(et) ? 'as' : /교육|세미나/.test(et) ? 'edu' : /정기/.test(et) ? 'regular' : 'etc');
    }
    // q) 메인 "오늘·내일 휴가직원" 칸: 인원 수를 제목에 붙이고, 비어 있으면 '없음' 표시용 클래스
    var mp = scope.querySelectorAll('table#main_tbl.rwd-panels');
    for (k0 = 0; k0 < mp.length; k0++) {
      var hr = mp[k0].rows[0], br = mp[k0].rows[1];
      if (!hr || !br) continue;
      for (var c9 = 0; c9 < hr.cells.length && c9 < br.cells.length; c9++) {
        if (!/휴가/.test(hr.cells[c9].textContent)) continue;
        var ppl = br.cells[c9].querySelectorAll(':scope > div').length;
        hr.cells[c9].setAttribute('data-count', ppl ? ppl + '명' : '');
        hr.cells[c9].classList.add('rwd-leave-h');
        br.cells[c9].classList.add('rwd-leave');
        br.cells[c9].classList.toggle('rwd-empty', !ppl);
      }
    }
    // r) 메인 달력 3개(지난달·이번달·다음달)는 휴대폰에서 세로로 쌓이면 화면 1.5개 길이라
    //    이번 달만 보이고 위의 탭으로 바꿔 본다 (숨김은 768px 이하 CSS 에서만)
    var ctb = scope.querySelectorAll('table#calendar_tbl');
    for (k0 = 0; k0 < ctb.length; k0++) {
      var ctab = ctb[k0], mh = ctab.querySelectorAll('th.cale'), mrow = null;
      if (mh.length < 2) continue;
      for (var r7 = 0; r7 < ctab.rows.length; r7++) if (ctab.rows[r7].parentNode.tagName !== 'THEAD' && ctab.rows[r7].cells.length === mh.length) { mrow = ctab.rows[r7]; break; }
      if (!mrow || (ctab.previousElementSibling && ctab.previousElementSibling.classList.contains('rwd-cal-tabs'))) continue;
      var bar = doc.createElement('div');
      bar.className = 'rwd-cal-tabs';
      bar.setAttribute('role', 'tablist');
      // 오늘 표시(배경색 있는 칸)가 든 달을 기본으로, 없으면 가운데 달
      var pick = Math.floor(mh.length / 2);
      for (var m7 = 0; m7 < mh.length; m7++) {
        var tdy = mrow.cells[m7].querySelector('td[style*="ABFF8E" i]'); // 오늘 칸 색(공휴일 분홍과 구분)
        if (tdy && /^\d+$/.test(tdy.textContent.trim())) { pick = m7; break; }
      }
      (function (ctab, mh, mrow, bar, pick) {
        function show(n) {
          for (var z = 0; z < mh.length; z++) {
            mh[z].classList.toggle('rwd-cal-off', z !== n);
            mrow.cells[z].classList.toggle('rwd-cal-off', z !== n);
            bar.children[z].setAttribute('aria-selected', z === n ? 'true' : 'false');
          }
        }
        for (var z = 0; z < mh.length; z++) {
          var bt = doc.createElement('button');
          bt.type = 'button';
          bt.setAttribute('role', 'tab');
          bt.textContent = mh[z].textContent.replace(/^\d{4}년\s*/, '').replace(/^0/, '');
          bt.onclick = (function (n) { return function () { show(n); }; })(z);
          bar.appendChild(bt);
        }
        ctab.parentNode.insertBefore(bar, ctab);
        show(pick);
      })(ctab, mh, mrow, bar, pick);
    }
    // r2) 메인 주간일정·회의실 예약(tbody.schedule, 월~금 5칸)은 휴대폰에서 다섯 요일이 세로로 길게 이어지므로
    //     위에 월~금 탭을 두고 한 요일만 보인다 (사용자 요청 2026-12-09). 기본은 오늘(원본이 오늘 칸에 #E9FDC2 배경), 주말이면 월요일
    //     숨김은 768px 이하 CSS 에서만 하므로 PC·태블릿은 그대로
    var stb = scope.querySelectorAll('tbody.schedule');
    for (k0 = 0; k0 < stb.length; k0++) {
      var stab = stb[k0].closest('table'), srow = stb[k0].rows[0], shd = stab && stab.tHead && stab.tHead.rows[0];
      if (!stab || !srow || !shd || srow.cells.length < 2 || shd.cells.length !== srow.cells.length) continue;
      if (stab.previousElementSibling && stab.previousElementSibling.classList.contains('rwd-day-tabs')) continue;
      var sbar = doc.createElement('div');
      sbar.className = 'rwd-day-tabs';
      sbar.setAttribute('role', 'tablist');
      var spick = 0;
      for (var d7 = 0; d7 < srow.cells.length; d7++) if (/e9fdc2/i.test(srow.cells[d7].getAttribute('style') || '')) { spick = d7; break; }
      (function (srow, shd, sbar, spick) {
        function show(n) {
          for (var z = 0; z < srow.cells.length; z++) {
            srow.cells[z].classList.toggle('rwd-day-off', z !== n);
            shd.cells[z].classList.toggle('rwd-day-off', z !== n);
            sbar.children[z].setAttribute('aria-selected', z === n ? 'true' : 'false');
            sbar.children[z].tabIndex = z === n ? 0 : -1;
          }
        }
        for (var z = 0; z < srow.cells.length; z++) {
          var hm = shd.cells[z].textContent.replace(/\s+/g, ' ').trim().match(/^(\S)\s*\(?\s*(\d{1,2})\/(\d{1,2})/);
          var cnt = srow.cells[z].querySelectorAll('dl > dt').length;
          var bt = doc.createElement('button');
          bt.type = 'button';
          bt.setAttribute('role', 'tab');
          bt.innerHTML = '<b></b><span></span>';
          bt.firstChild.textContent = hm ? hm[1] : shd.cells[z].textContent.trim().charAt(0);
          bt.lastChild.textContent = hm ? (+hm[2]) + '/' + (+hm[3]) : '';
          if (cnt) bt.setAttribute('data-count', cnt);
          if (z === spick && /e9fdc2/i.test(srow.cells[z].getAttribute('style') || '')) bt.classList.add('rwd-today');
          bt.setAttribute('aria-label', shd.cells[z].textContent.trim() + (cnt ? ' 일정 ' + cnt + '건' : ' 일정 없음'));
          bt.onclick = (function (n) { return function () { show(n); }; })(z);
          bt.onkeydown = function (e) {
            var i = [].indexOf.call(sbar.children, this), m = srow.cells.length;
            var j = e.key === 'ArrowRight' ? (i + 1) % m : e.key === 'ArrowLeft' ? (i + m - 1) % m : -1;
            if (j < 0) return;
            e.preventDefault(); show(j); sbar.children[j].focus();
          };
          sbar.appendChild(bt);
        }
        stab.parentNode.insertBefore(sbar, stab);
        show(spick);
      })(srow, shd, sbar, spick);
    }
    // c2) 주소가 깨진 그림(빈 아이콘으로 보임)은 숨긴다
    var bi = scope.querySelectorAll('img');
    for (k0 = 0; k0 < bi.length; k0++) {
      if (bi[k0].complete && !bi[k0].naturalWidth && bi[k0].getAttribute('src') && !bi[k0].closest('#side')) { remember(bi[k0]); bi[k0].style.setProperty('display', 'none', 'important'); }
    }
    // d) 말줄임(…)으로 잘린 요약 줄은 휴대폰에서 줄바꿈해 다 보여 준다
    var ell = scope.querySelectorAll('div, span, p, td, a');
    for (k0 = 0; k0 < ell.length; k0++) {
      el0 = ell[k0];
      if (el0.children.length > 4 || el0.closest('.rwd-x, #side, .rwdt-view, .rwdt-sheet')) continue;
      cs0 = getComputedStyle(el0);
      if (cs0.textOverflow !== 'ellipsis' || el0.scrollWidth <= el0.clientWidth + 4) continue;
      if (/screen-reader|sr-only|blind/.test(el0.className)) continue;
      remember(el0);
      el0.style.setProperty('white-space', 'normal', 'important');
      el0.style.setProperty('overflow', 'visible', 'important');
    }
    // e) 카드 안 글자 링크의 큰 좌우 안쪽 여백(padding:20px)은 첫 줄을 밀어내므로 없앤다
    var ca = scope.querySelectorAll('table.rwd-cards td a, table.rwd-form td a');
    for (k0 = 0; k0 < ca.length; k0++) {
      cs0 = getComputedStyle(ca[k0]);
      if (cs0.display !== 'inline') continue;
      if ((parseFloat(cs0.paddingLeft) || 0) > 6 || (parseFloat(cs0.paddingRight) || 0) > 6) {
        remember(ca[k0]);
        ca[k0].style.setProperty('padding-left', '0', 'important');
        ca[k0].style.setProperty('padding-right', '0', 'important');
      }
    }
    // i) 카드·폼으로 바꾼 칸의 인라인 폭(style="width:120px !important")은 CSS 로 못 푸므로 직접 푼다
    var wc = scope.querySelectorAll('table.rwd-cards td[style*="width"], table.rwd-cards th[style*="width"], table.rwd-form td[style*="width"], table.rwd-form th[style*="width"]');
    for (k0 = 0; k0 < wc.length; k0++) {
      if (!wc[k0].style.width && !wc[k0].style.minWidth && !wc[k0].style.maxWidth) continue;
      remember(wc[k0]);
      wc[k0].style.setProperty('width', 'auto', 'important');
      wc[k0].style.setProperty('min-width', '0', 'important');
      wc[k0].style.setProperty('max-width', 'none', 'important');
    }
    // h) 카드 이름표가 두 줄이 되어 값보다 높으면 아래 칸과 겹치므로 칸 높이를 이름표에 맞춘다
    var lc = scope.querySelectorAll('table.rwd-cards:not(.rwd-cards-2) td[data-label], table.rwd-cards:not(.rwd-cards-2) th[data-label]');
    for (k0 = 0; k0 < lc.length; k0++) {
      el0 = lc[k0];
      if ((el0.getAttribute('data-label') || '').length < 5) continue;
      var bh = parseFloat(getComputedStyle(el0, '::before').height) || 0;
      if (bh && bh + 10 > el0.clientHeight) { remember(el0); el0.style.setProperty('min-height', Math.ceil(bh + 12) + 'px', 'important'); }
    }
    // g) 버튼·짧은 제목이 flex 줄 등에서 눌려 글자가 세로로 쪼개지면 한 줄로 고정
    var shorts = scope.querySelectorAll('button, a, span, h1, h2, h3, h4, label, li, th');
    for (k0 = 0; k0 < shorts.length; k0++) {
      el0 = shorts[k0];
      if (el0.closest('#side, .rwdt-view, .rwdt-sheet, .rwd-cards, .rwd-form')) continue;
      var st = cellText(el0);
      if (st.length < 3 || st.length > 12 || el0.children.length > 2) continue;
      r0 = el0.getBoundingClientRect();
      if (!r0.width || r0.width >= 80) continue;
      cs0 = getComputedStyle(el0);
      var lh0 = parseFloat(cs0.lineHeight) || parseFloat(cs0.fontSize) * 1.4;
      if (r0.height < lh0 * 2.2) continue;
      remember(el0);
      el0.style.setProperty('white-space', 'nowrap', 'important');
      el0.style.setProperty('flex-shrink', '0', 'important');
      el0.style.setProperty('word-break', 'keep-all', 'important');
    }
    // f) 누르기 작은 글자 링크(높이 28px 미만)는 위아래 여백을 줘서 손가락으로 누르기 쉽게 (줄의 주인공인 링크만)
    var tl = scope.querySelectorAll('a[href], a[onclick], span[onclick], td[onclick] > a');
    for (k0 = 0; k0 < tl.length; k0++) {
      el0 = tl[k0];
      if (el0.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-x, .rwd-nav-btn') || el0.querySelector('img, input, button')) continue;
      cs0 = getComputedStyle(el0);
      if (cs0.display !== 'inline' && cs0.display !== 'inline-block') continue;
      r0 = el0.getBoundingClientRect();
      if (!r0.height || r0.height >= 28) continue;
      var par = el0.parentElement, ptxt = par ? cellText(par).length : 0, mine = cellText(el0).length;
      if (!mine || ptxt > mine + 24) continue; // 문장 속 링크는 그대로
      remember(el0);
      var add = Math.ceil((32 - r0.height) / 2);
      el0.style.setProperty('display', 'inline-block', 'important');
      el0.style.setProperty('padding-top', add + 'px', 'important');
      el0.style.setProperty('padding-bottom', add + 'px', 'important');
      // 같은 크기의 음수 바깥 여백: 누르는 영역만 넓히고 줄 배치는 그대로
      el0.style.setProperty('margin-top', -add + 'px', 'important');
      el0.style.setProperty('margin-bottom', -add + 'px', 'important');
      // 칸의 유일한 내용인 좁은 링크(달력 날짜 등)는 좌우도 칸 폭 안에서 넓힌다 (목표 44px, 배치는 그대로)
      if (par && par.tagName === 'TD' && ptxt === mine && r0.width < 44) {
        var addX = Math.floor((Math.min(44, par.clientWidth - 2) - r0.width) / 2);
        if (addX > 0) {
          el0.style.setProperty('padding-left', addX + 'px', 'important');
          el0.style.setProperty('padding-right', addX + 'px', 'important');
          el0.style.setProperty('margin-left', -addX + 'px', 'important');
          el0.style.setProperty('margin-right', -addX + 'px', 'important');
        }
      }
    }
    // 0) 띄어쓰기 없는 긴 글자 때문에 화면 오른쪽 밖으로 나간 글자 요소는 글자 단위로 줄바꿈
    var vw = root.clientWidth, leaves = scope.querySelectorAll('span, a, b, strong, em, p, li, div, label');
    for (var z = 0; z < leaves.length; z++) {
      var lf = leaves[z];
      if (lf.children.length || !lf.textContent.trim() || lf.closest('.rwd-x, #side, .rwdt-view, .rwdt-sheet')) continue;
      var rc = lf.getBoundingClientRect();
      if (!rc.width || rc.right <= vw + 1) continue;
      remember(lf);
      lf.style.setProperty('overflow-wrap', 'anywhere', 'important');
      lf.style.setProperty('min-width', '0', 'important');
      lf.style.setProperty('max-width', '100%', 'important');
    }
    // 1) 휴대폰 글자 크기(16px)로 커져 값이 잘리는 고정폭 입력칸·선택칸은 내용만큼 넓힌다
    var ctrls = scope.querySelectorAll('input[type="text"], input:not([type]), input[type="date"], select');
    for (var i = 0; i < ctrls.length; i++) {
      var c = ctrls[i];
      if (!c.offsetWidth || c.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      var need = 0;
      if (c.tagName === 'SELECT') {
        var o = c.options[c.selectedIndex];
        if (!o) continue;
        // 선택된 글자 폭 + 화살표 자리
        var probe = doc.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:' + getComputedStyle(c).font;
        probe.textContent = o.text;
        doc.body.appendChild(probe);
        need = probe.offsetWidth + 40;
        doc.body.removeChild(probe);
      } else {
        if (!c.value || c.scrollWidth <= c.clientWidth + 2) continue;
        need = c.scrollWidth + 12;
      }
      if (need <= c.offsetWidth + 1) continue;
      var a = avail(c);
      remember(c);
      c.style.setProperty('width', Math.min(need, a || need) + 'px', 'important');
      c.style.setProperty('min-width', '0', 'important');
    }
    // 2) 퍼센트 폭 float 칸(목록 위 버튼 줄 등)이 너무 좁아 글자가 세로로 쪼개지면 내용 폭으로
    var flo = scope.querySelectorAll('li, div, td > div, span');
    for (var j = 0; j < flo.length; j++) {
      var f = flo[j];
      if (f.closest('#side, .rwdt-view, .rwdt-sheet, #header, .rwd-cards')) continue;
      var sw = f.style && f.style.width;
      if (!sw || sw.indexOf('%') < 0) continue;
      var cs = getComputedStyle(f);
      if (cs.float === 'none' && cs.display.indexOf('inline') < 0) continue;
      if (f.offsetWidth >= 160) continue;
      var kid = f.querySelector('a, button, input, span, img');
      if (!kid) continue;
      // 한 줄에 들어갈 글자가 여러 줄로 쪼개져 있으면 (높이가 줄 높이의 2배 이상)
      var lh = parseFloat(getComputedStyle(kid).lineHeight) || parseFloat(getComputedStyle(kid).fontSize) * 1.3 || 16;
      if (kid.getBoundingClientRect().height < lh * 2.2) continue;
      remember(f);
      f.style.setProperty('width', 'auto', 'important');
      f.style.setProperty('max-width', '100%', 'important');
    }
  }

  /* 휴대폰 표 공통 UI 규칙 (design/MOBILE-TABLES.md "공통 UI 규칙")
     - 가로 스크롤·폭 맞춤으로 남은 목록 표(rwd-lean): 세로선 빼기, 위쪽 정렬, 열 성격별 정렬
       · 숫자 열 → rwd-num (오른쪽 정렬, 고정폭 숫자)  · 상태 값(완료·요청 등) 열 → rwd-mid (가운데)
     - 카드 안 긴 글(80자 넘음) → rwd-clamp (2줄 말줄임, 누르면 펼침)
     매번 표시를 지우고 다시 판단한다 (내용이 바뀌거나 폭이 바뀌어도 맞게) */
  var NUM = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?\s*(%|원|건|개|명|시간|일)?$/;
  // 상태 값으로 보는 짧은 낱말 (분류명·품목명은 글이므로 왼쪽 정렬 그대로)
  var STATE = /^(미?완료|요청|대기|진행중?|승인|반려|취소|종료|접수|처리|미처리|보류|확인|미확인|결재|미결|사용|미사용|있음|없음|작성|미작성|[YNOX○×●◎-])$/i;
  function unpolish() {
    var ms = doc.querySelectorAll('.rwd-lean, .rwd-num, .rwd-mid, .rwd-clamp');
    for (var i = 0; i < ms.length; i++) ms[i].classList.remove('rwd-lean', 'rwd-num', 'rwd-mid', 'rwd-clamp', 'rwd-open');
  }
  function polishTables(scope) {
    unpolish();
    if (window.innerWidth > 768) return;
    var tables = scope.querySelectorAll('table.rwd-fit, .rwd-x > table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.closest('#side, .rwdt-view, .rwdt-sheet, #header') || /rwd-(cards|form|panels|flow|nocard|matrix)/.test(t.className)) continue;
      if (t.querySelector('table, td[rowspan], th[rowspan]')) continue; // 묶음·달력처럼 세로선이 뜻을 가진 표는 그대로
      var rows = t.rows;
      if (rows.length < 3) continue;
      var head = findHead(rows);
      if (!head) continue;
      var n = head.labels.length, isCal = 0;
      for (var h = 0; h < n; h++) if (CAL.test(head.labels[h])) isCal++;
      if (isCal >= 5) continue;
      // 제목 줄과 칸 수가 같은 자료 줄만 열 분석에 쓴다
      var body = [];
      for (var r = head.end + 1; r < rows.length; r++) if (rows[r].cells.length === n) body.push(rows[r]);
      if (body.length < 2) continue;
      t.classList.add('rwd-lean');
      for (var c = 0; c < n; c++) {
        var filled = 0, nums = 0, short = 0, seen = {}, kinds = 0;
        for (var b = 0; b < body.length; b++) {
          var cell = body[b].cells[c], tx = cellText(cell);
          if (!tx || cell.querySelector('input, select, textarea, button')) continue;
          filled++;
          if (NUM.test(tx)) nums++;
          else if (STATE.test(tx)) { short++; if (!seen[tx]) { seen[tx] = 1; kinds++; } }
        }
        if (filled < 2) continue;
        var cls = null;
        // 번호(No) 열은 숫자지만 세는 값이 아니므로 제외
        if (nums / filled >= 0.8 && !/^(no|번호|순번|순서)$/i.test(head.labels[c])) cls = 'rwd-num';
        else if (short / filled >= 0.8 && kinds <= 6) cls = 'rwd-mid';
        if (!cls) continue;
        for (var b2 = 0; b2 < body.length; b2++) body[b2].cells[c].classList.add(cls);
        var hr = rows[head.end];
        if (hr && hr.cells.length === n) hr.cells[c].classList.add(cls);
      }
    }
    var cells = scope.querySelectorAll('table.rwd-cards:not(.rwd-cards-2) > * > tr > td[data-label]');
    for (var k = 0; k < cells.length; k++) {
      var cl = cells[k];
      if (cl.classList.contains('rwd-group') || cl.classList.contains('rwd-section')) continue;
      if (cellText(cl).length <= 80 || cl.querySelector('input, select, textarea, button, table, img, br, p, div, ul')) continue;
      cl.classList.add('rwd-clamp');
    }
  }
  // 말줄임한 칸은 누르면 펼침/접기 (칸 안 링크는 그대로 이동)
  doc.addEventListener('click', function (e) {
    var cl = e.target.closest && e.target.closest('td.rwd-clamp');
    if (!cl || e.target.closest('a, button, input, label')) return;
    cl.classList.toggle('rwd-open');
  });

  /* 외부일정 및 휴가 월 달력(its/schedule.php, table#schedule_tb): 휴대폰(≤768)에서는 7칸 격자 대신 날짜별 세로 목록
     - 칸에 표시만 달고(요일 글자 span 하나만 끼움) 모양은 rwd.css 가 맡는다. >768 은 원래 격자(span 은 CSS 로 숨김)
     - 빈 칸(1일 앞·말일 뒤)은 rwd-sched-pad, 일정 없는 날은 rwd-sched-empty, 오늘은 rwd-sched-today */
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function schedAgenda(scope) {
    var t = scope.querySelector('table#schedule_tb');
    if (!t || !t.tBodies.length) return;
    t.classList.add('rwd-sched', 'rwd-nocard', 'rwd-keep');
    var trs = t.tBodies[0].rows;
    for (var r = 0; r < trs.length; r++) {
      for (var c = 0; c < trs[r].cells.length; c++) {
        var td = trs[r].cells[c];
        if (td.__rwdSched) continue;
        td.__rwdSched = 1;
        var inner = td.querySelector('table'), head = inner && inner.rows[0] && inner.rows[0].cells[0];
        var dateEl = head && head.querySelector('font');
        if (!dateEl || !/\d+\/\d+/.test(dateEl.textContent)) { td.classList.add('rwd-sched-pad'); continue; }
        td.classList.add('rwd-sched-day');
        if (c === 0) td.classList.add('rwd-sched-sun');
        if (c === 6) td.classList.add('rwd-sched-sat');
        head.classList.add('rwd-sched-h');
        var wd = doc.createElement('span');
        wd.className = 'rwd-sched-wd';
        wd.textContent = WD[c] || '';
        dateEl.parentNode.insertBefore(wd, dateEl.nextSibling);
        if (/TODAY/.test(head.textContent)) td.classList.add('rwd-sched-today');
        var n = 0;
        for (var k = 1; k < inner.rows.length; k++) {
          var ec = inner.rows[k].cells[0];
          if (ec && ec.querySelector('img')) { ec.classList.add('rwd-sched-ev'); n++; }
        }
        if (!n) td.classList.add('rwd-sched-empty');
        td.__rwdN = n;
        td.__rwdD = (dateEl.textContent.match(/\d+\/(\d+)/) || [])[1] || '';
      }
    }
    schedCal(t);
  }

  /* 달력 위 작은 월 달력(≤768): 날짜를 누르면 그날 일정만 보인다 → 31일치를 세로로 다 내리지 않아도 된다
     - 오늘이 있으면 오늘, 없으면 일정 있는 첫날을 먼저 고른다. [전체 목록] 은 원래처럼 모든 날짜 목록
     - 표에는 rwd-sched-one(한 날만 보기)·rwd-sched-on(고른 날) 표시만 달고 숨김은 rwd.css 가 맡는다 */
  /* 업무일지 본문(.todaywork-daywork-body, its2/work·newcrm todaywork_read): 휴대폰(≤768)에서 줄 단위 정리
     - 손으로 친 글이 "앞 공백(2·4·6칸)으로 단계 + <br> 줄바꿈" 이라 좁은 화면에서 넘친 줄이 맨 앞으로 떨어진다
     - <br> 사이를 div.rwd-wl 한 줄로 묶고, 앞 공백 수는 --i(들여쓰기)로, 머리 기호(1. 1) (1) - · 가.)는 따로 떼어 내어쓰기
     - 줄 끝 금액(1,000 이상, 쉼표 묶음)은 span.rwd-amt 로 감싸 오른쪽 정렬·줄바꿈 안 함
     - 블록 요소(div·p·표·펼침 상세)가 든 본문(CRM 자동 정리분)은 건드리지 않는다 */
  var WL_MARK = /^(\(\d{1,2}\)|\d{1,2}[.)]|[가-하][.)]|[①-⑳]|[-·•*※▶■□○●])[ \u00a0]*/;
  var WL_AMT = /(-?\d{1,3}(?:,\d{3})+(?:\s*원)?)\s*$/;
  function workLog(scope) {
    if (window.innerWidth > 768) return;
    var bodies = scope.querySelectorAll('.todaywork-daywork-body');
    for (var i = 0; i < bodies.length; i++) {
      var body = bodies[i];
      if (body.__rwdWl) continue;
      body.__rwdWl = 1;
      if (body.querySelector('div, p, table, ul, ol, .dw-act-detail-inline, .dw-etc-detail')) continue;
      if (!body.querySelector('br')) continue;
      var lines = [[]], nodes = Array.prototype.slice.call(body.childNodes);
      nodes.forEach(function (n) {
        if (n.nodeName === 'BR') lines.push([]);
        else lines[lines.length - 1].push(n);
      });
      var frag = doc.createDocumentFragment();
      lines.forEach(function (ns) {
        var div = doc.createElement('div');
        div.className = 'rwd-wl';
        // 앞 공백 → 들여쓰기 단계
        while (ns.length && ns[0].nodeType === 3 && !/[^\s\u00a0]/.test(ns[0].textContent)) {
          div.__lead = (div.__lead || 0) + ns[0].textContent.replace(/[\r\n]/g, '').length;
          ns.shift();
        }
        if (!ns.length) { div.className = 'rwd-wl rwd-wl-gap'; frag.appendChild(div); return; }
        var first = ns[0];
        if (first.nodeType === 3) {
          var lead = first.textContent.replace(/^[\r\n]+/, '').match(/^[ \t\u00a0]*/)[0].length;
          div.__lead = (div.__lead || 0) + lead;
          first.textContent = first.textContent.replace(/^[\r\n]+/, '').slice(lead);
        }
        if (div.__lead) div.style.setProperty('--i', String(Math.min(div.__lead, 16)));
        var txt = doc.createElement('span');
        txt.className = 'rwd-wl-t';
        if (first.nodeType === 3) {
          var m = first.textContent.match(WL_MARK);
          if (m) {
            var mk = doc.createElement('span');
            mk.className = 'rwd-wl-m';
            mk.textContent = m[1];
            div.appendChild(mk);
            first.textContent = first.textContent.slice(m[0].length);
            if (/^\d{1,2}\.$/.test(m[1]) && !div.__lead) div.classList.add('rwd-wl-h');
          }
        }
        ns.forEach(function (n) { txt.appendChild(n); });
        // 구분선 줄(---- ==== ──── 만): 글자 대신 가는 선 하나 (좁은 화면에서 여러 줄로 꺾이던 것)
        if (/^[\s ]*[-=─━_~*.·]{5,}[\s ]*$/.test(txt.textContent)) {
          div.className = 'rwd-wl rwd-wl-rule';
          div.setAttribute('aria-hidden', 'true');
          div.textContent = '';
          frag.appendChild(div);
          return;
        }
        // 줄 끝 금액: 마지막 요소가 금액만 든 span 이면 그대로, 글자 끝이면 떼어 감싼다
        var last = txt.lastChild;
        while (last && last.nodeType === 3 && !/[^\s\u00a0]/.test(last.textContent)) last = last.previousSibling;
        if (last && last.nodeType === 1 && /^\s*-?\d{1,3}(,\d{3})+(\s*원)?\s*$/.test(last.textContent)) {
          last.classList.add('rwd-amt');
        } else if (last && last.nodeType === 3 && !/\)\s*$/.test(last.textContent)) {
          var am = last.textContent.match(WL_AMT);
          if (am && am.index > 0) {
            var sp = doc.createElement('span');
            sp.className = 'rwd-amt';
            sp.textContent = am[1];
            last.textContent = last.textContent.slice(0, am.index).replace(/[ \u00a0]+$/, '');
            last.parentNode.insertBefore(sp, last.nextSibling);
          }
        }
        var amtEl = txt.querySelector('.rwd-amt');
        if (amtEl && amtEl.parentNode === txt) {
          // 금액을 맨 앞으로 옮겨 오른쪽에 띄운다(float) → 첫 줄 오른쪽 끝에 붙고 품목 글은 그 옆·아래로 흐른다
          txt.insertBefore(amtEl, txt.firstChild);
          div.classList.add('rwd-wl-amt');
        } else if (amtEl) {
          amtEl.classList.remove('rwd-amt');
        }
        div.appendChild(txt);
        frag.appendChild(div);
      });
      while (frag.lastChild && frag.lastChild.classList.contains('rwd-wl-gap')) frag.removeChild(frag.lastChild);
      body.textContent = '';
      body.appendChild(frag);
      body.classList.add('rwd-wlog');
    }
  }

  function schedCal(t) {
    if (t.__rwdCal) return;
    t.__rwdCal = 1;
    var cal = doc.createElement('div');
    cal.className = 'rwd-sched-cal';
    var grid = doc.createElement('div');
    grid.className = 'rwd-sched-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', '날짜 고르기');
    WD.forEach(function (w, i) {
      var h = doc.createElement('span');
      h.className = 'rwd-sched-gwd' + (i === 0 ? ' rwd-sched-sun' : i === 6 ? ' rwd-sched-sat' : '');
      h.textContent = w;
      grid.appendChild(h);
    });
    var btns = [], days = [], def = -1, firstEv = -1;
    var trs = t.tBodies[0].rows;
    for (var r = 0; r < trs.length; r++) {
      for (var c = 0; c < trs[r].cells.length && c < 7; c++) {
        var td = trs[r].cells[c];
        if (!td.classList.contains('rwd-sched-day')) {
          var pad = doc.createElement('span');
          pad.className = 'rwd-sched-gpad';
          grid.appendChild(pad);
          continue;
        }
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'rwd-sched-gday' + (c === 0 ? ' rwd-sched-sun' : c === 6 ? ' rwd-sched-sat' : '') +
          (td.classList.contains('rwd-sched-today') ? ' rwd-sched-today' : '');
        b.innerHTML = '<b>' + td.__rwdD + '</b>';
        if (td.__rwdN) b.setAttribute('data-count', td.__rwdN);
        b.setAttribute('aria-label', td.__rwdD + '일 ' + WD[c] + '요일, 일정 ' + (td.__rwdN || 0) + '건');
        b.setAttribute('aria-pressed', 'false');
        (function (i) { b.addEventListener('click', function () { pick(i); }); })(days.length);
        if (td.classList.contains('rwd-sched-today')) def = days.length;
        if (firstEv < 0 && td.__rwdN) firstEv = days.length;
        days.push(td);
        btns.push(b);
        grid.appendChild(b);
      }
    }
    if (!days.length) return;
    var all = doc.createElement('button');
    all.type = 'button';
    all.className = 'rwd-sched-all';
    all.textContent = '전체 목록';
    all.setAttribute('aria-pressed', 'false');
    all.addEventListener('click', function () {
      t.classList.remove('rwd-sched-one');
      days.forEach(function (d) { d.classList.remove('rwd-sched-on'); });
      btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      all.setAttribute('aria-pressed', 'true');
    });
    function pick(i) {
      t.classList.add('rwd-sched-one');
      days.forEach(function (d, k) { d.classList.toggle('rwd-sched-on', k === i); });
      btns.forEach(function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      all.setAttribute('aria-pressed', 'false');
    }
    cal.appendChild(grid);
    cal.appendChild(all);
    t.parentNode.insertBefore(cal, t);
    pick(def >= 0 ? def : firstEv >= 0 ? firstEv : 0);
  }

  /* ---------------- 입력칸 묶음(검색·조회 막대) ---------------- */
  /* 표 없이 select·input·버튼이 &nbsp; 와 글자("기간 :", "~")로 한 줄에 이어진 묶음을 찾아 rwd-filter 를 단다.
     배치는 rwd.css 가 맡는다 (≤1024 줄바꿈·간격, ≤768 2열 격자·버튼 한 줄).
     - 글자 조각은 span 으로 감싼다: 공백(&nbsp;)만 → .rwd-fsp(휴대폰에서 숨김), 기호(~ ∼ - /) → .rwd-fsep, 그 밖 → .rwd-flabel
     - 입력칸~입력칸 기간 쌍은 span.rwd-frange 로 묶어 한 줄에 둔다
     - 감싸기만 하므로 데스크톱 화면·폼 전송은 그대로 (되돌릴 필요 없음) */
  var FILTER_SKIP = '#side, #header, .rwdt-view, .rwdt-sheet, div.sch, table.rwd-form, table.rwd-cards, table.rwd-matrix, table.rwd-panels, table.rwd-sched, li[style*="float"]';
  function isField(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.tagName === 'SELECT') return true;
    if (el.tagName !== 'INPUT') return false;
    return /^(text|search|date|month|number|tel|email|)$/.test(el.getAttribute('type') || '');
  }
  function isChk(el) { return !!el && el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio'); }
  function isBtn(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.tagName === 'BUTTON') return true;
    return el.tagName === 'INPUT' && /^(submit|button|reset|image)$/.test(el.type);
  }
  function filterBars(scope) {
    var ctrls = scope.querySelectorAll('select, input[type="submit"], button');
    var seen = [], i, j, box;
    for (i = 0; i < ctrls.length; i++) {
      box = ctrls[i].parentElement;
      if (!box || box.__rwdFilterSeen) continue;
      box.__rwdFilterSeen = true; seen.push(box);
      if (box.classList.contains('rwd-filter')) continue;
      if (/^(TR|TABLE|TBODY|THEAD|SELECT|LABEL|A)$/.test(box.tagName) || box.closest(FILTER_SKIP)) continue;
      var kids = box.childNodes, nField = 0, nBtn = 0, bad = false, textLen = 0;
      for (j = 0; j < kids.length; j++) {
        var k = kids[j];
        if (k.nodeType === 3) { textLen += k.nodeValue.replace(/[\s ]+/g, '').length; continue; }
        if (k.nodeType !== 1) continue;
        if (k.tagName === 'INPUT' && k.type === 'hidden') continue;
        if (isField(k)) { nField++; continue; }
        if (isBtn(k)) { nBtn++; continue; }
        if (isChk(k)) continue; // 체크박스·라디오는 뒤의 이름표와 한 덩어리(.rwd-fchk)로 묶는다
        if (k.tagName === 'LABEL' && !k.querySelector('table, div, ul, select, textarea, input:not([type="checkbox"]):not([type="radio"])')) { textLen += (k.textContent || '').replace(/[\s\u00a0]+/g, '').length; continue; }
        if (/^(BR|SCRIPT|STYLE|NOSCRIPT|IMG|FONT|SPAN|B|STRONG)$/.test(k.tagName) && !k.querySelector('table, div, ul, input[type="checkbox"], input[type="radio"], textarea')) {
          if (k.tagName !== 'BR' && k.tagName !== 'SCRIPT' && k.tagName !== 'STYLE') textLen += (k.textContent || '').replace(/[\s\u00a0]+/g, '').length;
          continue;
        }
        bad = true; break; // 표·블록·체크박스·여러 줄 입력이 섞인 묶음은 건드리지 않는다
      }
      // 입력칸 2개 이상 + 버튼, 또는 입력칸 3개 이상. 글이 많은 문단(설명문)은 제외
      if (bad || textLen > 60 || !((nField >= 2 && nBtn >= 1) || nField >= 3)) continue;
      // 글자 조각 감싸기
      var nodes = Array.prototype.slice.call(box.childNodes);
      for (j = 0; j < nodes.length; j++) {
        var n = nodes[j];
        if (n.nodeType !== 3 || !n.nodeValue) continue;
        var t = n.nodeValue.replace(/[\s ]+/g, ' ').trim();
        if (!t && !/ /.test(n.nodeValue)) continue; // 보통 공백은 그대로
        var sp = doc.createElement('span');
        sp.className = !t ? 'rwd-fsp' : /^[~∼〜\-–\/]$/.test(t) ? 'rwd-fsep' : 'rwd-flabel';
        box.insertBefore(sp, n); sp.appendChild(n);
      }
      // 체크박스·라디오 + 이름표(label 또는 글자) → span.rwd-fchk, 체크박스를 감싼 label → .rwd-fchk
      var el = box.firstElementChild;
      while (el) {
        var nxt = el.nextElementSibling;
        if (el.tagName === 'LABEL' && el.querySelector('input[type="checkbox"], input[type="radio"]')) el.classList.add('rwd-fchk');
        else if (isChk(el)) {
          var lb = nxt;
          while (lb && lb.className === 'rwd-fsp') lb = lb.nextElementSibling;
          var ck = doc.createElement('span');
          ck.className = 'rwd-fchk';
          box.insertBefore(ck, el); ck.appendChild(el);
          if (lb && (lb.className === 'rwd-flabel' || (lb.tagName === 'LABEL' && !lb.querySelector('input')))) { ck.appendChild(lb); if (lb.className === 'rwd-flabel') lb.className = ''; }
          nxt = ck.nextElementSibling;
        }
        el = nxt;
      }
      // 기간 쌍: 입력칸 + 기호 + 입력칸
      el = box.firstElementChild;
      while (el) {
        var nx = el.nextElementSibling;
        while (nx && nx.className === 'rwd-fsp') nx = nx.nextElementSibling;
        if (isField(el) && nx && nx.className === 'rwd-fsep') {
          var nn = nx.nextElementSibling;
          while (nn && nn.className === 'rwd-fsp') nn = nn.nextElementSibling;
          if (isField(nn)) {
            var rg = doc.createElement('span');
            rg.className = 'rwd-frange';
            box.insertBefore(rg, el);
            rg.appendChild(el); rg.appendChild(nx); rg.appendChild(nn);
            el = rg.nextElementSibling; continue;
          }
        }
        el = el.nextElementSibling;
      }
      // 표 칸(td·th)에 flex 를 주면 칸이 표에서 빠지므로 안쪽을 div 로 감싼다
      if (/^T[DH]$/.test(box.tagName)) {
        var inner = doc.createElement('div');
        while (box.firstChild) inner.appendChild(box.firstChild);
        box.appendChild(inner);
        inner.__rwdFilterSeen = true; seen.push(inner);
        box = inner;
      }
      box.classList.add('rwd-filter');
      // 첫 전송 버튼(조회·검색)을 주 버튼으로 표시 — 직접 배경색을 준 버튼은 그대로
      // 전송(submit) 버튼을 먼저 고르고, 없으면 첫 버튼 ("조건리셋" 같은 일반 버튼이 앞에 있어도 조회가 주 버튼)
      var pri = box.querySelector(':scope > input[type="submit"], :scope > button:not([type]), :scope > button[type="submit"]');
      if (!pri) for (el = box.firstElementChild; el; el = el.nextElementSibling) { if (isBtn(el) && el.type !== 'image') { pri = el; break; } }
      if (pri && !/background/i.test(pri.getAttribute('style') || '')) pri.classList.add('rwd-fprimary');
    }
    for (i = 0; i < seen.length; i++) seen[i].__rwdFilterSeen = false;
  }

  function run() {
    if (busy) return;
    busy = true;
    try {
      if (!isMobile()) { unstackPanels(); unpolish(); restoreAll(); fitDesktop(); return; }
      if (window.innerWidth > 768 && (panelTables.length || cardTables.length || formTables.length || flowTables.length)) unstackPanels();
      var scope = doc.body;
      if (!scope) return;
      // 인라인 !important 로 폭을 고정한 헤더(style="width:1400px !important")는 CSS 로 못 덮으므로 직접 푼다
      var hd = doc.getElementById('header');
      if (hd && hd.offsetWidth > root.clientWidth + 1) { remember(hd); hd.style.setProperty('width', 'auto', 'important'); }
      schedAgenda(scope);
      workLog(scope);
      fitBlocks(scope);
      stackPanels(scope);
      flowChecks(scope);
      matrixify(scope);
      cardify(scope);
      cardAccordion(scope);
      formify(scope);
      rowify(scope);
      filterBars(scope);
      fitTables(scope);
      if (window.innerWidth <= 768) squeezeGuard(scope);
      fitFlex(scope);
      fitWide(scope);
      if (window.innerWidth <= 768) fitControls(scope);
      polishTables(scope);
    } catch (e) {
      if (window.console) console.warn('[rwd]', e);
    } finally {
      busy = false;
      try { stickyHeads(); } catch (e2) { if (window.console) console.warn('[rwd]', e2); }
      try { mainTabs(); } catch (e3) { if (window.console) console.warn('[rwd]', e3); }
    }
  }

  /* 메인 화면(#contents 에 주간일정·회의실·공지사항 제목 그림이 있는 화면): 휴대폰(≤768)에서 섹션을 탭으로 나눠 하나씩 보여 준다
     - 오늘(주요일정·외근·휴가·달력) | 주간일정 | 회의실 | 공지사항, 처음엔 '오늘'
     - #contents 의 직계 자식을 제목 그림(#bbs_img) 기준으로 묶어 data-rwd-tab 을 달고, 숨김은 rwd.css 가 맡는다 (>768 은 원래 화면)
     - 늦게 끼워지는 요소(rwd-tables.js 의 목록 등)도 run 마다 다시 묶는다 */
  var MAIN_TABS = [['today', '오늘'], ['week', '주간일정'], ['room', '회의실'], ['notice', '공지사항']];
  function mainTabs() {
    var c = doc.getElementById('contents');
    if (!c) return;
    var kids = c.children, keyOf = function (el) {
      var im = el.id === 'bbs_img' && el.querySelector('img'), s = im ? im.getAttribute('src') || '' : '';
      return /text_notice2\./.test(s) ? 'week' : /text_notice7\./.test(s) ? 'room' : /text_notice\./.test(s) ? 'notice' : '';
    };
    var found = 0, i, k;
    for (i = 0; i < kids.length; i++) if (keyOf(kids[i])) found++;
    if (found < 3) return;
    var bar = c.querySelector(':scope > .rwd-main-tabs');
    if (!bar) {
      bar = doc.createElement('div');
      bar.className = 'rwd-main-tabs';
      bar.setAttribute('role', 'tablist');
      for (i = 0; i < MAIN_TABS.length; i++) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('data-tab', MAIN_TABS[i][0]);
        b.textContent = MAIN_TABS[i][1];
        bar.appendChild(b);
      }
      bar.addEventListener('click', function (e) {
        var t = e.target.closest('button[data-tab]');
        if (!t) return;
        c.setAttribute('data-rwd-cur', t.getAttribute('data-tab'));
        sync();
        // 아래로 내려가 있었다면 탭 줄 바로 아래(새 섹션의 처음)로 올린다
        var y = c.getBoundingClientRect().top + window.pageYOffset - (parseFloat(bar.style.top) || 0);
        if (window.pageYOffset > y) window.scrollTo(0, y);
        schedule(0);
      });
      c.insertBefore(bar, c.firstChild);
    }
    if (!c.getAttribute('data-rwd-cur')) c.setAttribute('data-rwd-cur', 'today');
    var cur = 'today';
    for (i = 0; i < kids.length; i++) {
      if (kids[i] === bar) continue;
      k = keyOf(kids[i]);
      if (k) cur = k;
      if (kids[i].getAttribute('data-rwd-tab') !== cur) kids[i].setAttribute('data-rwd-tab', cur);
    }
    function sync() {
      var now = c.getAttribute('data-rwd-cur'), bs = bar.children;
      for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-selected', bs[j].getAttribute('data-tab') === now ? 'true' : 'false');
    }
    sync();
    var on = isMobile() && window.innerWidth <= 768;
    c.classList.toggle('rwd-tabbed', on);
    if (on) {
      // 탭 줄은 위에 붙은 #header 바로 아래에 붙이고, 다른 붙는 줄(주간일정 요일 등)은 탭 줄 아래로
      var hd = doc.getElementById('header');
      var top = hd && getComputedStyle(hd).position === 'sticky' ? hd.offsetHeight : 0;
      bar.style.top = top + 'px';
      root.style.setProperty('--rwd-head-top', (top + bar.offsetHeight) + 'px');
    }
  }

  /* 긴 표의 제목 줄(thead)을 스크롤해도 위에 붙여 둔다 (모든 폭)
     - 화면 높이의 1.5배보다 긴 표, thead 가 실제로 보이는 표만 (카드로 바꾼 표는 thead 가 숨겨져 제외)
     - 가로 스크롤 상자 안의 표는 페이지 기준으로 붙지 않으므로 제외
     - 붙는 위치는 모바일·태블릿에서 위에 붙어 있는 #header 바로 아래 */
  function stickyHeads() {
    var hd = doc.getElementById('header');
    var top = 0;
    if (hd && getComputedStyle(hd).position === 'sticky') top = hd.offsetHeight;
    root.style.setProperty('--rwd-head-top', top + 'px');
    var ts = doc.querySelectorAll('table');
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i], th = t.tHead, on = false, card = false, longT = false;
      if (!t.closest('#side, #header, .rwdt-view, .rwdt-sheet') && t.offsetHeight > window.innerHeight * 1.5) {
        longT = true;
        for (var p = t.parentElement; p && p !== doc.body; p = p.parentElement) {
          var cs = getComputedStyle(p);
          if (/auto|scroll|hidden/.test(cs.overflowX + cs.overflowY)) { longT = false; break; }
        }
      }
      if (longT && th && th.rows.length && getComputedStyle(th).display === 'table-header-group') on = true;
      // 카드로 바꾼 표(휴대폰): 제목 줄은 없지만 구분 줄은 상단 메뉴 아래에 붙인다
      if (longT && !on && t.classList.contains('rwd-cards')) card = true;
      t.classList.toggle('rwd-sticky-head', on);
      t.classList.toggle('rwd-sticky-cards', card);
      // 표 전체 폭을 한 칸으로 쓰는 구분 줄("영업본부" 등)은 제목 줄 바로 아래에 붙여, 지금 보는 묶음을 알 수 있게 한 다음 구분 줄이 오면 덮인다
      if (on) t.style.setProperty('--rwd-sec-top', (top + th.offsetHeight) + 'px');
      var ncol = (on || card) ? colCount(t) : 0;
      for (var b = 0; b < t.tBodies.length; b++) {
        var rs = t.tBodies[b].rows;
        for (var r = 0; r < rs.length; r++) {
          var c0 = rs[r].cells, isSec = (on || card) && c0.length === 1 && (c0[0].colSpan || 1) >= ncol && ncol > 1 &&
            cellText(c0[0]).length > 0 && cellText(c0[0]).length <= 30 && !/없습니다|없음|않습니다|합계|소계|총계/.test(cellText(c0[0])) && !c0[0].querySelector('table, input, select, textarea, img');
          if (isSec) { c0[0].classList.add('rwd-sticky-sec'); if (isClear(getComputedStyle(c0[0]).backgroundColor)) c0[0].classList.add('rwd-sticky-sec-bg'); }
          else if (c0.length && c0[0].classList.contains('rwd-sticky-sec')) c0[0].classList.remove('rwd-sticky-sec', 'rwd-sticky-sec-bg');
        }
      }
      // 제목 칸이 투명하면 아래 줄이 비치므로, 줄·thead·표·페이지 배경색을 칸에 채운다 (끌 때 되돌림)
      if (th) {
        var hc = th.querySelectorAll('th, td');
        for (var k = 0; k < hc.length; k++) {
          var cell = hc[k];
          if (!on) { if (cell.hasAttribute('data-rwd-shbg')) { cell.style.removeProperty('background-color'); cell.removeAttribute('data-rwd-shbg'); } continue; }
          if (cell.hasAttribute('data-rwd-shbg') || !isClear(getComputedStyle(cell).backgroundColor)) continue;
          var fill = '#fff';
          for (var a = cell.parentElement; a && a !== root; a = a.parentElement) {
            var bg = getComputedStyle(a).backgroundColor;
            if (!isClear(bg)) { fill = bg; break; }
          }
          cell.style.setProperty('background-color', fill);
          cell.setAttribute('data-rwd-shbg', '');
        }
      }
    }
  }
  function isClear(c) { return !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c); }

  /* 데스크톱·노트북(> 1024px): 배치는 그대로 두고 화면보다 넓은 고정폭 상자·표만 맞춘다
     (카드·세로 배치 같은 모바일 변환은 하지 않는다. 매번 원래대로 되돌린 뒤 다시 맞추므로
      창을 넓히면 원래 폭으로 돌아간다) */
  /* 데스크톱 본문 정리 (표·상자를 꽉 채우는 일은 아래 fillWide 가 한다)
     tidyMain: 본문 바로 아래 상자들의 작은 왼쪽 여백을 없앤다 — 왼쪽 여백은 rwd.css 의 본문 상자 padding 하나로 통일 (fillWide 앞에서)
     fillImages: 본문 폭보다 좁은 큰 배너 그림을 꽉 차게 (원본의 1.35배까지만, fillWide 뒤에서) */
  function tidyMain() { fillMain(true); }
  function fillImages() { fillMain(false); }
  function fillMain(tidy) {
    var mains = doc.querySelectorAll('#contents, #wrap > .rwd-main');
    var BLOCK = /^IMG$/;
    for (var m = 0; m < mains.length; m++) {
      if (!tidy) { fillImgIn(mains[m], BLOCK); continue; }
      // 본문 바로 아래 상자들이 각자 가진 작은 왼쪽 여백(1~40px)은 없앤다 — 왼쪽 여백은 본문 상자의 padding 하나로 통일
      var kids = mains[m].children;
      for (var q = 0; q < kids.length; q++) {
        var kc = getComputedStyle(kids[q]), kml = parseFloat(kc.marginLeft) || 0;
        if (kml < 1 || kml > 40 || kc.position === 'absolute' || kc.position === 'fixed' || kc.float !== 'none') continue;
        if (Math.abs(kml - (parseFloat(kc.marginRight) || 0)) < 1 && kml > 0 && /auto/.test(kids[q].style.margin + kids[q].style.marginLeft)) continue; // 가운데 정렬
        remember(kids[q]);
        kids[q].style.setProperty('margin-left', '0', 'important');
      }
    }
  }
  function fillImgIn(main, BLOCK) {
    {
      var all = main.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (!BLOCK.test(el.tagName) || el.closest('#side, #header, td.rwd-skipfill')) continue;
        var w = el.offsetWidth;
        if (w < 900) continue;
        if (el.tagName === 'IMG' && (!el.naturalWidth || el.naturalWidth * 1.35 <= w + 20)) continue;
        var par = el.parentElement;
        // 그림이 a·span 같은 줄 안 요소에 들어 있으면 그 바깥 블록을 기준으로 잰다
        while (par && el.tagName === 'IMG' && /inline/.test(getComputedStyle(par).display)) par = par.parentElement;
        if (!par) continue;
        // 여러 칸짜리 줄의 칸 안 상자는 건너뛴다(칸 폭 계산이 꼬이지 않게). 한 칸짜리 줄(배치용 표)은 허용
        if (/^(TD|TH)$/.test(par.tagName) && par.parentElement && par.parentElement.cells.length > 1) continue;
        var pcs = getComputedStyle(par);
        var inner = par.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
        var cs = getComputedStyle(el);
        if (cs.position === 'absolute' || cs.position === 'fixed' || cs.float !== 'none' || /inline/.test(cs.display) && el.tagName !== 'IMG') continue;
        var ml = parseFloat(cs.marginLeft) || 0, mr = parseFloat(cs.marginRight) || 0;
        // 가운데 정렬(margin:auto)은 여백이 아니라 남는 자리이므로 0 으로 본다
        if (Math.abs(ml - mr) < 1 && Math.abs(ml + mr + w - inner) < 2) ml = mr = 0;
        var mg = ml + mr;
        if (w + mg >= inner - 20) continue;
        // 1.35배로도 꽉 차지 않는 그림은 어중간하게 키우지 않고 원래대로 둔다
        if (el.tagName === 'IMG' && el.naturalWidth * 1.35 < inner - mg - 20) continue;
        if (el.classList.contains('rwd-banner')) continue; // 배너는 rwd.css 가 맞춤
        remember(el);
        el.style.setProperty('width', mg ? 'calc(100% - ' + Math.round(mg) + 'px)' : '100%', 'important');
        el.style.setProperty('max-width', '100%', 'important');
        // 그림은 원본의 1.35배까지만 키운다(배너는 꽉 차게, 작은 그림이 크게 흐려지지 않게)
        if (el.tagName === 'IMG') { el.style.setProperty('height', 'auto', 'important'); if (el.naturalWidth) el.style.setProperty('max-width', 'min(100%, ' + Math.round(el.naturalWidth * 1.35) + 'px)', 'important'); }
      }
    }
  }

  function fitDesktop() {
    var scope = doc.body;
    // 문서 전체는 안 넘쳐도 overflow:hidden 상자(iframe 본문 등) 안에서 잘리는 경우가 있어 항상 점검한다
    // (각 함수는 자리보다 넓은 요소만 고친다)
    if (!scope) return;
    // rwd-fit(고정 칸 너비 풀기)은 지난번 폭 기준이므로 떼고 다시 판단한다 (창을 넓히면 원래 칸 너비로)
    var fitted = scope.querySelectorAll('table.rwd-fit');
    for (var i = 0; i < fitted.length; i++) fitted[i].classList.remove('rwd-fit');
    var hd = doc.getElementById('header');
    if (hd && hd.offsetWidth > root.clientWidth + 1) { remember(hd); hd.style.setProperty('width', 'auto', 'important'); }
    wrapMain();
    tidyMain();
    fillWide();
    fillImages();
    fitBlocks(scope);
    fitTables(scope);
    unsqueezeCols(scope);
    fitFlex(scope);
    fitWide(scope);
    fitStrays(scope);
    markShortCells(scope);
  }

  /* 맞춘 표의 짧은 본문 칸(이름·팀명 등 12자 이하)은 낱말 단위로만 줄바꿈 (CSS td.rwd-kw) */
  function markShortCells(scope) {
    var old = scope.querySelectorAll('td.rwd-kw');
    for (var o = 0; o < old.length; o++) old[o].classList.remove('rwd-kw');
    var tables = scope.querySelectorAll('table.rwd-fit');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var box = t.parentElement, before = t.offsetWidth, room = box ? box.clientWidth : before;
      var cells = t.querySelectorAll(':scope > * > tr > td'), marked = [];
      for (var c = 0; c < cells.length; c++) {
        var tx = cellText(cells[c]);
        if (tx.length && tx.length <= 12 && !cells[c].querySelector('table')) { cells[c].classList.add('rwd-kw'); marked.push(cells[c]); }
      }
      // 낱말을 안 쪼개서 표가 자리보다 넓어지면 이 표는 원래대로 (글자 단위 줄바꿈 허용)
      if (marked.length && t.offsetWidth > Math.max(before, room) + 1) {
        for (var m = 0; m < marked.length; m++) marked[m].classList.remove('rwd-kw');
      }
    }
  }


  /* 넓은 화면에서 본문 표·상자를 본문 폭에 꽉 차게 (사용자 요청 2026-12-08)
     원래 1150px·1500px 처럼 고정해 둬서 큰 화면에서는 오른쪽이 비었다.
     대상: 본문(#contents*·.rwd-main) 안, 표 칸 밖의 표·상자 중 폭이 700px 이상이고 자리의 60% 이상인 것
     (작은 입력 상자·팝업형 표는 그대로). 옆에 나란히 놓인 상자가 있거나 absolute 로 놓인 상자는 건드리지 않는다 */
  function fillWide() {
    var areas = doc.querySelectorAll('[id^="contents"], #wrap > .rwd-main');
    // 본문 상자 자체에 고정 폭(style="width:1370px !important" 등)이 있으면 풀어서 메뉴 옆 남은 폭을 쓰게 한다 (max-width 제한은 그대로)
    for (var z = 0; z < areas.length; z++) {
      var ar = areas[z];
      if (!/(^|;)s*widths*:/i.test(ar.getAttribute('style') || '')) continue;
      if (getComputedStyle(ar).float !== 'none' || ar.closest('td, th')) continue;
      remember(ar);
      ar.style.setProperty('width', 'auto', 'important');
    }
    for (var a = 0; a < areas.length; a++) {
      if (areas[a].parentElement && areas[a].parentElement.closest('[id^="contents"], .rwd-main')) continue;
      var els = areas[a].querySelectorAll('table, div, form, center');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.closest('td, th, #side, #header, .rwd-x, .rwdt-view, .rwdt-sheet')) continue;
        var cs = getComputedStyle(el);
        if (cs.position === 'absolute' || cs.position === 'fixed') continue; // float 는 옆 상자 검사로 거른다
        if (cs.display !== 'block' && cs.display !== 'table' && cs.display !== 'flow-root') continue;
        var p = el.parentElement, pd = p ? getComputedStyle(p).display : '';
        if (pd.indexOf('flex') >= 0 || pd.indexOf('grid') >= 0 || pd.indexOf('table') === 0 && pd !== 'table' ) continue;
        var room = avail(el), w = el.getBoundingClientRect().width;
        var ml = parseFloat(cs.marginLeft) || 0, mr = parseFloat(cs.marginRight) || 0;
        if (cs.marginLeft === 'auto' || cs.marginRight === 'auto') ml = mr = 0;
        var target = room - ml - mr;
        if (w < 700 || w < room * 0.6 || w >= target - 2) continue;
        // 옆에 다른 상자가 나란히 있으면(같은 높이에 걸침) 그대로 둔다
        var r = el.getBoundingClientRect(), side = false;
        for (var k = 0; p && k < p.children.length && !side; k++) {
          var sb = p.children[k];
          if (sb === el) continue;
          var sr = sb.getBoundingClientRect();
          if (sr.width && sr.height && sr.top < r.bottom - 1 && sr.bottom > r.top + 1) side = true;
        }
        if (side) continue;
        remember(el);
        if (cs.marginLeft === 'auto' || cs.marginRight === 'auto') { el.style.setProperty('margin-left', '0', 'important'); el.style.setProperty('margin-right', '0', 'important'); }
        el.style.setProperty('width', Math.floor(target) + 'px', 'important');
        el.style.setProperty('max-width', '100%', 'important');
      }
    }
  }

  /* 본문 상자(#contents) 없이 왼쪽 메뉴(#side) 다음에 표가 바로 놓인 화면 (sales/view·schedule 등 11쪽)
     원래는 #wrap 2100px 이라 넓은 표가 메뉴 옆에 들어갔지만, 폭을 풀면 자리가 모자라 메뉴 아래로 떨어진다.
     → 메뉴 다음 내용을 본문 상자(.rwd-main, flow-root)로 묶어 메뉴 옆 남은 폭을 쓰게 하고,
       메뉴 자리를 비우려고 준 큰 왼쪽 여백(margin-left:155px 등)은 메뉴 폭만큼 줄인다 */
  function wrapMain() {
    var wrap = doc.getElementById('wrap'), side = doc.getElementById('side');
    if (!wrap || !side || side.parentElement !== wrap) return;
    var main = wrap.querySelector(':scope > .rwd-main');
    if (!main) {
      if (wrap.querySelector('[id^="contents"]')) return;
      main = doc.createElement('div');
      main.className = 'rwd-main';
      while (side.nextSibling) main.appendChild(side.nextSibling);
      wrap.appendChild(main);
    }
    var sideW = side.getBoundingClientRect().right - wrap.getBoundingClientRect().left;
    if (sideW < 60) return;
    var mainLeft = main.getBoundingClientRect().left;
    // 본문 상자 안 위쪽 세 단계까지: 메뉴 폭만큼 들여 쓴 요소는 그만큼 당긴다 (표 칸 안은 보지 않는다)
    var els = main.querySelectorAll(':scope > *, :scope > * > *, :scope > * > * > *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('td, th')) continue;
      var cs = getComputedStyle(el);
      if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display.indexOf('inline') === 0 && cs.display !== 'inline-block') continue;
      var ml = parseFloat(cs.marginLeft) || 0;
      if (ml < sideW - 20) continue;
      if (el.getBoundingClientRect().left - mainLeft < sideW - 20) continue; // 이미 다른 요소가 당겨 줌
      remember(el);
      el.style.setProperty('margin-left', Math.max(0, Math.round(ml - sideW)) + 'px', 'important');
    }
  }

  /* 화면 밖으로 삐져나온 낱개 요소
     - 칸보다 넓은 그림(table-layout:fixed 표의 칸 등) → 칸 폭에 맞춤
     - left:1270px 처럼 절대 위치로 놓아 화면 밖에 있는 작은 버튼 → 오른쪽 끝에 붙임 */
  function fitStrays(scope) {
    var vw = root.clientWidth, imgs = scope.getElementsByTagName('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i], cell = im.closest('td, th');
      if (!cell || im.classList.contains('rwd-banner') || im.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      if (im.offsetWidth <= cell.clientWidth + 1) continue;
      remember(im);
      im.style.setProperty('max-width', '100%', 'important');
      im.style.setProperty('height', 'auto', 'important');
    }
    var els = scope.querySelectorAll('div, a, span, button, input, img, ul, p, table');
    for (var j = 0; j < els.length; j++) {
      var el = els[j];
      if (el.closest('#side, .rwdt-view, .rwdt-sheet, .rwd-x, .rwd-nav-btn')) continue;
      var r = el.getBoundingClientRect();
      if (!r.width || r.right <= vw + 1 || r.width > vw / 2) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'absolute') continue;
      var op = el.offsetParent, opr = op ? op.getBoundingClientRect() : null;
      if (opr && opr.right > vw + 1) continue; // 기준 상자부터 넘치면 그쪽을 먼저 맞춰야 한다
      remember(el);
      el.style.setProperty('left', 'auto', 'important');
      el.style.setProperty('right', '8px', 'important');
    }
  }

  /* 고정 칸 너비 합이 자리보다 커서 "남는 폭" 칸이 한 글자씩 꺾이는 표 (예: 칸 합 1180px + 나머지 칸)
     → 고정 칸 너비를 풀어 내용에 따라 다시 나눈다 */
  function unsqueezeCols(scope) {
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.classList.contains('rwd-fit') || t.closest('#side, .rwdt-view, .rwdt-sheet, #header')) continue;
      if (t.querySelector('table')) continue; // 틀 표는 건너뛰고 안쪽 표를 본다
      if (!t.querySelector('col[width], th[width], td[width]')) continue;
      var squeezed = 0, rows = t.rows;
      for (var r = 0; r < Math.min(rows.length, 30) && squeezed < 2; r++) {
        for (var c = 0; c < rows[r].cells.length; c++) {
          var cel = rows[r].cells[c], txt = cellText(cel);
          if (txt.length < 2 || cel.querySelector('table, img, input, select, textarea')) continue;
          var cs = getComputedStyle(cel), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
          var cw = cel.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
          if (cw < 48 && cel.clientHeight > lh * 2.4 + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)) squeezed++;
        }
      }
      if (squeezed >= 2) t.classList.add('rwd-fit');
    }
  }

  var timer = null;
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(run, ms == null ? 120 : ms);
  }

  /* 페이지 제목 배너(실제 폭 900px 이상)에 img.rwd-banner 를 붙인다 → 휴대폰에서 제목이 있는 왼쪽만 크게 (rwd.css)
     감싸는 칸의 class="page-banner" 는 PHP 에 넣었다(2026-12-09). 아직 운영에 올리기 전 화면을 위해 없으면 여기서도 붙인다.
     500~700px 짜리 옛 제목 띠는 늘리면 깨지므로 제외 */
  var BANNER_SRC = /\/image\/title\/|(^|\/)img\/[^\/]*(title|head)[^\/]*\.(jpe?g|png|gif|avif|webp)/i;
  function markBanners() {
    var all = doc.getElementsByTagName('img'), imgs = [];
    for (var k = 0; k < all.length; k++) if (BANNER_SRC.test(all[k].getAttribute('src') || '')) imgs.push(all[k]);
    for (var i = 0; i < imgs.length; i++) (function (im) {
      var mark = function () {
        if (im.naturalWidth < 900 || im.classList.contains('rwd-banner')) return;
        im.classList.add('rwd-banner');
        // 이미지가 늦게 들어와 다른 맞춤 함수가 먼저 넣은 인라인 높이·폭이 있으면 걷어낸다 (rwd.css 가 맡음)
        if (/height:\s*auto\s*!important/i.test(im.getAttribute('style') || '')) { im.style.removeProperty('height'); im.style.removeProperty('max-width'); }
        var p = im.parentElement;
        while (p && /^(A|FONT|CENTER|B|STRONG)$/.test(p.tagName)) p = p.parentElement;
        if (p && p !== doc.body && p.id !== 'contents') p.classList.add('page-banner');
      };
      if (im.complete) mark(); else im.addEventListener('load', mark);
    })(imgs[i]);
  }

  /* 서랍 프로필(사진 · 이름 · 시간): 이름 링크 안 앞뒤 &nbsp; 를 걷어 휴대폰에서 사진·시간과 줄이 맞게 한다 (2026-12-09)
     PC 는 가운데 정렬이라 양쪽을 같이 걷으면 보이는 위치가 그대로다. 시간 칸에는 rwd.css 가 꾸밀 class 를 붙인다 */
  function markProfile() {
    var dd = doc.getElementById('name_id');
    if (!dd || dd.__rwdProfile) return;
    dd.__rwdProfile = true;
    var a = dd.querySelector('a');
    if (a) for (var n = a.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '');
    var kids = dd.children;
    for (var k = 0; k < kids.length; k++) {
      if (kids[k].tagName === 'SPAN' && /^\s*\d{1,2}:\d{2}\s*$/.test(kids[k].textContent)) kids[k].classList.add('rwd-profile-time');
    }
  }

  /* ---------------- 터치 기기에서 호버 끄기 (2026-12-09) ----------------
     손가락으로 누르면 :hover·onmouseover 가 켜진 채 남아 줄 배경·버튼 색이 바뀐 채로 보인다.
     화면 폭이 아니라 "호버가 안 되는 기기"((hover: none))로 판단한다 — 좁힌 PC 창은 마우스가 있고, 태블릿 가로(>1024)는 터치다.
     원본 CSS 2천여 곳·PHP <style> 1500여 파일을 고칠 수 없으므로, 읽힌 스타일시트의 :hover 규칙을 @media (hover: hover) 안으로 옮긴다. */
  var hoverMq = window.matchMedia ? window.matchMedia('(hover: none)') : null;
  function splitSel(s) {
    // 괄호 안(:is(a, b))의 쉼표는 나누지 않는다
    var out = [], depth = 0, cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '(') depth++; else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function moveHoverRules(list) {
    for (var i = 0; i < list.cssRules.length; i++) {
      var r = list.cssRules[i];
      // 묶음 규칙(@media·@supports)만 안으로 — 최신 브라우저는 CSS 중첩 때문에 일반 규칙(type 1)에도 cssRules·insertRule 이 있다
      if (r.type !== 1 && r.cssRules && r.insertRule && !(r.media && /hover:\s*hover/.test(r.media.mediaText))) { moveHoverRules(r); continue; }
      if (r.type !== 1 || !/:hover/.test(r.selectorText)) continue;
      var sels = splitSel(r.selectorText), hov = [], rest = [];
      for (var k = 0; k < sels.length; k++) (/:hover/.test(sels[k]) ? hov : rest).push(sels[k]);
      try {
        if (!rest.length) {
          var txt = r.cssText;
          list.deleteRule(i);
          list.insertRule('@media (hover: hover) {' + txt + '}', i);
        } else {
          // "a:hover, a.on { … }" → a.on 은 그대로 두고 a:hover 만 옮긴다
          var body = r.style.cssText;
          r.selectorText = rest.join(', ');
          list.insertRule('@media (hover: hover) {' + hov.join(', ') + ' {' + body + '}}', i + 1);
          i++;
        }
      } catch (e) { /* 브라우저가 못 읽는 선택자는 그대로 둔다 */ }
    }
  }
  // 줄 배경색·이미지를 바꾸는 인라인 호버 (원본 PHP 약 170곳: this.style.background=…, changeTrColor, highlightRow, this.src=…)
  var INLINE_HOVER = /style\.background(Color)?\s*=|changeTrColor|highlightRow|this\.src\s*=/i;
  function noHover(force) {
    if (force !== true && (!hoverMq || !hoverMq.matches)) return;
    var sheets = doc.styleSheets;
    for (var i = 0; i < sheets.length; i++) {
      var sh = sheets[i];
      if (sh.__rwdNoHover) continue;
      try { if (!sh.cssRules) continue; } catch (e) { continue; } // 다른 도메인 CSS 는 읽을 수 없다
      sh.__rwdNoHover = true;
      moveHoverRules(sh);
    }
    var els = doc.querySelectorAll('[onmouseover], [onmouseout]');
    for (var j = 0; j < els.length; j++) {
      var el = els[j];
      if (INLINE_HOVER.test(el.getAttribute('onmouseover') || '') || INLINE_HOVER.test(el.getAttribute('onmouseout') || '')) {
        el.removeAttribute('onmouseover');
        el.removeAttribute('onmouseout');
      }
    }
  }

  function init() {
    noHover();
    markPlain();
    markBanners();
    markProfile();
    setupNav();
    run();
    // 이미지·글꼴이 늦게 들어와 폭이 바뀌는 경우
    window.addEventListener('load', function () { noHover(); schedule(0); setTimeout(run, 600); });
    // 창 크기 변경이 끝난 뒤 한 번 더 (변경 중간 폭으로 판단한 결과를 바로잡는다)
    var settle = null;
    window.addEventListener('resize', function () { schedule(150); clearTimeout(settle); settle = setTimeout(run, 700); });
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { schedule(0); });
    // AJAX 로 내용이 바뀌는 화면(달력·목록)
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        if (busy) return;
        for (var i = 0; i < list.length; i++) {
          if (list[i].addedNodes.length) { noHover(); schedule(200); return; }
        }
      }).observe(doc.body, { childList: true, subtree: true });
    }
  }

  // 점검용 (콘솔에서 window.__gwRwdApi.run() 으로 다시 맞추기)
  window.__gwRwdApi = { run: run, noHover: noHover, cardify: cardify, formify: formify, stackPanels: stackPanels };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
