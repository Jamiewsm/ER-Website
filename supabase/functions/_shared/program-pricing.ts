// 기본과정 지역별 가격·기수·수동 결제 규칙
// program_key는 무중단 호환을 위해 july 값을 유지하고 실제 기수는 cohort_key로 분리한다.

export const BASIC_COURSE_PROGRAM_KEY = 'enneagram_basic_july';
/** @deprecated 2026년 10월 기수. 신규 접수는 2027 연 3회 기수를 사용한다. */
export const BASIC_COURSE_OCTOBER_2026_COHORT_KEY = 'enneagram_basic_2026_10';
export const BASIC_COURSE_SPRING_2027_COHORT_KEY = 'enneagram_basic_2027_02';
export const BASIC_COURSE_SUMMER_2027_COHORT_KEY = 'enneagram_basic_2027_06';
export const BASIC_COURSE_AUTUMN_2027_COHORT_KEY = 'enneagram_basic_2027_10';
export const BASIC_COURSE_MAX_SEATS = 14;

/** @deprecated 기존 Edge Function 호환용 */
export const BASIC_COURSE_JULY_KEY = BASIC_COURSE_PROGRAM_KEY;
/** @deprecated 기존 Edge Function 호환용 */
export const BASIC_COURSE_JULY_MAX_SEATS = 8;

export type BasicCourseDiscountKind = 'couple' | 'early_bird';

export type BasicCourseOctoberPricing = {
  overseasPriceUsd: number;
  bankTransferPriceKrw: number;
  amountUsd: number;
  amountKrw: number;
  discountRate: number;
  discountKind: BasicCourseDiscountKind | null;
};

export const BASIC_COURSE_COUPLE_DISCOUNT_RATE = 0.1;
export const BASIC_COURSE_EARLY_BIRD_DISCOUNT_RATE = 0.1;

// 얼리버드는 접수 시각이 기수별 마감 이내일 때만 적용한다. (사이트 program-catalog.js와 같은 값)
const BASIC_COURSE_EARLY_BIRD_DEADLINES: Record<string, string> = {
  [BASIC_COURSE_SPRING_2027_COHORT_KEY]: '2027-01-10T23:59:59-08:00',
};

// 폼이 저장하는 헤더 블록(첫 빈 줄 전까지)의 한 줄 표시만 인정한다.
// 자유 입력란에 같은 문장을 적어 할인을 만들 수 없게 한다.
function hasFormMarkerLine(message: unknown, marker: string): boolean {
  if (typeof message !== 'string') return false;
  for (const line of message.split(/\r?\n/)) {
    if (line.trim() === '') return false;
    if (line.trim() === marker) return true;
  }
  return false;
}

export function coupleDiscountRate(message: unknown): number {
  return hasFormMarkerLine(message, '부부 동반 신청: 해당') ? BASIC_COURSE_COUPLE_DISCOUNT_RATE : 0;
}

export function scholarshipRequested(message: unknown): boolean {
  return hasFormMarkerLine(message, '장학 신청: 희망')
    || hasFormMarkerLine(message, '사역자 반액 장학 신청: 희망')
    || hasFormMarkerLine(message, '전임 사역자 및 사모: 해당');
}

export function allowedScholarshipDecision(message: unknown, decision: unknown): boolean {
  if (!scholarshipRequested(message)) return false;
  if (decision === 'declined') return true;
  const ministry = hasFormMarkerLine(message, '사역자 반액 장학 신청: 희망');
  if (decision === 'ministry_half') return ministry;
  // A legacy identity checkbox alone is not an application. The reviewer must verify a separate request.
  if (decision === 'verified_ministry_half') return !ministry && hasFormMarkerLine(message, '전임 사역자 및 사모: 해당');
  // The form sends the general marker for both types. Financial requests include a separate context.
  const header = typeof message === 'string' ? message.split(/\r?\n[ \t]*\r?\n/, 1)[0] : '';
  const financial = hasFormMarkerLine(message, '장학 신청: 희망')
    && /^재정 상황:[ \t]*\S/m.test(header);
  return financial && (decision === 'financial_half' || decision === 'financial_full');
}

// Called only after a head coach decision has been persisted. Scholarships use list price.
export function applyScholarship(pricing: BasicCourseOctoberPricing | GrowthCoursePricing, decision: string) {
  if (decision === 'declined') return;
  if (!['ministry_half', 'verified_ministry_half', 'financial_half', 'financial_full'].includes(decision)) {
    throw new Error('invalid_scholarship_decision');
  }
  const share = decision === 'financial_full' ? 0 : 0.5;
  pricing.discountRate = 0;
  pricing.discountKind = null;
  pricing.amountKrw = pricing.bankTransferPriceKrw * share;
  if (pricing.overseasPriceUsd !== null) pricing.amountUsd = pricing.overseasPriceUsd * share;
  if ('installmentMonths' in pricing) pricing.monthlyAmountKrw = pricing.amountKrw / pricing.installmentMonths;
}

export function earlyBirdDiscountRate(cohortKey?: string | null, appliedAt?: number | string | Date | null): number {
  const deadline = Date.parse(BASIC_COURSE_EARLY_BIRD_DEADLINES[String(cohortKey || '')] || '');
  if (!Number.isFinite(deadline)) return 0;
  const at = appliedAt == null ? Date.now() : new Date(appliedAt).getTime();
  return Number.isFinite(at) && at <= deadline ? BASIC_COURSE_EARLY_BIRD_DISCOUNT_RATE : 0;
}

