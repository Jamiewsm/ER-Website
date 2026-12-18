import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';

const applySource = readFileSync(new URL('../js/sections/apply.js', import.meta.url), 'utf8');
const apiSource = readFileSync(new URL('../js/api.js', import.meta.url), 'utf8');
const appCoreSource = readFileSync(new URL('../js/app-core.js', import.meta.url), 'utf8');
const applicationsSource = readFileSync(new URL('../js/coach/applications.js', import.meta.url), 'utf8');
const courseCssSource = readFileSync(new URL('../css/course-application.css', import.meta.url), 'utf8');

function loadApplyRenderer(options = {}) {
  const recruitmentOpen = options.recruitmentOpen === true;
  const clock = { now: Date.parse(recruitmentOpen ? '2026-12-01T12:00:00Z' : '2027-10-05T12:00:00Z') };
  class Clock extends Date { static now() { return clock.now; } }
  const context = {
    Date: Clock,
    state: { latestTestResult: null },
    window: {}
  };
  vm.createContext(context);
  vm.runInContext(readFileSync(new URL('../js/app-helpers.js', import.meta.url), 'utf8'), context);
  vm.runInContext(readFileSync(new URL('../js/program-catalog.js', import.meta.url), 'utf8'), context);
  context.window.ERProgramCatalog = context.window.ERProgramCatalog || {};
  const originalOpen = context.window.ERProgramCatalog.isBasicCourseRecruitmentOpen?.bind(context.window.ERProgramCatalog);
  context.window.ERProgramCatalog.isBasicCourseRecruitmentOpen = () => (
    options.recruitmentOpen == null ? originalOpen() : recruitmentOpen
  );
  context.window.ERProgramCatalog.isJulyBasicRecruitmentOpen = () => (
    options.recruitmentOpen == null ? originalOpen() : recruitmentOpen
  );
  vm.runInContext(applySource, context, { filename: 'js/sections/apply.js' });
  return context;
}

test('parenting workshop focus shows schedule waitlist form instead of open enrollment', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderApply({
    track: 'paid',
    focus: 'parenting_workshop',
    apply_source: 'qr'
  });

  assert.match(html, /4주 부모교육 워크숍 일정 알림/);
  assert.match(html, /모집 일정과 참가비는 확정 후 안내합니다/);
  assert.match(html, /data-workshop-status="waitlist"/);
  assert.match(html, /parenting-workshop/);
  assert.match(html, /id="apply-form"/);
  assert.match(html, /일정 알림 남기기/);
  assert.match(html, /value="4주 부모교육 워크숍 일정 알림"/);
  assert.doesNotMatch(html, /4주 워크샵 신청하기/);
  assert.doesNotMatch(html, /\$120/);
});

test('parenting seminar link renders a dedicated org hosting inquiry distinct from workshop', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderApply({
    track: 'org',
    focus: 'parenting_seminar',
    apply_source: 'landing'
  });

  assert.match(html, /부모교육 세미나/);
  assert.match(html, /교회·기관 개최 문의/);
  assert.match(html, /교회·선교단체·기독교기관의 요청으로 진행/);
  assert.doesNotMatch(html, /단회/);
  assert.match(html, /er-hero--org/);
  assert.match(html, /기관당 2시간 \$450 · 4시간 \$850/);
  assert.match(html, /대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담/);
  assert.match(html, /value="부모교육 세미나 개최 문의" data-focus="parenting_seminar" selected/);
  assert.match(html, /개최 문의 보내기/);
  assert.match(html, /교회·기관명/);
  assert.match(html, /data-submit-source="org:parenting_seminar:landing" data-apply-focus="parenting_seminar" onsubmit="handleApplyFormSubmit\(event\)"/);
  assert.doesNotMatch(html, /parenting-workshop/);
  assert.doesNotMatch(html, /\$120/);
  assert.match(html, /<select id="apply-category" name="category" required/);
});

