/* =========================================================
   AIRKICK ADULT — 사이트 설정
   주소·연락처·SNS·카카오 채널 등은 여기서만 수정하면
   모든 페이지에 자동으로 반영됩니다.
   ========================================================= */
window.SITE = {
  brand: 'AIRKICK ADULT',
  city: '천안',

  phone: '0507-1409-6542',                    // 네이버 플레이스 기준
  address: '충남 천안시 서북구 불당25로 226 골든스퀘어 6층',  // 에어킥 태권도 신불당 본관
  hours: '평일 10:00 – 23:00 · 주말 개인 P.T / 이벤트',

  instagram: 'https://www.instagram.com/airkick_tkd',
  blog: 'https://blog.naver.com/bandam74',

  /* 상담 예약 → 관리자 카카오톡 전송
     1) kakaoChannel: 카카오톡 채널 1:1 채팅 주소 (예: https://pf.kakao.com/_xxxxx/chat)
        → 신청 내용이 자동 복사되고 채널 채팅창이 열립니다.
     2) formEndpoint: 알림톡 발송 서버/웹훅 주소가 있다면 입력
        → 신청 내용이 JSON(POST)으로 전송됩니다. */
  kakaoChannel: '',
  formEndpoint: '',

  /* 회원 예약 조회 API (준비되면 입력). 비어 있으면 미리보기 데이터로 동작합니다. */
  reservationApi: ''
};

/* ---------- 3P 강사진 ----------
   photo: 사진 파일 경로 (예: 'assets/img/coach-lee.jpg'). 비워두면 이니셜로 표시됩니다.
   title: 카드에 보이는 대표 타이틀 / career: 사진 클릭 시 뜨는 프로필 */
