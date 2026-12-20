// 실제 등록 안내 핸들러를 실행하되 DB와 메일 전송 경계는 가상 구현으로 격리한다.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const october = 'enneagram_basic_2026_10';
const application = {
  id: '10000000-0000-4000-8000-000000000001',
  name: '가상 신청자',
  contact: 'synthetic@example.invalid',
  program_key: 'enneagram_basic_july',
  cohort_key: october,
  created_at: '2026-09-01T00:00:00Z',
  status: 'received',
  country: '한국',
  payment_preference: 'kr_bank',
  payment_region: 'KR',
};

// 조건부 UPDATE를 공유 객체에 원자적으로 적용해 서버의 영속 발송 선점을 검증한다.
function applicationQuery(row, calls, options) {
  let update; const nullFields = []; const matches = [];
  const execute = () => {
    if (!update) return { data: structuredClone(row), error: null };
    const claim = Boolean(update.confirmation_email_attempted_at);
    if (claim && options.claimError) return { data: null, error: { message: 'synthetic claim failure' } };
    if (matches.some(([field, value]) => row[field] !== value)) return { data: null, error: null };
    if (nullFields.some((field) => row[field] != null)) return { data: null, error: null };
    if (!claim) calls.updates.push(update);
    if (!claim && options.recordError) return { data: null, error: { message: 'synthetic record failure' } };
    Object.assign(row, update);
    return { data: { id: row.id }, error: null };
  };
  return {
    select() { return this; },
    update(value) { update = JSON.parse(JSON.stringify(value)); return this; },
    eq(field, value) {
      if (field === 'scholarship_review') matches.push([field, value]);
      else { assert.equal(field, 'id'); assert.equal(value, row.id); }
      return this;
    },
    is(field, value) { assert.equal(value, null); nullFields.push(field); return this; },
    maybeSingle: async () => execute(),
    then(resolve, reject) { return Promise.resolve(execute()).then(resolve, reject); },
  };
}

function loadHandler(overrides = {}, options = {}) {
  const row = options.sharedRow || structuredClone({ ...application, ...overrides });
  const calls = { reservations: [], emails: [], updates: [] };
  const environment = {
    SUPABASE_URL: 'https://database.example.invalid',
    SUPABASE_ANON_KEY: 'synthetic-anon',
    SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service',
    RESEND_API_KEY: 'synthetic-resend',
    ...options.environment,
  };
  let handler;
  const context = vm.createContext({
    Request, Response, Headers, URL,
    console: { error() {}, warn() {} },
    Deno: {
      env: { get: (name) => environment[name] },
      serve: (callback) => { handler = callback; },
    },
    createClient(url, key, config) {
      assert.equal(url, environment.SUPABASE_URL);
      assert.ok([environment.SUPABASE_ANON_KEY, environment.SUPABASE_SERVICE_ROLE_KEY].includes(key));
      return {
        auth: {
          getUser: async () => ({ data: { user: { id: 'synthetic-head' } }, error: null }),
        },
        from(table) {
          assert.ok(['coach_profiles', 'program_applications', 'edu_courses', 'edu_cohorts'].includes(table));
          if (table === 'edu_courses' || table === 'edu_cohorts') {
            return {
              select() { return this; }, eq() { return this; },
              maybeSingle: async () => ({ data: table === 'edu_courses' ? options.growthCourse || null : options.growthCohort || null, error: null }),
            };
          }
          if (table === 'coach_profiles') return {
            select() { return this; }, eq() { return this; },
            maybeSingle: async () => ({ data: { role: options.role || 'head_coach', is_active: true }, error: null }),
          };
          return applicationQuery(row, calls, options);
        },
        async rpc(name, payload) {
          assert.equal(name, 'admin_prepare_program_application_registration');
          assert.equal(key, environment.SUPABASE_ANON_KEY);
          assert.equal(config.global.headers.Authorization, 'Bearer synthetic-jwt');
          const args = JSON.parse(JSON.stringify(payload));
          calls.reservations.push(args);
          if (options.prepareError) return { data: null, error: { message: 'synthetic preparation failure' } };
          row.cohort_key = args.p_cohort_key;
          row.status = options.waitlisted ? 'waitlisted' : 'payment_pending';
          return { data: structuredClone(row), error: null };
        },
      };
    },
    async fetch(url, init) {
      // 의도하지 않은 네트워크 요청도 여기서 실패하며 실제 네트워크는 사용하지 않는다.
      assert.equal(url, 'https://api.resend.com/emails');
      assert.equal(init.method, 'POST');
      const key = init.headers['Idempotency-Key'];
      options.emailRequests?.push({ key, body: JSON.parse(init.body) });
      if (key && options.mailStore?.has(key)) {
        assert.equal(options.mailStore.get(key), init.body, 'a retry uses exactly the same mail payload');
        return new Response(JSON.stringify({ id: 'synthetic-email-id' }), { status: 200 });
      }
      if (key) options.mailStore?.set(key, init.body);
      calls.emails.push(JSON.parse(init.body));
      if (options.providerError) throw new Error('synthetic network interruption after send');
      return new Response(JSON.stringify({ id: 'synthetic-email-id' }), { status: 200 });
    },
  });

  for (const path of [
    '_shared/cors.ts',
    '_shared/program-pricing.ts',
    '_shared/email-templates.ts',
    '_shared/basic-course-welcome.ts',
    '_shared/head-coach.ts',
    '_shared/resend.ts',
    'notify-program-application/index.ts',
  ]) {
    const source = readFileSync(new URL(`../supabase/functions/${path}`, import.meta.url), 'utf8');
    // TypeScript는 Node의 실제 변환기로 제거하고 import 경계만 위 가상 의존성으로 연결한다.
    const script = stripTypeScriptTypes(source)
      .replace(/^import\s[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^export\s+/gm, '');
    vm.runInContext(script, context, { filename: path });
  }
  assert.equal(typeof handler, 'function');
  return {
    row, calls,
    invoke(event = 'registration', payload = {}) {
      return handler(new Request('https://function.example.invalid', {
        method: 'POST',
        headers: { Authorization: 'Bearer synthetic-jwt', 'Content-Type': 'application/json' },
        body: JSON.stringify({ application_id: row.id, event, ...payload }),
      }));
    },
  };
}

for (const [label, overrides] of [
  ['과거 7월의 기수 없는 신청', { cohort_key: null, created_at: '2026-07-01T00:00:00Z' }],
  ['8월 27일 이후의 기수 없는 후보', { cohort_key: null }],
  ['빈 기수', { cohort_key: '' }],
  ['공백 기수', { cohort_key: ' ' }],
  ['명시적인 7월 기수', { cohort_key: 'enneagram_basic_2026_07' }],
  ['레거시 기수 키', { cohort_key: 'enneagram_basic_july' }],
  ['미지원 미래 기수', { cohort_key: 'enneagram_basic_2027_01' }],
]) {
  test(`${label}: 기록을 바꾸거나 10월 안내를 보내지 않는다`, async () => {
    const harness = loadHandler(overrides);
    const before = structuredClone(harness.row);
    const response = await harness.invoke('registration', { cohort_key: october });
    assert.equal(response.status, 409);
    const body = await response.json();
    assert.equal(body.error, 'cohort_confirmation_required');
    assert.match(body.message, /신청 기수를 확인/);
    assert.deepEqual(harness.row, before);
    assert.deepEqual(harness.calls, { reservations: [], emails: [], updates: [] });
  });
}

for (const [region, overrides, currency, amount] of [
  ['KR', {}, 'KRW', '450,000'],
  ['OVERSEAS', { country: '미국', payment_region: 'OVERSEAS', payment_preference: 'zelle' }, 'USD', '330'],
]) {
  test(`명시적인 10월 신청: ${currency} 예약 후 올바른 등록 메일을 보낸다`, async () => {
    const harness = loadHandler(overrides);
    const response = await harness.invoke();
    assert.equal(response.status, 200);
    assert.deepEqual(harness.calls.reservations, [{
      p_id: application.id,
      p_cohort_key: october,
      p_max_seats: 14,
      p_payment_region: region,
      p_payment_currency: currency,
      p_payment_amount_usd: region === 'OVERSEAS' ? 330 : null,
      p_payment_amount_krw: region === 'KR' ? 450000 : null,
    }]);
    assert.equal(harness.calls.emails.length, 1);
    const email = harness.calls.emails[0];
    assert.equal(email.subject, '[ER] ER 성경적 에니어그램 8주 기본과정 (2026년 10월) 신청 접수 및 등록 안내');
    assert.deepEqual(email.to, ['synthetic@example.invalid']);
    assert.match(email.html, /2026년 10월/);
    assert.ok(email.html.includes(amount));
    assert.match(email.html, /ER Basic (?:October|Course)/);
    assert.equal(harness.row.cohort_key, october);
    assert.equal(harness.calls.updates.length, 1);
    assert.ok(harness.calls.updates[0].registration_email_sent_at);
  });
}

for (const [label, options, status, error] of [
  ['예약 실패', { prepareError: true }, 500, 'registration_prepare_failed'],
  ['정원 초과', { waitlisted: true }, 409, 'seats_full'],
]) {
  test(`10월 ${label}: 등록 메일을 보내지 않는다`, async () => {
    const harness = loadHandler({}, options);
    const response = await harness.invoke();
    assert.equal(response.status, status);
    assert.equal((await response.json()).error, error);
    assert.equal(harness.calls.reservations.length, 1);
    assert.deepEqual(harness.calls.emails, []);
    assert.deepEqual(harness.calls.updates, []);
  });
}

test('다른 프로그램의 등록 안내는 기존대로 거절한다', async () => {
  const harness = loadHandler({ program_key: 'parenting_workshop' });
  const response = await harness.invoke();
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'unsupported_program');
  assert.deepEqual(harness.calls, { reservations: [], emails: [], updates: [] });
});

