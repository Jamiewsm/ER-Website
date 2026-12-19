import { handleReview } from './index.ts';

Deno.test('enforce challenge and consent, save once and notify without sending answers', async () => {
  const original = globalThis.fetch;
  const keys = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY', 'TURNSTILE_SECRET_KEY'];
  const old = keys.map((k) => Deno.env.get(k));
  for (const k of keys) Deno.env.set(k, 'mock');
  const payload = {
    request_id: crypto.randomUUID(),
    consent: false,
    concern: 'private-answer',
    discovery: '',
    change_story: '',
    token: 'fake',
  };
  const send = (extra: Record<string, unknown> = {}) =>
    handleReview(
      new Request('https://example.test/', {
        method: 'POST',
        headers: { origin: 'https://er-coaching.com', 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, ...extra }),
      }),
    );
  let emails = 0, inserts = 0, valid = false, leak = false, saved = false;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('siteverify')) {
      return Response.json({ success: valid, action: 'course_review', hostname: 'er-coaching.com' });
    }
    if (String(url).includes('resend.com')) {
      emails++;
      leak = String(init?.body).includes(payload.concern);
      return new Response(null, { status: 503 });
    }
    if (init?.method === 'POST') {
      inserts++;
      const row = JSON.parse(String(init.body));
      if (row.consent !== false || 'status' in row) throw Error('invalid fields');
      if (saved) return new Response(null, { status: 409 });
      saved = true;
      return new Response(null, { status: 201 });
    }
    return Response.json([payload]);
  };
  try {
    if ((await send({ consent: 'false' })).status !== 400 || (await send({ concern: ' ' })).status !== 400) {
      throw Error('invalid payload');
    }
    if ((await send()).status !== 403 || inserts) throw Error('invalid challenge');
    valid = true;
    if (!(await send({ status: 'published' })).ok || !(await send()).ok) throw Error('save or replay');
    if (emails !== 1 || leak) throw Error('notification privacy or replay');
  } finally {
    globalThis.fetch = original;
    keys.forEach((k, i) => old[i] === undefined ? Deno.env.delete(k) : Deno.env.set(k, old[i]!));
  }
});