window.COACHES = {
  main: [
    {
      name: '이석', rank: '총감독', role: 'Head Director', initial: 'L', photo: 'assets/img/coaches/lee-seok.jpg',
      title: '대한태권도협회 최연소 강사',
      career: [
        '에어킥 선수단 총감독',
        '대한태권도협회 최연소 강사',
        '용인대학교 석사 (교육학)',
        '충남 유일 대한태권도협회 강사',
        '세계태권도본부 국기원 시범단',
        '백석대학교 태권도전공 학생회장',
        '한국청년위원회 태권도 보급 및 세계화 표창',
        '중국 태권도 해외 파견 사범',
        '강남 장애인복지관 태권도 강사',
        '한국대학연맹회장기 태권도대회 1위',
        '서울시 전국체전 대표 선발전 1위'
      ]
    },
    {
      name: '허찬회', rank: '감독', role: 'Director', initial: 'H', photo: 'assets/img/coaches/heo-chanhoe.jpg',
      title: '에어킥 시범단 감독',
      career: [
        '에어킥 태권도 시범단 감독',
        '에어킥 태권도장 코치',
        '대한태권도협회 국가대표 시범단 단원',
        '영국 에든버러대학교 석사',
        '백석대학교 태권도 시범단 훈련부장',
        'UAE 군사훈련협력단 해외 파병',
        'MBN ‘위대한 쇼 태권’ 출연'
      ]
    }
  ],
  guest: [
    {
      name: '이찬민', rank: '코치', role: 'Coach', initial: 'L', photo: 'assets/img/coaches/lee-chanmin.jpg',
      title: '2026 세계태권도연맹시범단 코치',
      career: [
        '2026 세계태권도연맹시범단 코치',
        '2026 백석대학교 자유품새단 특임코치',
        '2026 국기원 세계태권도한마당 홍보대사',
        '2026 US오픈 남자 17세 이상 자유품새 개인전 2위',
        '2021 아메리카 갓 탤런트 골든버저'
      ]
    },
    {
      name: '김준우', rank: '코치', role: 'Coach', initial: 'K', photo: 'assets/img/coaches/kim-junwoo.jpg',
      title: 'JTBC 아이돌 서바이벌 〈PROJECT 7〉 출연',
      career: [
        'JTBC 아이돌 서바이벌 〈PROJECT 7〉 출연',
        '아이돌 활동명 DOHA 음반 활동',
        '2023 세계태권도연맹시범단 단원',
        '2026 백석대학교 자유품새단 훈련부장',
        '2026 한국대학태권도연맹 회장기 전국 태권도대회 자유품새 단체전 1위'
      ]
    },
    {
      name: '박경민', rank: '코치', role: 'Coach', initial: 'P', photo: 'assets/img/coaches/park-kyungmin.jpg',
      title: '2025–2026 KTA 국가대표 시범단',
      career: [
        '2025–2026 KTA 국가대표 시범단',
        '에어킥 태권도 코치',
        '2023–2024 충청남도 대표 시범단',
        '백석대학교 자유품새단 주장',
        '자유품새 대회 다수 입상'
      ]
    },
    {
      name: '정수진', rank: '코치', role: 'Coach', initial: 'J', photo: 'assets/img/coaches/jung-sujin.jpg',
      title: '2022 고양 세계선수권대회 자유품새 단체전 1위',
      career: [
        '2022 고양 세계선수권대회 자유품새 단체전 1위',
        '2024 충청남도 대표선발전 1위',
        '2024 제105회 전국체전 자유품새 개인전 3위',
        '2024 여성가족부 장관기 자유품새 대학일반부 1위',
        '2024 한국체육대학교 가온품새단 및 시범단 단원'
      ]
    },
    { name: '', rank: '', role: 'Coming soon', initial: '+', photo: '', title: '', career: [] }  // TODO: 다섯 번째 코치
  ],
  mentor: [
    {
      name: '박동영', rank: '교수', role: 'Mentor', initial: 'P', photo: 'assets/img/mentor/park-profile.jpg',
      title: '대한태권도협회 성인태권도 활성화 TF팀 강사',
      career: [
        '현) 백석대학교 스포츠과학부 교수',
        '2012~ 대한태권도협회 성인활성화 지도자 강사 (성인태권도 활성화 TF팀)',
        'MBC 다이어트 코리아 멘토 · 강사',
        '대한태권도협회 강사',
        '국가대표시범단 부감독',
        '충남태권도시범단 감독',
        '전) 헬리포니아 휘트니스 퍼스널 트레이너',
        '압구정동 퍼스널트레이너 활동',
        '에어킥 입시 · 전문 선수단 육성 지도'
      ],
      gallery: [
        { src: 'assets/img/mentor/park-01.jpg', cat: '성인태권도 지도', caption: '성인태권도 지도 현장' },
        { src: 'assets/img/mentor/park-02.jpg', cat: '성인태권도 지도', caption: '지도자 교육' },
        { src: 'assets/img/mentor/park-03.jpg', cat: '성인태권도 지도', caption: '성인 수련생 단체 수업' },
        { src: 'assets/img/mentor/park-04.jpg', cat: '성인태권도 지도', caption: '성인태권도 강의' },
        { src: 'assets/img/mentor/park-05.jpg', cat: '성인태권도 지도', caption: '발차기 실기 지도' },
        { src: 'assets/img/mentor/park-06.jpg', cat: '성인태권도 지도', caption: '성인태권도 실기 지도' },
        { src: 'assets/img/mentor/park-07.jpg', cat: '방송 · 연예인 지도', caption: '방송 출연' },
        { src: 'assets/img/mentor/park-11.jpg', cat: '방송 · 연예인 지도', caption: '방송 출연 · 태권도 건강관리' },
        { src: 'assets/img/mentor/park-08.jpg', cat: '방송 · 연예인 지도', caption: '연예인 개인 지도' },
        { src: 'assets/img/mentor/park-09.jpg', cat: '방송 · 연예인 지도', caption: '연예인 개인 지도' },
        { src: 'assets/img/mentor/park-10.jpg', cat: '방송 · 연예인 지도', caption: '연예인 개인 지도' },
        { src: 'assets/img/mentor/park-13.jpg', cat: '방송 · 연예인 지도', caption: '연예인 개인 지도' },
        { src: 'assets/img/mentor/park-14.jpg', cat: '방송 · 연예인 지도', caption: '연예인 개인 지도' },
        { src: 'assets/img/mentor/park-12.jpg', cat: '방송 · 연예인 지도', caption: '퍼스널 트레이너 활동' },
        { src: 'assets/img/mentor/park-20.jpg', cat: '태권도 시범', caption: '국제 태권도 대회 시범' },
        { src: 'assets/img/mentor/park-21.jpg', cat: '태권도 시범', caption: '국제 태권도 대회 시범' },
        { src: 'assets/img/coach-park-1.jpg', cat: '화보 촬영', caption: '화보 촬영' },
        { src: 'assets/img/coach-park-4.jpg', cat: '화보 촬영', caption: '화보 촬영' },
        { src: 'assets/img/coach-park-3.jpg', cat: '화보 촬영', caption: '화보 촬영' },
        { src: 'assets/img/coach-park-2.jpg', cat: '화보 촬영', caption: '화보 촬영' },
        { src: 'assets/img/mentor/park-15.jpg', cat: '화보 촬영', caption: '화보 촬영 현장' }
      ]
    },
    {
      name: '우은희', rank: '자문위원', role: 'Advisor', en: 'Lisa Woo', initial: 'W', photo: 'assets/img/coaches/woo-eunhee.jpg',
      title: '세계여성스포츠위원회 부회장',
      career: [
        '현) 세계여성스포츠위원회 부회장',
        '현) 아트온 발레핏 스튜디오 헤드코치',
        '현) 위밋업 스포츠 코치',
        '현) CEO, 연예인 개인레슨 전문 트레이너',
        '현) 더스트레치 웰니스코치',
        '전) 인터컨티넨탈 코엑스 · 그랜드 GX 코치',
        '전) 서울 드래곤시티 용산 GX 코치',
        '전) 청담 차움 베네핏 GX 강사',
        '전) 캘리포니아 휘트니스센터 한국 GX 총괄 매니저',
        '전) 힐튼호텔 휘트니스 클럽 에어로빅 코치'
      ],
      certs: [
        'AFAA 미국체력코치협회 GX 지도자',
        'LESMILLS 호주 바디밸런스 · 펌프 · 컴뱃 · RPM · 코어 · 바디잼 · 어택 지도자',
        'BOSU YOGA 전문지도자',
        '엘라스티밴드 한국 마스터 트레이너 (COREBODY)',
        '생활체육 전문지도자 3급 (에어로빅)',
        '태권도 공인 4단 · 우슈 공인 1단',
        '응급처치 일반과정 (CPR/AED) 대한적십자사 · 매년 갱신'
      ]
    }
  ]
};

