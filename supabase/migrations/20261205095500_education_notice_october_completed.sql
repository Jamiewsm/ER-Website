-- ER 교육 소식(legacy_key 8): 10월 기본과정은 진행 중이 아니라 지난주 수료 완료
BEGIN;

UPDATE public.public_notices
SET
  tag = '진행중',
  title = 'ER 교육 소식 — 10월 수료·심화·자격 검정·2월 개강',
  summary = '10월 기본과정 수료 · 심화 스터디 · 1월 2급·1급 검정 · 2월 코칭스쿨·봄 기본과정',
  body = '<p class="text-gray-600 leading-relaxed break-keep"><strong>ER 교육 여정</strong>이 이어지고 있습니다. 10월 기본과정은 <strong>지난주 수료</strong>로 마쳤고, 심화 스터디·자격 검정·내년 봄 일정을 함께 안내드립니다.</p><div class="mt-6 grid gap-3"><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">기본과정</span><span class="text-sm text-gray-700 break-keep">2026년 10월 기수 · 지난주 수료 완료</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">가을 심화</span><span class="text-sm text-gray-700 break-keep">10월부터 · 101 하위유형 스터디 · 201 Parenting 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">겨울 심화</span><span class="text-sm text-gray-700 break-keep">이번 주 개강 · 101 하위유형 스터디</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">1월 검정</span><span class="text-sm text-gray-700 break-keep">ER에니어그램전문가 2급·1급 자격 검정 예정</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">2월 개강</span><span class="text-sm text-gray-700 break-keep">1년 과정 코칭스쿨 · 봄 기본과정(2027 Spring)</span></div></div><p class="mt-6 flex flex-wrap gap-3"><a href="/basic-course.html" class="inline-flex items-center justify-center rounded-full bg-er-dark text-white px-5 py-2.5 text-sm font-bold shadow-soft hover:bg-gray-800 transition-colors">기본과정 안내</a><a href="/enneagram-certification/" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">자격 검정 안내</a><a href="/#apply?track=paid&amp;focus=enneagram_basic_spring&amp;apply_source=notice" class="inline-flex items-center justify-center rounded-full border border-er-accent/40 bg-er-accentLight/30 px-5 py-2.5 text-sm font-bold text-er-dark hover:border-er-accent transition-colors">2027 Spring 신청</a></p>',
  body_is_html = true,
  published_at = DATE '2026-12-05',
  program_period = '10월 기본과정 수료 · 심화 스터디 · 1월 자격 검정 · 2월 개강',
  program_target = '심화 스터디·자격 검정·코칭스쿨·봄 기본과정에 관심 있는 분',
  apply_deadline = NULL,
  updated_at = now()
WHERE legacy_key = 8;

COMMIT;
