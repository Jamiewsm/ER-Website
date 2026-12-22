import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('anonymous review is private by default and preserves its request ID after a network failure', async () => {
  const page = readFileSync(new URL('../insights/next/index.html', import.meta.url), 'utf8');
  assert.match(page, /<input name="consent" type="checkbox">/);
  const answer = { name: 'discovery', value: '작은 변화' };
  const consent = { checked: false };
  const form = {
    elements: { consent }, querySelector: () => ({}), querySelectorAll: () => [answer],
    reset() { answer.value = ''; }
  };
  const status = { focus() {} };
  const elements = {
    dialog: { showModal() {}, querySelector: () => ({}) },
    '#review': {}, '#review-form': form, '#review-retry': {}, '#review-status': status
  };
  const sent = [];
  let verify;
  const turnstile = {
    render(el, options) { verify = options.callback; verify('first'); return 1; },
    reset() { verify('next'); }
  };
  vm.runInNewContext(readFileSync(new URL('../insights/review.js', import.meta.url), 'utf8'), {
    window: { turnstile, SUPABASE_CONFIG: { url: 'https://example.test' } },
    document: { querySelector: key => elements[key] }, location: { hash: '#review' },
    crypto: { randomUUID: () => 'id-' + sent.length }, AbortSignal,
    fetch: async (url, options) => {
      sent.push(JSON.parse(options.body));
      if (sent.length === 1) throw Error('offline');
      return Response.json({ saved: true });
    }
  });
  await form.onsubmit({ preventDefault() {} });
  assert.equal(answer.value, '작은 변화');
  assert.match(status.textContent, /다시 제출/);
  await form.onsubmit({ preventDefault() {} });
  assert.equal(sent[0].consent, false);
  assert.equal(sent[0].request_id, sent[1].request_id);
  assert.notEqual(sent[0].token, sent[1].token);
  assert.match(status.textContent, /비공개/);
});
