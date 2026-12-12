/* 4P 이벤트 · 소식 게시판 (목록 + 상세) */
(function () {
  'use strict';
  var LIST = (window.EVENTS || []).slice();
  var TYPE = { event: '이벤트', news: '소식', notice: '공지' };
  var ICON = {
    house: '<path d="M8 54h48M14 54V28l18-14 18 14v26M26 54V40h12v14"/><path d="M4 30L32 8l28 22"/>',
    mountain: '<path d="M4 54l18-28 10 14 8-10 20 24z"/><circle cx="46" cy="14" r="6"/>',
    bag: '<path d="M10 26h44l-4 30H14z"/><path d="M20 26c0-8 5-14 12-14s12 6 12 14"/>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());

  function status(e) {
    if (e.regular) return { key: 'regular', label: '정기 이벤트' };
    if (e.end && today > e.end) return { key: 'ended', label: '종료' };
    if (e.start && today < e.start) return { key: 'soon', label: '오픈 예정' };
    if (e.end) return { key: 'live', label: '진행중' };
    return { key: 'post', label: TYPE[e.type] || '소식' };
  }
  function fmt(d) { return d ? d.replace(/-/g, '.') : ''; }
  function period(e) {
    if (e.regular) return '상시 · 정기 운영';
    if (e.start && e.end) return fmt(e.start) + ' – ' + fmt(e.end);
    if (e.start) return fmt(e.start);
    return '';
  }
  function dday(e) {
    if (!e.end || today > e.end || (e.start && today < e.start)) return '';
    var diff = Math.round((new Date(e.end + 'T00:00:00') - new Date(today + 'T00:00:00')) / 86400000);
    return diff === 0 ? 'D-DAY' : 'D-' + diff;
  }
  function visual(e, cls) {
    var inner = e.cover
      ? '<img src="' + esc(e.cover) + '" alt="" loading="lazy"' + (e.coverFit === 'contain' ? ' class="is-contain"' : '') + ' />'
      : (e.icon ? '<svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[e.icon] + '</svg>' : '') +
        '<span class="bv__en">' + esc(e.en || '') + '</span>';
    return '<div class="' + cls + ' tone-' + (e.tone || 'gold') + (e.cover ? ' has-img' : '') + '">' + inner + '</div>';
  }

  // 종료된 항목은 뒤로
  LIST.sort(function (a, b) {
    var ea = status(a).key === 'ended', eb = status(b).key === 'ended';
    return ea === eb ? 0 : ea ? 1 : -1;
  });

  /* ---------- 목록 ---------- */
  var board = document.getElementById('eventBoard');
  if (board) {
    var pinned = LIST.filter(function (e) { return e.pinned && status(e).key !== 'ended'; })[0];
    var feat = document.getElementById('eventFeatured');
    if (feat && pinned) {
      var st = status(pinned);
      feat.innerHTML =
        '<a class="board-feature reveal" href="event-view.html?id=' + encodeURIComponent(pinned.id) + '">' +
          '<div class="board-feature__text">' +
            '<p class="board-badges"><span class="bb bb--' + st.key + '">' + st.label + '</span>' +
              (dday(pinned) ? '<span class="bb bb--dday">' + dday(pinned) + '</span>' : '') + '</p>' +
            '<p class="board-feature__en">' + esc(pinned.en || '') + '</p>' +
            '<h2>' + esc(pinned.title) + '</h2>' +
            '<p class="board-feature__sum">' + esc(pinned.summary) + '</p>' +
            '<p class="board-feature__period">' + esc(period(pinned)) + '</p>' +
            '<span class="btn btn--ivory">자세히 보기 <span class="arrow">→</span></span>' +
          '</div>' +
          visual(pinned, 'board-feature__visual') +
        '</a>';
    }

    var filterBox = document.getElementById('eventFilter');
    var types = ['all'].concat(Object.keys(TYPE).filter(function (t) { return LIST.some(function (e) { return e.type === t; }); }));
    filterBox.innerHTML = types.map(function (t, i) {
      var n = t === 'all' ? LIST.length : LIST.filter(function (e) { return e.type === t; }).length;
      return '<button type="button" class="' + (i ? '' : 'is-active') + '" data-type="' + t + '">' + (t === 'all' ? '전체' : TYPE[t]) + ' <small>' + n + '</small></button>';
    }).join('');

    function render(type) {
      var items = LIST.filter(function (e) { return type === 'all' || e.type === type; });
      board.innerHTML = items.length ? items.map(function (e) {
        var st = status(e);
        return '<a class="board-card' + (st.key === 'ended' ? ' is-ended' : '') + '" href="event-view.html?id=' + encodeURIComponent(e.id) + '">' +
          visual(e, 'board-card__visual') +
          '<div class="board-card__body">' +
            '<p class="board-badges"><span class="bb bb--type">' + (TYPE[e.type] || '') + '</span><span class="bb bb--' + st.key + '">' + st.label + '</span>' +
              (dday(e) ? '<span class="bb bb--dday">' + dday(e) + '</span>' : '') + '</p>' +
            '<h3>' + esc(e.title) + '</h3>' +
            '<p class="board-card__sum">' + esc(e.summary) + '</p>' +
            '<p class="board-card__meta"><span>' + esc(period(e)) + '</span><i>→</i></p>' +
          '</div>' +
        '</a>';
      }).join('') : '<p class="board-empty">등록된 소식이 없습니다.</p>';
    }
    filterBox.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-type]');
      if (!b) return;
      Array.prototype.forEach.call(filterBox.children, function (x) { x.classList.toggle('is-active', x === b); });
      render(b.getAttribute('data-type'));
    });
    render('all');
  }

  /* ---------- 상세 ---------- */
  var view = document.getElementById('eventView');
  if (view) {
    var id = new URLSearchParams(location.search).get('id');
    var idx = -1;
    LIST.forEach(function (e, i) { if (e.id === id) idx = i; });
    var e = LIST[idx];
    if (!e) {
      view.innerHTML = '<div class="container ev-missing"><h1 class="title"><span class="en">Not</span> <span class="en en--italic accent">found.</span></h1>' +
        '<p>요청하신 소식을 찾을 수 없습니다. 종료되었거나 주소가 변경되었을 수 있어요.</p>' +
        '<a class="btn btn--dark" href="event.html">이벤트 목록으로</a></div>';
      return;
    }
    document.title = e.title + ' — AIRKICK ADULT';
    var st = status(e);
    var prev = LIST[idx - 1], next = LIST[idx + 1];
    view.innerHTML =
      '<section class="ev-hero">' +
        '<div class="container ev-hero__grid">' +
          '<div>' +
            '<a class="ev-back" href="event.html">← 이벤트 · 소식 목록</a>' +
            '<p class="board-badges"><span class="bb bb--type">' + (TYPE[e.type] || '') + '</span><span class="bb bb--' + st.key + '">' + st.label + '</span>' +
              (dday(e) ? '<span class="bb bb--dday">' + dday(e) + '</span>' : '') + '</p>' +
            '<p class="ev-hero__en">' + esc(e.en || '') + '</p>' +
            '<h1>' + esc(e.title) + '</h1>' +
            '<p class="ev-hero__sum">' + esc(e.summary) + '</p>' +
            (period(e) ? '<p class="ev-hero__period"><span>기간</span>' + esc(period(e)) + '</p>' : '') +
          '</div>' +
          visual(e, 'ev-hero__visual') +
        '</div>' +
      '</section>' +
      '<section class="section ev-body">' +
        '<div class="container ev-body__grid">' +
          '<article class="ev-article">' +
            (e.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            (e.tags && e.tags.length ? '<p class="ev-tags">' + e.tags.map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</p>' : '') +
          '</article>' +
          '<aside class="ev-info">' +
            '<h2>Information</h2>' +
            '<dl>' + (e.details || []).map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl>' +
            '<a class="btn btn--blue btn--block" href="index.html#consult">이 이벤트 상담 신청 <span class="arrow">→</span></a>' +
            '<a class="btn btn--line btn--block" data-site="instagram" data-keep-text target="_blank" rel="noopener" href="' + esc((window.SITE || {}).instagram || '#') + '">Instagram 소식 보기</a>' +
          '</aside>' +
        '</div>' +
        '<nav class="container ev-nav" aria-label="이전/다음 소식">' +
          (prev ? '<a href="event-view.html?id=' + encodeURIComponent(prev.id) + '"><small>← 이전</small>' + esc(prev.title) + '</a>' : '<span></span>') +
          '<a class="ev-nav__list" href="event.html">목록</a>' +
          (next ? '<a class="ev-nav__next" href="event-view.html?id=' + encodeURIComponent(next.id) + '"><small>다음 →</small>' + esc(next.title) + '</a>' : '<span></span>') +
        '</nav>' +
      '</section>';
  }
})();