test('헤드 코치가 아니면 명시적 10월 신청도 예약하거나 발송할 수 없다', async () => {
  const harness = loadHandler({}, { role: 'coach' });
  const response = await harness.invoke();
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, 'forbidden');
  assert.deepEqual(harness.calls, { reservations: [], emails: [], updates: [] });
});

for (const [event, timestamp] of [
  ['graduation', 'graduation_email_sent_at'],
]) {
  test(`과거 기수의 ${event} 안내는 기수·등록 정보를 바꾸지 않고 계속 동작한다`, async () => {
    const harness = loadHandler({ cohort_key: null, created_at: '2026-07-01T00:00:00Z', status: 'confirmed' });
    const response = await harness.invoke(event);
    assert.equal(response.status, 200);
    assert.deepEqual(harness.calls.reservations, []);
    assert.equal(harness.calls.emails.length, 1);
    assert.doesNotMatch(harness.calls.emails[0].subject, /10월|결제/);
    assert.equal(harness.row.cohort_key, null);
    assert.equal(harness.row.status, 'confirmed');
    assert.equal(harness.calls.updates.length, 1);
    assert.ok(harness.calls.updates[0][timestamp]);
  });
}

const ministryRequest = '사역자 반액 장학 신청: 희망\n사역 정보: 가상 교회\n장학 신청: 희망';
const ministryMessage = '전화번호: 010-0000-0000\n전임 사역자 및 사모: 해당\n사역 정보: 테스트 교회';
for (const [region, amount, formatted] of [['KR', 225000, '₩225,000'], ['OVERSEAS', 165, '$165']]) {
  test(`사역자 ${region} 별도 신청 확인과 승인 후에만 반액을 안내한다`, async () => {
    const h = loadHandler({ message: ministryMessage, payment_region: region });
    assert.equal((await h.invoke()).status, 409);
    assert.equal((await h.invoke('registration', { scholarship_decision: 'ministry_half' })).status, 409);
    assert.equal(h.calls.reservations.length, 0);
    assert.equal((await h.invoke('registration', { scholarship_decision: 'verified_ministry_half' })).status, 200);
    assert.equal(h.calls.reservations[0][region === 'KR' ? 'p_payment_amount_krw' : 'p_payment_amount_usd'], amount);
    const html = h.calls.emails[0].html;
    assert.ok(html.includes(`<strong style="font-size:24px;color:#17634b">${formatted}</strong>`));
    assert.match(html, /반액 장학금이 승인/);
    if (region === 'KR') {
      assert.match(html, /원화 계좌이체 ₩225,000/);
      assert.doesNotMatch(html, /원화 계좌이체 ₩450,000/);
    }
  });
}
for (const message of ['', '전임 사역자 및 사모: 해당 없음', '전임 사역자 및 사모: false', '질문: 전임 사역자 및 사모: 해당', '목회자 할인 요청']) {
  test(`정확한 체크 표시가 없는 신청은 정가를 유지한다 (${message || '비어 있음'})`, async () => {
    const h = loadHandler({ message });
    assert.equal((await h.invoke()).status, 200);
    assert.equal(h.calls.reservations[0].p_payment_amount_krw, 450000);
    assert.doesNotMatch(h.calls.emails[0].html, /사역자 50% 할인 적용/);
  });
}
for (const field of ['receipt_email_sent_at', 'registration_email_sent_at']) {
  test(`${field}가 있으면 정원 예약만 하고 안내를 중복 발송하지 않는다`, async () => {
    const h = loadHandler({ [field]: '2026-09-14T00:00:00Z', message: '' });
    const res = await h.invoke();
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, registration: { prepared: true, status: 'payment_pending' }, email: { skipped: true, reason: 'already_sent' } });
    assert.equal(h.calls.reservations.length, 1);
    assert.equal(h.calls.reservations[0].p_payment_amount_krw, 450000);
    assert.equal(h.calls.emails.length, 0);
  });
}
test('등록 준비를 반복하거나 동시에 요청해도 통합 안내는 한 번만 발송한다', async () => {
  const mailStore = new Map(), emailRequests = [];
  const sharedRow = structuredClone(application);
  const a = loadHandler({}, { mailStore, emailRequests, sharedRow });
  const b = loadHandler({}, { mailStore, emailRequests, sharedRow });
  const results = await Promise.all([a.invoke(), b.invoke()]);
  assert.ok(results.every((result) => [200, 409].includes(result.status)));
  assert.equal(a.calls.emails.length + b.calls.emails.length, 1);
  assert.equal(new Set(emailRequests.map((r) => r.key)).size, 1);
  assert.equal(emailRequests[0].key, `application-confirmation/${application.id}`);
  const repeat = await a.invoke();
  assert.equal((await repeat.json()).email.reason, 'already_sent');
  assert.equal(a.calls.emails.length + b.calls.emails.length, 1);
});
test('발송 후 완료 기록 저장에 실패하면 24시간이 지나도 자동 재발송하지 않는다', async () => {
  const h = loadHandler({}, { recordError: true });
  const first = await h.invoke();
  assert.equal(first.status, 500);
  assert.equal((await first.json()).error, 'email_sent_record_failed');
  h.row.confirmation_email_attempted_at = '2020-01-01T00:00:00Z';
  const retry = await h.invoke();
  assert.equal(retry.status, 409);
  assert.equal((await retry.json()).error, 'email_delivery_uncertain');
  assert.equal(h.calls.emails.length, 1);
});
test('발송 선점 기록 저장에 실패하면 메일 API를 호출하지 않는다', async () => {
  const h = loadHandler({}, { claimError: true });
  const response = await h.invoke();
  assert.equal(response.status, 500);
  assert.equal((await response.json()).error, 'email_delivery_claim_failed');
  assert.equal(h.calls.emails.length, 0);
});
for (const [code, discounted] of [['growth_101', false], ['growth_201', true], ['growth_202', true]]) {
  test(`실제로 개설된 ${code}는 원화 3개월 금액과 월 분납액을 안내한다`, async () => {
    const h = loadHandler({ program_key: code, cohort_key: 'growth-test', payment_region: 'OVERSEAS', message: discounted ? ministryRequest : '' }, {
      growthCourse: { id: 'course-id', code, kind: 'growth', title: '심화성장 테스트' },
      growthCohort: { id: 'cohort-id', course_id: 'course-id' },
    });
    assert.equal((await h.invoke('registration', discounted ? { scholarship_decision: 'ministry_half' } : {})).status, 200);
    assert.equal(h.calls.reservations[0].p_payment_currency, 'KRW');
    assert.equal(h.calls.reservations[0].p_payment_amount_krw, discounted ? 75000 : 150000);
    assert.equal(h.calls.reservations[0].p_payment_amount_usd, null);
    assert.match(h.calls.emails[0].html, discounted ? /월 ₩25,000씩 3회/ : /월 ₩50,000씩 3회/);
    assert.doesNotMatch(h.calls.emails[0].html, /USD|Zelle|10월|첫 주 안심|50% 환불/);
  });
}
test('레지스트리에 없는 성장 과정이나 다른 과정의 기수를 예약하거나 청구하지 않는다', async () => {
  const absent = loadHandler({ program_key: 'growth_999' });
  assert.equal((await absent.invoke()).status, 400);
  assert.equal(absent.calls.reservations.length, 0);
  const mismatch = loadHandler({ program_key: 'growth_101' }, {
    growthCourse: { id: 'course-1', kind: 'growth', title: '심화' }, growthCohort: { course_id: 'course-2' },
  });
  assert.equal((await mismatch.invoke()).status, 409);
  assert.equal(mismatch.calls.reservations.length, 0);
  assert.equal(mismatch.calls.emails.length, 0);
});