test('parenting consult focus uses 우리자녀 기질상담 copy', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderApply({
    track: 'paid',
    focus: 'parenting',
    apply_source: 'parenting'
  });

  assert.match(html, /우리자녀 기질상담 신청/);
  assert.match(html, /우리자녀 기질상담 문의/);
  assert.doesNotMatch(html, /자녀 양육 코칭 상담/);
  assert.doesNotMatch(html, /양육 해석상담/);
});

test('generic paid apply route keeps its selectable application categories', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderApply({ track: 'paid' });

  assert.match(html, /희망하는 세션/);
  assert.match(html, /<select name="category"/);
  assert.doesNotMatch(html, /assets\/er-visual\/hero-home\.jpg/);
});

test('child type test result apply shows parenting-context copy, not adult test copy', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderApply({
    track: 'paid',
    focus: 'result_consult',
    apply_source: 'child_type_test'
  });

  // 아이 검사에서 넘어온 부모에게는 양육 문맥 배너/타이틀을 노출.
  assert.match(html, /아이 유형검사 결과 해석상담/);
  assert.match(html, /아이 검사 후 추천 — 결과 해석상담/);
  // 성인 테스트용 카피는 노출하지 않음.
  assert.doesNotMatch(html, /프리미엄 테스트 후 추천/);
  // 출처 attribution 은 child_type_test 로 유지(상품·가격 무변경).
  assert.match(html, /data-submit-source="paid:result_consult:child_type_test" data-apply-focus="result_consult" onsubmit="handleApplyFormSubmit\(event\)"/);
});

test('October Enneagram basic course link renders a dedicated direct application form while recruitment is open', () => {
  const renderer = loadApplyRenderer({ recruitmentOpen: true });
  const html = renderer.renderApply({
    track: 'paid',
    focus: 'enneagram_basic_october',
    apply_source: 'instagram'
  });

  assert.match(html, /성경적 에니어그램 기본과정 8주/);
  assert.match(html, /관계 속에서 드러나는 나를 이해하는 시간/);
  assert.match(html, /Spring 2027|Year-round|연 3회/);
  assert.doesNotMatch(html, /enneagram-basic-july-2026\.jpg/);
  assert.match(html, /type="hidden" name="category" value="성경적 에니어그램 기본과정 8주 \(\$330 \/ ₩450,000\)"/);
  assert.match(html, /성경적 에니어그램 기본과정 신청하기/);
  assert.match(html, /data-submit-source="paid:enneagram_basic_october:instagram" data-apply-focus="enneagram_basic" onsubmit="handleApplyFormSubmit\(event\)"/);
  assert.match(html, /name="cohort_key" required/);
  assert.match(html, /name="contact"[^>]*type="email"|type="email"[^>]*name="contact"/);
  assert.match(html, /name="phone"[^>]*required/);
  assert.match(html, /연락 및 현금영수증 발급 용도/);
  assert.match(html, /class="[^"]*text-er-green[^"]*"[^>]*>과정 상세 안내 보기/);
  assert.match(html, /name="kakao_id"/);
  assert.match(html, /카카오톡 ID/);
  assert.match(html, /name="is_full_time_ministry"/);
  assert.match(html, /사역자 반액 장학금을 신청합니다/);
  assert.match(html, /name="is_couple_application"/);
  assert.match(html, /name="spouse_name"[^>]*data-required-when-visible/);
  assert.match(html, /할인은 중복 적용되지 않고/);
  assert.match(html, /name="is_scholarship_request"/);
  assert.match(html, /name="scholarship_context"[^>]*data-required-when-visible/);
  assert.match(html, /재정 상황/);
  assert.match(html, /name="ministry_context"[^>]*data-required-when-visible/);
  assert.match(html, /교회·선교지·소속 단체/);
  assert.match(html, /name="is_proxy_application"/);
  assert.match(html, /다른 사람이나 가정을 위해 대신 신청하고 비용을 납부합니다/);
  assert.match(html, /name="proxy_name"[^>]*data-required-when-visible/);
  assert.match(html, /name="proxy_relationship"[^>]*data-required-when-visible/);
  assert.match(html, /name="proxy_contact"[^>]*data-required-when-visible/);
  assert.match(html, /name="payer_name"[^>]*data-required-when-visible/);
  assert.match(html, /name="payment_region"[^>]*required/);
  assert.match(html, /name="payment_preference"[^>]*required/);
  assert.match(html, /name="installment_preference"/);
  assert.match(html, /₩450,000/);
  assert.match(html, /\$330/);
  assert.match(html, /카카오뱅크 3333-37-8817302/);
  assert.match(html, /value="zelle"/);
  assert.match(html, /value="venmo"/);
  assert.doesNotMatch(html, /value="(?:kr_card|kakao_pay|naver_pay|paypal|card_installment)"/);
  assert.match(html, /name="enneagram_experience"/);
  assert.match(html, /name="referral_source"/);
  assert.match(html, /name="preferred_time"[^>]*required/);
  assert.match(html, /name="covenant_agree"[^>]*required/);
  assert.match(html, /2월 둘째 주 개강|정원 8명|연 3회/);
  assert.doesNotMatch(html, /희망하는 세션|<select name="category"/);
});

