/* =============================================
   뉴콘텐츠능력개발원 — Shared App Logic
   ============================================= */

// Toast notification
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(-10px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Loading overlay
function showLoading(show = true) {
  let overlay = document.getElementById('loading-overlay');
  if (!overlay && show) {
    overlay = document.createElement('div');
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
      <div style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,255,255,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(2px)">
        <div style="display:flex;flex-direction:column;align-items:center;gap:12px">
          <div class="loading-spinner"></div>
          <span style="font-size:14px;color:var(--neutral-600);font-weight:500">데이터를 불러오는 중...</span>
        </div>
      </div>`;
    document.body.appendChild(overlay);
  }
  if (overlay) {
    overlay.style.display = show ? 'block' : 'none';
  }
}

// Navigation active state
function setActiveNav() {
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) a.classList.add('active');
    else a.classList.remove('active');
  });
}

// Mobile menu toggle
function initMobileMenu() {
  const btn = document.querySelector('.hamburger');
  const menu = document.querySelector('.nav-menu');
  if (btn && menu) btn.addEventListener('click', () => menu.classList.toggle('open'));
}

// Auth state UI
function updateAuthUI() {
  const user = DB.members.current();
  const loginBtn = document.getElementById('nav-login-btn');
  const userInfo = document.getElementById('nav-user-info');
  if (loginBtn && userInfo) {
    if (user) {
      loginBtn.style.display = 'none';
      userInfo.style.display = 'flex';
      const photoHtml = user.photo
        ? `<img src="${user.photo}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,0.3)" alt="">`
        : '';
      userInfo.innerHTML = `${photoHtml}<span style="color:rgba(255,255,255,0.7);font-size:12px">${user.name}님</span>
        ${user.role === 'admin' ? '<a href="admin.html" class="btn btn-sm btn-accent">관리자</a>' : ''}
        <button class="btn btn-sm btn-nav-outline" onclick="handleLogout()">로그아웃</button>`;
    } else {
      loginBtn.style.display = '';
      userInfo.style.display = 'none';
    }
  }
}

// Async logout handler
async function handleLogout() {
  await DB.members.logout();
  location.reload();
}

// Format date — supports Firestore Timestamp, ISO strings, and Date objects
function formatDate(val) {
  if (!val) return '-';
  let d;
  if (val && val.toDate) d = val.toDate();           // Firestore Timestamp
  else if (typeof val === 'string') d = new Date(val); // ISO string
  else if (val instanceof Date) d = val;
  else return '-';
  if (isNaN(d.getTime())) return '-';
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}

// Render shared header
function renderHeader() {
  return `
  <div class="top-bar">
    <div class="container">
      <div><i class="ti ti-phone"></i> 063-717-1001 · 평일 09:00-18:00</div>
      <div><a href="mailto:dpham@nate.com">dpham@nate.com</a></div>
    </div>
  </div>
  <nav class="navbar">
    <div class="container" style="position:relative">
      <a href="index.html" class="nav-logo">
        <div class="nav-logo-icon"><i class="ti ti-award"></i></div>
        <span class="nav-logo-text">뉴콘텐츠능력개발원</span>
      </a>
      <button class="hamburger"><i class="ti ti-menu-2"></i></button>
      <div class="nav-menu">
        <a href="index.html">기관소개</a>
        <a href="certificates.html">자격증안내</a>
        <a href="programs.html">교육프로그램</a>
        <a href="apply.html">자격증신청</a>
        <a href="instructors.html">강사현황</a>
        <a href="contact.html">문의하기</a>
      </div>
      <div class="nav-actions">
        <a href="login.html" id="nav-login-btn" class="btn btn-sm btn-nav-outline"><i class="ti ti-login"></i> 로그인</a>
        <div id="nav-user-info" style="display:none;align-items:center;gap:8px"></div>
      </div>
    </div>
  </nav>`;
}

// Render shared footer
function renderFooter() {
  return `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <h3><i class="ti ti-award"></i> 뉴콘텐츠능력개발원</h3>
          <p>민간자격증 발급기관 · 온라인교육<br>
          AI콘텐츠 & AI자격증 교육 및 강사 파견 전문기관</p>
          <p style="margin-top:12px;color:var(--neutral-500)">
            <i class="ti ti-map-pin"></i> 전북특별자치도 전주시 완산구 기린대로 219<br>
            <i class="ti ti-phone"></i> 063-717-1001<br>
            <i class="ti ti-mail"></i> dpham@nate.com
          </p>
        </div>
        <div class="footer-col">
          <h4>자격증</h4>
          <a href="certificates.html">AI콘텐츠제작전문가</a>
          <a href="certificates.html">AI영상콘텐츠제작전문가</a>
          <a href="certificates.html">AI프롬프트마스터</a>
          <a href="certificates.html">디지털콘텐츠전문가</a>
          <a href="certificates.html">영상편집전문가</a>
        </div>
        <div class="footer-col">
          <h4>서비스</h4>
          <a href="programs.html">교육프로그램</a>
          <a href="apply.html">자격증신청</a>
          <a href="instructors.html">강사파견</a>
          <a href="contact.html">상담문의</a>
        </div>
        <div class="footer-col">
          <h4>고객지원</h4>
          <a href="contact.html">문의하기</a>
          ${DB.members.current() 
            ? `<a href="#" onclick="handleLogout(); return false;">로그아웃</a>`
            : `<a href="login.html">로그인</a><a href="login.html">회원가입</a>`
          }
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2025 뉴콘텐츠능력개발원. All rights reserved. 대표 김미영</span>
        <span>민간자격증 발급기관 | 온라인교육 전문</span>
      </div>
    </div>
  </footer>`;
}

// Init on every page
document.addEventListener('DOMContentLoaded', async () => {
  const headerEl = document.getElementById('site-header');
  const footerEl = document.getElementById('site-footer');
  if (headerEl) headerEl.innerHTML = renderHeader();
  if (footerEl) footerEl.innerHTML = renderFooter();
  setActiveNav();
  initMobileMenu();
  updateAuthUI();

  // Seed data if needed (runs once, checks Firestore)
  try {
    await DB.seed();
  } catch (e) {
    console.warn('Seed check:', e.message);
  }
});