function loadIntake(overrides = {}, options = {}) {
  const row = { id: application.id };
  const calls = { inserts: [], updates: [], emails: [], emailRequests: [], clients: 0, turnstile: 0 };
  const payload = {
    name: application.name, contact: application.contact, phone: '010-0000-0000',
    category: '성경적 에니어그램 기본과정', program_key: application.program_key,
    cohort_key: 'enneagram_basic_2027_02',
    payment_region: 'KR', payment_preference: 'kr_bank', turnstile_token: 'synthetic-token',
    covenant_agreed: true,
    ...overrides,
  };
  const environment = {
    SUPABASE_URL: 'https://database.example.invalid', SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service',
    RESEND_API_KEY: 'synthetic-resend', TURNSTILE_SECRET_KEY: 'synthetic-turnstile',
    APPLICATION_NOTIFY_EMAIL: 'office@example.invalid',
    SCHOLARSHIP_NOTIFY_EMAIL: options.scholarshipEmail,
  };
  let handler;
  class IntakeClock extends Date {
    static now() { return options.now ?? Date.parse('2027-01-15T12:00:00Z'); }
  }
  const context = vm.createContext({
    Request, Response, Headers, URLSearchParams, Date: IntakeClock,
    console: { error() {}, warn() {} },
    Deno: { env: { get: (name) => environment[name] }, serve: (callback) => { handler = callback; } },
    createClient() {
      calls.clients++;
      return {
        from(table) {
          assert.ok(['program_applications', 'edu_courses', 'edu_cohorts'].includes(table));
          if (table === 'edu_courses' || table === 'edu_cohorts') return {
            select() { return this; }, eq() { return this; },
            maybeSingle: async () => ({ data: table === 'edu_courses' ? options.growthCourse || null : options.growthCohort || null, error: null }),
          };
          return {
            ...applicationQuery(row, calls, options),
            insert(value) { calls.inserts.push(JSON.parse(JSON.stringify(value))); Object.assign(row, value); return this; },
            single: async () => ({ data: { id: application.id }, error: null }),
          };
        },
      };
    },
    async fetch(url, init) {
      if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
        calls.turnstile++;
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      assert.equal(url, 'https://api.resend.com/emails');
      const body = JSON.parse(init.body);
      calls.emailRequests.push({ key: init.headers['Idempotency-Key'], body });
      calls.emails.push(body);
      if (options.providerError && init.headers['Idempotency-Key']) throw new Error('synthetic network interruption after send');
      return new Response(JSON.stringify({ id: 'synthetic-email-id' }), { status: 200 });
    },
  });
  for (const path of ['_shared/cors.ts', '_shared/program-pricing.ts', '_shared/application-recruitment.ts', '_shared/email-templates.ts', '_shared/resend.ts', '_shared/turnstile.ts', 'submit-application/index.ts']) {
    const source = readFileSync(new URL(`../supabase/functions/${path}`, import.meta.url), 'utf8');
    const script = stripTypeScriptTypes(source)
      .replace(/^import\s[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/^export\s+/gm, '');
    vm.runInContext(script, context, { filename: path });
  }
  return {
    calls, row,
    invoke: () => handler(new Request('https://function.example.invalid', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    })),
  };
}