test('October Enneagram basic course apply route shows closed notice after recruitment ends', () => {
  const renderer = loadApplyRenderer({ recruitmentOpen: false });
  const html = renderer.renderApply({
    track: 'paid',
    focus: 'enneagram_basic_october',
    apply_source: 'instagram'
  });

  assert.match(html, /모집 마감/);
  assert.match(html, /모집 중인 기본과정 기수가 없습니다|매년 Spring/);
  assert.doesNotMatch(html, /에니어그램 기본과정 신청하기/);
});

test('October basic confirmation explains one receipt and payment email followed by course guidance', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderThankYou({ focus: 'enneagram_basic_october' });

  assert.match(html, /기본과정 신청이 접수되었습니다/);
  assert.match(html, /한국은 원화, 해외는 USD/);
  assert.match(html, /신청 접수와 결제 안내가 담긴 메일/);
  assert.doesNotMatch(html, /50% 할인/);
  assert.match(html, /사역자 반액 장학금.*심사 결과/);
  assert.match(html, /강의계획안과 자기관찰보고서 작성 안내/);
  assert.doesNotMatch(html, /Stripe/);
  assert.doesNotMatch(html, /24시간 이내|메일이 자동 발송되었습니다|사전 성찰 설문 링크/);
});

test('focused course application CSS hides global distractions and allows mobile shrink', () => {
  assert.match(courseCssSource, /body\.course-focused-apply footer/);
  assert.match(courseCssSource, /\.course-apply-page section[\s\S]*min-width:\s*0/);
  assert.match(courseCssSource, /\.parenting-apply-page section[\s\S]*min-width:\s*0/);
});

test('parenting workshop confirmation uses course-specific response copy', () => {
  const renderer = loadApplyRenderer();
  const html = renderer.renderThankYou({ focus: 'parenting_workshop' });

  assert.match(html, /일정 알림이 접수되었습니다/);
  assert.match(html, /모집 일정이 확정되면/);
  assert.match(html, /24시간 이내/);
});

test('router preserves parenting focus while rendering the confirmation view', () => {
  let thankYouPayload = null;
  let hasFocusedClass = false;
  const mainContent = { innerHTML: '' };
  const context = {
    state: { currentSection: 'apply', currentPayload: null },
    document: {
      body: {
        classList: {
          toggle(_className, enabled) { hasFocusedClass = enabled; }
        }
      },
      getElementById(id) {
        if (id === 'main-content') return mainContent;
        if (id === 'mobile-menu') return { classList: { add() {} } };
        return null;
      }
    },
    window: { scrollTo() {} },
    renderThankYou(payload) {
      thankYouPayload = payload;
      return '<p>confirmation</p>';
    },
    setTimeout() {}
  };
  vm.createContext(context);
  vm.runInContext(appCoreSource, context, { filename: 'js/app-core.js' });

  context.renderSection('thankyou', { focus: 'parenting_workshop' }, { syncHash: false });

  assert.equal(hasFocusedClass, true);
  assert.equal(thankYouPayload?.focus, 'parenting_workshop');
});

