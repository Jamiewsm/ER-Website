-- 수료 축하 공지(legacy_key 10): 에니어그램 기본과정 10월반 A6·B5 구체화
BEGIN;

UPDATE public.public_notices
SET
  tag = '축하',
  title = '에니어그램 기본과정 수료 — 10월반 11명',
  summary = '10월 A반 6명·B반 5명, 총 11분이 8주 과정을 마치고 다음 단계로 나아갑니다',
  body = '<p class="text-gray-600 leading-relaxed break-keep"><strong>ER 에니어그램 기본과정 10월반</strong> 수료를 진심으로 축하드립니다. A반 <strong>6명</strong>·B반 <strong>5명</strong>, 총 <strong>11분</strong>이 8주 과정을 마치고 스터디·코칭스쿨 등 다음 여정으로 이어갑니다.</p><div class="mt-6 grid gap-3"><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">A반</span><span class="text-sm text-gray-700 break-keep">6명 수료</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">B반</span><span class="text-sm text-gray-700 break-keep">5명 수료</span></div><div class="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"><span class="text-xs font-bold text-gray-500 w-20">합계</span><span class="text-sm text-gray-700 break-keep">10월반 11명</span></div></div><p class="mt-6 text-sm text-gray-600 leading-relaxed break-keep">수료생 여러분의 회복 사역을 응원합니다. 앞으로도 ER 공동체 안에서 서로 세워 주는 동역이 이어지기를 바랍니다.</p>',
  body_is_html = true,
  published_at = DATE '2026-11-28',
  program_period = '2026년 10월 기본과정',
  program_target = '10월반 수료생 (A반 6명 · B반 5명)',
  apply_deadline = NULL,
  updated_at = now()
WHERE legacy_key = 10;

COMMIT;
