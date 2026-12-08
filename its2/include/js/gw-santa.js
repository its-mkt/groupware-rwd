/*!
 * 그룹웨어 헤더 산타 썰매 애니메이션 (시안 B: 물결 비행 + 반짝이 꼬리)
 * 사용법: 애니메이션을 넣을 자리에 <div class="gw-santa"></div> 를 두고 이 파일을 불러온다.
 *   - 칸의 크기는 바깥 CSS 로 정한다 (예: width:670px; height:64px). 썰매는 칸 안에서만 움직인다.
 *   - 배경은 투명하고, 클릭을 막지 않는다 (pointer-events:none).
 *   - 옵션: data-duration="10" (한 번 지나가는 데 걸리는 초), data-size="170" (썰매 너비 px), data-fade="110" (양 끝이 연해지는 폭 px)
 *           data-banner="Merry Christmas" (썰매 뒤에 따라오는 깃발 글자, 빈 값이면 깃발 없음)
 */
(function () {
  'use strict';
  if (window.__gwSantaLoaded) return;
  window.__gwSantaLoaded = true;

  var CSS = '' +
    '.gw-santa{position:relative;overflow:hidden;pointer-events:none;line-height:0;background:transparent;' +
      '-webkit-mask-image:linear-gradient(to right,transparent 0,#000 var(--gws-fade,110px),#000 calc(100% - var(--gws-fade,110px)),transparent 100%);' +
      'mask-image:linear-gradient(to right,transparent 0,#000 var(--gws-fade,110px),#000 calc(100% - var(--gws-fade,110px)),transparent 100%)}' +
    '.gw-santa *{box-sizing:border-box}' +
    '.gws-track{position:absolute;top:0;left:0;width:100%;height:100%;animation:gwsCross var(--gws-dur,10s) linear infinite}' +
    '.gws-flyer{position:absolute;left:0;top:50%;width:var(--gws-w,170px);margin-top:calc(var(--gws-w,170px) * -0.15);transform:translateX(-100%)}' +
    '.gws-flag{position:absolute;right:97%;top:calc(var(--gws-w,170px) * 0.005);width:var(--gws-tail,0px);transform-origin:100% 70%;animation:gwsFlag 1.6s ease-in-out infinite alternate}' +
    '.gws-flag svg{display:block;width:100%;height:auto;max-width:none;overflow:visible}' +
    '.gws-rip{animation:gwsRipple .95s ease-in-out infinite}' +
    '.gws-wave{animation:gwsWave calc(var(--gws-dur,10s) / 3) ease-in-out infinite}' +
    '.gws-flyer svg{display:block;width:100%;height:auto;max-width:none;overflow:visible}' +
    '.gws-leg{transform-box:fill-box;transform-origin:50% 0;animation:gwsGallop .45s ease-in-out infinite alternate}' +
    '.gws-arm{transform-box:fill-box;transform-origin:50% 100%;animation:gwsArm .55s ease-in-out infinite alternate}' +
    '.gws-nose{animation:gwsGlow .9s ease-in-out infinite alternate}' +
    '.gws-spark{position:absolute;width:6px;height:6px;animation:gwsSpark 1.3s ease-out forwards}' +
    '.gws-spark:before,.gws-spark:after{content:"";position:absolute;top:0;left:0;right:0;bottom:0;background:#ffcc33;' +
      'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}' +
    '.gws-spark:after{background:#fff6c8;transform:scale(.45)}' +
    '@keyframes gwsCross{from{transform:translateX(0)}to{transform:translateX(calc(100% + var(--gws-w,170px) + var(--gws-tail,0px)))}}' +
    '@keyframes gwsWave{0%,100%{transform:translateY(var(--gws-amp,6px)) rotate(2deg)}50%{transform:translateY(calc(var(--gws-amp,6px) * -1)) rotate(-2deg)}}' +
    '@keyframes gwsFlag{from{transform:rotate(-2deg)}to{transform:rotate(1.5deg)}}' +
    '@keyframes gwsRipple{0%,100%{transform:translateY(var(--gws-ra,1px))}50%{transform:translateY(calc(var(--gws-ra,1px) * -1))}}' +
    '@keyframes gwsGallop{from{transform:rotate(38deg)}to{transform:rotate(-32deg)}}' +
    '@keyframes gwsArm{from{transform:rotate(-18deg)}to{transform:rotate(22deg)}}' +
    '@keyframes gwsGlow{from{filter:drop-shadow(0 0 1px #ff3b3b)}to{filter:drop-shadow(0 0 4px #ff3b3b) drop-shadow(0 0 7px #ff6b6b)}}' +
    '@keyframes gwsSpark{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(-28px,8px) scale(.25)}}' +
    '@media (prefers-reduced-motion:reduce){.gws-track,.gws-wave,.gws-leg,.gws-arm,.gws-nose,.gws-flag,.gws-rip{animation-play-state:paused}}';

  function deer(x, y, rudolph, phase) {
    var d1 = (-phase).toFixed(2), d2 = (-phase - 0.225).toFixed(2);
    function leg(lx, delay, shade) {
      return '<g class="gws-leg" style="animation-delay:' + delay + 's"><rect x="' + lx + '" y="33" width="3.6" height="15" rx="1.8" fill="' + shade + '"/>' +
             '<rect x="' + (lx - 0.4) + '" y="46" width="4.4" height="3.2" rx="1.2" fill="#2b1a0e"/></g>';
    }
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      leg(17, d2, '#5c391c') + leg(43, d1, '#5c391c') +
      '<ellipse cx="9" cy="25" rx="4.2" ry="3" fill="#f3e3c8"/>' +
      '<ellipse cx="28" cy="29" rx="20" ry="10" fill="#8b5a2b"/>' +
      '<ellipse cx="30" cy="33.5" rx="13" ry="4.5" fill="#c08a55"/>' +
      leg(13, d1, '#7a4c25') + leg(39, d2, '#7a4c25') +
      '<path d="M39 25 L47 9 L56 11 L49 30 Z" fill="#8b5a2b"/>' +
      '<path d="M52 6 L48 -3 M50 1 L45 -1 M49 -1 L47 -6 M56 5 L59 -4 M58 0 L63 -2 M59 -3 L62 -7" stroke="#6b4423" stroke-width="1.8" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="55" cy="9.5" rx="8" ry="5.6" fill="#8b5a2b"/>' +
      '<ellipse cx="61.5" cy="11.5" rx="5" ry="3.6" fill="#a87244"/>' +
      '<ellipse cx="49.5" cy="5.5" rx="3.4" ry="1.6" fill="#6e4524" transform="rotate(-30 49.5 5.5)"/>' +
      '<circle cx="56.5" cy="7.6" r="1.25" fill="#1a1a1a"/>' +
      '<circle class="' + (rudolph ? 'gws-nose' : '') + '" cx="66.4" cy="11.4" r="' + (rudolph ? 2.8 : 1.8) + '" fill="' + (rudolph ? '#ff2a2a' : '#2b1a0e') + '"/>' +
      '<path d="M40 19 Q44 25 41 33" stroke="#c8102e" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="42.3" cy="30" r="2" fill="#f2c14e"/>' +
    '</g>';
  }

  function sleighSVG() {
    return '<svg viewBox="0 -10 400 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M96 52 Q160 50 216 44 Q262 40 304 38" stroke="#f2c14e" stroke-width="1.4" fill="none"/>' +
      '<path d="M122 70 Q190 66 230 60 Q280 54 324 52" stroke="#7a4c25" stroke-width="1.6" fill="none"/>' +
      deer(150, 36, false, 0) + deer(222, 32, false, 0.15) + deer(294, 28, true, 0.3) +
      '<ellipse cx="30" cy="44" rx="17" ry="19" fill="#7a5230"/>' +
      '<rect x="20" y="20" width="12" height="11" rx="1.5" fill="#2e86de"/><rect x="25" y="20" width="2.4" height="11" fill="#f2c14e"/>' +
      '<rect x="33" y="24" width="11" height="9" rx="1.5" fill="#20bf6b"/><rect x="37.4" y="24" width="2.2" height="9" fill="#ff4d4d"/>' +
      '<path d="M58 64 Q57 36 74 34 Q91 36 91 64 Z" fill="#d62828"/>' +
      '<rect x="58" y="53" width="33" height="5" fill="#222"/><rect x="71" y="52.2" width="7" height="6.6" rx="1" fill="none" stroke="#f2c14e" stroke-width="1.6"/>' +
      '<path d="M66 25 Q66 44 76 46 Q86 44 86 25 Q81 31 76 31 Q71 31 66 25 Z" fill="#fff"/>' +
      '<circle cx="76" cy="24" r="8" fill="#f5c6a5"/>' +
      '<circle cx="73" cy="22.5" r="1" fill="#222"/><circle cx="79" cy="22.5" r="1" fill="#222"/>' +
      '<ellipse cx="76" cy="27.6" rx="4.6" ry="2" fill="#fff"/>' +
      '<path d="M67.5 19 Q70 6 82 8 Q92 10 97 17 L93 19 Z" fill="#d62828"/>' +
      '<rect x="66.5" y="16.5" width="20" height="5" rx="2.5" fill="#fff"/>' +
      '<circle cx="96.5" cy="17.5" r="3.2" fill="#fff"/>' +
      '<path d="M86 42 Q94 46 96 52" stroke="#d62828" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="96.5" cy="52.5" r="3.4" fill="#2d6a3e"/>' +
      '<g class="gws-arm"><rect x="60" y="21" width="6" height="18" rx="3" fill="#d62828"/><rect x="59.5" y="20" width="7" height="3" rx="1.5" fill="#fff"/><circle cx="63" cy="17.5" r="3.6" fill="#2d6a3e"/></g>' +
      '<path d="M10 50 Q6 84 24 84 L106 84 Q122 84 127 66 L129 56 Q120 62 108 62 L44 62 Q38 40 20 40 Q8 40 10 50 Z" fill="#c8102e"/>' +
      '<path d="M14 52 Q12 76 26 77 L104 77" stroke="#f2c14e" stroke-width="2" fill="none"/>' +
      '<circle cx="62" cy="71" r="4" fill="none" stroke="#f2c14e" stroke-width="1.6"/>' +
      '<path d="M32 84 L32 94 M96 84 L96 94" stroke="#c9a227" stroke-width="3"/>' +
      '<path d="M6 94 L114 94 Q132 94 132 82 Q132 73 123 75" stroke="#c9a227" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '</svg>';
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // 썰매 뒤에 밧줄로 매달려 따라오는 깃발 (오른쪽 끝이 썰매 쪽)
  // 깃발을 세로 조각으로 잘라 조각마다 시차를 두고 위아래로 움직여, 천이 바람에 펄럭이는 것처럼 보이게 한다.
  // 밧줄에 묶인 오른쪽은 조금, 자유로운 왼쪽 끝으로 갈수록 크게 흔들린다.
  var flagSeq = 0;
  function flagSVG(text) {
    var id = 'gwsF' + (++flagSeq), body =
      '<path d="M2 5 L118 4 Q120 15 118 26 L2 27 L10 16 Z" fill="#c8102e"/>' +
      '<path d="M8 7.5 L115.5 6.6 Q117 15 115.5 23.6 L8 24.4 L14 16 Z" fill="none" stroke="#f2c14e" stroke-width="1"/>' +
      '<circle cx="118" cy="4.5" r="1.8" fill="#f2c14e"/><circle cx="118" cy="25.8" r="1.8" fill="#f2c14e"/>' +
      '<text x="64" y="19.4" textLength="96" lengthAdjust="spacingAndGlyphs" text-anchor="middle" font-family="Georgia,Times New Roman,serif" font-style="italic" font-weight="bold" font-size="12" fill="#fff">' + esc(text) + '</text>';
    var W = 4, N = 31, defs = '<g id="' + id + '">' + body + '</g>', slices = '';
    for (var i = 0; i < N; i++) {
      var x = i * W, free = 1 - Math.min(1, (x + W / 2) / 120);   // 0 = 밧줄 쪽, 1 = 끝
      var amp = (0.25 + free * 2.6).toFixed(2), delay = (-i * 0.037).toFixed(3);
      defs += '<clipPath id="' + id + 'c' + i + '"><rect x="' + (x - 0.35) + '" y="-8" width="' + (W + 0.7) + '" height="50"/></clipPath>';
      slices += '<g clip-path="url(#' + id + 'c' + i + ')"><use href="#' + id + '" xlink:href="#' + id + '" class="gws-rip" style="--gws-ra:' + amp + 'px;animation-delay:' + delay + 's"/></g>';
    }
    return '<svg viewBox="0 0 140 34" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true" focusable="false">' +
      '<defs>' + defs + '</defs>' +
      '<path d="M117 15 Q128 15 132 22 Q136 27 141 28" stroke="#7a4c25" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      slices +
    '</svg>';
  }

  function injectCSS() {
    if (document.getElementById('gw-santa-style')) return;
    var st = document.createElement('style');
    st.id = 'gw-santa-style';
    st.appendChild(document.createTextNode(CSS));
    (document.head || document.documentElement).appendChild(st);
  }

  var hosts = [];
  function mount(host) {
    if (host.__gwsMounted) return;
    host.__gwsMounted = true;
    var dur = parseFloat(host.getAttribute('data-duration')) || 10;
    var size = parseFloat(host.getAttribute('data-size')) || 170;
    host.style.setProperty('--gws-dur', dur + 's');
    host.style.setProperty('--gws-w', size + 'px');
    var fade = parseFloat(host.getAttribute('data-fade'));
    host.style.setProperty('--gws-fade', (isNaN(fade) ? 110 : fade) + 'px');
    // 물결 높이는 칸 높이에 맞춰 넘치지 않게 (썰매 높이 ≒ 너비의 0.3)
    var room = Math.max(0, (host.clientHeight - size * 0.3) / 2 - 2);
    host.style.setProperty('--gws-amp', Math.min(room, 10) + 'px');
    var banner = host.getAttribute('data-banner');
    if (banner === null) banner = 'Merry Christmas';
    host.style.setProperty('--gws-tail', banner ? Math.round(size * 0.82) + 'px' : '0px');
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = '<div class="gws-track"><div class="gws-flyer"><div class="gws-wave">' +
      (banner ? '<div class="gws-flag">' + flagSVG(banner) + '</div>' : '') + sleighSVG() + '</div></div></div>';
    hosts.push(host);
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sparkle() {
    if (reduce || document.hidden) return;
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i], fly = host.querySelector('.gws-flyer > .gws-wave > svg');
      if (!fly) continue;
      var tail = host.querySelector('.gws-flag svg') || fly;
      var s = host.getBoundingClientRect(), r = fly.getBoundingClientRect(), f = tail.getBoundingClientRect();
      if (r.right < s.left || f.left > s.right) continue;
      var sp = document.createElement('span');
      sp.className = 'gws-spark';
      var k = 0.6 + Math.random() * 0.9;
      sp.style.width = sp.style.height = (9 * k) + 'px';
      sp.style.left = (f.left - s.left + f.width * 0.03 + Math.random() * 10) + 'px';
      sp.style.top = (f.top - s.top + f.height * (0.45 + Math.random() * 0.3)) + 'px';
      host.appendChild(sp);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1350); })(sp);
    }
  }

  function init() {
    injectCSS();
    var list = document.querySelectorAll('.gw-santa');
    for (var i = 0; i < list.length; i++) mount(list[i]);
    if (hosts.length && !window.__gwSantaTimer) window.__gwSantaTimer = setInterval(sparkle, 80);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