test('router applies quiet focused shell to October basic course routes', () => {
  const toggles = {};
  const mainContent = { innerHTML: '' };
  const context = {
    state: { currentSection: 'apply', currentPayload: null },
    document: {
      body: {
        classList: {
          toggle(className, enabled) { toggles[className] = enabled; }
        }
      },
      getElementById(id) {
        if (id === 'main-content') return mainContent;
        if (id === 'mobile-menu') return { classList: { add() {} } };
        return null;
      }
    },
    window: { scrollTo() {} },
    renderThankYou() { return '<p>confirmation</p>'; },
    setTimeout() {}
  };
  vm.createContext(context);
  vm.runInContext(appCoreSource, context, { filename: 'js/app-core.js' });

  context.renderSection('thankyou', { focus: 'enneagram_basic_october' }, { syncHash: false });

  assert.equal(toggles['course-focused-apply'], true);
  assert.equal(toggles['parenting-focused-apply'], false);
});

test('successful focused submission carries parenting focus into confirmation', async () => {
  let renderArgs = null;
  const submitButton = {
    dataset: { defaultLabel: '4주 워크샵 신청하기', loadingLabel: '접수 중...' },
    disabled: false,
    textContent: '4주 워크샵 신청하기'
  };
  const context = {
    window: { SUPABASE_CONFIG: { url: 'https://example.supabase.co' }, state: { user: null } },
    document: {
      getElementById(id) {
        if (id === 'apply-submit-btn') return submitButton;
        return null;
      }
    },
    FormData: class FakeFormData {
      constructor(form) { this.values = form.values; }
      get(name) { return this.values[name] || ''; }
    },
    fetch: async () => ({ ok: true, json: async () => ({ ok: true, id: '20000000-0000-4000-8000-000000000001' }) }),
    renderSection(...args) { renderArgs = args; },
    alert() {},
    setInterval,
    clearInterval
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context, { filename: 'js/api.js' });

  await context.handleApplySubmit({
    preventDefault() {},
    target: {
      values: {
        name: '테스트',
        contact: 'test@example.com',
        category: 'Enneagram for Parenting 4주 ($120)',
        turnstile_token: 'verified-token'
      }
    }
  }, 'paid:parenting_workshop:qr', { focus: 'parenting_workshop' });

  assert.equal(renderArgs[0], 'thankyou');
  assert.equal(renderArgs[1].focus, 'parenting_workshop');
});

test('parenting seminar hosting submission serializes organization and role into the message', async () => {
  let requestBody = null;
  const submitButton = {
    dataset: { defaultLabel: '세미나 개최 문의하기', loadingLabel: '접수 중...' },
    disabled: false,
    textContent: '세미나 개최 문의하기'
  };
  const context = {
    window: { SUPABASE_CONFIG: { url: 'https://example.supabase.co' }, state: { user: null } },
    document: {
      getElementById(id) {
        if (id === 'apply-submit-btn') return submitButton;
        return null;
      }
    },
    FormData: class FakeFormData {
      constructor(form) { this.values = form.values; }
      get(name) { return this.values[name] || ''; }
    },
    fetch: async (_url, options) => {
      requestBody = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true, id: '20000000-0000-4000-8000-000000000002' }) };
    },
    renderSection() {},
    alert() {},
    setInterval,
    clearInterval
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context, { filename: 'js/api.js' });

  await context.handleApplySubmit({
    preventDefault() {},
    target: {
      querySelector(selector) {
        return selector.includes('organization') ? { required: true } : null;
      },
      values: {
        name: '김담당',
        organization: '은혜교회',
        role: '교육목사',
        contact: 'host@example.com',
        preferred_time: '3월 / 약 40명',
        category: '부모교육 세미나 개최 문의',
        message: '부모 대상 세미나를 요청합니다.',
        turnstile_token: 'verified-token'
      }
    }
  }, 'org:parenting_seminar:landing', { focus: 'parenting_seminar' });

  assert.match(requestBody.message, /교회·기관명: 은혜교회/);
  assert.match(requestBody.message, /역할·직분: 교육목사/);
  assert.match(requestBody.message, /희망 시간대: 3월 \/ 약 40명/);
  assert.match(requestBody.message, /부모 대상 세미나를 요청합니다/);
  assert.equal(requestBody.category, '부모교육 세미나 개최 문의');
});

