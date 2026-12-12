/* 공통 헤더 · 푸터 (모든 페이지에서 공유) */
(function () {
  'use strict';
  var S = window.SITE || {};
  var page = document.body.getAttribute('data-page') || '';

  var MENU = [
    { key: 'home', href: 'index.html', en: 'Home', ko: '홈' },
    { key: 'class', href: 'class.html', en: 'Class', ko: '수업' },
    { key: 'coach', href: 'coach.html', en: 'Coach', ko: '강사진' },
    { key: 'event', href: 'event.html', en: 'Event', ko: '이벤트' },
    { key: 'admin', href: 'admin.html', en: 'Admin', ko: '운영자 코너' }
  ];

  var logo =
    '<a href="index.html" class="logo" aria-label="AIRKICK ADULT 홈">' +
      '<img src="assets/img/logo-airkick.png" alt="" class="logo__img" width="40" height="44" />' +
      '<span class="logo__text"><span class="logo__mark">AIRKICK</span><span class="logo__sub">Adult</span></span>' +
    '</a>';

  var links = MENU.map(function (m) {
    var cur = m.key === page ? ' aria-current="page"' : '';
    return '<a href="' + m.href + '"' + cur + '><span class="nav__en">' + m.en + '</span><span class="nav__ko">' + m.ko + '</span></a>';
  }).join('');

  var header =
    '<div class="header__inner container">' + logo +
      '<nav class="nav" id="nav" aria-label="주요 메뉴">' + links +
        '<a href="mypage.html" class="nav__my"' + (page === 'my' ? ' aria-current="page"' : '') + '>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>' +
          '<span>내 예약</span></a>' +
        '<a href="index.html#consult" class="nav__cta">상담 예약</a>' +
      '</nav>' +
      '<button class="menu-btn" id="menuBtn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>' +
    '</div>';

  var footer =
    '<div class="container">' +
      '<div class="footer__top">' +
        '<div class="footer__brand">' +
          '<a href="index.html" class="logo logo--light"><img src="assets/img/logo-airkick.png" alt="" class="logo__img" width="40" height="44" />' +
          '<span class="logo__text"><span class="logo__mark">AIRKICK</span><span class="logo__sub">Adult</span></span></a>' +
          '<p class="footer__slogan">Premium Taekwondo Lifestyle</p>' +
          '<p class="footer__ko">강해지는 즐거움, 달라지는 나.</p>' +
        '</div>' +
        '<nav class="footer__nav" aria-label="푸터 메뉴">' +
          MENU.map(function (m) { return '<a href="' + m.href + '">' + m.en + '</a>'; }).join('') +
          '<a href="mypage.html">My</a>' +
        '</nav>' +
        '<dl class="footer__info">' +
          '<div><dt>Tel</dt><dd><a href="tel:' + (S.phone || '').replace(/[^0-9]/g, '') + '">' + S.phone + '</a></dd></div>' +
          '<div><dt>Address</dt><dd>' + S.address + '</dd></div>' +
          '<div><dt>Hours</dt><dd>' + S.hours + '</dd></div>' +
        '</dl>' +
      '</div>' +
      '<div class="footer__bottom">' +
        '<p>© ' + new Date().getFullYear() + ' AIRKICK TAEKWONDO. All rights reserved.</p>' +
        '<div class="sns">' +
          '<a href="' + S.instagram + '" target="_blank" rel="noopener" aria-label="Instagram">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg></a>' +
          '<a href="' + S.blog + '" target="_blank" rel="noopener" aria-label="Blog"><span class="sns__b">b</span></a>' +
        '</div>' +
      '</div>' +
    '</div>';

  var h = document.getElementById('siteHeader');
  if (h) { h.className = 'header'; h.innerHTML = header; }
  var f = document.getElementById('siteFooter');
  if (f) { f.className = 'footer'; f.innerHTML = footer; }

  if (page !== 'admin') {
    var cta = document.createElement('a');
    cta.href = 'index.html#consult';
    cta.className = 'float-cta';
    cta.textContent = '상담 예약';
    document.body.appendChild(cta);
  }

  /* data-site="phone" 등 → 설정값 채우기 */
  document.querySelectorAll('[data-site]').forEach(function (el) {
    var k = el.getAttribute('data-site');
    if (S[k] == null) return;
    if (el.tagName === 'A') {
      if (k === 'phone') el.href = 'tel:' + S.phone.replace(/[^0-9]/g, '');
      else el.href = S[k];
      if (!el.hasAttribute('data-keep-text')) el.textContent = S[k];
    } else {
      el.textContent = S[k];
    }
  });
})();