for (const [label, contact] of [
  ['missing', undefined], ['null', null], ['empty', ''], ['blank', '   '],
  ['no email', 'not-an-email'], ['missing domain', 'student@'],
  ['embedded address', 'Student <student@example.invalid>'],
  ['multiple addresses', 'one@example.invalid two@example.invalid'],
  ['header text', 'student@example.invalid\r\nBcc: other@example.invalid'],
  ['brackets', '<student@example.invalid>'], ['domain leading hyphen', 'student@-example.invalid'],
  ['domain trailing hyphen', 'student@example-.invalid'], ['empty domain label', 'student@example..invalid'],
  ['domain underscore', 'student@sub_domain.example.invalid'], ['domain label too long', 'student@' + 'x'.repeat(64) + '.invalid'],
  ['array', ['student@example.invalid']], ['object', { email: 'student@example.invalid' }],
  ['number', 123], ['boolean', true],
]) {
  test(`모집 중 기본과정은 유효한 단일 이메일 문자열만 받는다: ${label}`, async () => {
    const h = loadIntake({ contact });
    assert.equal((await h.invoke()).status, 400);
    assert.equal(h.calls.clients, 0); assert.equal(h.calls.turnstile, 0);
    assert.equal(h.calls.inserts.length, 0); assert.equal(h.calls.emails.length, 0);
  });
}
for (const [label, covenant_agreed] of [
  ['missing', undefined], ['null', null], ['false', false],
  ['string false', 'false'], ['string true', 'true'], ['checkbox text', 'on'],
  ['zero', 0], ['one', 1], ['array', []], ['object', {}], ['true array', [true]],
]) {
  test(`모집 중 기본과정은 명시적인 boolean true 서약만 받는다: ${label}`, async () => {
    const h = loadIntake({ covenant_agreed });
    const response = await h.invoke();
    assert.equal(response.status, 400); assert.equal((await response.json()).error, 'covenant_required');
    assert.equal(h.calls.clients, 0); assert.equal(h.calls.turnstile, 0);
    assert.equal(h.calls.inserts.length, 0); assert.equal(h.calls.emails.length, 0);
  });
  test(`마감된 기본과정은 서약 값에 관계없이 외부 호출 전에 닫는다: ${label}`, async () => {
    const h = loadIntake({ covenant_agreed }, { now: Date.parse('2027-10-05T12:00:00Z') });
    const response = await h.invoke();
    assert.equal(response.status, 409); assert.equal((await response.json()).error, 'recruitment_closed');
    assert.equal(h.calls.clients, 0); assert.equal(h.calls.turnstile, 0);
    assert.equal(h.calls.inserts.length, 0); assert.equal(h.calls.emails.length, 0);
  });
}
test('마감된 기본과정은 잘못된 이메일도 마감 응답으로 종료한다', async () => {
  const h = loadIntake({ contact: 'not-an-email' }, { now: Date.parse('2027-10-05T12:00:00Z') });
  const response = await h.invoke();
  assert.equal(response.status, 409); assert.equal((await response.json()).error, 'recruitment_closed');
  assert.equal(h.calls.clients, 0); assert.equal(h.calls.turnstile, 0);
  assert.equal(h.calls.inserts.length, 0); assert.equal(h.calls.emails.length, 0);
});
for (const contact of [
  'first.last+tag@sub.example.invalid', '  Student@Example.invalid  ',
  "o'hara@example.invalid", 'customer!tag@example.invalid',
  "user!#$%&'*+/=?^_`{|}~@example.invalid", 'student@mailhost',
]) {
  test(`모집 중 정상 이메일과 기존 서약 동의는 접수·메일 계약을 유지한다: ${contact.trim()}`, async () => {
    const h = loadIntake({ contact, covenant_agreed: true });
    const response = await h.invoke();
    assert.equal(response.status, 200); assert.equal((await response.json()).id, application.id);
    assert.equal(h.calls.inserts.length, 1); assert.equal(h.calls.emails.length, 2);
    assert.equal(h.calls.inserts[0].contact, contact.trim());
    assert.equal(h.calls.inserts[0].covenant_agreed, true);
    assert.equal(h.calls.emails[1].to[0], contact.trim());
  });
  test(`발송 준비 실패 후 기본과정 복구 안내도 저장한 전체 주소를 사용한다: ${contact.trim()}`, async () => {
    const h = loadIntake({ contact, covenant_agreed: true }, { claimError: true });
    const response = await h.invoke();
    assert.equal(response.status, 200); assert.equal((await response.json()).warning, 'email_delivery_claim_failed');
    assert.equal(h.calls.emails.length, 1, '초기 안내는 준비 실패로 발송하지 않는다');
    const recovery = loadHandler(h.calls.inserts[0]);
    assert.equal((await recovery.invoke()).status, 200);
    assert.equal(recovery.calls.emails.length, 1);
    assert.equal(recovery.calls.emails[0].to[0], contact.trim());
  });
}
test('기존 기본과정의 메모가 포함된 연락처는 복구 시 기존 추출 호환을 유지한다', async () => {
  const h = loadHandler({ contact: 'Legacy Student <legacy@example.invalid>' });
  assert.equal((await h.invoke()).status, 200);
  assert.equal(h.calls.emails[0].to[0], 'legacy@example.invalid');
});
for (const [program_key, category] of [['general', '일반 코칭 상담'], ['parenting_workshop', 'Parenting workshop']]) {
  test(`기본과정 필수 검증은 ${program_key}의 전화 연락처·서약 선택을 바꾸지 않는다`, async () => {
    const h = loadIntake({ program_key, category, contact: '010-0000-0000', covenant_agreed: false }, { now: Date.parse('2027-10-05T12:00:00Z') });
    assert.equal((await h.invoke()).status, 200); assert.equal(h.calls.inserts.length, 1);
    assert.equal(h.calls.inserts[0].contact, '010-0000-0000');
    assert.equal(h.calls.inserts[0].covenant_agreed, false); assert.equal(h.calls.emails.length, 1);
  });
}