test('October basic course submission preserves the legacy program key and sends cohort/payment metadata', async () => {
  let requestBody = null;
  const submitButton = {
    dataset: { defaultLabel: '에니어그램 기본과정 신청하기', loadingLabel: '접수 중...' },
    disabled: false,
    textContent: '에니어그램 기본과정 신청하기'
  };
  const context = {
    window: {
      SUPABASE_CONFIG: { url: 'https://example.supabase.co' },
      state: { user: null },
      ERProgramCatalog: {
        isBasicCourseRecruitmentOpen: () => true,
        isBasicCourseFocusKey: () => true,
        resolveBasicCourseCohort: (key) => ({ key: key || 'enneagram_basic_2027_02', open: true })
      }
    },
    document: {
      getElementById(id) {
        if (id === 'apply-submit-btn') return submitButton;
        return null;
      }
    },
    FormData: class FakeFormData {
      constructor(form) { this.values = form.values; }
      get(name) { return this.values[name] || ''; }
    },
    fetch: async (_url, options) => {
      requestBody = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true, id: '20000000-0000-4000-8000-000000000001' }) };
    },
    renderSection() {},
    alert() {},
    setInterval,
    clearInterval
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context, { filename: 'js/api.js' });

  await context.handleApplySubmit({
    preventDefault() {},
    target: {
      values: {
        name: '테스트',
        contact: 'test@example.com',
        phone: '010-1234-5678',
        kakao_id: 'er_test',
        cohort_key: 'enneagram_basic_2027_02',
        category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
        is_full_time_ministry: 'yes',
        ministry_context: '서울, ER교회\n\n부부 동반 신청: 해당',
        is_couple_application: 'yes',
        spouse_name: '가상 배우자',
        is_scholarship_request: 'yes',
        scholarship_context: '실직 상태입니다.\n\n장학 신청: 희망',
        is_proxy_application: 'yes',
        proxy_name: '대리인',
        proxy_relationship: '가족',
        proxy_contact: 'proxy@example.com',
        payer_name: '대리인',
        payment_region: 'KR',
        payment_preference: 'kr_bank',
        installment_preference: 'split_consult',
        turnstile_token: 'verified-token'
      }
    }
  }, 'paid:enneagram_basic:landing', { focus: 'enneagram_basic' });

  assert.equal(requestBody.program_key, 'enneagram_basic_july');
  assert.equal(requestBody.cohort_key, 'enneagram_basic_2027_02');
  assert.equal(requestBody.phone, '010-1234-5678');
  assert.equal(requestBody.payment_region, 'KR');
  assert.equal(requestBody.payment_preference, 'kr_bank');
  assert.equal(requestBody.installment_preference, 'split_consult');
  assert.match(requestBody.message, /전화번호: 010-1234-5678/);
  assert.match(requestBody.message, /카카오톡 ID: er_test/);
  assert.doesNotMatch(requestBody.message, /전임 사역자 및 사모: 해당/);
  assert.match(requestBody.message, /사역자 반액 장학 신청: 희망/);
  assert.match(requestBody.message, /사역 정보: 서울, ER교회 부부 동반 신청: 해당\n/);
  assert.match(requestBody.message, /\n부부 동반 신청: 해당\n배우자 이름: 가상 배우자\n/);
  assert.match(requestBody.message, /\n장학 신청: 희망\n재정 상황: 실직 상태입니다\. 장학 신청: 희망\n/);
  assert.doesNotMatch(requestBody.message, /\n\n.*(?:부부 동반 신청|장학 신청)/s);
  assert.match(requestBody.message, /대리 신청자 이름: 대리인/);
  assert.match(requestBody.message, /수강자와의 관계: 가족/);
  assert.match(requestBody.message, /대리 신청자 연락처: proxy@example.com/);
  assert.match(requestBody.message, /결제자·입금자명: 대리인/);
});

