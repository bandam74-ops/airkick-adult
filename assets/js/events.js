/* =========================================================
   4P 이벤트 · 소식 게시판 데이터
   새 소식을 올리려면 아래 목록 맨 위에 항목을 하나 추가하세요.

   id       : 주소에 쓰이는 영문 이름 (event-view.html?id=이값) — 겹치지 않게
   type     : 'event'(이벤트) | 'news'(소식) | 'notice'(공지)
   start/end: 기간 (YYYY-MM-DD). 넣으면 진행중/예정/종료가 자동 표시됩니다.
   regular  : true 이면 '정기 이벤트'로 표시 (기간 없음)
   pinned   : true 이면 목록 맨 위 큰 배너로 노출
   cover    : 대표 이미지 경로 (없으면 색상 카드로 표시)
   tone     : 이미지가 없을 때 카드 색상 'blue' | 'dark' | 'sage' | 'rose' | 'gold'
   body     : 본문 문단 목록
   details  : 안내 표 [항목, 내용]
   ========================================================= */
window.EVENTS = [
  {
    id: 'goodbye-2026',
    type: 'event',
    pinned: true,
    title: '굿바이 2026 · 연말 3개월 할인 이벤트',
    en: 'Goodbye 2026',
    summary: '3개월 만에, 횟수로 2년 체험. 한 해를 마무리하는 연말 한정 혜택.',
    start: '2026-12-01',
    end: '2026-12-31',                    // TODO: 실제 이벤트 기간 확인
    cover: 'assets/img/dojang.jpg',
    tone: 'blue',
    tags: ['연말 한정', '3개월 등록', '할인'],
    body: [
      '한 해를 마무리하며 나를 위한 가장 확실한 투자를 시작하세요.',
      '연말 이벤트 기간 동안 3개월 등록 시, 수업 횟수로는 2년을 체험할 수 있는 특별 혜택을 드립니다.',
      '자세한 혜택과 등록 조건은 상담을 통해 안내해 드립니다.'
    ],
    details: [
      ['기간', '2026년 12월 한정'],
      ['대상', '신규 등록 회원'],
      ['혜택', '3개월 등록 → 수업 횟수로 2년 체험'],
      ['문의', '상담 예약 또는 전화 문의']
    ]
  },
  {
    id: 'taekwon-missy-coming',
    type: 'notice',
    title: '태권미시 클래스 개설 준비 중',
    en: 'Coming Soon',
    summary: '평일 오전 10시, 오롯이 나를 위한 오전 클래스가 곧 열립니다.',
    start: '2026-12-01',
    tone: 'gold',
    tags: ['신규 클래스', '평일 오전'],
    body: [
      '바쁜 하루가 시작되기 전, 오롯이 나를 위한 시간. 평일 오전 10:00 태권미시 클래스를 준비하고 있습니다.',
      '개설 소식을 가장 먼저 받고 싶다면 상담 예약을 남겨주세요.'
    ],
    details: [
      ['시간', '평일 10:00 – 10:50'],
      ['상태', '개설 준비 중']
    ]
  },
  {
    id: 'diet-audition',
    type: 'event',
    regular: true,
    title: '다이어트 오디션 · 기수별 3개월 프로젝트',
    en: 'Diet Audition',
    summary: '기수별로 함께 도전하는 3개월 다이어트. 목표를 이루면 상금과 환불까지!',
    cover: 'assets/img/brand/airkick-fit-badge.png',
    coverFit: 'contain',
    tone: 'dark',
    tags: ['Air Kick Fit', '3개월 과정', '상금 · 환불'],
    body: [
      '혼자 하는 다이어트는 어렵습니다. 같은 목표를 가진 기수 동료들과 함께 3개월 동안 도전하세요.',
      '목표를 달성하면 상금과 환불까지 드립니다. 다음 기수 모집 일정은 상담 시 안내해 드립니다.'
    ],
    details: [
      ['시간', '평일 11:00 – 11:50'],
      ['기간', '기수별 3개월 과정'],
      ['혜택', '목표 달성 시 상금 · 환불']
    ]
  },
  {
    id: 'dojang-challenge',
    type: 'event',
    regular: true,
    title: '도장 깨기',
    en: 'Dojang Challenge',
    summary: '그동안 갈고닦은 실력을 증명할 시간! 함께 도전하는 에어킥 대표 챌린지.',
    tone: 'dark',
    icon: 'house',
    tags: ['챌린지', '단체 도전'],
    body: [
      '그동안 갈고닦은 실력을 증명할 시간! 함께 도전하고, 함께 성장하는 에어킥 대표 챌린지입니다.',
      '일정과 참가 방법은 인스타그램과 도장 공지로 안내됩니다.'
    ],
    details: [['일정', '공지 예정'], ['참가', '에어킥 회원']]
  },
  {
    id: 'weekend-run',
    type: 'event',
    regular: true,
    title: '주말 런 · Air Kick Run',
    en: 'Weekend Run',
    summary: '주말 아침, 에어킥 멤버들과 함께 달리는 러닝 크루.',
    cover: 'assets/img/brand/airkick-run-badge.png',
    coverFit: 'contain',
    tone: 'sage',
    tags: ['Air Kick Run', '주말', '러닝 크루'],
    body: [
      '주말 아침, 에어킥 멤버들과 함께 달리는 러닝 크루입니다.',
      '혼자라면 어려운 한 걸음도 함께라면 가볍습니다. 처음 달려보는 분도 환영합니다.'
    ],
    details: [['일정', '주말 오전 (공지 예정)'], ['준비물', '러닝화 · 편한 운동복']]
  },
  {
    id: 'weekend-trekking',
    type: 'event',
    regular: true,
    title: '주말 트레킹',
    en: 'Weekend Trekking',
    summary: '도장 밖으로, 자연 속으로. 함께 걷고 이야기 나누는 리프레시 타임.',
    tone: 'sage',
    icon: 'mountain',
    tags: ['주말', '아웃도어'],
    body: [
      '도장 밖으로, 자연 속으로. 함께 걷고 이야기 나누며 몸과 마음을 리프레시하는 시간입니다.'
    ],
    details: [['일정', '공지 예정'], ['준비물', '등산화 · 물 · 간식']]
  },
  {
    id: 'snack-party',
    type: 'event',
    regular: true,
    title: '과자파티',
    en: 'Snack Party',
    summary: '열심히 운동한 당신, 오늘만큼은 괜찮아요. 멤버들의 작은 파티.',
    tone: 'rose',
    icon: 'bag',
    tags: ['친목', '멤버 전용'],
    body: [
      '열심히 운동한 당신, 오늘만큼은 괜찮아요. 웃음이 끊이지 않는 에어킥 멤버들의 작은 파티입니다.'
    ],
    details: [['일정', '공지 예정'], ['대상', '에어킥 회원']]
  },
  {
    id: 'weekend-pt',
    type: 'notice',
    title: '주말 운영 안내 · 개인 P.T와 이벤트 프로그램',
    en: 'Weekend',
    summary: '토 · 일요일은 개인 P.T와 이벤트 프로그램으로 운영됩니다.',
    start: '2026-11-01',
    tone: 'gold',
    tags: ['운영 안내'],
    body: [
      '토요일과 일요일에는 정규 그룹 수업 대신 개인 P.T와 이벤트 프로그램이 진행됩니다.',
      '개인 P.T 예약은 상담 예약 또는 전화로 문의해 주세요.'
    ],
    details: [['평일', '정규 수업 10:00 – 22:50'], ['주말', '개인 P.T · 이벤트 프로그램']]
  }
];