for (const programKey of ['enneagram_basic_july', 'enneagram_basic', 'enneagram_basic_october', 'basic_course_october', '']) {
  test(`마감 후 기본과정 직접 요청은 저장·보안 API·메일을 호출하지 않는다: ${programKey || 'category inference'}`, async () => {
    const h = loadIntake({program_key: programKey, client_time: '2026-09-01T12:00:00Z', cohort_key: 'unapproved-future-cohort'}, {now: Date.parse('2027-10-05T12:00:00Z')});
    const response = await h.invoke();
    assert.equal(response.status, 409); assert.equal((await response.json()).error, 'recruitment_closed');
    assert.equal(h.calls.clients, 0); assert.equal(h.calls.turnstile, 0);
    assert.equal(h.calls.inserts.length, 0); assert.equal(h.calls.updates.length, 0); assert.equal(h.calls.emails.length, 0);
  });
}
test('영문 basic category도 서버 모집 마감을 적용한다', async () => {
  const h = loadIntake({program_key: '', category: 'Basic course'}, {now: Date.parse('2027-10-05T12:00:00Z')});
  assert.equal((await h.invoke()).status, 409); assert.equal(h.calls.clients, 0);
});
test('승인된 마감 시각까지 접수하고 다음 밀리초부터 서버에서 닫는다', async () => {
  const cutoff = Date.parse('2027-01-25T23:59:59-08:00');
  const open = loadIntake({ cohort_key: 'enneagram_basic_2027_02' }, {now: cutoff});
  assert.equal((await open.invoke()).status, 200); assert.equal(open.calls.inserts.length, 1);
  assert.equal(open.calls.inserts[0].program_key, 'enneagram_basic_july');
  assert.equal(open.calls.inserts[0].cohort_key, 'enneagram_basic_2027_02');
  const closed = loadIntake({ cohort_key: 'enneagram_basic_2027_02' }, {now: cutoff + 1});
  assert.equal((await closed.invoke()).status, 409); assert.equal(closed.calls.clients, 0);
});
test('서버 시각이 유효하지 않으면 기본과정 접수를 열지 않는다', async () => {
  const h = loadIntake({}, {now: NaN});
  assert.equal((await h.invoke()).status, 409); assert.equal(h.calls.clients, 0);
});
for (const [programKey, category] of [['parenting_workshop', 'Parenting workshop'], ['general', '일반 코칭 상담']]) {
  test(`기본과정 마감 후에도 ${programKey}의 기존 접수 흐름은 유지한다`, async () => {
    const h = loadIntake({program_key: programKey, category}, {now: Date.parse('2027-10-05T12:00:00Z')});
    assert.equal((await h.invoke()).status, 200); assert.equal(h.calls.inserts.length, 1);
    assert.equal(h.calls.inserts[0].program_key, programKey); assert.equal(h.calls.inserts[0].cohort_key, null);
  });
}
test('브라우저와 서버가 같은 승인된 기수 마감 시각을 사용한다', () => {
  const backend = readFileSync(new URL('../supabase/functions/_shared/application-recruitment.ts', import.meta.url), 'utf8');
  const frontend = readFileSync(new URL('../js/program-catalog.js', import.meta.url), 'utf8');
  for (const key of ['enneagram_basic_2027_02', 'enneagram_basic_2027_06', 'enneagram_basic_2027_10']) {
    assert.match(backend, new RegExp(key));
    assert.match(frontend, new RegExp(key));
  }
  assert.match(backend, /2027-01-25T23:59:59-08:00/);
  assert.match(frontend, /2027-01-25T23:59:59-08:00/);
  assert.match(backend, /2027-09-28T23:59:59-07:00/);
  assert.match(frontend, /2027-09-28T23:59:59-07:00/);
});