test('failed focused submission reports an inline retryable error', async () => {
  let alertCount = 0;
  const statusEl = { className: 'hidden', textContent: '' };
  const submitButton = {
    dataset: { defaultLabel: '4주 워크샵 신청하기', loadingLabel: '접수 중...' },
    disabled: false,
    textContent: '4주 워크샵 신청하기'
  };
  const context = {
    window: { SUPABASE_CONFIG: { url: 'https://example.supabase.co' }, state: { user: null } },
    document: {
      getElementById(id) {
        if (id === 'apply-submit-btn') return submitButton;
        if (id === 'apply-submit-status') return statusEl;
        return null;
      }
    },
    FormData: class FakeFormData {
      constructor(form) { this.values = form.values; }
      get(name) { return this.values[name] || ''; }
    },
    fetch: async () => { throw new Error('network offline'); },
    alert() { alertCount += 1; },
    setInterval,
    clearInterval
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context, { filename: 'js/api.js' });

  await context.handleApplySubmit({
    preventDefault() {},
    target: {
      values: {
        name: '테스트',
        contact: 'test@example.com',
        category: 'Enneagram for Parenting 4주 ($120)',
        turnstile_token: 'verified-token'
      }
    }
  }, 'paid:parenting_workshop:qr', { focus: 'parenting_workshop' });

  assert.equal(alertCount, 0);
  assert.match(statusEl.textContent, /접수하지 못했습니다/);
  assert.match(statusEl.className, /text-red/);
  assert.equal(submitButton.textContent, '4주 워크샵 신청하기');
});

test('Turnstile init mounts the explicit widget without calling ready on an async-loaded API', () => {
  let readyCalls = 0;
  let renderCalls = 0;
  const statusEl = {
    className: 'hidden',
    textContent: '',
    classList: { add() {}, remove() {} }
  };
  const retryBtn = {
    classList: { add() {}, toggle() {} }
  };
  const widgetEl = { innerHTML: '' };
  const tokenEl = { value: '' };
  const context = {
    window: {
      TURNSTILE_SITE_KEY: 'test-site-key',
      turnstile: {
        ready() {
          readyCalls += 1;
          throw new Error('ready cannot be used with async script loading');
        },
        render() {
          renderCalls += 1;
          return 'widget-id';
        }
      }
    },
    document: {
      getElementById(id) {
        if (id === 'apply-turnstile-status') return statusEl;
        if (id === 'apply-turnstile-retry') return retryBtn;
        if (id === 'apply-turnstile-widget') return widgetEl;
        if (id === 'apply-turnstile-token') return tokenEl;
        return null;
      }
    },
    setInterval() { return 1; },
    clearInterval() {}
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context, { filename: 'js/api.js' });

  assert.doesNotThrow(() => context.initApplyTurnstile());
  assert.equal(readyCalls, 0);
  assert.equal(renderCalls, 1);
});

test('coach registration email uses notify-program-application with apikey header', () => {
  assert.match(applicationsSource, /notify-program-application/);
  assert.match(applicationsSource, /apikey:\s*config\.anonKey/);
  assert.match(applicationsSource, /sendRegistrationPaymentEmail/);
  assert.match(applicationsSource, /event:\s*'registration'/);
  assert.doesNotMatch(applicationsSource, /create-program-checkout/);
});

test('organization topics preselect the matching inquiry and submit a changed topic', () => {
  const renderer = loadApplyRenderer();
  for (const focus of ['teamwork_seminar', 'couple_seminar', 'organization_education']) {
    const html = renderer.renderApply({ track: 'org', focus });
    assert.match(html, new RegExp('data-focus="' + focus + '" selected'));
    assert.match(html, /name="organization" required/);
  }

  let submission;
  renderer.handleApplySubmit = (...args) => { submission = args; };
  const form = {
    dataset: { submitSource: 'org:teamwork_seminar:landing', applyFocus: 'teamwork_seminar' },
    elements: { category: { selectedOptions: [{ dataset: { focus: 'couple_seminar' } }] } }
  };
  renderer.handleApplyFormSubmit({ currentTarget: form });
  assert.equal(submission[1], 'org:couple_seminar:landing');
  assert.equal(submission[2].focus, 'couple_seminar');
});
