// 홈 — 성경적 에니어그램 8주 기본과정 모집 배너 (연 3회)
(function () {
  var BANNER_ID = 'basic-course-season-banner';
  var STORAGE_KEY = 'er_basic_course_banner_dismissed_date';

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function isRecruitmentOpen() {
    if (window.ERProgramCatalog && typeof window.ERProgramCatalog.isBasicCourseRecruitmentOpen === 'function') {
      return window.ERProgramCatalog.isBasicCourseRecruitmentOpen();
    }
    if (window.ERProgramCatalog && typeof window.ERProgramCatalog.isJulyBasicRecruitmentOpen === 'function') {
      return window.ERProgramCatalog.isJulyBasicRecruitmentOpen();
    }
    return false;
  }

  function nextCohortLabel() {
    if (window.ERProgramCatalog && typeof window.ERProgramCatalog.getNextBasicCourseCohort === 'function') {
      var next = window.ERProgramCatalog.getNextBasicCourseCohort();
      if (next) return next.labelKo + ' · ' + next.startShortKo;
    }
    return '연 3회 · Spring · 여름 · 가을';
  }

  function isBannerDismissedToday() {
    try {
      return localStorage.getItem(STORAGE_KEY) === todayKey();
    } catch (_e) {
      return false;
    }
  }

  function closeBasicCourseSeasonBanner() {
    var el = document.getElementById(BANNER_ID);
    if (el) el.remove();
  }

  function dismissBasicCourseSeasonBannerToday() {
    try {
      localStorage.setItem(STORAGE_KEY, todayKey());
    } catch (_e) {}
    closeBasicCourseSeasonBanner();
  }

  function renderBasicCourseSeasonBanner() {
    if (!isRecruitmentOpen()) return '';
    if (isBannerDismissedToday()) return '';
    if (/[?&]no_promo=1/.test(window.location.search || '')) return '';

    return `
      <div id="${BANNER_ID}" class="psb-wrap" role="region" aria-labelledby="bcb-title">
        <article class="psb-card">
          <button type="button" class="psb-close" onclick="closeBasicCourseSeasonBanner()" aria-label="닫기 (새로고침 시 다시 표시)">
            <i class="fas fa-times text-sm" aria-hidden="true"></i>
          </button>
          <header class="psb-head">
            <span class="psb-badge">모집중</span>
            <span class="psb-eyebrow">${nextCohortLabel()}</span>
          </header>
          <h2 id="bcb-title" class="psb-title">성경적 에니어그램 8주 기본과정</h2>
          <p class="psb-sub">관계 속에서 드러나는 나를 이해하는 시간</p>
          <p class="psb-lead">하나님 안에서 본래의 나로 회복되는 8주 여정입니다. 매년 봄·여름·가을 세 번 개강합니다.</p>
          <ul class="psb-meta" aria-label="기본과정 안내">
            <li>8주 · 주 1회</li>
            <li>온라인 Zoom</li>
            <li>정원 8명</li>
            <li>한국 ₩450,000 · 미국 $330</li>
          </ul>
          <p class="psb-note">한국 계좌이체 ₩450,000, 미국 Zelle·Venmo $330. 신청 시 희망 기수를 선택해 주세요.</p>
          <div class="psb-actions">
            <button type="button" class="psb-btn psb-btn--primary" onclick="basicCourseBannerGoDetail()">과정 안내 보기</button>
            <button type="button" class="psb-btn psb-btn--secondary" onclick="basicCourseBannerGoApply()">바로 신청하기</button>
          </div>
          <button type="button" class="psb-dismiss" onclick="dismissBasicCourseSeasonBannerToday()">오늘 하루 이 안내 숨기기</button>
        </article>
      </div>
    `;
  }

  function basicCourseBannerGoDetail() {
    window.location.href = '/basic-course.html?apply_source=home_banner';
  }

  function basicCourseBannerGoApply() {
    if (typeof renderSection === 'function') {
      renderSection('apply', { track: 'paid', focus: 'enneagram_basic', apply_source: 'home_banner' });
    } else {
      window.location.href = '/#apply?track=paid&focus=enneagram_basic&apply_source=home_banner';
    }
  }

  window.renderBasicCourseSeasonBanner = renderBasicCourseSeasonBanner;
  window.closeBasicCourseSeasonBanner = closeBasicCourseSeasonBanner;
  window.dismissBasicCourseSeasonBannerToday = dismissBasicCourseSeasonBannerToday;
  window.basicCourseBannerGoDetail = basicCourseBannerGoDetail;
  window.basicCourseBannerGoApply = basicCourseBannerGoApply;
})();