// 할인은 중복 적용하지 않고 가장 큰 하나만 적용한다.
export function basicCourseDiscount(
  message?: unknown,
  cohortKey?: string | null,
  appliedAt?: number | string | Date | null,
): { kind: BasicCourseDiscountKind | null; rate: number } {
  const candidates: Array<{ kind: BasicCourseDiscountKind; rate: number }> = [
    { kind: 'couple', rate: coupleDiscountRate(message) },
    { kind: 'early_bird', rate: earlyBirdDiscountRate(cohortKey, appliedAt) },
  ];
  const best = candidates.reduce((top, item) => (item.rate > top.rate ? item : top), { kind: null as BasicCourseDiscountKind | null, rate: 0 });
  return best.rate > 0 ? best : { kind: null, rate: 0 };
}

export function basicCourseOctoberPricing(
  message?: unknown,
  cohortKey?: string | null,
  appliedAt?: number | string | Date | null,
): BasicCourseOctoberPricing {
  const overseasPriceUsd = 330;
  const bankTransferPriceKrw = 450000;
  const { kind, rate } = basicCourseDiscount(message, cohortKey, appliedAt);
  return {
    overseasPriceUsd,
    bankTransferPriceKrw,
    amountUsd: Math.round(overseasPriceUsd * (1 - rate) * 100) / 100,
    amountKrw: Math.round(bankTransferPriceKrw * (1 - rate)),
    discountRate: rate,
    discountKind: kind,
  };
}

// 키 형식만 판별한다. 실제 가격 적용 전에는 edu_courses의 growth 과정인지 조회한다.
export function isGrowthCourseProgram(programKey: string): boolean {
  return /^growth_\d{3}$/.test(programKey);
}

export type GrowthCoursePricing = {
  overseasPriceUsd: null;
  bankTransferPriceKrw: number;
  amountUsd: null;
  amountKrw: number;
  discountRate: number;
  discountKind: BasicCourseDiscountKind | null;
  installmentMonths: number;
  monthlyAmountKrw: number;
};

export function growthCoursePricing(): GrowthCoursePricing {
  const bankTransferPriceKrw = 150000;
  const amountKrw = bankTransferPriceKrw;
  return {
    overseasPriceUsd: null,
    bankTransferPriceKrw,
    amountUsd: null,
    amountKrw,
    discountRate: 0,
    discountKind: null,
    installmentMonths: 3,
    monthlyAmountKrw: amountKrw / 3,
  };
}

/** @deprecated 기존 Edge Function 호환용 */
export function basicCourseJulyPricing(_paymentPreference?: string): BasicCourseOctoberPricing {
  return basicCourseOctoberPricing();
}

export function basicCourseOctoberProductName(): string {
  return 'ER 성경적 에니어그램 8주 기본과정 (2026년 10월)';
}

export function basicCourseProductName(cohortKey?: string): string {
  if (cohortKey === BASIC_COURSE_SPRING_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 8주 기본과정 (2027년 봄반)';
  }
  if (cohortKey === BASIC_COURSE_SUMMER_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 8주 기본과정 (2027년 여름반)';
  }
  if (cohortKey === BASIC_COURSE_AUTUMN_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 8주 기본과정 (2027년 가을반)';
  }
  if (cohortKey === BASIC_COURSE_OCTOBER_2026_COHORT_KEY) {
    return basicCourseOctoberProductName();
  }
  return 'ER 성경적 에니어그램 8주 기본과정';
}

/** @deprecated 기존 Edge Function 호환용 */
export function basicCourseJulyProductName(): string {
  return basicCourseOctoberProductName();
}

export function siteBaseUrl(): string {
  return (Deno.env.get('ER_SITE_URL') || 'https://er-coaching.com').replace(/\/$/, '');
}

export type BasicCourseManualPaymentInfo = {
  zelleEmail: string;
  zellePhone: string;
  venmoHandle: string;
  krBankInstructions: string;
  memoHint: string;
};

const BASIC_COURSE_ZELLE_EMAIL_DEFAULT = 'campus.12000@gmail.com';
const BASIC_COURSE_KR_BANK_INSTRUCTIONS_DEFAULT = '카카오뱅크 3333-37-8817302\n입금자명: 신청자 이름';

/** Supabase Edge Function secrets — 등록·결제 안내 메일에 사용 */
export function basicCourseManualPaymentFromEnv(name: string): BasicCourseManualPaymentInfo {
  const safeName = String(name || '').trim() || '신청자';
  return {
    zelleEmail: (Deno.env.get('BASIC_COURSE_ZELLE_EMAIL') || BASIC_COURSE_ZELLE_EMAIL_DEFAULT).trim(),
    zellePhone: (Deno.env.get('BASIC_COURSE_ZELLE_PHONE') || '').trim(),
    venmoHandle: (Deno.env.get('BASIC_COURSE_VENMO_HANDLE') || '').trim(),
    krBankInstructions: (
      Deno.env.get('BASIC_COURSE_KR_BANK_INSTRUCTIONS')
      || Deno.env.get('BASIC_COURSE_BANK_INSTRUCTIONS')
      || BASIC_COURSE_KR_BANK_INSTRUCTIONS_DEFAULT
    ).trim(),
    memoHint: `ER Basic Course - ${safeName}`,
  };
}
