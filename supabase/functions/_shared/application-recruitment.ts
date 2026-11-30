// 웹 catalog의 기본과정 기수 모집 마감과 동일한 규칙.
// 연 3회(봄·여름·가을) 중 하나라도 열려 있으면 접수 가능.

export const BASIC_COURSE_ALLOWED_COHORT_KEYS = [
  'enneagram_basic_2027_02',
  'enneagram_basic_2027_06',
  'enneagram_basic_2027_10',
] as const;

export type BasicCourseCohortKey = (typeof BASIC_COURSE_ALLOWED_COHORT_KEYS)[number];

const BASIC_COURSE_COHORT_DEADLINES: Record<BasicCourseCohortKey, string> = {
  enneagram_basic_2027_02: '2027-01-25T23:59:59-08:00',
  enneagram_basic_2027_06: '2027-05-25T23:59:59-07:00',
  enneagram_basic_2027_10: '2027-09-28T23:59:59-07:00',
};

/** @deprecated 전체 모집 창 대신 기수별 마감을 사용한다. */
export const BASIC_COURSE_RECRUITMENT_END = BASIC_COURSE_COHORT_DEADLINES.enneagram_basic_2027_10;

export function isAllowedBasicCourseCohortKey(key: string): key is BasicCourseCohortKey {
  return (BASIC_COURSE_ALLOWED_COHORT_KEYS as readonly string[]).includes(key);
}

export function isBasicCourseCohortRecruitmentOpen(
  cohortKey: string,
  now: number = Date.now(),
): boolean {
  if (!isAllowedBasicCourseCohortKey(cohortKey)) return false;
  const deadline = Date.parse(BASIC_COURSE_COHORT_DEADLINES[cohortKey]);
  return Number.isFinite(now) && Number.isFinite(deadline) && now <= deadline;
}

export function isBasicCourseRecruitmentOpen(now: number = Date.now()): boolean {
  return BASIC_COURSE_ALLOWED_COHORT_KEYS.some((key) => isBasicCourseCohortRecruitmentOpen(key, now));
}
