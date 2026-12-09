/* ==========================================================================
   그룹웨어 모바일 표 (768px 이하) — design/MOBILE-TABLES.md 의 "화면별 설정" 구현
   - 원래 표는 그대로 두고, 휴대폰에서만 표 앞에 요약 화면을 만든다 (PC 화면은 변화 없음)
   - 표는 머리칸 이름으로 찾는다. 설정이 맞지 않으면 아무것도 하지 않는다 (기존 자동 카드가 그대로 동작)
   - rwd.js(defer) 보다 먼저 실행되어 담당 표에 rwd-nocard 를 붙인다 (자동 카드 변환 제외)
   - 상세 시트의 버튼은 원래 행의 링크를 그대로 누른다 (서버 기능은 손대지 않음)
   ========================================================================== */
(function () {
  'use strict';
  var path = location.pathname;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var txt = function (el) { return el ? (el.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim() : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  /* ---------- 표 읽기: 머리칸(rowspan/colspan 포함) → 열 이름, 본문 행 → 칸 ---------- */
  function headerGrid(table) {
    var rows = table.tHead ? $$(':scope > thead > tr', table) : [];
    if (!rows.length) { // thead 가 없으면 th 로만 된 첫 줄
      var first = $$(':scope > tbody > tr, :scope > tr', table).filter(function (r) { return r.cells.length && $$(':scope > th', r).length === r.cells.length; })[0];
      if (first) rows = [first];
    }
    var grid = [];
    rows.forEach(function (tr, ri) {
      grid[ri] = grid[ri] || [];
      var ci = 0;
      Array.prototype.forEach.call(tr.cells, function (c) {
        while (grid[ri][ci] !== undefined) ci++;
        var rs = c.rowSpan || 1, cs = c.colSpan || 1, t = txt(c).replace(/[▼▲△▽]/g, '').trim();
        for (var a = 0; a < rs; a++) for (var b = 0; b < cs; b++) {
          grid[ri + a] = grid[ri + a] || [];
          grid[ri + a][ci + b] = (cs > 1 && a === 0 && rs === 1) ? { parent: t } : t;
        }
        ci += cs;
      });
    });
    var last = grid[grid.length - 1] || [];
    var cols = last.map(function (v, i) { // 가장 아래 줄 이름, 부모(colspan) 이름은 group 으로
      var parent = '';
      for (var r = 0; r < grid.length; r++) if (grid[r][i] && grid[r][i].parent) parent = grid[r][i].parent;
      return { name: typeof v === 'string' ? v : '', group: parent };
    });
    return { rows: rows, cols: cols };
  }
  function findTable(need) {
    var hit = null;
    $$('table').some(function (t) {
      if (t.closest('#side, #header, .rwdt-view')) return false;
      var h = headerGrid(t);
      var names = h.cols.map(function (c) { return c.name; });
      if (need.every(function (n) { return names.indexOf(n) > -1; })) { hit = { table: t, head: h }; return true; }
      return false;
    });
    return hit;
  }
  function readRows(found) {
    var n = found.head.cols.length, headRows = found.head.rows;
    return $$(':scope > tbody > tr, :scope > tr', found.table).filter(function (tr) {
      return headRows.indexOf(tr) < 0 && tr.cells.length === n;
    }).map(function (tr) {
      var o = { tr: tr, cell: {}, text: {} };
      found.head.cols.forEach(function (c, i) {
        var key = c.name || ('#' + i);
        o.cell[key] = tr.cells[i]; o.text[key] = txt(tr.cells[i]);
      });
      return o;
    });
  }

  // 행에서 여러 후보 이름 중 있는 칸의 글자 (오타 머리칸 대비: 품목/픔목)
  function pick(r, names) { for (var i = 0; i < names.length; i++) if (names[i] in r.text) return r.text[names[i]]; return ''; }
  function topValues(rows, names, n) { var c = {}; rows.forEach(function (r) { var k = pick(r, names); if (k) c[k] = (c[k] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, n); }

  /* ---------- 공용 화면 조각 ---------- */
  function view(found, title, count) {
    var v = document.createElement('section');
    v.className = 'rwdt-view';
    v.innerHTML = '<div class="rwdt-head"><h2>' + esc(title) + '</h2>' + (count != null ? '<span class="rwdt-count">' + esc(count) + '</span>' : '') + '</div>';
    var anchor = found.table;
    // rwd.js 가 나중에 가로 스크롤 상자로 감싸도 요약 화면은 그 바깥(앞)에 있게 한다
    anchor.parentNode.insertBefore(v, anchor);
    found.table.classList.add('rwdt-src', 'rwd-nocard');
    return v;
  }
  function searchBox(placeholder, onInput) {
    var d = document.createElement('label');
    d.className = 'rwdt-search';
    d.innerHTML = ICON_SEARCH + '<input type="search" placeholder="' + esc(placeholder) + '" aria-label="' + esc(placeholder) + '">';
    var t; d.querySelector('input').addEventListener('input', function (e) { clearTimeout(t); var v = e.target.value; t = setTimeout(function () { onInput(v.trim().toLowerCase()); }, 120); });
    return d;
  }
  function chips(list, onChange, multi) {
    var d = document.createElement('div');
    d.className = 'rwdt-chips';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rwdt-chip'; b.textContent = c.label; b.setAttribute('aria-pressed', c.on ? 'true' : 'false');
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        if (!multi) $$('.rwdt-chip', d).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        onChange(on ? c.value : null, c);
      });
      d.appendChild(b);
    });
    return d;
  }

  /* ---------- 상세 시트 (화면에 하나) ---------- */
  var sheet, dim, lastFocus;
  function ensureSheet() {
    if (sheet) return;
    dim = document.createElement('div'); dim.className = 'rwdt-dim';
    sheet = document.createElement('div'); sheet.className = 'rwdt-sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.tabIndex = -1;
    document.body.appendChild(dim); document.body.appendChild(sheet);
    dim.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    // 아래로 끌어 닫기
    var y0 = null;
    sheet.addEventListener('touchstart', function (e) { if (sheet.querySelector('.rwdt-sb').scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    sheet.addEventListener('touchmove', function (e) { if (y0 != null && e.touches[0].clientY - y0 > 0) sheet.style.transform = 'translateY(' + (e.touches[0].clientY - y0) + 'px)'; }, { passive: true });
    sheet.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; sheet.style.transform = ''; if (dy > 90) closeSheet(); });
  }
  function openSheet(o) {
    ensureSheet();
    lastFocus = document.activeElement;
    var kv = o.rows.filter(function (r) { return r[1] !== '' && r[1] != null; }).map(function (r) {
      return '<dt>' + esc(r[0]) + '</dt><dd>' + (r[2] ? r[1] : esc(r[1])) + '</dd>';
    }).join('');
    sheet.innerHTML = '<button type="button" class="rwdt-grab" aria-label="닫기" data-close></button><div class="rwdt-sh"><h3>' + esc(o.title) + '</h3>' + (o.sub ? '<div>' + o.sub + '</div>' : '') + '</div>' +
      '<div class="rwdt-sb"><dl class="rwdt-kv">' + kv + '</dl></div>' +
      '<div class="rwdt-sf"></div>';
    var foot = sheet.querySelector('.rwdt-sf');
    (o.actions || []).forEach(function (a, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rwdt-btn' + (i === o.actions.length - 1 ? ' is-primary' : ''); b.textContent = a.label;
      b.addEventListener('click', function () { closeSheet(); a.run(); });
      foot.appendChild(b);
    });
    sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    if (!foot.children.length) foot.remove();
    document.documentElement.classList.add('rwdt-lock');
    dim.classList.add('is-open'); sheet.classList.add('is-open');
    sheet.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet || !sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open'); dim.classList.remove('is-open');
    document.documentElement.classList.remove('rwdt-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  // 원래 링크를 그대로 누른다 (javascript: 주소·팝업 함수도 원래대로)
  function pressLink(a) { return function () { a.click(); }; }
  function rowActions(row, labels) {
    var out = [];
    Object.keys(labels).forEach(function (col) {
      var cell = row.cell[col]; if (!cell) return;
      var a = cell.querySelector('a[href]'); if (!a) return;
      out.push({ label: labels[col], run: pressLink(a) });
    });
    return out;
  }
  function detailRows(row, cols, skip) {
    return cols.filter(function (c) { return c.name && skip.indexOf(c.name) < 0; }).map(function (c) {
      var cell = row.cell[c.name];
      var img = cell && cell.querySelector('img:not([src*="ico_"])');
      if (img && !row.text[c.name]) return [c.group ? c.group + ' · ' + c.name : c.name, '<img src="' + esc(img.getAttribute('src')) + '" alt="">', true];
      return [c.group ? c.group + ' · ' + c.name : c.name, row.text[c.name]];
    });
  }
  function dateLabel(s) { // 2026-12-15 → 12/15 (화)
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(s); if (!m) return s;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return (+m[2]) + '/' + (+m[3]) + ' (' + WEEK[d.getDay()] + ')';
  }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- 유형 A: 목록 → 요약 카드 + 상세 시트 ---------- */
  function listView(found, cfg) {
    var rows = readRows(found);
    if (!rows.length) return;
    var v = view(found, cfg.title, rows.length + '건');
    if (cfg.headAction) {
      var ha = cfg.headAction();
      if (ha) { var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'rwdt-hbtn'; hb.textContent = ha.label; hb.addEventListener('click', ha.run); v.querySelector('.rwdt-head').appendChild(hb); }
    }
    var state = { q: '', chip: null, limit: cfg.pageSize || 1e9 };
    var bar = document.createElement('div'); bar.className = 'rwdt-bar';
    var listWrap = document.createElement('div');
    v.appendChild(searchBox(cfg.searchHint, function (q) { state.q = q; state.limit = cfg.pageSize || 1e9; draw(); }));
    if (cfg.chips) v.appendChild(chips(cfg.chips(rows), function (val) { state.chip = val; state.limit = cfg.pageSize || 1e9; draw(); }));
    v.appendChild(bar); v.appendChild(listWrap);

    rows.forEach(function (r) { r.card = cfg.card(r); r.hay = Object.keys(r.text).map(function (k) { return r.text[k]; }).join(' ').toLowerCase(); });

    function draw() {
      var shown = rows.filter(function (r) { return (!state.q || r.hay.indexOf(state.q) > -1) && (!state.chip || state.chip(r)); });
      bar.innerHTML = '<span><b>' + shown.length + '</b>건</span><span>' + esc(cfg.order || '') + '</span>';
      listWrap.innerHTML = '';
      if (!shown.length) { listWrap.innerHTML = '<div class="rwdt-empty">조건에 맞는 건이 없습니다</div>'; return; }
      var total = shown.length; shown = shown.slice(0, state.limit);
      var groups = [], idx = {};
      shown.forEach(function (r) {
        var g = cfg.groupBy ? cfg.groupBy(r) : '';
        if (!(g in idx)) { idx[g] = groups.length; groups.push({ name: g, items: [] }); }
        groups[idx[g]].items.push(r);
      });
      groups.forEach(function (g) {
        if (g.name) { var h = document.createElement('div'); h.className = 'rwdt-gh'; h.innerHTML = '<span>' + esc(g.name) + '</span><span>' + g.items.length + '건</span>'; listWrap.appendChild(h); }
        var ul = document.createElement('ul'); ul.className = 'rwdt-list' + (cfg.compact ? ' is-compact' : '');
        g.items.forEach(function (r) {
          var c = r.card, li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button'; b.className = 'rwdt-item' + (c.hl ? ' is-hl' : '') + (c.wrap ? ' is-wrap' : '') + (c.accent ? ' ac-' + c.accent : '');
          b.innerHTML = '<span class="rwdt-t">' + esc(c.title) + '</span>' +
            (c.badge || c.right ? '<span class="rwdt-r">' + (c.badge ? '<span class="rwdt-badge ' + (c.badgeClass || '') + '">' + esc(c.badge) + '</span>' : esc(c.right)) + '</span>' : '') +
            (c.sub ? '<span class="rwdt-s">' + esc(c.sub) + '</span>' : '') +
            (function (m) { m = (c.meta || []).filter(function (v) { return v && String(v).trim(); }); return m.length ? '<span class="rwdt-m">' + m.map(function (v) { return '<span>' + esc(v) + '</span>'; }).join('') + '</span>' : ''; })(); // 보조 정보가 없으면 줄 자체를 만들지 않는다
          b.addEventListener('click', function () { openSheet(cfg.detail(r)); });
          li.appendChild(b); ul.appendChild(li);
        });
        listWrap.appendChild(ul);
      });
      if (total > shown.length) {
        var more = document.createElement('button'); more.type = 'button'; more.className = 'rwdt-more';
        more.textContent = '더보기 (' + shown.length + ' / ' + total + ')';
        more.addEventListener('click', function () { state.limit += cfg.pageSize; draw(); });
        listWrap.appendChild(more);
      }
    }
    draw();
  }

  /* ---------- 유형 C: 묶음 목록 → 요약 숫자 + 접는 묶음 ---------- */
  function groupView(found, cfg) {
    var rows = readRows(found);
    if (!rows.length) return;
    var v = view(found, cfg.title, cfg.subtitle ? cfg.subtitle(rows) : null);
    var state = { q: '', only: null };
    var groups = [], idx = {};
    rows.forEach(function (r) {
      var g = cfg.groupBy(r);
      if (!(g in idx)) { idx[g] = groups.length; groups.push({ name: g, items: [], color: cfg.color ? cfg.color(r) : '' }); }
      groups[idx[g]].items.push(r);
      r.hay = Object.keys(r.text).map(function (k) { return r.text[k]; }).join(' ').toLowerCase();
    });
    var sum = cfg.summary(rows, groups);
    var s = document.createElement('div'); s.className = 'rwdt-sum';
    s.innerHTML = sum.map(function (x) { return '<div><b' + (x.warn ? ' style="color:var(--red)"' : '') + '>' + esc(x.value) + '</b><span>' + esc(x.label) + '</span></div>'; }).join('');
    v.appendChild(searchBox(cfg.searchHint, function (q) { state.q = q; draw(); }));
    if (cfg.chips) v.appendChild(chips(cfg.chips, function (val) { state.only = val; draw(); }));
    v.appendChild(s);
    var tools = document.createElement('div'); tools.className = 'rwdt-bar';
    tools.innerHTML = '<span>' + groups.length + '개 ' + esc(cfg.groupWord || '묶음') + '</span><button type="button" class="rwdt-chip" style="height:30px">모두 펼치기</button>';
    v.appendChild(tools);
    var wrap = document.createElement('div'); v.appendChild(wrap);
    var open = {}; open[groups[0].name] = true;
    tools.querySelector('button').addEventListener('click', function (e) {
      var all = groups.every(function (g) { return open[g.name]; });
      groups.forEach(function (g) { open[g.name] = !all; });
      e.currentTarget.textContent = all ? '모두 펼치기' : '모두 접기';
      draw();
    });

    function draw() {
      wrap.innerHTML = '';
      var any = false;
      groups.forEach(function (g) {
        var items = g.items.filter(function (r) { return (!state.q || r.hay.indexOf(state.q) > -1) && (!state.only || state.only(r)); });
        if (!items.length) return;
        any = true;
        var forced = !!(state.q || state.only);
        var acc = document.createElement('div');
        acc.className = 'rwdt-acc' + (open[g.name] || forced ? ' is-open' : '');
        var head = document.createElement('button');
        head.type = 'button'; head.setAttribute('aria-expanded', acc.classList.contains('is-open'));
        head.innerHTML = (g.color ? '<span class="rwdt-dot" style="background:' + esc(g.color) + '"></span>' : '') + '<span>' + esc(g.name) + '</span><span class="rwdt-cnt">' + esc(cfg.count(g.items)) + '</span>' + ICON_DOWN;
        head.addEventListener('click', function () { open[g.name] = !acc.classList.contains('is-open'); acc.classList.toggle('is-open'); head.setAttribute('aria-expanded', acc.classList.contains('is-open')); });
        var box = document.createElement('div'); box.className = 'rwdt-rows';
        items.forEach(function (r) { box.appendChild(cfg.row(r)); });
        acc.appendChild(head); acc.appendChild(box); wrap.appendChild(acc);
      });
      if (!any) wrap.innerHTML = '<div class="rwdt-empty">조건에 맞는 사람이 없습니다</div>';
    }
    draw();
  }

  /* ---------- 유형 B: 매트릭스(사람 × 기간 × 지표) → 지표 전환 + 첫 열 고정 표 / 순위 ---------- */
  // 머리칸 1줄: [이름, 기간(colspan=지표 수)...], 2줄: 지표 이름 반복. 본문: th 이름 + 숫자 칸
  function matrixView(table, cfg) {
    var head = $$(':scope > thead > tr', table);
    if (head.length < 2) return;
    var periods = [], ci = 0;
    Array.prototype.forEach.call(head[0].cells, function (c, i) {
      if (i === 0) return;
      periods.push({ label: txt(c), start: ci, span: c.colSpan || 1 }); ci += c.colSpan || 1;
    });
    var metrics = Array.prototype.slice.call(head[1].cells, 0, periods[0].span).map(txt);
    var people = [], total = null;
    $$(':scope > tbody > tr', table).forEach(function (tr) {
      if (tr.cells.length !== ci + 1) return;
      var name = txt(tr.cells[0]);
      var vals = Array.prototype.slice.call(tr.cells, 1).map(function (c) { return parseFloat(txt(c).replace(/,/g, '')) || 0; });
      var row = { name: name, vals: vals, tr: tr };
      if (/^(합계|총계|소계)$/.test(name)) total = row; else people.push(row);
    });
    if (!people.length) return;
    var sumIdx = periods.length - 1; // 마지막 기간 칸이 "연도합계" 같은 합계면 따로 둔다
    var hasYear = /합계|누계|계$/.test(periods[sumIdx].label);
    var cols = hasYear ? periods.slice(0, sumIdx) : periods;
    var state = { m: metrics.length - 1, mode: 'table', focus: 0 };
    var val = function (row, p) { return row.vals[p.start + state.m]; };
    // 처음 보는 기간: 오늘 달 → 값이 있는 마지막 기간
    var cm = (new Date().getMonth() + 1) + '월';
    state.focus = cols.map(function (p) { return p.label; }).indexOf(cm);
    if (state.focus < 0 || !people.some(function (r) { return val(r, cols[state.focus]); })) {
      state.focus = 0;
      cols.forEach(function (p, i) { if (people.some(function (r) { return r.vals[p.start + metrics.length - 1]; })) state.focus = i; });
    }

    var found = { table: table };
    var v = view(found, cfg.title, people.length + '명');
    var seg = document.createElement('div'); seg.className = 'rwdt-seg';
    metrics.forEach(function (m, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = m; b.setAttribute('aria-pressed', i === state.m);
      b.addEventListener('click', function () { state.m = i; $$('button', seg).forEach(function (x, j) { x.setAttribute('aria-pressed', j === i); }); draw(); });
      seg.appendChild(b);
    });
    var seg2 = document.createElement('div'); seg2.className = 'rwdt-seg';
    [['table', '표로 보기'], ['rank', '순위 보기']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', o[0] === state.mode);
      b.addEventListener('click', function () { state.mode = o[0]; $$('button', seg2).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); });
      seg2.appendChild(b);
    });
    var body = document.createElement('div');
    v.appendChild(seg); v.appendChild(seg2); v.appendChild(body);
    var fmt = function (n) { return n.toLocaleString('ko-KR'); };

    function draw() {
      body.innerHTML = '';
      if (state.mode === 'table') {
        var hint = document.createElement('div'); hint.className = 'rwdt-bar'; hint.innerHTML = '<span>← 옆으로 밀어 다른 ' + esc(cfg.periodWord || '기간') + ' 보기 · 이름은 고정</span>';
        var wrap = document.createElement('div'); wrap.className = 'rwdt-mx';
        var showCols = cols.concat(hasYear ? [periods[sumIdx]] : []);
        var h = '<table class="rwdt-mxt"><thead><tr><th>' + esc(txt(head[0].cells[0])) + '</th>' + showCols.map(function (p, i) {
          return '<th' + (i === state.focus ? ' class="is-now"' : '') + (p === periods[sumIdx] && hasYear ? ' data-sum' : '') + '>' + esc(p === periods[sumIdx] && hasYear ? '합계' : p.label) + '</th>';
        }).join('') + '</tr></thead><tbody>';
        people.concat(total ? [total] : []).forEach(function (r) {
          h += '<tr' + (r === total ? ' class="is-total"' : '') + '><th>' + esc(r.name) + '</th>' + showCols.map(function (p, i) {
            var n = val(r, p); return '<td class="rwdt-num' + (i === state.focus ? ' is-now' : '') + (n ? '' : ' is-zero') + '">' + fmt(n) + '</td>';
          }).join('') + '</tr>';
        });
        wrap.innerHTML = h + '</tbody></table>';
        body.appendChild(hint); body.appendChild(wrap);
        // 스타일·글꼴이 다 들어온 뒤 폭이 정해지므로 다음 프레임과 load 때 한 번 더 맞춘다
        var toNow = function () { var now = wrap.querySelector('thead .is-now'); if (now) wrap.scrollLeft = Math.max(0, now.offsetLeft - wrap.clientWidth + now.offsetWidth * 2.2); };
        toNow(); requestAnimationFrame(toNow);
        if (document.readyState !== 'complete') window.addEventListener('load', toNow, { once: true });
      } else {
        var pick = document.createElement('div'); pick.className = 'rwdt-chips';
        cols.forEach(function (p, i) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'rwdt-chip'; b.textContent = p.label; b.setAttribute('aria-pressed', i === state.focus);
          b.addEventListener('click', function () { state.focus = i; draw(); });
          pick.appendChild(b);
        });
        body.appendChild(pick);
        var p = cols[state.focus], prev = cols[state.focus - 1];
        var list = people.map(function (r) { return { r: r, n: val(r, p), d: prev ? val(r, p) - val(r, prev) : null }; }).sort(function (a, b) { return b.n - a.n; });
        var max = Math.max.apply(null, list.map(function (x) { return x.n; }).concat([1]));
        var sum = list.reduce(function (s, x) { return s + x.n; }, 0);
        var bar = document.createElement('div'); bar.className = 'rwdt-bar';
        bar.innerHTML = '<span>' + esc(p.label) + ' ' + esc(metrics[state.m]) + ' · 전체 <b>' + fmt(sum) + '</b></span><span>' + (prev ? esc(prev.label) + ' 대비' : '') + '</span>';
        body.appendChild(bar);
        var ol = document.createElement('ol'); ol.className = 'rwdt-rank';
        var zero = list.filter(function (x) { return !x.n; });
        list = list.filter(function (x) { return x.n; });
        list.forEach(function (x, i) {
          var li = document.createElement('li');
          li.innerHTML = '<span class="rwdt-rk">' + (i + 1) + '</span><span class="rwdt-rn">' + esc(x.r.name) + '<i style="width:' + (x.n / max * 100).toFixed(1) + '%"></i></span>' +
            '<span class="rwdt-rv rwdt-num">' + fmt(x.n) + (x.d != null && x.d !== 0 ? '<small class="' + (x.d > 0 ? 'up' : 'down') + '">' + (x.d > 0 ? '▲' : '▼') + fmt(Math.abs(x.d)) + '</small>' : '') + '</span>';
          ol.appendChild(li);
        });
        if (zero.length) { var z = document.createElement('li'); z.className = 'is-zero rwdt-rzero'; z.innerHTML = '<span class="rwdt-rk">-</span><span>0건 ' + zero.length + '명 · ' + esc(zero.map(function (x) { return x.r.name; }).join(', ')) + '</span>'; ol.appendChild(z); }
        body.appendChild(ol);
      }
    }
    draw();
  }

  /* ---------- 요청서 목록 공통 틀 (디자인요청서·셋팅요청서·물품구매요청·서류발급) ----------
     카드: [두 줄 제목 | 상태 배지] / 요청자 · 팀(고객사) / 마감(요일) · 완료 또는 담당
     진행 중이면 마감까지 남은 날이 배지·왼쪽 강조선이 된다 (지연 n일 빨강, 오늘·D-1~2 주황, 진행 파랑) */
  var RQ_TODAY = (function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
  function rqDate(s) { var m = /(\d{4})[-./](\d{1,2})[-./](\d{1,2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function rqMD(s) { var d = rqDate(s); return d ? (d.getMonth() + 1) + '.' + ('0' + d.getDate()).slice(-2) + '(' + WEEK[d.getDay()] + ')' : ''; }
  function rqState(st, done, deadline, word) {
    var d = rqDate(deadline), left = d ? Math.round((d - RQ_TODAY) / 864e5) : null;
    if (done) return { badge: st || '완료', cls: '', accent: '' };
    if (left != null && left < 0) return { badge: '지연 ' + (-left) + '일', cls: 'b-warn', accent: 'red' };
    if (left === 0) return { badge: '오늘 ' + (word || '마감'), cls: 'b-warn', accent: 'red' };
    if (left != null && left <= 2) return { badge: 'D-' + left, cls: 'b-hl', accent: 'amber' };
    if (/반려|보류|취소/.test(st)) return { badge: st, cls: 'b-warn', accent: 'red' };
    var go = /진행|작업|검수|수정|셋팅중|입고|주문/.test(st);
    return { badge: st || '접수', cls: go ? 'b-go' : 'b-hl', accent: go ? 'blue' : 'amber' };
  }
  function requestList(found, o) {
    var first = function (s) { return (s || '').replace(/[\s/(].*$/, ''); };
    listView(found, {
      title: o.title, searchHint: o.searchHint, compact: true, pageSize: o.pageSize || 30,
      headAction: o.headLabel ? function () { // 원래 화면의 등록 링크를 제목 줄 버튼으로 (원래 버튼은 휴대폰에서 숨김)
        var a = $$(o.headLink || 'a[href*="regist"], a[href*="regBox"]').filter(function (x) { return !x.closest('#side, #header, .rwdt-view, table.rwdt-src'); })[0];
        if (a) a.classList.add('rwdt-hide');
        return a ? { label: '+ ' + o.headLabel, run: pressLink(a) } : null;
      } : null,
      chips: function (rows) {
        var open = rows.filter(function (r) { return !o.done(r); }).length, list = [];
        if (open && open < rows.length) {
          list.push({ label: '진행 중 ' + open, value: function (r) { return !o.done(r); } });
          list.push({ label: o.doneWord || '완료', value: function (r) { return o.done(r); } });
        }
        if (o.assignee) {
          var c = {}; rows.forEach(function (r) { var k = first(o.assignee(r)); if (k) c[k] = (c[k] || 0) + 1; });
          Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3).forEach(function (k) { list.push({ label: k, value: function (r) { return first(o.assignee(r)) === k; } }); });
        }
        return list;
      },
      groupBy: function (r) { var d = rqDate(o.groupDate(r)); return d ? d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + (o.groupWord || '요청') : ''; },
      card: function (r) {
        var done = o.done(r), s = rqState(o.status(r), done, o.deadline ? o.deadline(r) : '', o.deadlineWord);
        var meta = [];
        if (o.deadline && o.deadline(r)) meta.push((o.deadlineWord || '마감') + ' ' + rqMD(o.deadline(r)));
        if (done && o.doneAt && rqDate(o.doneAt(r))) meta.push('완료 ' + rqMD(o.doneAt(r)));
        else if (o.assignee && (o.assignee(r) || o.showUnassigned !== false)) meta.push(o.assignee(r) ? (o.assigneeWord || '담당') + ' ' + first(o.assignee(r)) : (o.assigneeWord || '담당') + ' 미정');
        if (o.extra) meta = meta.concat(o.extra(r));
        return { title: o.titleOf(r), wrap: true, badge: o.noBadge ? '' : s.badge, badgeClass: s.cls, accent: s.accent, sub: o.sub(r), meta: meta.filter(Boolean) };
      },
      detail: function (r) {
        var s = rqState(o.status(r), o.done(r), o.deadline ? o.deadline(r) : '', o.deadlineWord);
        var acts = {}; acts[o.viewCol] = o.viewLabel || '내용 보기';
        return { title: o.titleOf(r), sub: (s.badge && !o.noBadge ? '<span class="rwdt-badge ' + s.cls + '">' + esc(s.badge) + '</span>' : '') + (o.no ? '<span>No ' + esc(o.no(r)) + '</span>' : ''),
          rows: (o.detailRows || function (r) { return detailRows(r, found.head.cols, o.skip || []); })(r), actions: rowActions(r, acts) };
      }
    });
  }

  /* ---------- 화면별 설정 ---------- */
  var PROFILES = [
    { // 배송요청 목록
      page: /\/its2\/delivery\/(index|list)[^/]*\.html?$/i,
      need: ['배송요청일', '고객사', '대표품목', '상태'],
      run: function (found) {
        var today = todayStr();
        listView(found, {
          title: '배송요청', searchHint: '고객사·품목·배송자 검색', order: '번호 역순',
          chips: function () {
            return [
              { label: '오늘 배송', value: function (r) { return r.text['배송요청일'] === today; } },
              { label: '요청', value: function (r) { return r.status === '요청'; } },
              { label: '완료', value: function (r) { return r.status === '완료'; } }
            ];
          },
          groupBy: function (r) { return r.text['배송요청일'] === today ? '오늘 · ' + dateLabel(today) : dateLabel(r.text['배송요청일']); },
          card: function (r) {
            var img = r.cell['상태'].querySelector('img');
            var src = img ? img.getAttribute('src') : '';
            r.status = /_end/.test(src) ? '완료' : /_ask/.test(src) ? '요청' : r.text['상태'];
            var qty = r.text['건수[품목수]'].replace(/\s+/g, '').replace('[', ' [');
            if (!/\d/.test(qty)) qty = '';
            return {
              title: r.text['고객사'], badge: r.status, badgeClass: r.status === '요청' ? 'b-req' : '',
              sub: r.text['대표품목'], hl: r.text['배송요청일'] === today,
              meta: [r.text['배송지역'].replace(/^서울특별시\s*/, ''), r.text['배송자'] && '배송 ' + r.text['배송자'], qty && qty + '건']
            };
          },
          detail: function (r) {
            return {
              title: r.text['고객사'],
              sub: '<span class="rwdt-badge ' + (r.status === '요청' ? 'b-req' : '') + '">' + esc(r.status) + '</span><span>No ' + esc(r.text['No']) + '</span>',
              rows: detailRows(r, found.head.cols, ['No', '고객사', '상태']),
              actions: rowActions(r, { 'No': '수정', '상태': r.status === '요청' ? '상태 변경' : '상태 보기', '대표품목': '배송 정보' })
            };
          }
        });
      }
    },
    { // 휴가 목록 (결재 현황 두 줄 머리칸)
      page: /\/its\/huga_list[n]?\.html?$/i,
      need: ['이름', '휴가일자', '휴가종류', '일수'],
      run: function (found) {
        listView(found, {
          title: '휴가 목록', searchHint: '이름·부서·휴가종류 검색', order: '최근 신청 순',
          chips: function (rows) {
            var c = {}; rows.forEach(function (r) { var k = r.text['휴가종류']; if (k) c[k] = (c[k] || 0) + 1; });
            var kinds = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 4);
            var now = todayStr();
            return [{ label: '다가오는 휴가', value: function (r) { return (r.text['휴가일자'].match(/\d{4}-\d{2}-\d{2}/) || [''])[0] >= now; } }]
              .concat(kinds.map(function (k) { return { label: k, value: function (r) { return r.text['휴가종류'] === k; } }; }));
          },
          groupBy: function (r) { var m = /(\d{4})-(\d{2})/.exec(r.text['휴가일자']); return m ? m[1] + '년 ' + (+m[2]) + '월' : ''; },
          card: function (r) {
            var rej = r.text['반려'] && r.text['반려'] !== '-';
            var days = r.text['휴가일자'].split(/\s*~\s*/).map(dateLabel).join(' ~ ');
            return {
              title: r.text['이름'], badge: rej ? '반려' : '', badgeClass: 'b-warn', right: r.text['일수'],
              sub: days, meta: [r.text['휴가종류'], r.text['부서명']]
            };
          },
          detail: function (r) {
            return {
              title: r.text['이름'] + ' · ' + r.text['휴가종류'],
              sub: '<span>' + esc(r.text['부서명']) + '</span><span>' + esc(r.text['일수']) + '</span>',
              rows: (function () {
                // 결재 도장 칸 6개 → 한 줄 단계 표시 (도장 = 결재함, 빗금 = 결재 없음)
                var steps = found.head.cols.filter(function (c) { return c.group === '결재현황' && c.name !== '반려'; }).map(function (c) {
                  var img = r.cell[c.name] && r.cell[c.name].querySelector('img');
                  var src = img ? img.getAttribute('src') : '';
                  var ok = src && !/slash/.test(src);
                  return '<span class="rwdt-step' + (ok ? ' is-ok' : '') + '">' + (ok ? '✓ ' : '') + esc(c.name) + '</span>';
                }).join('');
                var rest = detailRows(r, found.head.cols.filter(function (c) { return c.group !== '결재현황'; }), ['순번', '이름']);
                rest.splice(4, 0, ['결재', '<div class="rwdt-steps">' + steps + '</div>', true]);
                if (r.text['반려'] && r.text['반려'] !== '-') rest.splice(5, 0, ['반려', r.text['반려']]);
                return rest;
              })(),
              actions: rowActions(r, { '이름': '휴가 문서 보기' })
            };
          }
        });
      }
    },
    { // 업무일지 목록 (본부·팀으로 묶기)
      page: /\/its\/todaywork_list[^/]*\.html?$/i,
      need: ['소속본부', '소속팀', '이름', '작성시간'],
      run: function (found) {
        var written = function (r) { return !!r.text['작성시간']; };
        groupView(found, {
          title: '업무일지', groupWord: '팀', searchHint: '이름·업무 검색',
          subtitle: function (rows) { return rows[0] && rows[0].text['업무수행일자']; },
          groupBy: function (r) { return r.text['소속본부'] + ' · ' + r.text['소속팀']; },
          color: function (r) { return r.tr.cells[0].style.backgroundColor || ''; },
          chips: [{ label: '미작성만', value: function (r) { return !written(r); } }],
          summary: function (rows) {
            var w = rows.filter(written).length;
            return [{ label: '전체', value: rows.length }, { label: '작성', value: w }, { label: '미작성', value: rows.length - w, warn: rows.length - w > 0 }];
          },
          count: function (items) { var w = items.filter(written).length; return w + '/' + items.length + (w < items.length ? ' · 미작성 ' + (items.length - w) : ''); },
          row: function (r) {
            var a = r.cell['이름'].querySelector('a[href]');
            var el = document.createElement(a ? 'a' : 'div');
            if (a) el.href = a.getAttribute('href');
            el.className = 'rwdt-row';
            var nm = r.text['이름'].split(' '), name = nm.shift(), rank = nm.join(' ');
            var tm = (r.text['작성시간'].match(/\d{2}:\d{2}/) || [''])[0];
            el.innerHTML = '<span class="rwdt-n">' + esc(name) + (rank ? '<small>' + esc(rank) + '</small>' : '') + '</span>' +
              '<span class="rwdt-tm">' + (tm ? esc(tm) : '<b style="color:var(--red)">미작성</b>') + '</span>' +
              '<span class="rwdt-d' + (tm ? '' : ' is-plain') + '">' + esc(r.text['핵심담당업무']) + '</span>';
            return el;
          }
        });
      }
    },
    { // 월별·주간 견적처리건수 (영업대표 × 기간 × 기존/신규/합계)
      page: /\/its\/quot\/(monthly|weekly)_quot[^/]*\.html?$/i,
      custom: function () {
        var t = $('#quot_list_tbl'); if (!t) return;
        var title = (txt($('h2, .title, .tit')) || '').replace(/\s+/g, ' ');
        matrixView(t, { title: title && title.length < 30 ? title : (/weekly/.test(path) ? '주간 견적처리건수' : '월별 견적처리건수'), periodWord: /weekly/.test(path) ? '주' : '달' });
      }
    },
    { // New CRM 고객 목록
      page: /\/its\/newcrm\/customer[b]?\.html?$/i,
      need: ['고객사', '구매담당자', '담당핸드폰', '영업대표'],
      run: function (found) {
        listView(found, {
          title: '고객사', searchHint: '고객사·담당자·영업대표 검색', order: '최근 등록 순',
          chips: function (rows) {
            var c = {}; rows.forEach(function (r) { var k = r.text['고객사유형']; if (k) c[k] = (c[k] || 0) + 1; });
            return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 5).map(function (k) { return { label: k, value: function (r) { return r.text['고객사유형'] === k; } }; });
          },
          card: function (r) {
            var mgr = r.text['구매담당자'].replace(/\s*\[\d+\]\s*$/, '');
            return {
              title: r.text['고객사'], badge: r.text['고객사유형'], badgeClass: 'b-go', hl: /ffff00/i.test(r.tr.getAttribute('style') || ''),
              sub: [mgr, r.text['담당핸드폰']].filter(Boolean).join(' · ') || '담당자 미입력',
              meta: ['영업 ' + r.text['영업대표'], r.text['관리등급'] && '등급 ' + r.text['관리등급'], '기회 ' + (r.text['영업기회'] || 0) + ' · 활동 ' + (r.text['활동정보'] || 0)]
            };
          },
          detail: function (r) {
            var rows = detailRows(r, found.head.cols, ['No', '고객사', 'ERP반영여부', '활성여부']);
            var tel = r.text['담당핸드폰'].replace(/[^\d]/g, '');
            rows.forEach(function (x) { if (x[0] === '담당핸드폰' && tel.length >= 9) { x[1] = '<a href="tel:' + tel + '">' + esc(r.text['담당핸드폰']) + '</a>'; x[2] = true; } });
            var acts = rowActions(r, { '구매담당자': '담당자', '고객사': '고객 상세' }); // 활성여부(전환 링크)는 넣지 않는다
            if (tel.length >= 9) acts.unshift({ label: '전화', run: function () { location.href = 'tel:' + tel; } });
            return { title: r.text['고객사'], sub: '<span class="rwdt-badge b-go">' + esc(r.text['고객사유형'] || '유형 없음') + '</span><span>No ' + esc(r.text['No']) + '</span>', rows: rows, actions: acts };
          }
        });
      }
    },
    { // 직원정보 (본부·부서로 묶기)
      page: /\/its\/mbr\/member_list[^/]*\.html?$/i,
      need: ['이름', '소속본부', '소속부서', '직위'],
      run: function (found) {
        groupView(found, {
          title: '직원정보', groupWord: '부서', searchHint: '이름·부서·업무 검색',
          groupBy: function (r) { var a = r.text['소속본부'], b = r.text['소속부서']; return [a, b !== a ? b : ''].filter(function (x) { return x && x !== '-'; }).join(' · ') || '기타'; },
          summary: function (rows, groups) {
            var hq = {}; rows.forEach(function (r) { hq[r.text['소속본부']] = 1; });
            return [{ label: '전체', value: rows.length + '명' }, { label: '본부', value: Object.keys(hq).length }, { label: '부서', value: groups.length }];
          },
          count: function (items) { return items.length + '명'; },
          row: function (r) {
            var a = r.cell['이름'].querySelector('a[href]');
            var el = document.createElement(a ? 'button' : 'div');
            if (a) { el.type = 'button'; el.addEventListener('click', pressLink(a)); }
            el.className = 'rwdt-row';
            var full = txt(a || r.cell['이름']).split(' '), name = full.shift();
            el.innerHTML = '<span class="rwdt-n">' + esc(name) + '<small>' + esc(full.join(' ') || r.text['직위']) + '</small></span>' +
              '<span class="rwdt-tm">' + esc(r.text['직책'] && r.text['직책'] !== r.text['직위'] && r.text['직책'] !== '-' ? r.text['직책'] : '') + '</span>' +
              (r.text['담당핵심업무'] ? '<span class="rwdt-d">' + esc(r.text['담당핵심업무']) + '</span>' : '');
            return el;
          }
        });
      }
    },
    { // 키워드광고 그룹 목록 (400건 넘는 긴 목록 → 촘촘한 2줄 + 더보기)
      page: /\/its\/naver\/naver_groupteam[^/]*\.html?$/i,
      need: ['순서', '그룹명', '키워드갯수'],
      run: function (found) {
        listView(found, {
          title: '키워드 그룹', searchHint: '그룹명·담당 검색', compact: true, pageSize: 50,
          chips: function (rows) { return topValues(rows, ['관리담당'], 5).map(function (k) { return { label: k, value: function (r) { return r.text['관리담당'] === k; } }; }); },
          card: function (r) {
            return { title: r.text['그룹명'], right: (r.text['키워드갯수'] || 0) + '개', meta: [r.text['관리담당'] || '담당 없음', (r.text['등록일'] || '').slice(0, 10), r.text['비고']] };
          },
          detail: function (r) {
            return { title: r.text['그룹명'], sub: '<span>키워드 ' + esc(r.text['키워드갯수']) + '개</span>', rows: detailRows(r, found.head.cols, ['그룹명', '괸리', '관리']),
              actions: rowActions(r, { '관리담당': '담당 보고서', '괸리': '수정', '관리': '수정', '그룹명': '그룹 상세' }) };
          }
        });
      }
    },
    { // 구매 보고서 (200건 → 날짜 묶음 촘촘한 2줄 + 더보기)
      page: /\/its2\/purchase\/report\d*[^/]*\.html?$/i,
      need: ['등록일', '요청자', '총매입가'],
      run: function (found) {
        listView(found, {
          title: '구매 내역', searchHint: '품목·요청자·구매처 검색', compact: true, pageSize: 50, order: '최근 등록 순',
          chips: function (rows) { return topValues(rows, ['구매처'], 4).map(function (k) { return { label: k, value: function (r) { return r.text['구매처'] === k; } }; }); },
          groupBy: function (r) { return dateLabel(r.text['등록일']); },
          card: function (r) {
            return { title: pick(r, ['품목', '픔목']), right: (r.text['총매입가'] || '-') + '원',
              meta: [r.text['요청자'], r.text['구매처'], r.text['수량'] && r.text['수량'] + '개 × ' + r.text['단가']] };
          },
          detail: function (r) {
            return { title: pick(r, ['품목', '픔목']), sub: '<span>' + esc(r.text['등록일']) + '</span><span>' + esc(r.text['요청자']) + '</span>', rows: detailRows(r, found.head.cols, ['품목', '픔목']), actions: [] };
          }
        });
      }
    },
    { // 디자인요청서
      page: /\/its\/mkt\/(index|list)[^/]*\.html?$/i,
      need: ['제목', '요청자', '마감요청일', '진행단계'],
      run: function (found) {
        var DONE = /종료|완료|취소/;
        requestList(found, {
          title: '디자인요청서', searchHint: '제목·요청자·디자이너 검색', headLabel: '요청서 작성', doneWord: '종료',
          status: function (r) { return r.text['진행단계']; }, done: function (r) { return DONE.test(r.text['진행단계']); },
          deadline: function (r) { return r.text['마감요청일']; }, doneAt: function (r) { return r.text['작업완료일시']; },
          assignee: function (r) { return r.text['담당디자이너']; }, assigneeWord: '담당',
          titleOf: function (r) { return r.text['제목']; }, sub: function (r) { return r.text['요청자'] + (r.text['팀명'] ? ' · ' + r.text['팀명'] : ''); },
          groupDate: function (r) { return r.text['등록일시']; }, no: function (r) { return r.text['번호']; },
          viewCol: '제목', viewLabel: '요청서 보기', skip: ['번호', '제목']
        });
      }
    },
    { // 셋팅요청서: 진행단계는 접수·셋팅중·종료 체크 그림 3칸 → 마지막으로 체크된 단계
      page: /\/its\/setask_list[^/]*\.html?$/i,
      need: ['명세번호', '요청자', '고객사', '납품일자'],
      run: function (found) {
        var STEPS = ['접수', '셋팅중', '종료'];
        var stepOf = function (r) {
          var st = '';
          STEPS.forEach(function (k) { var c = r.cell[k], img = c && c.querySelector('img'); if (img && /ico_checked/.test(img.getAttribute('src') || '')) st = k; });
          return st;
        };
        requestList(found, {
          title: '셋팅요청서', searchHint: '고객사·장비·요청자 검색', headLabel: '셋팅요청서 작성', doneWord: '종료', deadlineWord: '납품',
          status: stepOf, done: function (r) { return stepOf(r) === '종료'; },
          deadline: function (r) { return r.text['납품일자']; }, doneAt: function (r) { return r.text['셋팅일자']; },
          assignee: function (r) { return r.text['셋팅엔지니어'] || r.text['접수엔지니어']; }, assigneeWord: '엔지니어',
          titleOf: function (r) { return r.text['고객사'] + (r.text['장비종류'] ? ' · ' + r.text['장비종류'].replace(/\s+/g, ' ') : ''); },
          sub: function (r) { return '요청 ' + r.text['요청자'] + ' · ' + r.text['명세번호']; },
          groupDate: function (r) { return r.text['등록일시']; }, no: function (r) { return r.text['번호']; },
          viewCol: '명세번호', viewLabel: '요청서 보기',
          detailRows: function (r) {
            var rows = detailRows(r, found.head.cols.filter(function (c) { return c.group !== '진행단계'; }), ['번호']);
            var cur = stepOf(r), hit = false;
            var steps = STEPS.map(function (k) { var ok = !hit; if (k === cur) hit = true; ok = ok && !!cur; return '<span class="rwdt-step' + (ok ? ' is-ok' : '') + '">' + (ok ? '✓ ' : '') + k + '</span>'; }).join('');
            rows.splice(1, 0, ['진행', '<div class="rwdt-steps">' + steps + '</div>', true]);
            return rows;
          }
        });
      }
    },
    { // 물품구매요청: 상태는 그림 (주문 → 입고예정 → 완료)
      page: /\/its2?\/purchase\/index[^/]*\.html?$/i,
      need: ['요청일', '요청자', '품목', '상태'],
      run: function (found) {
        var stOf = function (r) {
          var img = r.cell['상태'] && r.cell['상태'].querySelector('img'), src = img ? img.getAttribute('src') || '' : '';
          return /btn_com/.test(src) ? '완료' : /ipgo/.test(src) ? '입고예정' : /order/.test(src) ? '주문' : (r.text['상태'] || '요청');
        };
        requestList(found, {
          title: '물품구매요청', searchHint: '품목·요청자·구매처 검색', headLabel: '구매요청서 작성', headLink: 'a[href$="purchase/add.html"]', showUnassigned: false,
          status: stOf, done: function (r) { return stOf(r) === '완료'; },
          assignee: function (r) { return r.text['구매담당']; }, assigneeWord: '구매',
          titleOf: function (r) { var a = r.cell['품목'] && r.cell['품목'].querySelector('a[title]'); return a ? a.getAttribute('title') : r.text['품목']; },
          sub: function (r) { return r.text['요청자'] + (r.text['고객사'] ? ' · ' + r.text['고객사'] : ''); },
          extra: function (r) { return ['요청 ' + rqMD(r.text['요청일']), r.text['수량'] && '수량 ' + r.text['수량'], r.text['구매처'] && '구매처 ' + r.text['구매처']]; },
          groupDate: function (r) { return r.text['요청일']; },
          viewCol: '품목', viewLabel: '구매요청서 보기', skip: ['선택', '품목']
        });
      }
    },
    { // 서류발급신청 (상태 칸 없음: 신청 순 목록)
      page: /\/its\/docu\/(index|list)[^/]*\.html?$/i,
      need: ['신청자', '문서종류', '부수', '신청일'],
      run: function (found) {
        requestList(found, {
          title: '서류발급신청', searchHint: '문서종류·신청자 검색', headLabel: '서류 신청', headLink: 'a[href*="docurequest_regist"]', noBadge: true,
          status: function () { return ''; }, done: function () { return true; },
          titleOf: function (r) { return r.text['문서종류']; }, sub: function (r) { return r.text['신청자']; },
          extra: function (r) { return ['신청 ' + rqMD(r.text['신청일']), r.text['부수'] && r.text['부수'] + '부']; },
          groupDate: function (r) { return r.text['신청일']; }, groupWord: '신청', no: function (r) { return r.text['순번']; },
          viewCol: '문서종류', viewLabel: '내용 보기', skip: ['순번', '문서종류']
        });
      }
    },
    { // 메인: 오늘 외근일정 (안쪽 표 #sub_tbl)
      // 메인은 /its/ 로도 열리므로 폴더 주소와 .php 도 맞춘다
      page: /\/its\/((index|main)[^/]*\.(html?|php))?$/i,
      custom: function () {
        var th = $$('th').filter(function (h) { return /외근일정/.test(txt(h)); })[0];
        if (!th) return;
        var outer = th.closest('table'), cellIdx = th.cellIndex;
        var bodyRow = outer && $$(':scope > tbody > tr', outer)[0];
        var cell = bodyRow && bodyRow.cells[cellIdx];
        var sub = cell && cell.querySelector('table');
        if (!sub) return;
        var items = $$(':scope > tbody > tr, :scope > tr', sub).filter(function (tr) { return tr.cells.length >= 5; }).map(function (tr) {
          var c = tr.cells, place = c[1].querySelector('a');
          return { people: txt(c[0]).replace(/\s{2,}/g, ' '), names: Array.prototype.map.call(c[0].childNodes, function (n) { return (n.textContent || '').trim(); }).filter(Boolean),
            place: txt(c[1]).replace(/[\s,]+$/, ''), purpose: place ? place.getAttribute('title') || '' : '', placeLink: place, time: txt(c[3]), car: txt(c[4]), carLink: c[4].querySelector('a') };
        });
        var v = document.createElement('section'); v.className = 'rwdt-view rwdt-outing'; // rwdt-outing: 600~768 에서 2열 (rwd-tables.css)
        v.innerHTML = '<div class="rwdt-head"><h2>' + esc(txt(th)) + '</h2><span class="rwdt-count">' + items.length + '건</span></div>';
        var ul = document.createElement('ul'); ul.className = 'rwdt-list';
        if (!items.length) ul.innerHTML = '<li class="rwdt-empty">오늘 외근 일정이 없습니다</li>';
        items.forEach(function (it) {
          var li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button'; b.className = 'rwdt-item';
          b.innerHTML = '<span class="rwdt-t">' + esc(it.names.join(', ')) + '</span><span class="rwdt-r rwdt-num">' + esc(it.time) + '</span>' +
            '<span class="rwdt-s">' + esc(it.purpose || it.place) + '</span>' +
            '<span class="rwdt-m"><span>' + esc(it.place) + '</span>' + (it.car ? '<span>' + esc(it.car) + '</span>' : '') + '</span>';
          b.addEventListener('click', function () {
            var acts = [];
            if (it.carLink) acts.push({ label: /regist/.test(it.carLink.getAttribute('onclick') || '') ? '운행일지 쓰기' : '운행일지 보기', run: pressLink(it.carLink) });
            if (it.placeLink) acts.push({ label: '일정 보기', run: pressLink(it.placeLink) });
            openSheet({ title: it.purpose || it.place, sub: '<span>' + esc(it.time) + '</span>', rows: [['사람', it.names.join(', ')], ['장소', it.place], ['시간', it.time], ['차량', it.car]], actions: acts });
          });
          li.appendChild(b); ul.appendChild(li);
        });
        v.appendChild(ul);
        // 외근·휴가 3칸짜리 바깥 표 앞에 넣고, 바깥 표의 외근 칸만 휴대폰에서 숨긴다
        outer.parentNode.insertBefore(v, outer);
        th.classList.add('rwdt-hide'); cell.classList.add('rwdt-hide');
      }
    }
  ];

  /* ---------- 공통 규칙: 화면별 설정이 없는 긴 목록 → 촘촘한 2줄 + 더보기 ----------
     조건: 머리칸 이름 3개 이상, 같은 칸 수의 본문 행 15줄 이상, 숫자표 아님(숫자표는 rwd.js matrixify 담당),
           입력 양식 아님, 안에 표가 없음. 칸의 역할(제목·오른쪽·상태·보조)은 머리칸 이름과 값으로 고른다. */
  var SKIP_COL = /^(no\.?|번호|순번|순서|선택|체크|관리|괸리|수정|삭제|비고|서명|서명파일|도장|이미지|사진|copy|복사)$/i;
  var TITLE_COL = /제목|품목|픔목|모델|상품|고객사|업체|회사|상호|거래처|그룹명|키워드|건명|프로젝트|내용|이름|성명|작성자|신청자/;
  var MONEY_COL = /금액|가격|매입가|납품가|합계|비용|단가|매출|총액/;
  var DATE_COL = /일자|일시|날짜|등록일|작성일|신청일|요청일|기간|일$/;
  var BADGE_COL = /상태|진행|결과|구분|유형|종류|승인|결재/;
  var DANGER_HREF = /del|delete|remove|toggle|_ok\.|_proc|status_change|update_ok|drop/i;
  var DATE_RE = /^\d{2,4}[-./]\d{1,2}([-./]\d{1,2})?/;
  var NUM_RE = /^[-+]?[\d,]+(\.\d+)?\s*(%|원|개|건|명)?$/;

  function autoLists() {
    $$('table').forEach(function (t) {
      if (t.classList.contains('rwdt-src') || t.classList.contains('rwd-nocard') || t.closest('#side, #header, .rwdt-view, .rwdt-sheet')) return;
      if (t.querySelector('table')) return;
      var h = headerGrid(t);
      if (!h.rows.length) return;
      var named = h.cols.filter(function (c) { return c.name; });
      if (named.length < 3 || named.length < h.cols.length * 0.6) return;
      var found = { table: t, head: h };
      var rows = readRows(found);
      if (rows.length < 15) return;
      // 입력 양식이면 손대지 않는다 (체크박스 하나는 괜찮음)
      var formRows = rows.filter(function (r) { return r.tr.querySelector('input:not([type=checkbox]):not([type=hidden]), select, textarea'); }).length;
      if (formRows > rows.length * 0.3) return;
      // 칸별 통계
      var stat = h.cols.map(function (c, i) {
        var key = c.name || ('#' + i), vals = rows.map(function (r) { return r.text[key]; });
        var filled = vals.filter(Boolean);
        return {
          key: key, name: c.name, i: i,
          fill: filled.length / rows.length,
          avg: filled.reduce(function (s, v) { return s + v.length; }, 0) / Math.max(1, filled.length),
          num: filled.filter(function (v) { return NUM_RE.test(v); }).length / Math.max(1, filled.length),
          date: filled.filter(function (v) { return DATE_RE.test(v); }).length / Math.max(1, filled.length),
          distinct: Object.keys(filled.reduce(function (o, v) { o[v] = 1; return o; }, {})).length
        };
      });
      var ACTION_VAL = /^(내용\s*)?(보기|상세|상세보기|수정|수정하기|삭제|인쇄|출력|선택|열기|확인|다운로드|첨부|등록하기|작성하기|바로가기)$|^-$/;
      stat.forEach(function (s) { // 값이 모두 같은 버튼 글자인 칸("수정", "내용보기")은 보조 정보에서 뺀다
        var vals = rows.map(function (r) { return r.text[s.key]; }).filter(Boolean);
        s.action = vals.length && vals.filter(function (v) { return ACTION_VAL.test(v); }).length / vals.length > 0.8;
        var cnt = {}, top = 0; vals.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; if (cnt[v] > top) top = cnt[v]; });
        s.flat = vals.length >= 5 && top / vals.length >= 0.7; // 거의 모든 줄이 같은 값(예: 등록여부 "종료")이면 보조 줄에서 뺀다
      });
      // 화면별로 카드에 보일 필요가 없는 칸 (사용자 지시: 주간회의 "등록여부"). 상세 창에는 그대로 남는다
      var HIDE_COLS = [[/\/its\/sales\/index[^/]*\.html?$/i, /^등록여부$/]];
      HIDE_COLS.forEach(function (h) { if (h[0].test(path)) stat.forEach(function (s) { if (h[1].test(s.name || "")) s.action = true; }); });
      var data = stat.filter(function (s) { return s.name && !SKIP_COL.test(s.name.replace(/\s/g, '')) && s.fill > 0.05 && !s.action; });
      // 숫자표 판단은 rwd.js matrixify 와 같은 기준 (열 이름 8개 이상 + 첫 열을 뺀 비어 있지 않은 칸의 60% 이상이 숫자 또는 "-")
      // → 양쪽이 모두 건너뛰어 자동 카드로 남는 표가 생기지 않게 한다
      var MX_NUM = /^[-+]?[\d,]*\.?\d+\s*(%|원|건|개|명|시간|일)?$|^-$/, numCells = 0, allCells = 0;
      rows.forEach(function (r) { Array.prototype.forEach.call(r.tr.cells, function (c, i) { if (!i) return; var v = txt(c); if (!v) return; allCells++; if (MX_NUM.test(v)) numCells++; }); });
      if (named.length >= 8 && allCells && numCells / allCells >= 0.6) return; // 숫자표 → matrixify
      var used = {};
      var take = function (s) { if (s) used[s.key] = 1; return s; };
      var free = function (s) { return !used[s.key]; };
      var title = take(data.filter(function (s) { return TITLE_COL.test(s.name) && s.num < 0.5 && s.date < 0.5; })[0] ||
        data.filter(function (s) { return s.num < 0.5 && s.date < 0.5; }).sort(function (a, b) { return b.avg * b.fill - a.avg * a.fill; })[0]);
      if (!title) return;
      var badge = take(data.filter(function (s) { return free(s) && BADGE_COL.test(s.name) && s.distinct <= 8 && s.distinct > 1 && s.avg <= 8; })[0]);
      var money = data.filter(function (s) { return free(s) && MONEY_COL.test(s.name) && s.num > 0.6; })[0];
      var date = data.filter(function (s) { return free(s) && (DATE_COL.test(s.name) || s.date > 0.7) && s.date > 0.5; })[0];
      var right = take(money || date);
      var meta = data.filter(function (s) { return free(s) && s.avg <= 24 && s.fill > 0.3 && !s.flat; }).slice(0, 3);
      if (money && date && free(date)) { meta = [date].concat(meta.filter(function (s) { return s !== date; })).slice(0, 3); }
      var thisYear = String(new Date().getFullYear()).slice(2);
      var short = function (v, s) { // 2026-12-07 17:58:00 → 12.07 17:58 (올해가 아니면 25.12.07)
        if (!s || s.date <= 0.5 || !v) return v;
        var m = /^(?:20)?(\d\d)[-./](\d{1,2})[-./](\d{1,2})\s*(\d{1,2}:\d{2})?/.exec(v);
        if (!m) return v;
        return (m[1] !== thisYear ? m[1] + '.' : '') + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2) + (m[4] ? ' ' + m[4] : '');
      };
      // 한 줄에 날짜가 둘 이상 보이면 칸 이름(등록일 → 등록)을 앞에 붙인다
      var multiDate = [right].concat(meta).filter(function (s) { return s && s.date > 0.5; }).length > 1;
      var dname = function (s) { return s.name.replace(/(일자|일시|날짜|요청일|일)$/, '').replace(/\s/g, '') || s.name; };
      var chipList = badge ? topValues(rows, [badge.key], 5) : [];
      var hdr = (function () { // 목록 제목: ① 표 위 가까운 h1~h4 ② 왼쪽 메뉴에서 지금 페이지 링크 글자 ③ 문서 제목
        var n = t, k = 0;
        while (n && k < 30) { n = n.previousElementSibling || n.parentElement; k++; if (n && /^H[1-4]$/.test(n.tagName) && txt(n).length < 30 && txt(n)) return txt(n); }
        // 제목이 그림인 경우 (예: #bbs_img 의 text_notice2.gif): 바로 앞 형제 안의 그림 alt, 없으면 파일 이름으로
        var prev = t.previousElementSibling, pimg = prev && (prev.tagName === 'IMG' ? prev : prev.querySelector('img'));
        if (pimg) {
          if (pimg.alt && pimg.alt.length < 20) return pimg.alt;
          var IMG_TITLE = { notice: '공지사항', board: '게시판', schedule: '일정', news: '소식' };
          var fn = (pimg.getAttribute('src') || '').split('/').pop().toLowerCase();
          for (var key in IMG_TITLE) if (fn.indexOf(key) > -1) return IMG_TITLE[key];
        }
        // 제목 태그 대신 큰 글씨(20px 이상)로 쓴 제목: 표 바로 위쪽에서 가장 가까운 것
        var all = $$('body *'), at = all.indexOf(t);
        for (var j = at - 1, seen = 0; j >= 0 && seen < 400; j--, seen++) {
          var e = all[j];
          if (/^(OPTION|SELECT|SCRIPT|STYLE|BUTTON|INPUT|TEXTAREA)$/.test(e.tagName) || e.closest('#side, #header, select, .rwdt-view')) continue;
          var own = Array.prototype.filter.call(e.childNodes, function (nd) { return nd.nodeType === 3; }).map(function (nd) { return nd.textContent; }).join('').replace(/\s+/g, ' ').trim();
          if (own && own.length >= 2 && own.length <= 40 && parseFloat(getComputedStyle(e).fontSize) >= 20) return own;
        }
        var here = path.replace(/\/index\.html?$/, '/');
        var side = document.getElementById('side'), links = side ? $$('a[href]', side) : [];
        for (var i = 0; i < links.length; i++) {
          if (/^(#|javascript:)/i.test(links[i].getAttribute('href'))) continue; // "#" 은 지금 주소로 풀려서 잘못 맞는다
          var lp = links[i].pathname ? links[i].pathname.replace(/\/index\.html?$/, '/') : '';
          if (lp === here && txt(links[i]) && txt(links[i]).length < 20) return txt(links[i]);
        }
        var dt = document.title.replace(/[-|:].*$/, '').trim();
        return dt && dt !== '그룹웨어' ? dt : '목록';
      })();
      listView(found, {
        title: hdr, searchHint: '검색', compact: true, pageSize: 50,
        chips: chipList.length > 1 ? function () { return chipList.map(function (k) { return { label: k, value: function (r) { return r.text[badge.key] === k; } }; }); } : null,
        card: function (r) {
          // 제목 끝의 "( 2026년 12월 08일 )" 같은 날짜 괄호는 떼어 오른쪽에 짧게 (12.08(월)) — 오른쪽 칸이 비어 있을 때만
          var tt = r.text[title.key] || '', tDate = '';
          var tm = !right && /\s*[(\[]\s*(\d{4})\s*[년.\-/]\s*(\d{1,2})\s*[월.\-/]\s*(\d{1,2})\s*일?\s*[)\]]\s*$/.exec(tt);
          if (tm) {
            var td = new Date(+tm[1], +tm[2] - 1, +tm[3]);
            tt = tt.slice(0, tm.index).trim();
            tDate = (tm[1] !== String(new Date().getFullYear()) ? tm[1].slice(2) + '.' : '') + ('0' + tm[2]).slice(-2) + '.' + ('0' + tm[3]).slice(-2) + '(' + WEEK[td.getDay()] + ')';
          }
          return {
            title: tt || '(내용 없음)', wrap: true,
            badge: badge ? r.text[badge.key] : '', badgeClass: '',
            right: tDate || (right ? (right.date > 0.5 && multiDate ? dname(right) + ' ' : '') + short(r.text[right.key], right) + (right === money && r.text[right.key] && !/원$/.test(r.text[right.key]) ? '원' : '') : ''),
            meta: meta.map(function (s) { // 숫자·짧은 기호(○, X, 1일)는 무엇인지 알 수 있게 칸 이름을 붙인다
              var v = short(r.text[s.key], s);
              if (v && s.date > 0.5 && multiDate) return dname(s) + ' ' + v; // 날짜가 둘 이상이면 무슨 날짜인지 붙인다
              return v && (s.date <= 0.5 && (s.num > 0.8 || v.length <= 3) ? s.name + ' ' + v : v); })
          };
        },
        detail: function (r) {
          var acts = [], seen = {};
          h.cols.forEach(function (c, i) {
            var key = c.name || ('#' + i), cell = r.cell[key];
            if (!cell || acts.length >= 3) return;
            var a = cell.querySelector('a[href]');
            if (!a || seen[a.href]) return;
            var href = a.getAttribute('href') + ' ' + (a.getAttribute('onclick') || '');
            if (DANGER_HREF.test(href) || /^#?$/.test(a.getAttribute('href')) && !a.getAttribute('onclick')) return;
            if (/^[\d,.\s-]+$/.test(txt(a))) return; // 130 같은 번호 링크는 버튼으로 만들지 않는다
            seen[a.href] = 1;
            var isView = key === title.key || /^(내용\s*)?(보기|상세|상세보기|열기)$/.test(txt(a));
            if (isView && acts.some(function (x) { return x.view; })) return;
            acts.push({ view: isView, label: isView ? '내용 보기' : (txt(a) && txt(a).length <= 6 ? txt(a) : (c.name || '열기')), run: pressLink(a) });
          });
          acts.sort(function (x, y) { return (x.view ? 1 : 0) - (y.view ? 1 : 0); }); // 내용 보기가 마지막(강조)
          return { title: r.text[title.key] || '상세', sub: badge && r.text[badge.key] ? '<span class="rwdt-badge">' + esc(r.text[badge.key]) + '</span>' : '',
            rows: detailRows(r, h.cols, [title.key]).filter(function (x) { return !ACTION_VAL.test(String(x[1]).trim()); }), actions: acts };
        }
      });
    });
  }

  function run() {
    PROFILES.forEach(function (p) {
      if (!p.page.test(path)) return;
      try {
        if (p.custom) return p.custom();
        var found = findTable(p.need);
        if (found) p.run(found);
      } catch (e) { if (window.console) console.warn('[rwd-tables]', e); }
    });
    try { autoLists(); } catch (e) { if (window.console) console.warn('[rwd-tables] auto', e); }
  }
  // defer 가 아닌 일반 스크립트로 <head> 에서 읽히고, 문서 해석이 끝나는 순간(interactive) 실행한다.
  // 이 시점은 defer 스크립트(rwd.js)보다 항상 먼저라, 블록 위치와 상관없이 자동 카드보다 먼저 표를 맡는다.
  var done = false;
  function once() { if (done || document.readyState === 'loading') return; done = true; run(); }
  if (document.readyState === 'loading') document.addEventListener('readystatechange', once); else once();
})();