for (const [region, discount] of [['KR', false], ['KR', true], ['OVERSEAS', false], ['OVERSEAS', true]]) {
  test(`접수와 복구 안내 본문·금액·중복방지 키가 일치한다 (${region}, 사역자 ${discount})`, async () => {
    const message = discount ? ministryMessage.replaceAll('\n', '\r\n') : '';
    const h = loadIntake({ message, payment_region: region, payment_preference: region === 'KR' ? 'kr_bank' : 'zelle', is_full_time_ministry: discount });
    assert.equal((await h.invoke()).status, 200);
    if (discount) {
      const row = h.calls.inserts[0];
      assert.equal(row.scholarship_review, 'pending');
      assert.equal(row.payment_amount_krw, null);
      assert.equal(row.payment_amount_usd, null);
      assert.doesNotMatch(h.calls.emails[1].html, /할인 적용|계좌이체|Zelle|납부 금액/);
      assert.ok(h.calls.updates[0].receipt_email_sent_at);
      assert.ok(!h.calls.updates[0].confirmation_email_sent_at);
      return;
    }
    const amount = region === 'KR' ? 450000 : 330;
    const field = region === 'KR' ? 'payment_amount_krw' : 'payment_amount_usd';
    assert.equal(h.calls.inserts[0][field], amount);
    assert.equal(h.calls.emails.length, 2, '운영자 알림 한 통과 신청자 안내 한 통');
    const receipt = h.calls.emails[1], admin = h.calls.emails[0];
    const formatted = region === 'KR' ? `₩${amount.toLocaleString('ko-KR')}` : `$${amount}`;
    assert.ok(receipt.html.includes(formatted)); assert.ok(admin.html.includes(formatted));
    assert.equal(receipt.html.includes('사역자 50% 할인 적용'), discount);
    assert.ok(h.calls.updates[0].receipt_email_sent_at);
    const emailRequests = [];
    const fallback = loadHandler({ created_at: '2027-01-15T12:00:00Z', ...h.calls.inserts[0] }, { emailRequests });
    assert.equal((await fallback.invoke()).status, 200);
    assert.deepEqual(fallback.calls.emails[0], receipt, '초기 안내와 복구 발송의 전체 Resend payload가 동일하다');
    assert.equal(emailRequests[0].key, h.calls.emailRequests[1].key);
  });
}

test('사역자 심화 접수는 승인 전 분납 안내와 금액 확정을 보류한다', async () => {
  const h = loadIntake({ program_key: 'growth_101', cohort_key: 'growth-2026', message: ministryMessage, payment_region: 'OVERSEAS' }, {
    growthCourse: { id: 'growth-id', code: 'growth_101', title: '심화성장101', kind: 'growth' },
    growthCohort: { id: 'growth-cohort', course_id: 'growth-id' },
  });
  assert.equal((await h.invoke()).status, 200);
  assert.equal(h.calls.inserts[0].cohort_key, 'growth-2026');
  assert.equal(h.calls.inserts[0].payment_currency, 'KRW');
  assert.equal(h.calls.inserts[0].payment_amount_krw, null);
  assert.equal(h.calls.inserts[0].payment_amount_usd, null);
  assert.match(h.calls.emails[1].html, /장학 신청 안내/);
  assert.doesNotMatch(h.calls.emails[1].html, /USD|10월|Zelle/);
});

for (const [label, options, cohort_key] of [
  ['없는 과정', {}, 'growth-test'],
  ['미지정 기수', { growthCourse: { id: 'growth-id', kind: 'growth', title: '심화' } }, undefined],
  ['존재하지 않는 기수', { growthCourse: { id: 'growth-id', kind: 'growth', title: '심화' } }, 'missing'],
  ['다른 과정 기수', { growthCourse: { id: 'growth-id', kind: 'growth', title: '심화' }, growthCohort: { course_id: 'other-course' } }, 'wrong'],
]) {
  test(`유효하지 않은 심화 접수는 저장하거나 메일을 보내지 않는다 (${label})`, async () => {
    const h = loadIntake({ program_key: 'growth_101', cohort_key, message: ministryMessage }, options);
    assert.equal((await h.invoke()).status, 400);
    assert.equal(h.calls.inserts.length, 0);
    assert.equal(h.calls.emails.length, 0);
  });
}
test('기존 양육 워크숍 신청을 심화 3개월 가격으로 바꾸지 않는다', async () => {
  const h = loadIntake({ program_key: 'parenting_workshop' });
  assert.equal((await h.invoke()).status, 200);
  assert.equal(h.calls.inserts[0].payment_amount_krw, null);
  assert.doesNotMatch(h.calls.emails[1].html, /150,000|75,000|3개월|총 납부 금액/);
});

test('접수 후 메일 기록 저장 실패는 접수 성공과 구분되는 경고로 반환한다', async () => {
  const h = loadIntake({}, { recordError: true });
  const response = await h.invoke();
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ok, true);
  assert.equal(result.warning, 'email_sent_record_failed');
  assert.equal(h.calls.inserts.length, 1);
});

for (const row of [{}, { program_key: 'growth_101' }, { cohort_key: null }, { cohort_key: 'enneagram_basic_2026_07' }]) {
  test(`이전 자기관찰 안내 버튼은 새 등록 확정 흐름으로 안내하고 발송하지 않는다 ${JSON.stringify(row)}`, async () => {
    const h = loadHandler(row);
    const response = await h.invoke('pre_survey');
    assert.equal(response.status, 410);
    assert.equal((await response.json()).error, 'new_onboarding_flow_required');
    assert.equal(h.calls.emails.length, 0);
    assert.equal(h.calls.updates.length, 0);
  });
}

test('접수 메일 성공 후 기록 저장이 실패해도 관리자 재시도가 두 번째 메일을 만들지 않는다', async () => {
  const intake = loadIntake({}, { recordError: true });
  assert.equal((await intake.invoke()).status, 200);
  assert.ok(intake.row.confirmation_email_attempted_at);
  intake.row.confirmation_email_attempted_at = '2020-01-01T00:00:00Z';
  const retry = loadHandler({}, { sharedRow: intake.row });
  const response = await retry.invoke();
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error, 'email_delivery_uncertain');
  assert.equal(retry.calls.emails.length, 0);
});

