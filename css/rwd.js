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
    var onChange = function () { if (!isMobile()) set(false); };
    if (mq && mq.addEventListener) mq.addEventListener('change', onChange);
    else window.addEventListener('resize', onChange);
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

  function fitBlocks(scope) {
    var els = scope.getElementsByTagName('*');
    // 위에서 아래로: 부모가 먼저 줄어야 자식 폭 계산이 맞다
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (SKIP.test(el.tagName)) continue;
      if (el.closest('#side, .rwd-x, .rwd-nav-btn, #header, td, th')) continue;
      var w = el.offsetWidth;
      if (!w) continue;
      var a = avail(el);
      if (w <= a + 1) {
        // 폭은 맞지만 좌우 여백까지 더하면 넘치는 블록 (width:100% + margin 등)
        if (w + 20 <= a) continue;
        var c0 = getComputedStyle(el);
        if (c0.position === 'absolute' || c0.position === 'fixed' || c0.display.indexOf('inline') === 0) continue;
        var m0 = Math.max(parseFloat(c0.marginLeft) || 0, 0) + Math.max(parseFloat(c0.marginRight) || 0, 0);
        if (m0 > 0 && w + m0 > a + 1) {
          remember(el);
          el.style.setProperty('margin-left', '0', 'important');
          el.style.setProperty('margin-right', '0', 'important');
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
      if (t.classList.contains('rwd-panels') || t.closest('#side, #header')) continue;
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
      if (/rwd-(cards|panels|form|nocard)/.test(t.className) || t.closest('#side, #header')) continue;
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
            if (cellText(cs[c]).length <= 12 && !cs[c].querySelector('input, select, textarea, table')) continue;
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
      if (c0.length === 1 && (c0[0].colSpan || 1) === 1) continue; // 위의 한 칸짜리 제목 줄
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

  function cardify(scope) {
    if (window.innerWidth > 768) return;
    var tables = scope.getElementsByTagName('table');
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.classList.contains('rwd-cards') || t.classList.contains('rwd-panels') || t.classList.contains('rwd-nocard')) continue;
      if (t.closest('#side, #header, .rwd-cards')) continue;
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
      var ok = true, bodyRows = 0, carry = [], colOf = [], odd = 0;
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
        colOf.push(place);
        bodyRows++;
      }
      if (!ok || !bodyRows || odd > Math.max(2, bodyRows * 0.25)) continue;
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
        if (!place2) { for (var e0 = 0; e0 < cells.length; e0++) cells[e0].setAttribute('data-label', ''); cells[0].classList.add('rwd-section'); continue; }
        for (var e = 0; e < cells.length; e++) {
          cells[e].setAttribute('data-label', labels[place2[e]] || '');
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
      if (/rwd-(cards|form|panels|flow)/.test(t.className) || t.closest('#side, #header, .rwd-x, .rwd-cards, .rwd-form')) continue;
      if (t.querySelector('table')) continue; // 안쪽 표가 있는 틀 표는 건너뛰고 안쪽 표를 본다
      var squeezed = 0, rows = t.rows;
      for (var r = 0; r < Math.min(rows.length, 30) && squeezed < 2; r++) {
        for (var c = 0; c < rows[r].cells.length; c++) {
          var cel = rows[r].cells[c], txt = cellText(cel);
          if (txt.length < 4 || cel.querySelector('table')) continue;
          var cs = getComputedStyle(cel), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
          var cw = cel.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
          if (cw < 56 && cel.clientHeight > lh * 2.6) squeezed++;
        }
      }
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

  function fitTables(scope) {
    var tables = Array.prototype.slice.call(scope.getElementsByTagName('table'));
    // 1) 안쪽 표부터: 칸보다 넓은 고정폭 표는 100% 로
    for (var i = tables.length - 1; i >= 0; i--) {
      var t = tables[i];
      if (t.closest('#side, #header') || t.classList.contains('rwd-keep')) continue; // 가로 스크롤로 되돌린 표는 다시 줄이지 않는다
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
      if (ty.closest('#side, #header, .rwd-x')) continue;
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
      if (tu.closest('#side, #header, .rwd-x')) continue;
      var au = viewAvail(tu);
      if (!au || tu.offsetWidth <= au + 1) continue;
      var fields = tu.querySelectorAll('textarea, select, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="image"])');
      for (var fu = 0; fu < fields.length; fu++) {
        var fd = fields[fu];
        if (fd.offsetWidth < Math.min(240, au * 0.6)) continue;
        remember(fd);
        fd.style.setProperty('width', '100%', 'important');
        fd.style.setProperty('min-width', '0', 'important');
      }
      if (tu.offsetWidth <= au + 1) continue;
      // 고정폭 상자(span width:430px, div 고정폭), 큰 그림, 줄바꿈 금지 글자도 칸 폭에 맞춘다
      var boxes = tu.querySelectorAll('div, span, p, font, pre, img, ul, form, label');
      for (var bu = 0; bu < boxes.length; bu++) {
        var bx = boxes[bu];
        if (bx.querySelector('table') || bx.closest('table') !== tu) continue;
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
      if (tb.closest('#side, #header, .rwd-x')) continue;
      if (tb.parentElement && tb.parentElement.closest('table')) continue;
      var av = avail(tb);
      if (!av || tb.offsetWidth <= av + 1) continue;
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
      if (el.closest('#side, #header, .rwd-x, td, th')) continue;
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
      if (el.children.length < 2 || el.closest('#side, .rwd-x, .rwd-nav-btn')) continue;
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
      if (/rwd-(cards|panels|form|flow)/.test(t.className) || t.closest('#side, #header')) continue;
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
      if (/^(checkbox|radio|button|submit|image|reset|file|hidden)$/.test(el0.type) || el0.closest('#side')) continue;
      if (parseFloat(getComputedStyle(el0).fontSize) < 16) { remember(el0); el0.style.setProperty('font-size', '16px', 'important'); }
    }
    // b) 12px 미만 글자는 12px 로 (읽기 어려움)
    var tw = doc.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false), tn, seen = [];
    while ((tn = tw.nextNode())) {
      if (!tn.nodeValue || tn.nodeValue.trim().length < 2) continue;
      el0 = tn.parentElement;
      if (!el0 || el0.__rwdFont || el0.closest('#side, script, style, .screen-reader-only, .sr-only')) continue;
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
      if (el0.closest('#side, .rwd-x, nav')) continue;
      r0 = el0.getBoundingClientRect();
      if (!r0.width || r0.width > vw0 * 0.6 || r0.left < vw0 - 2) continue; // 화면 밖(오른쪽)으로 완전히 나간 것만
      remember(el0);
      el0.style.setProperty('left', 'auto', 'important');
      el0.style.setProperty('right', '12px', 'important');
    }
    // d) 말줄임(…)으로 잘린 요약 줄은 휴대폰에서 줄바꿈해 다 보여 준다
    var ell = scope.querySelectorAll('div, span, p, td, a');
    for (k0 = 0; k0 < ell.length; k0++) {
      el0 = ell[k0];
      if (el0.children.length > 4 || el0.closest('.rwd-x, #side')) continue;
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
    // f) 누르기 작은 글자 링크(높이 28px 미만)는 위아래 여백을 줘서 손가락으로 누르기 쉽게 (줄의 주인공인 링크만)
    var tl = scope.querySelectorAll('a[href], a[onclick], span[onclick], td[onclick] > a');
    for (k0 = 0; k0 < tl.length; k0++) {
      el0 = tl[k0];
      if (el0.closest('#side, #header, .rwd-x, .rwd-nav-btn') || el0.querySelector('img, input, button')) continue;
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
    }
    // 0) 띄어쓰기 없는 긴 글자 때문에 화면 오른쪽 밖으로 나간 글자 요소는 글자 단위로 줄바꿈
    var vw = root.clientWidth, leaves = scope.querySelectorAll('span, a, b, strong, em, p, li, div, label');
    for (var z = 0; z < leaves.length; z++) {
      var lf = leaves[z];
      if (lf.children.length || !lf.textContent.trim() || lf.closest('.rwd-x, #side')) continue;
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
      if (!c.offsetWidth || c.closest('#side, #header')) continue;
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
      if (f.closest('#side, #header, .rwd-cards')) continue;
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

  function run() {
    if (busy) return;
    busy = true;
    try {
      if (!isMobile()) { unstackPanels(); restoreAll(); fitDesktop(); return; }
      if (window.innerWidth > 768 && (panelTables.length || cardTables.length || formTables.length || flowTables.length)) unstackPanels();
      var scope = doc.body;
      if (!scope) return;
      // 인라인 !important 로 폭을 고정한 헤더(style="width:1400px !important")는 CSS 로 못 덮으므로 직접 푼다
      var hd = doc.getElementById('header');
      if (hd && hd.offsetWidth > root.clientWidth + 1) { remember(hd); hd.style.setProperty('width', 'auto', 'important'); }
      fitBlocks(scope);
      stackPanels(scope);
      flowChecks(scope);
      cardify(scope);
      formify(scope);
      fitTables(scope);
      if (window.innerWidth <= 768) squeezeGuard(scope);
      fitFlex(scope);
      fitWide(scope);
      if (window.innerWidth <= 768) fitControls(scope);
    } catch (e) {
      if (window.console) console.warn('[rwd]', e);
    } finally {
      busy = false;
    }
  }

  /* 데스크톱·노트북(> 1024px): 배치는 그대로 두고 화면보다 넓은 고정폭 상자·표만 맞춘다
     (카드·세로 배치 같은 모바일 변환은 하지 않는다. 매번 원래대로 되돌린 뒤 다시 맞추므로
      창을 넓히면 원래 폭으로 돌아간다) */
  function fitDesktop() {
    var scope = doc.body;
    // 문서 전체는 안 넘쳐도 overflow:hidden 상자(iframe 본문 등) 안에서 잘리는 경우가 있어 항상 점검한다
    // (각 함수는 자리보다 넓은 요소만 고친다)
    if (!scope) return;
    var hd = doc.getElementById('header');
    if (hd && hd.offsetWidth > root.clientWidth + 1) { remember(hd); hd.style.setProperty('width', 'auto', 'important'); }
    fitBlocks(scope);
    fitTables(scope);
    fitFlex(scope);
    fitWide(scope);
  }

  var timer = null;
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(run, ms == null ? 120 : ms);
  }

  function init() {
    markPlain();
    setupNav();
    run();
    // 이미지·글꼴이 늦게 들어와 폭이 바뀌는 경우
    window.addEventListener('load', function () { schedule(0); setTimeout(run, 600); });
    window.addEventListener('resize', function () { schedule(150); });
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { schedule(0); });
    // AJAX 로 내용이 바뀌는 화면(달력·목록)
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        if (busy) return;
        for (var i = 0; i < list.length; i++) {
          if (list[i].addedNodes.length) { schedule(200); return; }
        }
      }).observe(doc.body, { childList: true, subtree: true });
    }
  }

  // 점검용 (콘솔에서 window.__gwRwdApi.run() 으로 다시 맞추기)
  window.__gwRwdApi = { run: run, cardify: cardify, formify: formify, stackPanels: stackPanels };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
