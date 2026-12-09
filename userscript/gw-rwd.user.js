// ==UserScript==
// @name         그룹웨어 새 화면 (반응형)
// @namespace    https://its.itket.com/groupware-rwd/
// @version      2026.12.09.3
// @description  사내 그룹웨어(itketweb.cafe24.com)를 휴대폰에 맞는 새 화면으로 보여 줍니다. 내 브라우저에서만 바뀌고 서버·다른 직원 화면은 그대로입니다.
// @match        https://itketweb.cafe24.com/*
// @match        http://itketweb.cafe24.com/*
// @exclude      https://itketweb.cafe24.com/its/ad-insight/*
// @exclude      http://itketweb.cafe24.com/its/ad-insight/*
// @run-at       document-start
// @grant        none
// @noframes
// @updateURL    https://its.itket.com/groupware-rwd/userscript/gw-rwd.user.js
// @downloadURL  https://its.itket.com/groupware-rwd/userscript/gw-rwd.user.js
// ==/UserScript==

/*
 * 하는 일: 진짜 그룹웨어 화면의 <head> 에 반응형 CSS·JS 를 붙인다 (미리보기 서버의 inject-head.html 과 같은 태그·순서).
 * - 파일은 its.itket.com/groupware-rwd/css/ (GitHub Pages, 원본은 itketweb.cafe24.com 저장소에서 한쪽 방향 복사)
 * - 비밀번호·데이터는 어디로도 보내지 않는다. 그룹웨어와 브라우저 사이에 끼는 서버가 없다
 * - 끄기: 확장 앱(Tampermonkey·Userscripts)에서 이 스크립트를 끈다
 * - 반응형 파일을 새로 올리면 아래 V 와 @version 을 올린다 (확장이 @updateURL 로 자동 갱신)
 */
(function () {
  'use strict';
  if (window.__gwRwdUserscript) return;
  window.__gwRwdUserscript = true;

  var V = '2026120902';
  var BASE = 'https://its.itket.com/groupware-rwd/css/';

  function el(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function target() { return document.head || document.documentElement; }

  function inject() {
    var t = target();
    t.appendChild(el('link', { rel: 'stylesheet', href: BASE + 'rwd-tables.css?v=' + V }));
    var s1 = el('script', { src: BASE + 'rwd-tables.js?v=' + V, charset: 'utf-8' });
    s1.async = false; // 순서 유지: rwd-tables.js → rwd.js
    t.appendChild(s1);
    if (!document.querySelector('meta[name="viewport"]')) {
      t.appendChild(el('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }));
    }
    t.appendChild(el('link', { rel: 'stylesheet', href: BASE + 'rwd.css?v=' + V }));
    var s2 = el('script', { src: BASE + 'rwd.js?v=' + V, charset: 'utf-8' });
    s2.async = false;
    t.appendChild(s2);
  }

  // 미리보기와 같이 </head> 끝(그룹웨어 자체 CSS 뒤)에 넣어야 반응형 규칙이 원래 CSS 에 덮이지 않는다.
  // 그래서 <head> 가 다 읽혀 <body> 가 생기는 순간을 기다렸다가 head 맨 끝에 붙인다 (없으면 문서가 읽힌 뒤)
  if (document.body) { inject(); return; }
  var done = false, mo = null;
  function go() {
    if (done || !document.body) return;
    done = true;
    if (mo) mo.disconnect();
    inject();
  }
  // 예비: 문서가 다 읽히면 (아래 감시가 실패해도 반드시 붙도록 먼저 등록)
  document.addEventListener('DOMContentLoaded', go);
  // 아주 이른 시점에는 <html> 도 아직 없을 수 있어 항상 있는 document 를 감시한다 (2026-12-09 실측)
  try {
    mo = new MutationObserver(go);
    mo.observe(document, { childList: true, subtree: true });
  } catch (e) { /* DOMContentLoaded 로 붙는다 */ }
})();
