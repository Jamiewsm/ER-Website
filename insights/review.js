(() => {
  const dialog = document.querySelector('dialog');
  const form = document.querySelector('#review-form');
  const status = document.querySelector('#review-status');
  const submit = form.querySelector('[type=submit]');
  const retry = document.querySelector('#review-retry');
  const close = dialog.querySelector('.close');
  let widget, token, busy = false, requestId = crypto.randomUUID();

  function unavailable() {
    submit.disabled = true;
    retry.hidden = false;
    status.textContent = '보안 확인을 완료하지 못했습니다. 다시 시도해 주세요.';
  }

  function verify() {
    retry.hidden = true;
    submit.disabled = true;
    token = '';
    status.textContent = '보안 확인 중입니다.';
    if (!window.turnstile) return unavailable();
    try {
      if (widget !== undefined) return window.turnstile.reset(widget);
      widget = window.turnstile.render('#review-check', {
        sitekey: window.TURNSTILE_SITE_KEY, action: 'course_review', size: 'compact',
        callback(value) {
          token = value;
          submit.disabled = busy;
          if (status.textContent === '보안 확인 중입니다.') status.textContent = '';
        },
        'expired-callback': unavailable, 'error-callback': unavailable,
      });
    } catch { unavailable(); }
  }

  function open() {
    dialog.showModal();
    if (!form.hidden) verify();
  }
  document.querySelector('#review').onclick = open;
  close.onclick = () => dialog.close();
  dialog.oncancel = event => { if (busy) event.preventDefault(); };
  retry.onclick = verify;
  form.oninput = event => {
    if (event.target.matches('textarea, input[type=checkbox]')) requestId = crypto.randomUUID();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy || !token) return;
    const fields = Array.from(form.querySelectorAll('textarea'));
    if (!fields.some(field => field.value.trim())) {
      status.textContent = '한 가지 이상 적어 주세요.';
      fields[0].focus();
      return;
    }
    const consent = form.elements.consent.checked;
    const data = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
    busy = true;
    for (const field of [...fields, form.elements.consent, close, submit]) field.disabled = true;
    status.textContent = '제출 중입니다…';
    try {
      const response = await fetch(window.SUPABASE_CONFIG.url + '/functions/v1/submit-course-review', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, consent, request_id: requestId, token }),
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok || !(await response.json()).saved) throw new Error();
      form.reset();
      form.hidden = true;
      status.textContent = '후기를 보내 주셔서 감사합니다. ' + (consent
        ? '헤드코치 검토 후 익명으로 게시될 수 있습니다.' : '비공개로 접수했습니다.');
      status.focus();
    } catch {
      verify();
      status.textContent = '접수 결과를 확인하지 못했습니다. 작성한 내용을 유지했으니 다시 제출해 주세요.';
    } finally {
      busy = false;
      for (const field of [...fields, form.elements.consent, close]) field.disabled = false;
      submit.disabled = !token;
    }
  };
  if (location.hash === '#review') open();
})();
