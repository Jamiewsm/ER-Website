import { sendResendEmail } from '../_shared/resend.ts';

const origins = ['https://er-coaching.com', 'https://www.er-coaching.com'];
const answers = ['concern', 'discovery', 'change_story'] as const;

export async function handleReview(req: Request) {
  const origin = req.headers.get('origin') || '';
  if (!origins.includes(origin)) return new Response(null, { status: 403 });
  const headers = {
    'Access-Control-Allow-Origin': origin,
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'content-type, apikey',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
  };
  const reply = (status: number) => Response.json({ saved: status === 200 }, { status, headers });
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (req.method !== 'POST') return reply(405);
  if (!req.body || !req.headers.get('content-type')?.startsWith('application/json')) return reply(400);
  const input = await readBody(req.body).catch(() => null);
  if (
    !input || typeof input.consent !== 'boolean' ||
    typeof input.request_id !== 'string' ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.request_id) ||
    typeof input.token !== 'string' || !input.token || input.token.length > 2048 ||
    !answers.every((k) =>
      typeof input[k] === 'string' && input[k].length <= 250 && !input[k].includes('\0')
    ) ||
    !answers.some((k) => input[k].trim())
  ) return reply(400);

  const env = Deno.env.get;
  const secret = env('TURNSTILE_SECRET_KEY'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  const url = env('SUPABASE_URL');
  if (!secret || !key || !url) return reply(503);
  const endpoint = url + '/rest/v1/course_reviews';
  const auth = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: input.token }),
      signal: AbortSignal.timeout(6000),
    });
    const check = await response.json();
    if (
      !response.ok || !check.success || check.action !== 'course_review' ||
      check.hostname !== new URL(origin).hostname
    ) return reply(403);

    const row = {
      request_id: input.request_id,
      consent: input.consent,
      concern: input.concern.trim(),
      discovery: input.discovery.trim(),
      change_story: input.change_story.trim(),
    };
    const saved = await fetch(endpoint, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    });
    if (saved.status === 409) {
      // A lost response can cause a retry. Never overwrite the first consent.
      const prior = await fetch(
        endpoint + '?request_id=eq.' + row.request_id + '&select=consent,concern,discovery,change_story',
        { headers: auth },
      );
      const [old] = await prior.json();
      return reply(old && old.consent === row.consent && answers.every((k) => old[k] === row[k]) ? 200 : 409);
    }
    if (!saved.ok) return reply(503);
    try {
      const sent = await sendResendEmail({
        apiKey: env('RESEND_API_KEY') || '',
        from: env('APPLICATION_FROM_EMAIL') || 'ER <enrollment@er-coaching.com>',
        to: env('APPLICATION_NOTIFY_EMAIL') || 'json@er-coaching.com',
        subject: '[ER] 기본과정 수료 후기가 접수되었습니다',
        html:
          '<p>새 후기가 도착했습니다. 코치 포털의 승인 → 수료 후기에서 공개 동의 여부와 내용을 확인해 주세요.</p><a href="https://coach.er-coaching.com/admin#reviews">후기 확인하기</a>',
        idempotencyKey: 'review/' + row.request_id,
      });
      if (!sent.skipped) {
        const marked = await fetch(endpoint + '?request_id=eq.' + row.request_id, {
          method: 'PATCH',
          headers: auth,
          body: JSON.stringify({ notified_at: new Date().toISOString() }),
        });
        if (!marked.ok) console.error('Course review notification status unavailable');
      }
    } catch {
      console.error('Course review saved but notification failed');
    }
    return reply(200);
  } catch {
    return reply(503);
  }
}

async function readBody(body: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, text = '';
  for await (const chunk of body) {
    size += chunk.length;
    if (size > 12288) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

if (import.meta.main) Deno.serve(handleReview);