/* ---------- 2P 시간표 (월~금) ----------
   type: coming | diet | physical | dance | kick | gym | skill | pt */
window.TIMETABLE = [
  { time: '10:00', end: '10:50', title: '태권미시 클래스', span: { type: 'coming', text: '개설 준비 중' } },
  { time: '11:00', end: '11:50', title: '다이어트 오디션', span: { type: 'diet', text: '기수별 프로젝트 · 3개월 과정 · 다이어트하고 상금, 환불까지' } },
  { time: '18:00', end: '18:50', title: '피지컬', days: [
    { type: 'physical', text: '건강 체력', sub: '기능 체력' },
    { type: 'dance', text: 'AK-POP 태권댄스', sub: '유산소 · 스트레칭' },
    { type: 'physical', text: '건강 체력', sub: '기능 체력' },
    { type: 'dance', text: 'AK-POP 태권댄스', sub: '유산소 · 스트레칭' },
    { type: 'physical', text: '건강 체력', sub: '기능 체력' }
  ]},
  { time: '19:00', end: '19:50', title: '태권도', days: [
    { type: 'kick', text: '태권도 발차기', sub: '근력 · 유산소' },
    { type: 'gym', text: '체조', sub: '전신운동' },
    { type: 'kick', text: '태권도 발차기', sub: '근력 · 유산소' },
    { type: 'gym', text: '체조', sub: '전신운동' },
    { type: 'kick', text: '태권도 발차기', sub: '근력 · 유산소' }
  ]},
  { time: '20:00', end: '20:50', title: '스킬', all: { type: 'skill', text: '그룹 맞춤형', sub: '태권도 기술' } },
  { time: '21:00', end: '21:50', title: 'P.T / 승단', all: { type: 'pt', text: 'P.T', sub: '승단' } },
  { time: '22:00', end: '22:50', title: 'P.T / 승단', all: { type: 'pt', text: 'P.T', sub: '승단' } }
];