test('등록 안내의 첫 네트워크 실패도 운영자 확인을 안내하고 후속 재발송을 차단한다', async () => {
  const h = loadHandler({}, { providerError: true });
  const first = await h.invoke();
  assert.equal(first.status, 502);
  const body = await first.json();
  assert.equal(body.error, 'email_delivery_uncertain');
  assert.match(body.message, /운영자가 실제 발송 기록을 확인/);
  assert.ok(h.row.confirmation_email_attempted_at);
  assert.equal((await h.invoke()).status, 409);
  assert.equal(h.calls.emails.length, 1);
});
test('최초 접수 메일의 응답이 불확실해도 접수를 반복하도록 유도하지 않는다', async () => {
  const h = loadIntake({}, { providerError: true });
  const response = await h.invoke();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.warning, 'email_delivery_uncertain');
  assert.match(body.warning_message, /재신청하지 말고 담당자/);
  assert.ok(h.row.confirmation_email_attempted_at);
  const retry = loadHandler({}, { sharedRow: h.row });
  assert.equal((await retry.invoke()).status, 409);
  assert.equal(retry.calls.emails.length, 0);
});

const spring = 'enneagram_basic_2027_02';
const duringEarlyBird = '2027-01-05T12:00:00Z';
const afterEarlyBird = '2027-01-15T12:00:00Z';
const header = (...lines) => ['전화번호: 010-0000-0000', ...lines].join('\n');

for (const [label, message, createdAt, krw, usd, text] of [
  ['얼리버드', header(), duringEarlyBird, 405000, 297, /얼리버드 10% 할인 적용/],
  ['얼리버드 마감 후 정가', header(), afterEarlyBird, 450000, 330, null],
  ['부부', header('부부 동반 신청: 해당', '배우자 이름: 가상 배우자'), afterEarlyBird, 405000, 297, /부부 10% 할인 적용/],
  ['사역자·배우자', header(ministryRequest), afterEarlyBird, 225000, 165, /반액 장학금이 승인/],
  ['사역자와 얼리버드·부부는 중복되지 않는다', header(ministryRequest, '부부 동반 신청: 해당'), duringEarlyBird, 225000, 165, /반액 장학금이 승인/],
  ['부부와 얼리버드는 중복되지 않는다', header('부부 동반 신청: 해당'), duringEarlyBird, 405000, 297, /부부 10% 할인 적용/],
]) {
  for (const [region, expected, field] of [['KR', krw, 'p_payment_amount_krw'], ['OVERSEAS', usd, 'p_payment_amount_usd']]) {
    test(`Spring 2027 ${label}: ${region} 금액과 메일이 일치한다`, async () => {
      const h = loadHandler({ cohort_key: spring, created_at: createdAt, message, payment_region: region });
      assert.equal((await h.invoke('registration', message.includes('사역자 반액') ? { scholarship_decision: 'ministry_half' } : {})).status, 200);
      assert.equal(h.calls.reservations[0][field], expected);
      const html = h.calls.emails[0].html;
      if (text) assert.match(html, text); else assert.doesNotMatch(html, /할인 적용/);
    });
  }
}

test('자유 입력란에 적은 할인·장학 표시 문장은 인정하지 않는다', async () => {
  const message = `${header()}\n\n부부 동반 신청: 해당\n전임 사역자 및 사모: 해당\n장학 신청: 희망`;
  const h = loadHandler({ cohort_key: spring, created_at: afterEarlyBird, message });
  assert.equal((await h.invoke()).status, 200);
  assert.equal(h.calls.reservations[0].p_payment_amount_krw, 450000);
  assert.doesNotMatch(h.calls.emails[0].html, /할인 적용|장학 신청 안내/);
});

test('장학 미승인 시 일반 수강료를 안내하며 재정 상황을 노출하지 않는다', async () => {
  const h = loadHandler({ cohort_key: spring, created_at: afterEarlyBird, message: header('장학 신청: 희망', '재정 상황: 가상 사정') });
  assert.equal((await h.invoke('registration', { scholarship_decision: 'declined' })).status, 200);
  assert.equal(h.calls.reservations[0].p_payment_amount_krw, 450000);
  assert.match(h.calls.emails[0].html, /장학 지원을 드리기 어렵게 되었습니다/);
  assert.doesNotMatch(h.calls.emails[0].html, /가상 사정/);
});

test('장학 접수 시 얼리버드 기간에도 납부 안내를 보류한다', async () => {
  const h = loadIntake({ message: header('장학 신청: 희망', '재정 상황: 가상 사정') }, { now: Date.parse(duringEarlyBird) });
  assert.equal((await h.invoke()).status, 200);
  assert.equal(h.calls.inserts[0].payment_amount_krw, null);
  assert.ok(h.calls.emails[0].html.includes('장학 신청 있음'));
  assert.doesNotMatch(h.calls.emails[0].html, /구형 사역자 표시|사역자 반액 장학금 신청/);
  assert.doesNotMatch(h.calls.emails[1].html, /할인 적용|결제 방법/);
  assert.match(h.calls.emails[1].html, /장학 신청 안내/);
});

test('사역자 반액 신청 운영 메일은 사역 정보 확인만 안내하고 구형 표시 문구는 넣지 않는다', async () => {
  const h = loadIntake({ message: header(ministryRequest) }, { now: Date.parse(duringEarlyBird) });
  assert.equal((await h.invoke()).status, 200);
  const html = h.calls.emails[0].html;
  assert.match(h.calls.emails[0].subject, /장학 심사 요청/);
  assert.match(html, /사역자 반액 장학금 신청/);
  assert.match(html, /신청자의 사역 정보를 확인하신 후 장학금 승인 여부를 결정해 주세요/);
  assert.match(html, /코치 포털에서 장학 심사하기/);
  assert.doesNotMatch(html, /구형 사역자 표시|장학 신청 있음/);
});

