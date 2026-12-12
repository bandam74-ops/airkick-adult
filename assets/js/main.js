/* AIRKICK ADULT — interactions */
(function () {
  'use strict';
  var S = window.SITE || {};
  var DAYS = ['월', '화', '수', '목', '금'];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Header ---------- */
  var header = $('.header');
  var nav = $('#nav');
  var menuBtn = $('#menuBtn');
  var floatCta = $('.float-cta');
  var lastY = window.scrollY;

  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      var open = nav && nav.classList.contains('is-open');
      header.classList.toggle('is-hidden', !open && y > 500 && y > lastY);
    }
    if (floatCta) floatCta.classList.toggle('is-visible', y > window.innerHeight * 0.7);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!nav) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.classList.toggle('menu-open', open);
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    var els = $all('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) {
      var sib = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      var i = sib.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 0.08, 0.48) + 's';
      io.observe(el);
    });
  }

  /* ---------- Generic tabs ---------- */
  function bindTabs(root) {
    var tabs = $all('[data-tab]', root);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-tab');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        $all('[data-panel]', root).forEach(function (p) {
          var on = p.getAttribute('data-panel') === key;
          p.hidden = !on;
          p.classList.toggle('is-active', on);
        });
      });
    });
  }

  /* ---------- 2P Timetable ---------- */
  function cell(c, extra) {
    return '<div class="tt-cell tt--' + c.type + (extra || '') + '">' +
      '<b>' + esc(c.text) + '</b>' + (c.sub ? '<small>' + esc(c.sub) + '</small>' : '') + '</div>';
  }
  function renderTimetable() {
    var el = $('#timetable');
    if (!el || !window.TIMETABLE) return;
    var T = window.TIMETABLE;

    // Desktop grid
    var g = '<div class="tt-grid" role="table" aria-label="주간 시간표">' +
      '<div class="tt-h" role="columnheader">Time</div><div class="tt-h" role="columnheader">Contents</div>' +
      DAYS.map(function (d) { return '<div class="tt-h tt-h--day" role="columnheader">' + d + '</div>'; }).join('');
    T.forEach(function (r) {
      g += '<div class="tt-time"><b>' + r.time + '</b><small>– ' + r.end + '</small></div>';
      g += '<div class="tt-title">' + esc(r.title) + '</div>';
      if (r.span) g += cell(r.span, ' tt-cell--span');
      else if (r.all) DAYS.forEach(function () { g += cell(r.all); });
      else r.days.forEach(function (c) { g += cell(c); });
    });
    g += '</div>';

    // Mobile: per-day list
    var today = new Date().getDay(); // 0 Sun
    var def = today >= 1 && today <= 5 ? today - 1 : 0;
    var m = '<div class="tt-mobile"><div class="tabs tabs--days" role="tablist">' +
      DAYS.map(function (d, i) {
        return '<button class="tab' + (i === def ? ' is-active' : '') + '" role="tab" aria-selected="' + (i === def) + '" data-tab="d' + i + '">' + d + '</button>';
      }).join('') + '</div>';
    DAYS.forEach(function (d, i) {
      m += '<div class="tt-day-list" data-panel="d' + i + '"' + (i === def ? '' : ' hidden') + '>';
      T.forEach(function (r) {
        var c = r.span || r.all || r.days[i];
        m += '<div class="tt-item tt--' + c.type + '"><span class="tt-item__time">' + r.time + '</span>' +
          '<span class="tt-item__body"><em>' + esc(r.title) + '</em><b>' + esc(c.text) + '</b>' +
          (c.sub ? '<small>' + esc(c.sub) + '</small>' : '') + '</span></div>';
      });
      m += '</div>';
    });
    m += '</div>';

    el.innerHTML = g + m;
    bindTabs($('.tt-mobile', el));
  }

  /* ---------- Consult form (1P · 5P 공용) ---------- */
  var GOALS = ['다이어트', '체력 향상', '스트레스 해소', '체형 교정', '태권도 기술 · 승단', '취미 · 친목'];
  var TIMES = ['평일 오전', '평일 점심', '평일 저녁', '평일 밤', '주말'];

  function chips(name, list, type) {
    return list.map(function (v) {
      return '<label class="chip"><input type="' + (type || 'checkbox') + '" name="' + name + '" value="' + esc(v) + '" /><span>' + esc(v) + '</span></label>';
    }).join('');
  }

  function consultFormHTML(id) {
    return '' +
      '<form class="form" id="' + id + '" novalidate>' +
        '<div class="form__group"><p class="form__label">01 · 기본 인적 사항</p>' +
          '<div class="form__row">' +
            '<label class="field"><span>이름 *</span><input type="text" name="name" autocomplete="name" required /></label>' +
            '<label class="field"><span>연락처 *</span><input type="tel" name="phone" autocomplete="tel" placeholder="010-0000-0000" required /></label>' +
          '</div>' +
          '<div class="form__row">' +
            '<label class="field"><span>나이</span><input type="number" name="age" min="15" max="99" inputmode="numeric" placeholder="예: 32" /></label>' +
            '<fieldset class="field field--chips"><legend>성별</legend>' + chips('gender', ['여성', '남성'], 'radio') + '</fieldset>' +
          '</div>' +
          '<label class="field"><span>하는 일 (간략히)</span><input type="text" name="job" placeholder="예: 사무직, 교사, 자영업, 주부 등" /></label>' +
        '</div>' +

        '<div class="form__group"><p class="form__label">02 · 운동 목적 &amp; 경력</p>' +
          '<fieldset class="field field--chips"><legend>운동 목적 (복수 선택)</legend>' + chips('goal', GOALS) + '</fieldset>' +
          '<label class="field"><span>운동 경력</span><select name="career">' +
            '<option value="">선택해 주세요</option><option>운동 경험 없음</option><option>1년 미만</option><option>1~3년</option><option>3년 이상</option><option>태권도 유경험자</option>' +
          '</select></label>' +
        '</div>' +

        '<div class="form__group"><p class="form__label">03 · 상담 가능 시간</p>' +
          '<fieldset class="field field--chips"><legend>희망 시간대 (복수 선택)</legend>' + chips('time', TIMES) + '</fieldset>' +
          '<label class="field"><span>남기실 말씀</span><textarea name="message" rows="3" placeholder="목표, 체형 고민, 궁금한 점을 자유롭게 적어주세요."></textarea></label>' +
        '</div>' +

        '<label class="agree"><input type="checkbox" name="agree" required /><span>상담을 위한 개인정보 수집 및 이용에 동의합니다. (필수)</span></label>' +
        '<button type="submit" class="btn btn--blue btn--block">상담 예약 신청하기</button>' +
        '<p class="form__msg" role="status" aria-live="polite"></p>' +
      '</form>';
  }

  function collect(form) {
    function all(n) { return $all('input[name="' + n + '"]:checked', form).map(function (i) { return i.value; }); }
    var E = form.elements;
    return {
      name: E.name.value.trim(),
      phone: E.phone.value.trim(),
      age: E.age.value.trim(),
      gender: all('gender').join(''),
      job: E.job.value.trim(),
      goal: all('goal'),
      career: E.career.value,
      time: all('time'),
      message: E.message.value.trim(),
      page: location.pathname.split('/').pop() || 'index.html',
      createdAt: new Date().toISOString()
    };
  }

  function toText(d) {
    return [
      '[AIRKICK ADULT 상담 예약]',
      '이름: ' + d.name,
      '연락처: ' + d.phone,
      '나이: ' + (d.age || '-') + ' / 성별: ' + (d.gender || '-'),
      '하는 일: ' + (d.job || '-'),
      '운동 목적: ' + (d.goal.join(', ') || '-'),
      '운동 경력: ' + (d.career || '-'),
      '상담 가능 시간: ' + (d.time.join(', ') || '-'),
      '메모: ' + (d.message || '-')
    ].join('\n');
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  function bindConsult(form) {
    var msg = $('.form__msg', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['name', 'phone'].forEach(function (n) {
        var input = form.elements[n];
        var v = input.value.trim();
        var valid = n === 'phone' ? /^[0-9\-\s+]{9,}$/.test(v) : v.length > 0;
        input.closest('.field').classList.toggle('is-invalid', !valid);
        if (!valid) ok = false;
      });
      var agree = form.elements.agree;
      agree.closest('.agree').classList.toggle('is-invalid', !agree.checked);
      if (!agree.checked) ok = false;
      if (!ok) {
        msg.className = 'form__msg is-error';
        msg.textContent = '이름, 연락처, 개인정보 동의를 확인해 주세요.';
        return;
      }

      var data = collect(form);
      var text = toText(data);
      var btn = $('button[type="submit"]', form);
      btn.disabled = true;

      function done(html) {
        msg.className = 'form__msg is-ok';
        msg.innerHTML = html;
        btn.disabled = false;
        form.reset();
      }

      if (S.formEndpoint) {
        fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); done('상담 예약이 접수되었습니다. 담당자가 카카오톡으로 연락드릴게요!'); })
          .catch(function () {
            btn.disabled = false;
            msg.className = 'form__msg is-error';
            msg.innerHTML = '전송 중 문제가 발생했습니다. 전화(<a href="tel:' + S.phone.replace(/[^0-9]/g, '') + '">' + esc(S.phone) + '</a>)로 문의해 주세요.';
          });
      } else if (S.kakaoChannel) {
        copy(text).then(function () {
          window.open(S.kakaoChannel, '_blank', 'noopener');
          done('신청 내용이 복사되었습니다. 열린 카카오톡 채팅창에 <b>붙여넣기</b> 후 전송해 주세요.');
        });
      } else {
        copy(text).then(function () {
          done('상담 신청 내용이 준비되었습니다. 전화(<a href="tel:' + S.phone.replace(/[^0-9]/g, '') + '">' + esc(S.phone) + '</a>)로 연락 주시면 바로 안내해 드릴게요.');
        });
      }
    });
  }

  $all('[data-consult-form]').forEach(function (holder, i) {
    holder.innerHTML = consultFormHTML('consult-form-' + i);
    bindConsult($('form', holder));
  });

  /* ---------- My page: 로그인 → 월간 계획표 ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function previewReservations(year, month) {
    // 미리보기 데이터: 월·수·금 21:00 P.T, 화·목 19:00 체조
    var list = [];
    var last = new Date(year, month + 1, 0).getDate();
    for (var d = 1; d <= last; d++) {
      var dt = new Date(year, month, d);
      var w = dt.getDay();
      if (w === 1 || w === 3 || w === 5) list.push({ date: ymd(dt), time: '21:00', title: '개인 P.T' });
      if (w === 2 || w === 4) list.push({ date: ymd(dt), time: '19:00', title: '체조 (전신운동)' });
    }
    return list;
  }

  function initMyPage() {
    var root = $('#mypage');
    if (!root) return;
    var loginBox = $('#loginBox', root);
    var calBox = $('#calendarBox', root);
    var form = $('#loginForm', root);
    var view = new Date(); view.setDate(1);
    var user = null;
    try { user = JSON.parse(sessionStorage.getItem('ak_user') || 'null'); } catch (e) { user = null; }

    function fetchList(y, m) {
      if (S.reservationApi) {
        var url = S.reservationApi + '?name=' + encodeURIComponent(user.name) + '&phone=' + encodeURIComponent(user.phone) + '&month=' + y + '-' + pad(m + 1);
        return fetch(url).then(function (r) { return r.json(); });
      }
      return Promise.resolve(previewReservations(y, m));
    }

    function render() {
      var y = view.getFullYear(), m = view.getMonth();
      $('#calTitle', root).innerHTML = '<span class="en">' + y + '.</span> <span class="en en--italic">' + pad(m + 1) + '</span>';
      $('#calUser', root).textContent = user.name + ' 님의 수업 일정';
      $('#previewNote', root).hidden = !!S.reservationApi;

      fetchList(y, m).then(function (list) {
        var byDate = {};
        list.forEach(function (r) { (byDate[r.date] = byDate[r.date] || []).push(r); });
        var first = new Date(y, m, 1).getDay();
        var last = new Date(y, m + 1, 0).getDate();
        var todayStr = ymd(new Date());
        var html = ['일', '월', '화', '수', '목', '금', '토'].map(function (d, i) {
          return '<div class="cal-h' + (i === 0 ? ' is-sun' : '') + '">' + d + '</div>';
        }).join('');
        for (var i = 0; i < first; i++) html += '<div class="cal-d is-empty"></div>';
        for (var d = 1; d <= last; d++) {
          var key = y + '-' + pad(m + 1) + '-' + pad(d);
          var items = byDate[key] || [];
          html += '<div class="cal-d' + (key === todayStr ? ' is-today' : '') + (items.length ? ' has-item' : '') + '">' +
            '<span class="cal-n">' + d + '</span>' +
            items.map(function (r) { return '<span class="cal-ev"><b>' + esc(r.time) + '</b> ' + esc(r.title) + '</span>'; }).join('') +
            '</div>';
        }
        $('#calGrid', root).innerHTML = html;

        var upcoming = list.filter(function (r) { return r.date >= todayStr; }).slice(0, 6);
        $('#calList', root).innerHTML = upcoming.length ? upcoming.map(function (r) {
          var dt = new Date(r.date + 'T00:00:00');
          return '<li><span class="cal-list__d">' + (dt.getMonth() + 1) + '.' + dt.getDate() + ' (' + '일월화수목금토'[dt.getDay()] + ')</span>' +
            '<span class="cal-list__t">' + esc(r.time) + '</span><span>' + esc(r.title) + '</span></li>';
        }).join('') : '<li class="is-empty">이번 달 남은 일정이 없습니다.</li>';
        $('#calCount', root).textContent = list.length;
      }).catch(function () {
        $('#calGrid', root).innerHTML = '<p class="cal-error">일정을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>';
      });
    }

    function show() {
      var logged = !!user;
      loginBox.hidden = logged;
      calBox.hidden = !logged;
      if (logged) render();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var msg = $('.form__msg', form);
      if (!name || !/^[0-9\-\s]{9,}$/.test(phone)) {
        msg.className = 'form__msg is-error';
        msg.textContent = '이름과 연락처를 정확히 입력해 주세요.';
        return;
      }
      user = { name: name, phone: phone };
      try { sessionStorage.setItem('ak_user', JSON.stringify(user)); } catch (e2) { /* ignore */ }
      show();
    });
    $('#logoutBtn', root).addEventListener('click', function () {
      user = null;
      try { sessionStorage.removeItem('ak_user'); } catch (e) { /* ignore */ }
      form.reset();
      show();
    });
    $('#calPrev', root).addEventListener('click', function () { view.setMonth(view.getMonth() - 1); render(); });
    $('#calNext', root).addEventListener('click', function () { view.setMonth(view.getMonth() + 1); render(); });
    show();
  }

  /* ---------- FAQ: one open ---------- */
  var faq = $all('.faq-item');
  faq.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) faq.forEach(function (o) { if (o !== item) o.open = false; });
    });
  });

  /* ---------- 3P 강사진 + 프로필 모달 ---------- */
  function coachPhoto(c, label) {
    return '<figure class="ph" data-label="' + (label || '') + '">' +
      (c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name + ' ' + c.rank) + '" loading="lazy" />' : '<span class="initial">' + esc(c.initial) + '</span>') +
      '<span class="coach-card__hover" aria-hidden="true"><span>View Profile</span><i>+</i></span>' +
      '</figure>';
  }

  function listHTML(label, items) {
    if (!items || !items.length) return '';
    return '<p class="profile__label">' + esc(label) + '</p>' +
      '<ol class="profile__list">' + items.map(function (t, i) {
        var m = /^(현|전)\)\s*(.*)$/.exec(t);
        var body = m ? '<em class="profile__tag profile__tag--' + (m[1] === '현' ? 'now' : 'past') + '">' + (m[1] === '현' ? '현' : '전') + '</em>' + esc(m[2]) : esc(t);
        return '<li><span>' + pad(i + 1) + '</span><div>' + body + '</div></li>';
      }).join('') + '</ol>';
  }

  function renderCoaches() {
    var data = window.COACHES;
    if (!data) return;
    var all = [];

    $all('[data-coaches]').forEach(function (box) {
      var group = box.getAttribute('data-coaches');
      box.innerHTML = (data[group] || []).map(function (c) {
        var idx = all.push(c) - 1;
        var empty = !c.name;
        var has = (c.career && c.career.length) || (c.gallery && c.gallery.length);
        var aria = ' aria-label="' + esc(c.name + ' ' + c.rank) + ' 프로필 보기"';

        if (group === 'mentor') {
          var n = c.gallery ? c.gallery.length : 0;
          return '<article class="mentor-card reveal">' +
            '<button type="button" class="coach-card__open mentor-card__photo" data-coach="' + idx + '"' + aria + '>' + coachPhoto(c) + '</button>' +
            '<div class="mentor-card__body">' +
              '<p class="coach-card__role">' + esc(c.role) + '</p>' +
              '<h3>' + esc(c.name) + ' <small>' + esc(c.rank) + (c.en ? ' · ' + esc(c.en) : '') + '</small></h3>' +
              '<p class="coach-card__title">' + esc(c.title) + '</p>' +
              '<ul class="mentor-card__list">' + c.career.slice(0, 3).map(function (t) { return '<li>' + esc(t.replace(/^(현|전)\)\s*/, '')) + '</li>'; }).join('') + '</ul>' +
              '<button type="button" class="mentor-card__btn" data-coach="' + idx + '">' +
                (n ? '프로필 · 활동 사진 ' + n + '장 보기' : '프로필 전체 보기') + ' <span class="arrow">→</span></button>' +
            '</div>' +
          '</article>';
        }

        return '<article class="coach-card reveal' + (empty ? ' is-empty' : '') + '">' +
          '<button type="button" class="coach-card__open" data-coach="' + idx + '"' + (has ? '' : ' disabled') + aria + '>' +
            coachPhoto(c, group === 'main' && !c.photo ? 'PHOTO' : '') +
          '</button>' +
          '<p class="coach-card__role">' + esc(c.role) + '</p>' +
          '<h3>' + (empty ? '추가 예정' : esc(c.name) + ' <small>' + esc(c.rank) + '</small>') + '</h3>' +
          (c.title ? '<p class="coach-card__title">' + esc(c.title) + '</p>' : '') +
          (has ? '<button type="button" class="coach-card__more" data-coach="' + idx + '">Profile</button>' : '') +
          '</article>';
      }).join('');
    });

    var modal = $('#profileModal');
    var content = $('#profileContent');
    if (!modal || !content) return;

    var shots = [];   // 현재 갤러리에 보이는 사진
    var cur = 0;

    function galleryHTML(c) {
      if (!c.gallery || !c.gallery.length) return '';
      var cats = [];
      c.gallery.forEach(function (g) { if (cats.indexOf(g.cat) < 0) cats.push(g.cat); });
      return '<div class="profile__gallery">' +
        '<div class="gallery-head"><h3><span class="en">Activity</span> <span class="en en--italic">Archive</span></h3>' +
          '<div class="gallery-filter" role="tablist">' +
            '<button type="button" class="is-active" data-filter="">전체 <small>' + c.gallery.length + '</small></button>' +
            cats.map(function (k) {
              var cnt = c.gallery.filter(function (g) { return g.cat === k; }).length;
              return '<button type="button" data-filter="' + esc(k) + '">' + esc(k) + ' <small>' + cnt + '</small></button>';
            }).join('') +
          '</div></div>' +
        '<div class="gallery-grid">' + c.gallery.map(function (g, i) {
          return '<button type="button" class="gallery-item" data-shot="' + i + '" data-cat="' + esc(g.cat) + '">' +
            '<img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" />' +
            '<span>' + esc(g.caption) + '</span></button>';
        }).join('') + '</div>' +
      '</div>';
    }

    // 사진 크게 보기: 별도 dialog (최상위 레이어 · 전체 화면)
    var lb = document.createElement('dialog');
    lb.className = 'lightbox';
    lb.setAttribute('aria-label', '활동 사진 크게 보기');
    lb.innerHTML =
      '<button type="button" class="lightbox__close" data-lb="close" aria-label="닫기">×</button>' +
      '<button type="button" class="lightbox__nav lightbox__nav--prev" data-lb="prev" aria-label="이전 사진">←</button>' +
      '<figure><img alt="" /><figcaption></figcaption></figure>' +
      '<button type="button" class="lightbox__nav lightbox__nav--next" data-lb="next" aria-label="다음 사진">→</button>';
    document.body.appendChild(lb);

    function showShot(i) {
      if (!shots.length) return;
      cur = (i + shots.length) % shots.length;
      var g = shots[cur];
      $('img', lb).src = g.src;
      $('img', lb).alt = g.caption;
      $('figcaption', lb).innerHTML = '<b>' + esc(g.cat) + '</b>' + esc(g.caption) + '<small>' + (cur + 1) + ' / ' + shots.length + '</small>';
      if (!lb.open) { if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', ''); }
    }
    function hideShot() { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); }
    lb.addEventListener('click', function (e) {
      var a = e.target.closest('[data-lb]');
      if (a) {
        var act = a.getAttribute('data-lb');
        if (act === 'close') hideShot(); else showShot(cur + (act === 'next' ? 1 : -1));
      } else if (e.target === lb || e.target.tagName === 'FIGURE') hideShot();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') showShot(cur + 1);
      if (e.key === 'ArrowLeft') showShot(cur - 1);
    });

    var active = null;
    function open(c) {
      active = c;
      var wide = !!(c.gallery && c.gallery.length);
      modal.classList.toggle('is-wide', wide);
      content.innerHTML =
        '<div class="profile__visual">' +
          '<figure class="ph" data-label="">' + (c.photo ? '<img src="' + esc(c.photo) + '" alt="" />' : '<span class="initial">' + esc(c.initial) + '</span>') + '</figure>' +
          '<span class="profile__name-bg">' + esc(c.en || c.role) + '</span>' +
        '</div>' +
        '<div class="profile__body">' +
          '<p class="profile__role">' + esc(c.role) + '</p>' +
          '<h2 id="profileName">' + esc(c.name) + ' <small>' + esc(c.rank) + '</small></h2>' +
          (c.title ? '<p class="profile__headline">' + esc(c.title) + '</p>' : '') +
          (c.career && c.career.length ? listHTML(c.certs ? '주요 경력' : 'Career', c.career) : '<p class="profile__empty">프로필 준비 중입니다.</p>') +
          listHTML('자격 사항', c.certs) +
        '</div>' +
        galleryHTML(c);
      shots = (c.gallery || []).slice();
      modal.scrollTop = 0;
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
      document.body.classList.add('modal-open');
    }
    function close() {
      if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
    }
    modal.addEventListener('close', function () { document.body.classList.remove('modal-open'); });
    modal.addEventListener('click', function (e) {
      var t = e.target;
      if (t === modal || t.closest('[data-close]')) { close(); return; }

      var f = t.closest('[data-filter]');
      if (f) {
        var k = f.getAttribute('data-filter');
        $all('[data-filter]', content).forEach(function (b) { b.classList.toggle('is-active', b === f); });
        $all('.gallery-item', content).forEach(function (it) { it.hidden = !!k && it.getAttribute('data-cat') !== k; });
        $('.gallery-grid', content).classList.toggle('is-filtered', !!k);
        shots = active.gallery.filter(function (g) { return !k || g.cat === k; });
        return;
      }
      var s = t.closest('[data-shot]');
      if (s) { showShot(shots.indexOf(active.gallery[+s.getAttribute('data-shot')])); }
    });

    document.addEventListener('click', function (e) {
      if (modal.contains(e.target) || lb.contains(e.target)) return;
      var b = e.target.closest('[data-coach]');
      if (b && !b.disabled) open(all[+b.getAttribute('data-coach')]);
    });
  }

  renderCoaches();
  renderTimetable();
  initMyPage();
  initReveal();
})();
