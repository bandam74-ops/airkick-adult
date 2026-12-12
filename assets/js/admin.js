/* =========================================================
   5P 운영자 코너
   - 회원 정보 / 운동 상담 두 가지 분류
   - 데이터는 서버로 전송되지 않고, 운영자 비밀번호로 암호화(AES-GCM)되어
     이 브라우저의 localStorage 에만 저장됩니다.
   ========================================================= */
(function () {
  'use strict';
  var STORE_KEY = 'airkick_admin_v1';
  var IDLE_LOCK_MS = 20 * 60 * 1000;      // 20분 동안 사용이 없으면 자동 잠금

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- 암호화 저장소 ---------- */
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64(buf) { var s = ''; new Uint8Array(buf).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s); }
  function unb64(str) { var s = atob(str), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }

  function deriveKey(pw, salt) {
    return crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 210000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function readBlob() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } }

  var KEY = null, SALT = null;
  var DB = null;   // { members: [], consults: [], seq: 0 }

  function save() {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, KEY, enc.encode(JSON.stringify(DB))).then(function (ct) {
      var blob = { app: 'airkick-admin', v: 1, salt: b64(SALT), iv: b64(iv), data: b64(ct), savedAt: new Date().toISOString() };
      localStorage.setItem(STORE_KEY, JSON.stringify(blob));
      return blob;
    });
  }
  function unlock(pw) {
    var blob = readBlob();
    SALT = unb64(blob.salt);
    return deriveKey(pw, SALT).then(function (key) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv) }, key, unb64(blob.data)).then(function (pt) {
        KEY = key;
        DB = JSON.parse(dec.decode(pt));
        DB.members = DB.members || []; DB.consults = DB.consults || []; DB.seq = DB.seq || 0;
      });
    });
  }
  function create(pw) {
    SALT = crypto.getRandomValues(new Uint8Array(16));
    return deriveKey(pw, SALT).then(function (key) {
      KEY = key; DB = { members: [], consults: [], seq: 0 };
      return save();
    });
  }
  function lock() {
    KEY = null; DB = null; SALT = null;
    $all('dialog[open]').forEach(function (d) { d.close(); });
    showLock();
  }

  /* ---------- 화면 전환 ---------- */
  var lockView = $('#lockView'), appView = $('#appView');
  var lockForm = $('#lockForm'), lockMsg = $('.form__msg', lockForm);

  if (!window.crypto || !crypto.subtle) {
    lockMsg.className = 'form__msg is-error';
    lockMsg.textContent = '이 브라우저에서는 암호화 기능을 사용할 수 없습니다. 최신 Chrome · Edge · Safari에서 https 주소로 접속해 주세요.';
  }

  function showLock() {
    var first = !readBlob();
    appView.hidden = true; lockView.hidden = false;
    $('#pw2Field').hidden = !first;
    $('#lockBtn').textContent = first ? '운영자 비밀번호 만들고 시작하기' : '잠금 해제';
    $('#lockLead').innerHTML = first
      ? '처음 사용하시네요. <b>운영자 비밀번호</b>를 만들어 주세요. (6자 이상)'
      : '운영자 전용 공간입니다. 비밀번호를 입력해 주세요.';
    lockForm.reset(); lockMsg.textContent = '';
    setTimeout(function () { lockForm.elements.pw.focus(); }, 50);
  }
  function showApp() {
    lockView.hidden = true; appView.hidden = false;
    renderMembers(); renderConsults();
    bumpIdle();
  }

  lockForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = lockForm.elements.pw.value;
    var first = !readBlob();
    lockMsg.className = 'form__msg is-error';
    if (first) {
      if (pw.length < 6) { lockMsg.textContent = '비밀번호는 6자 이상으로 만들어 주세요.'; return; }
      if (pw !== lockForm.elements.pw2.value) { lockMsg.textContent = '비밀번호 확인이 일치하지 않습니다.'; return; }
      create(pw).then(showApp);
    } else {
      lockMsg.className = 'form__msg'; lockMsg.textContent = '확인 중…';
      unlock(pw).then(showApp).catch(function () {
        lockMsg.className = 'form__msg is-error';
        lockMsg.textContent = '비밀번호가 올바르지 않습니다.';
      });
    }
  });
  $('#lockNow').addEventListener('click', lock);

  var idleTimer;
  function bumpIdle() {
    clearTimeout(idleTimer);
    if (KEY) idleTimer = setTimeout(lock, IDLE_LOCK_MS);
  }
  ['click', 'keydown', 'scroll'].forEach(function (ev) { document.addEventListener(ev, bumpIdle, { passive: true }); });

  /* ---------- 백업 ---------- */
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  $('#exportBtn').addEventListener('click', function () {
    save().then(function (blob) {
      download('airkick-admin-backup-' + today() + '.json', JSON.stringify(blob));
    });
  });
  function importFile(file) {
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var blob = JSON.parse(r.result);
        if (blob.app !== 'airkick-admin' || !blob.data) throw new Error('format');
        if (readBlob() && !confirm('현재 브라우저에 저장된 데이터를 백업 파일로 바꿉니다. 계속할까요?')) return;
        localStorage.setItem(STORE_KEY, JSON.stringify(blob));
        alert('백업 파일을 불러왔습니다. 백업 당시의 운영자 비밀번호로 잠금을 해제해 주세요.');
        lock();
      } catch (e) { alert('올바른 백업 파일이 아닙니다.'); }
    };
    r.readAsText(file);
  }
  $('#importBtn').addEventListener('change', function () { importFile(this.files[0]); this.value = ''; });
  $('#importOnLock').addEventListener('change', function () { importFile(this.files[0]); this.value = ''; });

  /* ---------- 탭 (두 가지 분류) ---------- */
  $all('.admin-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      var k = t.getAttribute('data-tab');
      $all('.admin-tab').forEach(function (x) { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', String(x === t)); });
      $all('.admin-panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
    });
  });

  /* ---------- 다이얼로그 공통 ---------- */
  function openD(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); d.scrollTop = 0; }
  function closeD(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  $all('.admin-dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-dclose]')) closeD(d); });
  });

  /* =========================================================
     01 회원 정보 (에어킥 성인태권도 개인카드 기준)
     ========================================================= */
  var GOALS = [['health', '건강'], ['diet', '다이어트'], ['stress', '스트레스해소'], ['rank', '승단'], ['self', '자기만족'], ['etc', '기타']];
  var PROGRAMS = [
    ['physical', '1. 피지컬', '18:00 – 18:50 · 월수금 건강 체력 · 기능 체력 / 화목 K-POP 태권댄스 · 유산소 · 스트레칭'],
    ['skill', '2. 기술', '19:00 – 19:50 · 월수금 태권도 발차기 (근력 · 유산소) / 화목 체조 (전신운동)']
  ];
  var AGREE = [
    '태권도장 운영에 필요한 최소한의 개인정보(성명, 생년월일, 연락처 등)의 수집 · 이용에 동의',
    '도장과 관련해 촬영된 사진 · 영상물의 태권도장 홍보 활용에 동의',
    '수련 중 개인의 부주의로 발생한 사고에 대해 도장의 법적 책임을 묻지 않을 것에 동의',
    '도장 내 수련규칙과 지도자 지시에 성실히 따르며, 위반 시 퇴관 조치 등 도장의 결정에 따를 것에 동의'
  ];

  function inp(name, label, type, extra) {
    return '<label class="field"><span>' + label + '</span><input type="' + (type || 'text') + '" name="' + name + '"' + (extra || '') + ' /></label>';
  }
  function area(name, label, rows) {
    return '<label class="field field--full"><span>' + label + '</span><textarea name="' + name + '" rows="' + (rows || 2) + '"></textarea></label>';
  }

  $('#memberFormBody').innerHTML =
    '<fieldset class="card-sec"><legend>개인 명세자료 <small>Personal Information</small></legend><div class="card-grid">' +
      '<label class="field"><span>회원 번호</span><input type="text" name="no" readonly /></label>' +
      inp('name', '이름 *', 'text', ' required autocomplete="off"') +
      inp('birth', '생년월일', 'date') +
      inp('phone', '연락처 *', 'tel', ' required placeholder="010-0000-0000"') +
      inp('address', '주소') +
      inp('job', '직업') +
      '<fieldset class="field field--chips field--full"><legend>참여수</legend>' +
        ['주 3회', '주 4회', '주 5회'].map(function (v) { return '<label class="chip"><input type="radio" name="freq" value="' + v + '" /><span>' + v + '</span></label>'; }).join('') +
      '</fieldset>' +
      inp('joinDate', '등록일', 'date') +
    '</div></fieldset>' +

    '<fieldset class="card-sec"><legend>의료 분석 <small>Medical Profile</small></legend><div class="card-grid">' +
      inp('pain', '현재 아픈 곳') + inp('surgery', '수술경력') +
      inp('smoke', '흡연', 'text', ' placeholder="예: 비흡연 / 하루 반 갑"') +
      '<div class="field"><span>음주</span><div class="inline-inputs">소주 <input type="text" name="drinkBottle" inputmode="decimal" /> 병 / 주 <input type="text" name="drinkTimes" inputmode="numeric" /> 회</div></div>' +
      area('special', '그 외 신체 특이사항') +
    '</div></fieldset>' +

    '<fieldset class="card-sec"><legend>운동 경력 <small>Exercise History</small></legend><div class="card-grid">' +
      inp('martial', '무도경력') + inp('weight', '웨이트') + inp('diet', '다이어트') +
      '<div class="field field--full"><span>운동 목적 <small>— 우선 순서를 번호로 표기</small></span><div class="goal-rank">' +
        GOALS.map(function (g) {
          return '<label><span>' + g[1] + '</span><input type="number" min="1" max="6" name="goal_' + g[0] + '" inputmode="numeric" /></label>';
        }).join('') +
        '<label class="goal-rank__etc"><span>기타 내용</span><input type="text" name="goalEtc" /></label>' +
      '</div></div>' +
    '</div></fieldset>' +

    '<fieldset class="card-sec"><legend>선택형 프로그램 <small>Program</small></legend><div class="prog-pick">' +
      PROGRAMS.map(function (p) {
        return '<label class="prog-pick__item"><input type="checkbox" name="prog_' + p[0] + '" /><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></label>';
      }).join('') +
      area('coachNote', '지도진 기록', 3) +
    '</div></fieldset>' +

    '<fieldset class="card-sec"><legend>동의서 <small>Agreement</small></legend><div class="agree-list">' +
      AGREE.map(function (t, i) { return '<label class="agree"><input type="checkbox" name="agree' + i + '" /><span>' + (i + 1) + '. ' + t + '</span></label>'; }).join('') +
      '<div class="card-grid">' + inp('agreeDate', '동의 일자', 'date') + inp('signName', '서명 (이름)') + '</div>' +
    '</div></fieldset>';

  var memberForm = $('#memberForm'), memberDialog = $('#memberDialog'), memberView = $('#memberView');
  var editingId = null, viewingId = null;

  function getMember(id) { return DB.members.filter(function (m) { return m.id === id; })[0]; }

  function fillForm(form, data) {
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      var v = data[el.name];
      if (el.type === 'checkbox') el.checked = !!v;
      else if (el.type === 'radio') el.checked = v === el.value;
      else el.value = v == null ? '' : v;
    });
  }
  function readForm(form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.tagName === 'FIELDSET') return;
      if (el.type === 'checkbox') out[el.name] = el.checked;
      else if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; else if (!(el.name in out)) out[el.name] = ''; }
      else out[el.name] = el.value.trim();
    });
    return out;
  }

  function openMemberForm(id) {
    editingId = id || null;
    memberForm.reset();
    $('.form__msg', memberForm).textContent = '';
    $all('.is-invalid', memberForm).forEach(function (x) { x.classList.remove('is-invalid'); });
    if (id) {
      fillForm(memberForm, getMember(id));
      $('#memberDialogTitle').textContent = '회원 정보 수정';
    } else {
      fillForm(memberForm, { no: 'AK-' + pad(DB.seq + 1, 4), joinDate: today(), agreeDate: today() });
      $('#memberDialogTitle').textContent = '신규 회원 등록';
    }
    openD(memberDialog);
  }

  memberForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = readForm(memberForm), ok = true;
    ['name', 'phone'].forEach(function (n) {
      var bad = !d[n];
      memberForm.elements[n].closest('.field').classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    var msg = $('.form__msg', memberForm);
    if (!ok) { msg.className = 'form__msg is-error'; msg.textContent = '이름과 연락처는 꼭 입력해 주세요.'; return; }
    var now = new Date().toISOString();
    if (editingId) {
      var m = getMember(editingId);
      Object.keys(d).forEach(function (k) { m[k] = d[k]; });
      m.updatedAt = now;
    } else {
      DB.seq += 1;
      d.no = 'AK-' + pad(DB.seq, 4);
      d.id = uid(); d.createdAt = now; d.updatedAt = now;
      DB.members.unshift(d);
    }
    save().then(function () {
      closeD(memberDialog);
      renderMembers(); renderConsults();
      if (editingId && viewingId === editingId) showMember(editingId);
    });
  });

  function row(label, value, cls) {
    return '<div class="kv' + (cls ? ' ' + cls : '') + '"><dt>' + label + '</dt><dd>' + (value ? esc(value) : '<span class="muted">—</span>') + '</dd></div>';
  }

  function showMember(id) {
    var m = getMember(id);
    if (!m) return;
    viewingId = id;
    var goals = GOALS.map(function (g) { return { label: g[1], rank: m['goal_' + g[0]] }; })
      .filter(function (g) { return g.rank; }).sort(function (a, b) { return a.rank - b.rank; });
    var drink = (m.drinkBottle || m.drinkTimes) ? '소주 ' + (m.drinkBottle || '-') + '병 / 주 ' + (m.drinkTimes || '-') + '회' : '';
    var history = DB.consults.filter(function (c) { return c.memberId === id; });

    $('#memberCard').innerHTML =
      '<div class="pcard">' +
        '<div class="pcard__head"><div><p class="pcard__brand">에어킥 성인태권도 개인카드</p><h3>' + esc(m.name) + '</h3></div>' +
          '<div class="pcard__no"><small>번호</small><b>' + esc(m.no) + '</b></div></div>' +

        '<section><h4>개인 명세자료 <small>Personal Information</small></h4><dl class="kv-grid">' +
          row('이름', m.name) + row('참여수', m.freq) + row('생년월일', m.birth) + row('연락처', m.phone) +
          row('주소', m.address) + row('직업', m.job) + row('등록일', m.joinDate) +
        '</dl></section>' +

        '<section><h4>의료 분석 <small>Medical Profile</small></h4><dl class="kv-grid">' +
          row('현재 아픈 곳', m.pain) + row('수술경력', m.surgery) + row('흡연', m.smoke) + row('음주', drink) +
          row('그 외 신체 특이사항', m.special, 'kv--full') +
        '</dl></section>' +

        '<section><h4>운동 경력 <small>Exercise History</small></h4><dl class="kv-grid">' +
          row('무도경력', m.martial) + row('웨이트', m.weight) + row('다이어트', m.diet, 'kv--full') +
        '</dl>' +
        '<p class="pcard__label">운동 목적 (우선순위)</p>' +
        (goals.length ? '<ol class="goal-chips">' + goals.map(function (g) {
          return '<li><i>' + esc(g.rank) + '</i>' + esc(g.label) + (g.label === '기타' && m.goalEtc ? ' (' + esc(m.goalEtc) + ')' : '') + '</li>';
        }).join('') + '</ol>' : '<p class="muted">—</p>') +
        '</section>' +

        '<section><h4>선택형 프로그램 <small>Program</small></h4>' +
          '<ul class="prog-view">' + PROGRAMS.map(function (p) {
            return '<li class="' + (m['prog_' + p[0]] ? 'on' : '') + '"><b>' + p[1] + '</b><small>' + p[2] + '</small></li>';
          }).join('') + '</ul>' +
          '<p class="pcard__label">지도진 기록</p><p class="pcard__note">' + (m.coachNote ? esc(m.coachNote) : '<span class="muted">—</span>') + '</p>' +
        '</section>' +

        '<section><h4>동의서 <small>Agreement</small></h4><ul class="agree-view">' +
          AGREE.map(function (t, i) { return '<li class="' + (m['agree' + i] ? 'on' : '') + '"><i>' + (m['agree' + i] ? '✓' : '') + '</i>' + (i + 1) + '. ' + t + '</li>'; }).join('') +
          '</ul><p class="pcard__sign">' + esc(m.agreeDate || '20  .  .  ') + ' &nbsp; 이름 : <b>' + esc(m.signName || '') + '</b> (서명)</p>' +
        '</section>' +

        '<section class="no-print"><h4>운동 상담 기록 <small>' + history.length + '건</small></h4>' +
          (history.length ? '<ul class="mini-consults">' + history.map(function (c) {
            return '<li><span>' + esc(c.date) + '</span><b>' + esc(c.category) + '</b><em>' + esc(c.content).slice(0, 80) + '</em></li>';
          }).join('') + '</ul>' : '<p class="muted">아직 상담 기록이 없습니다.</p>') +
        '</section>' +
      '</div>';
    if (!memberView.open) openD(memberView);
  }

  $('#newMember').addEventListener('click', function () { openMemberForm(); });
  $('#editMember').addEventListener('click', function () { openMemberForm(viewingId); });
  $('#printMember').addEventListener('click', function () { document.body.classList.add('printing'); window.print(); });
  window.addEventListener('afterprint', function () { document.body.classList.remove('printing'); });
  $('#consultMember').addEventListener('click', function () { closeD(memberView); openConsultForm(null, viewingId); });
  $('#deleteMember').addEventListener('click', function () {
    var m = getMember(viewingId);
    if (!m || !confirm(m.name + ' 회원의 정보를 삭제할까요? (상담 기록은 유지됩니다)')) return;
    DB.members = DB.members.filter(function (x) { return x.id !== viewingId; });
    save().then(function () { closeD(memberView); renderMembers(); renderConsults(); });
  });

  var freq = '';
  $('#freqFilter').addEventListener('click', function (e) {
    var b = e.target.closest('[data-freq]');
    if (!b) return;
    freq = b.getAttribute('data-freq');
    $all('[data-freq]').forEach(function (x) { x.classList.toggle('is-active', x === b); });
    renderMembers();
  });
  $('#memberSearch').addEventListener('input', renderMembers);

  function renderMembers() {
    if (!DB) return;
    $('#memberCount').textContent = DB.members.length;
    var q = $('#memberSearch').value.trim().toLowerCase();
    var list = DB.members.filter(function (m) {
      if (freq && m.freq !== freq) return false;
      if (!q) return true;
      return [m.name, m.phone, m.no, m.job].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var box = $('#memberList');
    if (!DB.members.length) {
      box.innerHTML = '<div class="admin-empty"><b>등록된 회원이 없습니다.</b><span>‘신규 회원 등록’으로 첫 회원의 개인카드를 작성해 보세요.</span></div>';
      return;
    }
    box.innerHTML =
      '<table><thead><tr><th>번호</th><th>이름</th><th>연락처</th><th class="hide-sm">참여수</th><th class="hide-sm">운동 목적</th><th class="hide-sm">등록일</th><th class="hide-sm">상담</th></tr></thead><tbody>' +
      (list.length ? list.map(function (m) {
        var top = GOALS.filter(function (g) { return String(m['goal_' + g[0]]) === '1'; })[0];
        var cnt = DB.consults.filter(function (c) { return c.memberId === m.id; }).length;
        return '<tr data-member="' + m.id + '" tabindex="0"><td class="mono">' + esc(m.no) + '</td><td><b>' + esc(m.name) + '</b></td><td class="mono">' + esc(m.phone) + '</td>' +
          '<td class="hide-sm">' + (m.freq ? '<span class="pill-sm">' + esc(m.freq) + '</span>' : '—') + '</td>' +
          '<td class="hide-sm">' + (top ? esc(top[1]) : '—') + '</td><td class="hide-sm mono">' + esc(m.joinDate || '') + '</td>' +
          '<td class="hide-sm">' + (cnt ? cnt + '건' : '—') + '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="admin-none">검색 결과가 없습니다.</td></tr>') +
      '</tbody></table>';
  }
  $('#memberList').addEventListener('click', function (e) {
    var tr = e.target.closest('[data-member]');
    if (tr) showMember(tr.getAttribute('data-member'));
  });
  $('#memberList').addEventListener('keydown', function (e) {
    var tr = e.target.closest('[data-member]');
    if (tr && e.key === 'Enter') showMember(tr.getAttribute('data-member'));
  });

  /* =========================================================
     02 운동 상담 (기본 버전 — 추후 세부 확장)
     ========================================================= */
  var CATEGORIES = ['신규 상담', '다이어트', '체력 향상', '체형 교정 · 통증', '기술 · 승단', '목표 점검', '기타'];
  var consultForm = $('#consultForm'), consultDialog = $('#consultDialog');
  var editingConsult = null;

  function consultFormHTML() {
    return '<div class="card-grid">' +
      '<label class="field"><span>회원 선택</span><select name="memberId"><option value="">비회원 / 직접 입력</option>' +
        DB.members.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + ' · ' + esc(m.no) + '</option>'; }).join('') +
      '</select></label>' +
      inp('guestName', '이름 (비회원)') +
      inp('guestPhone', '연락처 (비회원)', 'tel') +
      inp('date', '상담일 *', 'date', ' required') +
      '<fieldset class="field field--chips field--full"><legend>상담 분류</legend>' +
        CATEGORIES.map(function (c) { return '<label class="chip"><input type="radio" name="category" value="' + c + '" /><span>' + c + '</span></label>'; }).join('') +
      '</fieldset>' +
      area('content', '상담 내용 *', 5) +
      area('plan', '추천 프로그램 · 운동 계획', 3) +
      inp('nextDate', '다음 상담 예정일', 'date') +
    '</div>';
  }

  function openConsultForm(id, memberId) {
    editingConsult = id || null;
    $('#consultFormBody').innerHTML = consultFormHTML();
    $('.form__msg', consultForm).textContent = '';
    var c = id ? DB.consults.filter(function (x) { return x.id === id; })[0] : { date: today(), memberId: memberId || '', category: '신규 상담' };
    fillForm(consultForm, c);
    $('#consultDialogTitle').textContent = id ? '상담 기록 수정' : '상담 기록 추가';
    $('#deleteConsult').hidden = !id;
    syncGuest();
    openD(consultDialog);
  }
  function syncGuest() {
    var isMember = !!consultForm.elements.memberId.value;
    ['guestName', 'guestPhone'].forEach(function (n) { consultForm.elements[n].closest('.field').hidden = isMember; });
  }
  consultForm.addEventListener('change', function (e) { if (e.target.name === 'memberId') syncGuest(); });

  consultForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = readForm(consultForm), msg = $('.form__msg', consultForm);
    if (!d.date || !d.content || (!d.memberId && !d.guestName)) {
      msg.className = 'form__msg is-error';
      msg.textContent = '회원(또는 이름), 상담일, 상담 내용을 입력해 주세요.';
      return;
    }
    if (d.memberId) { d.guestName = ''; d.guestPhone = ''; }
    var now = new Date().toISOString();
    if (editingConsult) {
      var c = DB.consults.filter(function (x) { return x.id === editingConsult; })[0];
      Object.keys(d).forEach(function (k) { c[k] = d[k]; }); c.updatedAt = now;
    } else {
      d.id = uid(); d.createdAt = now; d.updatedAt = now;
      DB.consults.unshift(d);
    }
    DB.consults.sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    save().then(function () { closeD(consultDialog); renderConsults(); renderMembers(); });
  });
  $('#deleteConsult').addEventListener('click', function () {
    if (!confirm('이 상담 기록을 삭제할까요?')) return;
    DB.consults = DB.consults.filter(function (x) { return x.id !== editingConsult; });
    save().then(function () { closeD(consultDialog); renderConsults(); renderMembers(); });
  });
  $('#newConsult').addEventListener('click', function () { openConsultForm(); });
  $('#consultSearch').addEventListener('input', renderConsults);

  function consultName(c) {
    var m = c.memberId && getMember(c.memberId);
    return m ? { name: m.name, sub: m.no } : { name: c.guestName || '(이름 없음)', sub: '비회원' };
  }
  function renderConsults() {
    if (!DB) return;
    $('#consultCount').textContent = DB.consults.length;
    var q = $('#consultSearch').value.trim().toLowerCase();
    var list = DB.consults.filter(function (c) {
      if (!q) return true;
      var n = consultName(c);
      return [n.name, c.category, c.content, c.plan].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var box = $('#consultList');
    if (!DB.consults.length) {
      box.innerHTML = '<div class="admin-empty"><b>상담 기록이 없습니다.</b><span>‘상담 기록 추가’로 운동 상담 내용을 남겨보세요. 홈페이지 상담 신청(카카오톡)으로 접수된 내용도 여기에 정리할 수 있습니다.</span></div>';
      return;
    }
    box.innerHTML = '<ul class="consult-cards">' + (list.length ? list.map(function (c) {
      var n = consultName(c);
      return '<li><button type="button" data-consult="' + c.id + '">' +
        '<span class="cc__date">' + esc(c.date) + '</span>' +
        '<span class="cc__who"><b>' + esc(n.name) + '</b><small>' + esc(n.sub) + '</small></span>' +
        '<span class="cc__cat">' + esc(c.category || '기타') + '</span>' +
        '<span class="cc__text">' + esc(c.content) + '</span>' +
        (c.nextDate ? '<span class="cc__next">다음 상담 ' + esc(c.nextDate) + '</span>' : '') +
      '</button></li>';
    }).join('') : '<li class="admin-none">검색 결과가 없습니다.</li>') + '</ul>';
  }
  $('#consultList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-consult]');
    if (b) openConsultForm(b.getAttribute('data-consult'));
  });

  showLock();
})();
