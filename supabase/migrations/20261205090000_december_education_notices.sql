-- 2026-12 공지 갱신: 10월 모집 공지 → 진행 소식, 11명 수료 축하 추가
BEGIN;

INSERT INTO public.public_notices (
  legacy_key,
  tag,
  title,
  summary,
  body,
  body_is_html,
  published_at,
  program_period,
  program_target,
  apply_deadline
)
VALUES (
  8,
  '진행중',
  'ER 교육 소식 — 10월 기본과정·심화 스터디·2월 개강',
  '10월 기본과정 진행 중 · 가을·겨울 심화 스터디 · 2월 코칭스쿨·봄 기본과정',
  '<p class="text-gray-600 leading-relaxed break-keep"><strong>ER 교육 여정</strong>이 이어지고 있습니다. 10월에 시작한 기본과정은 현재 <strong>12월</strong> 일정을 소화 중이며, 심화 스터디와 내년 봄 일정도 함께 안내드립니다.</p><div class="mt-6 grid gap-3"><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">기본과정</span><span class="text-sm text-gray-700 break-keep">2026년 10월 기수 · 현재 12월 진행 중</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">가을 심화</span><span class="text-sm text-gray-700 break-keep">10월부터 · 101 하위유형 스터디 · 201 Parenting 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">겨울 심화</span><span class="text-sm text-gray-700 break-keep">이번 주 개강 · 101 하위유형 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">2월 개강</span><span class="text-sm text-gray-700 break-keep">1년 과정 코칭스쿨 · 봄 기본과정(2027 Spring)</span></div></div><p class="mt-6 flex flex-wrap gap-3"><a href="/basic-course.html" class="inline-flex items-center justify-center rounded-full bg-er-dark text-white px-5 py-2.5 text-sm font-bold shadow-soft hover:bg-gray-800 transition-colors">기본과정 안내</a><a href="/#apply?track=paid&amp;focus=enneagram_basic_spring&amp;apply_source=notice" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">2027 Spring 신청</a><a href="/#coach_training" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">심화·코칭스쿨 안내</a></p>',
  true,
  DATE '2026-12-05',
  '10월 기본과정 진행 · 심화 스터디 · 2월 개강',
  '기본과정·심화 스터디·코칭스쿨에 관심 있는 분',
  NULL
)
ON CONFLICT (legacy_key) DO UPDATE SET
  tag = EXCLUDED.tag,
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  body = EXCLUDED.body,
  body_is_html = EXCLUDED.body_is_html,
  published_at = EXCLUDED.published_at,
  program_period = EXCLUDED.program_period,
  program_target = EXCLUDED.program_target,
  apply_deadline = EXCLUDED.apply_deadline,
  updated_at = now();

INSERT INTO public.public_notices (
  legacy_key,
  tag,
  title,
  summary,
  body,
  body_is_html,
  published_at,
  program_period,
  program_target,
  apply_deadline
)
VALUES (
  10,
  '축하',
  '과정 수료 축하 — 11명',
  '지난주 11분이 과정을 마치고 다음 여정으로 나아갑니다',
  '<p class="text-gray-600 leading-relaxed break-keep"><strong>지난주 ER 과정 수료</strong>를 진심으로 축하드립니다. 함께 걸어온 <strong>11분</strong>이 과정을 마치고 스터디·코칭스쿨 등 다음 여정으로 이어갑니다.</p><p class="mt-4 text-sm text-gray-600 leading-relaxed break-keep">수료생 여러분의 회복 사역을 응원합니다. 앞으로도 ER 공동체 안에서 서로 세워 주는 동역이 이어지기를 바랍니다.</p>',
  true,
  DATE '2026-11-28',
  NULL,
  NULL,
  NULL
)
ON CONFLICT (legacy_key) DO UPDATE SET
  tag = EXCLUDED.tag,
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  body = EXCLUDED.body,
  body_is_html = EXCLUDED.body_is_html,
  published_at = EXCLUDED.published_at,
  program_period = EXCLUDED.program_period,
  program_target = EXCLUDED.program_target,
  apply_deadline = EXCLUDED.apply_deadline,
  updated_at = now();

-- 남아 있을 수 있는 10월 모집 문구 공지 정리
UPDATE public.public_notices
SET
  tag = '진행중',
  title = 'ER 교육 소식 — 10월 기본과정·심화 스터디·2월 개강',
  summary = '10월 기본과정 진행 중 · 가을·겨울 심화 스터디 · 2월 코칭스쿨·봄 기본과정',
  updated_at = now()
WHERE title LIKE '%10월 기수 모집%';

COMMIT;
