-- 2027 기본과정 연 3회 기수 (Spring / 여름 / 가을)
BEGIN;

INSERT INTO public.edu_cohorts(id, course_id, title, status, application_cohort_key)
SELECT 'ed000000-0000-4000-8000-000000000021', id, '2027년 Spring 기본과정', 'draft', 'enneagram_basic_2027_02'
FROM public.edu_courses WHERE code = 'basic'
ON CONFLICT (application_cohort_key) DO NOTHING;

INSERT INTO public.edu_cohorts(id, course_id, title, status, application_cohort_key)
SELECT 'ed000000-0000-4000-8000-000000000022', id, '2027년 여름 기본과정', 'draft', 'enneagram_basic_2027_06'
FROM public.edu_courses WHERE code = 'basic'
ON CONFLICT (application_cohort_key) DO NOTHING;

INSERT INTO public.edu_cohorts(id, course_id, title, status, application_cohort_key)
SELECT 'ed000000-0000-4000-8000-000000000023', id, '2027년 가을 기본과정', 'draft', 'enneagram_basic_2027_10'
FROM public.edu_courses WHERE code = 'basic'
ON CONFLICT (application_cohort_key) DO NOTHING;

INSERT INTO public.edu_classes(cohort_id, title, capacity)
SELECT c.id, 'A반', 8
FROM public.edu_cohorts c
WHERE c.application_cohort_key IN (
  'enneagram_basic_2027_02',
  'enneagram_basic_2027_06',
  'enneagram_basic_2027_10'
)
AND NOT EXISTS (
  SELECT 1 FROM public.edu_classes k WHERE k.cohort_id = c.id AND k.title = 'A반'
);

COMMIT;