for (const [decision, message, amount] of [
  ['ministry_half', ministryRequest, 225000],
  ['financial_half', header('장학 신청: 희망', '재정 상황: 가상 사정'), 225000],
  ['financial_full', header('장학 신청: 희망', '재정 상황: 가상 사정'), 0],
  ['declined', ministryRequest, 405000],
]) {
  test(`신청부터 심사 결과까지 · ${decision} · 접수시점 할인 보존 및 중복 차단`, async () => {
    const intake = loadIntake({ message, scholarship_decision: 'financial_full', payment_amount_krw: 0 },
      { now: Date.parse(duringEarlyBird) });
    assert.equal((await intake.invoke()).status, 200);
    const row = { ...intake.calls.inserts[0], ...intake.calls.updates[0], created_at: duringEarlyBird };
    assert.equal(row.scholarship_review, 'pending');
    assert.equal(row.payment_amount_krw, null);
    assert.ok(row.receipt_email_sent_at);
    assert.ok(!row.confirmation_email_sent_at);
    assert.doesNotMatch(intake.calls.emails[1].html, /카카오뱅크|Zelle|가상 사정|송금 메모/);
    const h = loadHandler(row);
    assert.equal((await h.invoke()).status, 409);
    assert.equal(h.calls.reservations.length, 0);
    assert.equal(h.calls.emails.length, 0);
    const body = { scholarship_decision: decision };
    assert.equal((await h.invoke('registration', body)).status, 200);
    assert.equal(h.row.scholarship_review, decision);
    assert.equal(h.row.scholarship_reviewed_by, 'synthetic-head');
    assert.ok(h.row.scholarship_reviewed_at);
    assert.equal(h.calls.reservations[0].p_payment_amount_krw, amount);
    assert.equal(h.calls.emails.length, 1);
    const html = h.calls.emails[0].html;
    assert.doesNotMatch(html, /가상 사정|사역자 50% 할인/);
    if (message === ministryRequest) {
      assert.match(intake.calls.emails[0].subject, /장학 심사 요청/);
      assert.match(intake.calls.emails[0].html, /사역자 반액 장학금 신청/);
      assert.doesNotMatch(intake.calls.emails[0].html, /구형 사역자 표시/);
      assert.ok(intake.calls.emails[0].html.includes('https://coach.er-coaching.com/admin'));
      assert.equal(intake.calls.emails[1].subject, '[ER] 사역자 장학금 신청이 접수되었습니다');
      assert.match(intake.calls.emails[1].html, /심사 결과를 받기 전에는 납부하지 마세요/);
      const title = decision === 'declined' ? '장학금 심사 결과 및 수강 안내드립니다' : '사역자 반액 장학금이 승인되었습니다';
      assert.equal(h.calls.emails[0].subject, '[ER] ' + title);
      assert.ok(html.includes(title) && html.indexOf(title) < html.indexOf('총 납부 금액'));
      assert.match(html, /성경적 에니어그램 8주 기본과정/);
    }
    if (!amount) {
      assert.match(html, /전액 장학금이 승인/);
      assert.doesNotMatch(html, /입금자|Zelle|송금|결제 방법/);
    } else if (decision === 'declined') assert.match(html, /얼리버드 10% 할인 적용/);
    else assert.match(html, /반액 장학금이 승인/);
    assert.equal((await h.invoke('registration', body)).status, 200);
    assert.equal(h.calls.emails.length, 1);
    assert.equal(h.calls.reservations.length, 1);
    assert.equal((await h.invoke('registration', { scholarship_decision: decision === 'declined' ? 'ministry_half' : 'declined' })).status, 409);
  });
}

test('비담당자·신청 유형 불일치·이미 안내한 구형 신청은 결정을 저장하지 않는다', async () => {
  for (const [row, role, decision, status] of [
    [{ message: ministryRequest }, 'coach', 'ministry_half', 403],
    [{ message: ministryRequest }, 'head_coach', 'financial_full', 409],
    [{ message: ministryRequest }, 'head_coach', 'unexpected', 409],
    [{ message: ministryMessage, receipt_email_sent_at: duringEarlyBird }, 'head_coach', 'verified_ministry_half', 409],
    [{ message: '' }, 'head_coach', 'financial_half', 409],
  ]) {
    const h = loadHandler(row, { role });
    assert.equal((await h.invoke('registration', { scholarship_decision: decision })).status, status);
    assert.equal(h.calls.updates.length + h.calls.emails.length + h.calls.reservations.length, 0);
  }
});

test('장학 결정 동시 요청 시 한 건만 저장하고 결과 메일도 한 번만 전송한다', async () => {
  const sharedRow = { ...application, message: ministryRequest, scholarship_review: 'pending' };
  const h = loadHandler({}, { sharedRow });
  const responses = await Promise.all(['ministry_half', 'declined'].map(scholarship_decision =>
    h.invoke('registration', { scholarship_decision })));
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
  assert.equal(h.calls.reservations.length, 1);
  assert.equal(h.calls.emails.length, 1);
});

test('정원 대기 후 재시도는 저장된 장학 결정을 재사용한다', async () => {
  const sharedRow = { ...application, message: ministryRequest, scholarship_review: 'pending' };
  const h = loadHandler({}, { sharedRow, waitlisted: true });
  assert.equal((await h.invoke('registration', { scholarship_decision: 'ministry_half' })).status, 409);
  assert.equal(h.calls.emails.length, 0);
  const retry = loadHandler({}, { sharedRow });
  assert.equal((await retry.invoke()).status, 200);
  assert.equal(retry.calls.reservations[0].p_payment_amount_krw, 225000);
  assert.equal(retry.calls.emails.length, 1);
});

test('장학 승인 뒤 취소된 신청은 재시도로 되살리지 않는다', async () => {
  const h = loadHandler({ status: 'cancelled', message: ministryRequest, scholarship_review: 'ministry_half' });
  assert.equal((await h.invoke()).status, 409);
  assert.equal(h.calls.reservations.length + h.calls.emails.length, 0);
});

test('장학 심사 알림만 전용 주소로 보내고 일반 접수 및 신청자 수신처는 유지한다', async () => {
  const dedicated = 'head@example.invalid';
  const office = 'office@example.invalid';
  for (const [message, scholarshipEmail, expected] of [
    [ministryRequest, dedicated, dedicated],
    [header('장학 신청: 희망', '재정 상황: 가상 사정'), dedicated, dedicated],
    ['', dedicated, office],
    [ministryRequest, undefined, office],
  ]) {
    const h = loadIntake({ message }, { scholarshipEmail });
    assert.equal((await h.invoke()).status, 200);
    assert.deepEqual(h.calls.emails.map(mail => mail.to), [[expected], [application.contact]]);
  }
});
