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

export type BasicCourseOctoberPricing = {
  overseasPriceUsd: number;
  bankTransferPriceKrw: number;
  amountUsd: number;
  amountKrw: number;
  ministryDiscountRate: number;
};

// 기존 접수분에도 적용할 수 있도록 폼이 저장한 체크 표시 한 줄만 인정한다.
export function ministryDiscountRate(message: unknown): number {
  return typeof message === 'string'
    && message.split(/\r?\n/).some((line) => line.trim() === '전임 사역자 및 사모: 해당')
    ? 0.5
    : 0;
}

export function basicCourseOctoberPricing(message?: unknown): BasicCourseOctoberPricing {
  const overseasPriceUsd = 330;
  const bankTransferPriceKrw = 450000;
  const discountRate = ministryDiscountRate(message);
  return {
    overseasPriceUsd,
    bankTransferPriceKrw,
    amountUsd: overseasPriceUsd * (1 - discountRate),
    amountKrw: bankTransferPriceKrw * (1 - discountRate),
    ministryDiscountRate: discountRate,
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
  ministryDiscountRate: number;
  installmentMonths: number;
  monthlyAmountKrw: number;
};

export function growthCoursePricing(message?: unknown): GrowthCoursePricing {
  const bankTransferPriceKrw = 150000;
  const discountRate = ministryDiscountRate(message);
  const amountKrw = bankTransferPriceKrw * (1 - discountRate);
  return {
    overseasPriceUsd: null,
    bankTransferPriceKrw,
    amountUsd: null,
    amountKrw,
    ministryDiscountRate: discountRate,
    installmentMonths: 3,
    monthlyAmountKrw: amountKrw / 3,
  };
}

/** @deprecated 기존 Edge Function 호환용 */
export function basicCourseJulyPricing(_paymentPreference?: string): BasicCourseOctoberPricing {
  return basicCourseOctoberPricing();
}

export function basicCourseOctoberProductName(): string {
  return 'ER 성경적 에니어그램 기본과정 8주 (2026년 10월)';
}

export function basicCourseProductName(cohortKey?: string): string {
  if (cohortKey === BASIC_COURSE_SPRING_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 기본과정 8주 (2027 Spring)';
  }
  if (cohortKey === BASIC_COURSE_SUMMER_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 기본과정 8주 (2027 여름)';
  }
  if (cohortKey === BASIC_COURSE_AUTUMN_2027_COHORT_KEY) {
    return 'ER 성경적 에니어그램 기본과정 8주 (2027 가을)';
  }
  if (cohortKey === BASIC_COURSE_OCTOBER_2026_COHORT_KEY) {
    return basicCourseOctoberProductName();
  }
  return 'ER 성경적 에니어그램 기본과정 8주';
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
