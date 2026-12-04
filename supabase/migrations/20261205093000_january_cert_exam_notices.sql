-- 2026-12: 1월 ER에니어그램전문가 2급·1급 자격 검정 예정 공지
BEGIN;

UPDATE public.public_notices
SET
  tag = '진행중',
  title = 'ER 교육 소식 — 기본과정·심화·자격 검정·2월 개강',
  summary = '10월 기본과정 진행 중 · 심화 스터디 · 1월 2급·1급 검정 · 2월 코칭스쿨·봄 기본과정',
  body = '<p class="text-gray-600 leading-relaxed break-keep"><strong>ER 교육 여정</strong>이 이어지고 있습니다. 10월에 시작한 기본과정은 현재 <strong>12월</strong> 일정을 소화 중이며, 심화 스터디·자격 검정·내년 봄 일정도 함께 안내드립니다.</p><div class="mt-6 grid gap-3"><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">기본과정</span><span class="text-sm text-gray-700 break-keep">2026년 10월 기수 · 현재 12월 진행 중</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">가을 심화</span><span class="text-sm text-gray-700 break-keep">10월부터 · 101 하위유형 스터디 · 201 Parenting 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">겨울 심화</span><span class="text-sm text-gray-700 break-keep">이번 주 개강 · 101 하위유형 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">1월 검정</span><span class="text-sm text-gray-700 break-keep">ER에니어그램전문가 2급·1급 자격 검정 예정</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">2월 개강</span><span class="text-sm text-gray-700 break-keep">1년 과정 코칭스쿨 · 봄 기본과정(2027 Spring)</span></div></div><p class="mt-6 flex flex-wrap gap-3"><a href="/basic-course.html" class="inline-flex items-center justify-center rounded-full bg-er-dark text-white px-5 py-2.5 text-sm font-bold shadow-soft hover:bg-gray-800 transition-colors">기본과정 안내</a><a href="/enneagram-certification/" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">자격 검정 안내</a><a href="/#apply?track=paid&amp;focus=enneagram_basic_spring&amp;apply_source=notice" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">2027 Spring 신청</a></p>',
  body_is_html = true,
  published_at = DATE '2026-12-05',
  program_period = '10월 기본과정 진행 · 심화 스터디 · 1월 자격 검정 · 2월 개강',
  program_target = '기본과정·심화 스터디·자격 검정·코칭스쿨에 관심 있는 분',
  apply_deadline = NULL,
  updated_at = now()
WHERE legacy_key = 8;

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
  11,
  '예정',
  'ER에니어그램전문가 자격 검정 — 2027년 1월',
  '1월 중 2급·1급 검정 예정 · 등록 민간자격 제 2026-008332호',
  '<p class="text-gray-600 leading-relaxed break-keep"><strong>ER에니어그램전문가</strong>(등록 민간자격 제 2026-008332호) <strong>2급·1급 검정</strong>이 <strong>2027년 1월 중</strong> 예정되어 있습니다. 정확한 일자·응시 안내는 수강생 공지와 자격 페이지에서 이어서 안내드립니다.</p><div class="mt-6 grid gap-3"><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">일정</span><span class="text-sm text-gray-700 break-keep">2027년 1월 중</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">2급</span><span class="text-sm text-gray-700 break-keep">기본과정 수료 후 응시 · 온라인 객관식 검정</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">1급</span><span class="text-sm text-gray-700 break-keep">2급 + 101 하위유형 스터디 + 1년 코칭스쿨 이수 후 응시</span></div></div><p class="mt-6 flex flex-wrap gap-3"><a href="/enneagram-certification/" class="inline-flex items-center justify-center rounded-full bg-er-dark text-white px-5 py-2.5 text-sm font-bold shadow-soft hover:bg-gray-800 transition-colors">자격 안내 보기</a><a href="/#coach_training" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">교육 여정 보기</a></p>',
  true,
  DATE '2026-12-05',
  '2027년 1월 중',
  '2급·1급 검정 응시 대상(요건 충족자)',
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

COMMIT;
