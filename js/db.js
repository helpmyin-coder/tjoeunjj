/* ============================================
   뉴콘텐츠능력개발원 — Firestore DB Engine
   ============================================ */
const DB = {
  // Internal Firestore helpers
  _col(name) { return firestore.collection(name); },

  async _getAll(col) {
    const snap = await this._col(col).orderBy('createdAt', 'desc').get();
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async _getById(col, id) {
    const doc = await this._col(col).doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async _add(col, data) {
    const docRef = await this._col(col).add({
      ...data,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...doc.data() };
  },

  async _update(col, id, data) {
    await this._col(col).doc(id).update({
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    return this._getById(col, id);
  },

  async _delete(col, id) {
    await this._col(col).doc(id).delete();
  },

  /* ---------- Members (강사 회원) ---------- */
  members: {
    async getAll() { return DB._getAll('members'); },

    async getById(id) { return DB._getById('members', id); },

    async getByEmail(email) {
      const snap = await DB._col('members').where('email', '==', email).limit(1).get();
      if (snap.empty) return null;
      const doc = snap.docs[0];
      return { id: doc.id, ...doc.data() };
    },

    async add(data) {
      const member = {
        role: 'instructor',
        status: '대기',
        ...data,
      };
      return DB._add('members', member);
    },

    async update(id, data) {
      return DB._update('members', id, data);
    },

    async delete(id) {
      return DB._delete('members', id);
    },

    // Google 로그인
    async loginWithGoogle() {
      const result = await auth.signInWithPopup(googleProvider);
      const gUser = result.user;
      const isAdminEmail = gUser.email === 'helpmyin@gmail.com';
      
      // Firestore에서 회원 정보 조회 또는 자동 생성
      let member = await this.getByEmail(gUser.email);
      if (!member) {
        // 첫 로그인 — Firestore에 회원 자동 등록
        member = await this.add({
          name: gUser.displayName || gUser.email.split('@')[0],
          email: gUser.email,
          phone: '',
          photo: gUser.photoURL || '',
          uid: gUser.uid,
          role: isAdminEmail ? 'admin' : 'instructor',
          status: isAdminEmail ? '승인' : '대기',
          specialty: '',
        });
      } else if (isAdminEmail && member.role !== 'admin') {
        // 기존 회원이 관리자 이메일인데 권한이 없는 경우 업데이트
        member = await this.update(member.id, { role: 'admin', status: '승인' });
      }
      
      sessionStorage.setItem('ncd_user', JSON.stringify(member));
      return member;
    },

    // 로그아웃
    async logout() {
      await auth.signOut();
      sessionStorage.removeItem('ncd_user');
    },

    current() {
      try { return JSON.parse(sessionStorage.getItem('ncd_user')); }
      catch { return null; }
    }
  },

  /* ---------- Certificates (자격증 신청/발급) ---------- */
  certApps: {
    async getAll() { return DB._getAll('certApps'); },

    async getByMember(memberId) {
      const snap = await DB._col('certApps')
        .where('memberId', '==', memberId)
        .orderBy('createdAt', 'desc').get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async add(data) {
      const app = {
        status: '접수',
        certNumber: '',
        ...data,
      };
      return DB._add('certApps', app);
    },

    async updateStatus(id, status, certNumber) {
      const updates = { status };
      if (certNumber) updates.certNumber = certNumber;
      return DB._update('certApps', id, updates);
    },

    async delete(id) {
      return DB._delete('certApps', id);
    }
  },

  /* ---------- Instructors (강사 등록/관리) ---------- */
  instructors: {
    async getAll() { return DB._getAll('instructors'); },

    async getById(id) { return DB._getById('instructors', id); },

    async add(data) {
      const inst = {
        status: '활동중',
        ...data,
      };
      return DB._add('instructors', inst);
    },

    async update(id, data) {
      return DB._update('instructors', id, data);
    },

    async delete(id) {
      return DB._delete('instructors', id);
    }
  },

  /* ---------- Courses (자격과정 등록관리) ---------- */
  courses: {
    async getAll() { return DB._getAll('courses'); },

    async getById(id) { return DB._getById('courses', id); },

    async add(data) {
      const course = {
        status: '모집중',
        ...data,
      };
      return DB._add('courses', course);
    },

    async update(id, data) {
      return DB._update('courses', id, data);
    },

    async delete(id) {
      return DB._delete('courses', id);
    }
  },

  /* ---------- Inquiries (상담문의) ---------- */
  inquiries: {
    async getAll() { return DB._getAll('inquiries'); },

    async add(data) {
      const inq = {
        status: '접수',
        reply: '',
        ...data,
      };
      return DB._add('inquiries', inq);
    },

    async updateReply(id, reply) {
      return DB._update('inquiries', id, {
        reply,
        status: '답변완료',
        repliedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
    },

    async delete(id) {
      return DB._delete('inquiries', id);
    }
  },

  /* ---------- Seed Data ---------- */
  async seed() {
    // Check if already seeded by looking for admin account
    const adminSnap = await DB._col('members').where('email', '==', 'admin@ncd.kr').limit(1).get();
    if (!adminSnap.empty) return; // Already seeded

    console.log('🌱 Seeding initial data to Firestore...');

    // Admin account
    await DB.members.add({
      name: '김미영', email: 'admin@ncd.kr', password: 'admin1234',
      phone: '063-717-1001', role: 'admin', status: '승인', specialty: '기관운영총괄'
    });

    // Sample instructors
    const instructorData = [
      { name: '이준호', specialty: 'AI콘텐츠제작', career: 'AI콘텐츠 제작 경력 8년, 前 네이버 AI Lab', photo: '', email: 'lee@ncd.kr', phone: '010-1234-5678', status: '활동중', certHeld: 'AI콘텐츠제작전문가 1급' },
      { name: '박서연', specialty: 'AI영상편집', career: '영상편집 전문가 10년, 유튜브 채널 운영', photo: '', email: 'park@ncd.kr', phone: '010-2345-6789', status: '활동중', certHeld: 'AI영상콘텐츠제작전문가 1급' },
      { name: '김태윤', specialty: 'AI프롬프트', career: 'ChatGPT/Midjourney 전문 강사, AI교육 5년', photo: '', email: 'kim@ncd.kr', phone: '010-3456-7890', status: '활동중', certHeld: 'AI프롬프트마스터' },
      { name: '정하은', specialty: '디지털콘텐츠', career: '디지털콘텐츠 기획/제작 12년, 다수 기업 컨설팅', photo: '', email: 'jung@ncd.kr', phone: '010-4567-8901', status: '활동중', certHeld: '디지털콘텐츠전문가 1급' },
      { name: '최민수', specialty: '전자출판', career: '전자출판물 제작 전문가, 출판사 근무 7년', photo: '', email: 'choi@ncd.kr', phone: '010-5678-9012', status: '활동중', certHeld: '전자출판물제작전문가' },
      { name: '한지우', specialty: '영상편집', career: '프리미어/애프터이펙트 전문, 방송국 출신', photo: '', email: 'han@ncd.kr', phone: '010-6789-0123', status: '활동중', certHeld: '영상편집전문가 1급' },
    ];
    for (const d of instructorData) {
      await DB.instructors.add(d);
    }

    // Sample courses
    const courseData = [
      { certName: 'AI콘텐츠제작전문가 1급', title: 'AI콘텐츠 제작 마스터 과정 (1급)', category: 'AI콘텐츠', duration: '8주 (총 32시간)', schedule: '매주 토요일 10:00-14:00', price: '350,000원', instructor: '이준호', maxStudents: 30, currentStudents: 22, curriculum: 'AI 도구 개론|ChatGPT 활용 콘텐츠 기획|Midjourney 이미지 생성|AI 영상 스크립트 작성|AI 기반 SNS 콘텐츠 제작|포트폴리오 제작|실전 프로젝트|자격시험 대비', status: '모집중' },
      { certName: 'AI콘텐츠제작전문가 2급', title: 'AI콘텐츠 제작 기초 과정 (2급)', category: 'AI콘텐츠', duration: '6주 (총 24시간)', schedule: '매주 수요일 19:00-23:00', price: '280,000원', instructor: '이준호', maxStudents: 30, currentStudents: 28, curriculum: 'AI 기초 이해|프롬프트 기초|이미지 생성 기초|텍스트 콘텐츠 제작|실습 프로젝트|자격시험 대비', status: '모집중' },
      { certName: 'AI영상콘텐츠제작전문가 1급', title: 'AI 영상콘텐츠 제작 전문 과정 (1급)', category: 'AI영상', duration: '10주 (총 40시간)', schedule: '매주 토요일 10:00-14:00', price: '400,000원', instructor: '박서연', maxStudents: 25, currentStudents: 18, curriculum: 'AI 영상 제작 개론|Runway ML 활용|Sora 영상 생성|AI 음성 합성|AI 자막/번역|영상 편집 고급|포트폴리오 제작|실전 프로젝트|시험 대비|최종 평가', status: '모집중' },
      { certName: 'AI영상콘텐츠제작전문가 2급', title: 'AI 영상콘텐츠 제작 입문 과정 (2급)', category: 'AI영상', duration: '6주 (총 24시간)', schedule: '매주 일요일 14:00-18:00', price: '300,000원', instructor: '박서연', maxStudents: 25, currentStudents: 12, curriculum: 'AI영상 기초|기본 편집 도구|AI 도구 실습|간단한 영상 제작|포트폴리오|시험 대비', status: '모집중' },
      { certName: 'AI프롬프트마스터', title: 'AI프롬프트 마스터 자격 과정', category: 'AI프롬프트', duration: '6주 (총 24시간)', schedule: '매주 화요일 19:00-23:00', price: '300,000원', instructor: '김태윤', maxStudents: 30, currentStudents: 25, curriculum: 'ChatGPT 프롬프트 엔지니어링|Midjourney 프롬프트|Stable Diffusion 활용|업무 자동화 프롬프트|고급 프롬프트 기법|자격시험 대비', status: '모집중' },
      { certName: 'AI프롬프트지도사', title: 'AI프롬프트 지도사 양성 과정', category: 'AI프롬프트', duration: '8주 (총 32시간)', schedule: '매주 목요일 19:00-23:00', price: '380,000원', instructor: '김태윤', maxStudents: 20, currentStudents: 14, curriculum: 'AI프롬프트 심화|교수법 이론|학습자 분석|교안 작성법|모의 강의 실습|강의 피드백|실전 강의|자격평가', status: '모집중' },
      { certName: '디지털콘텐츠전문가 1급', title: '디지털콘텐츠 전문가 과정 (1급)', category: '디지털콘텐츠', duration: '8주 (총 32시간)', schedule: '매주 금요일 14:00-18:00', price: '350,000원', instructor: '정하은', maxStudents: 30, currentStudents: 20, curriculum: '디지털콘텐츠 기획론|UI/UX 디자인|웹콘텐츠 제작|모바일콘텐츠|인터랙티브 콘텐츠|프로젝트 관리|포트폴리오|자격시험 대비', status: '모집중' },
      { certName: '디지털콘텐츠전문가 2급', title: '디지털콘텐츠 전문가 과정 (2급)', category: '디지털콘텐츠', duration: '6주 (총 24시간)', schedule: '매주 월요일 19:00-23:00', price: '250,000원', instructor: '정하은', maxStudents: 30, currentStudents: 26, curriculum: '디지털콘텐츠 기초|이미지 편집|웹디자인 기초|콘텐츠 기획|실습|시험대비', status: '모집중' },
      { certName: '영상편집전문가 1급', title: '영상편집 전문가 과정 (1급)', category: '영상편집', duration: '10주 (총 40시간)', schedule: '매주 토요일 14:00-18:00', price: '380,000원', instructor: '한지우', maxStudents: 25, currentStudents: 19, curriculum: '프리미어 프로 고급|애프터이펙트|다빈치 리졸브|색보정/그레이딩|모션그래픽|사운드 디자인|실전 프로젝트|포트폴리오|시험준비|최종평가', status: '모집중' },
      { certName: '영상편집전문가 2급', title: '영상편집 전문가 과정 (2급)', category: '영상편집', duration: '6주 (총 24시간)', schedule: '매주 수요일 14:00-18:00', price: '280,000원', instructor: '한지우', maxStudents: 25, currentStudents: 21, curriculum: '영상편집 기초|프리미어 기본|자막/효과|음향 편집|실습 프로젝트|시험 대비', status: '모집중' },
      { certName: '전자출판물제작전문가', title: '전자출판물 제작 전문가 과정', category: '전자출판', duration: '8주 (총 32시간)', schedule: '매주 토요일 10:00-14:00', price: '320,000원', instructor: '최민수', maxStudents: 20, currentStudents: 11, curriculum: 'EPUB 제작|인디자인 활용|전자책 레이아웃|멀티미디어 삽입|접근성 표준|유통 플랫폼|포트폴리오|자격시험 대비', status: '모집중' },
      { certName: '전자출판물제작지도사', title: '전자출판물 제작 지도사 과정', category: '전자출판', duration: '8주 (총 32시간)', schedule: '매주 일요일 10:00-14:00', price: '350,000원', instructor: '최민수', maxStudents: 20, currentStudents: 8, curriculum: '전자출판 심화|교수설계|교안 개발|실습 지도법|평가 방법론|모의 강의|피드백 워크숍|최종 평가', status: '모집중' },
    ];
    for (const d of courseData) {
      await DB.courses.add(d);
    }

    // Sample inquiries
    await DB.inquiries.add({ type: '교육과정', name: '홍길동', email: 'hong@test.com', phone: '010-0000-0000', title: 'AI콘텐츠 과정 문의', message: 'AI콘텐츠제작전문가 2급 과정 일정이 궁금합니다.', status: '답변완료', reply: '안녕하세요. 매주 수요일 19:00-23:00에 진행됩니다.' });
    await DB.inquiries.add({ type: '강사파견', name: '(주)테크컴퍼니', email: 'hr@tech.com', phone: '02-1234-5678', title: 'AI교육 강사파견 요청', message: '사내 AI교육을 위한 강사 파견을 요청드립니다. 20명 대상, 2일 과정 희망합니다.', status: '접수' });

    console.log('✅ Seed data has been added to Firestore!');
  }
};

// Helper: Format Firestore Timestamp for display
function formatFirestoreDate(timestamp) {
  if (!timestamp) return '-';
  // Handle both Firestore Timestamp objects and ISO strings
  let d;
  if (timestamp && timestamp.toDate) {
    d = timestamp.toDate();
  } else if (typeof timestamp === 'string') {
    d = new Date(timestamp);
  } else {
    return '-';
  }
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}
