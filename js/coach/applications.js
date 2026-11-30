// 헤드 코치용 프로그램 신청 목록·상태·결제 안내·후속 메일

const PROGRAM_APPLICATION_STATUS_LABELS = {
  received: '접수',
  contacted: '연락 완료',
  payment_pending: '결제 대기',
  confirmed: '등록 확정',
  waitlisted: '대기',
  cancelled: '취소'
};

function formatProgramApplicationStatus(status) {
  return PROGRAM_APPLICATION_STATUS_LABELS[status] || status || '-';
}

const BASIC_COURSE_MANAGED_COHORT_KEYS = [
  'enneagram_basic_2026_10',
  'enneagram_basic_2027_02',
  'enneagram_basic_2027_06',
  'enneagram_basic_2027_10'
];

function isBasicCourseApplication(row) {
  return row?.program_key === 'enneagram_basic_july'
    && BASIC_COURSE_MANAGED_COHORT_KEYS.includes(String(row.cohort_key || ''));
}

/** @deprecated 호환용 — isBasicCourseApplication 사용 */
function isOctoberBasicCourseApplication(row) {
  return isBasicCourseApplication(row);
}

async function coachFunctionFetch(path, body) {
  const config = window.SUPABASE_CONFIG || {};
  const { data: sessionData } = await supabaseClient.auth.getSession();
  const token = sessionData?.session?.access_token;
  if (!token || !config.url) {
    throw new Error('로그인 세션이 필요합니다.');
  }

  const response = await fetch(config.url + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token,
      apikey: config.anonKey || window.__ER_SUPABASE_ANON_KEY || ''
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text || 'HTTP ' + response.status;
    try {
      const parsed = JSON.parse(text);
      if (parsed.error === 'seats_full') message = '이 기수의 정원이 가득 찼습니다. 신청자는 대기 목록으로 이동했습니다.';
      else if (parsed.message) message = parsed.message;
      else if (parsed.error) message = parsed.error;
    } catch (_) {}
    throw new Error(message);
  }

  return response.json();
}

async function loadProgramApplications() {
  if (!ensureCoachAccess() || !canManageCoachAdmin() || !supabaseClient) return;
  const listEl = document.getElementById('coach-admin-applications-list');
  if (listEl) listEl.innerHTML = renderListSkeleton(4);

  // 기수별 RPC를 병렬로 모아 2026·2027 기본과정 신청을 한 목록에 표시한다.
  const cohortResults = await Promise.all(BASIC_COURSE_MANAGED_COHORT_KEYS.map((cohortKey) =>
    supabaseClient.rpc('admin_list_program_applications_by_cohort', {
      p_program_key: 'enneagram_basic_july',
      p_cohort_key: cohortKey,
      p_limit: 100
    })
  ));

  let data = [];
  let error = null;
  const cohortRpcFailed = cohortResults.some((result) => result.error);
  if (!cohortRpcFailed) {
    data = cohortResults.flatMap((result) => result.data || []);
  } else {
    // Supabase migration이 site 배포보다 늦게 적용되는 동안에도 목록은 계속 열린다.
    const legacyResult = await supabaseClient.rpc('admin_list_program_applications', {
      p_program_key: 'enneagram_basic_july',
      p_limit: 200
    });
    data = (legacyResult.data || []).filter((row) =>
      BASIC_COURSE_MANAGED_COHORT_KEYS.includes(String(row.cohort_key || ''))
      || String(row.created_at || '') >= '2026-08-27'
    );
    error = legacyResult.error;
  }

  if (error) {
    if (listEl) {
      listEl.innerHTML = `<p class="text-red-500 text-xs">신청 목록 로딩 실패: ${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  data.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  state.programApplications = data || [];
  if (!listEl) return;

  if (!state.programApplications.length) {
    listEl.innerHTML = '<p class="text-sm text-gray-500">기본과정 신청이 아직 없습니다.</p>';
    return;
  }

  listEl.innerHTML = state.programApplications.map((row) => {
    const status = row.status || 'received';
    const statusOptions = Object.keys(PROGRAM_APPLICATION_STATUS_LABELS).map((key) => {
      const selected = key === status ? 'selected' : '';
      return `<option value="${key}" ${selected}>${PROGRAM_APPLICATION_STATUS_LABELS[key]}</option>`;
    }).join('');

    const paymentAmount = row.payment_amount_krw
      ? `₩${Number(row.payment_amount_krw).toLocaleString('ko-KR')}`
      : (row.payment_amount_usd ? `$${escapeHtml(String(row.payment_amount_usd))}` : '');
    const paymentMeta = paymentAmount
      ? `<p class="text-xs text-gray-500 mt-1">안내 금액: ${paymentAmount}${row.payment_method ? ' · ' + escapeHtml(row.payment_method) : ''}</p>`
      : '';
    const paymentPreferenceMeta = row.payment_region || row.payment_preference || row.installment_preference
      ? `<p class="text-xs text-gray-500 mt-1">결제 선호: ${escapeHtml([row.payment_region, row.payment_preference, row.installment_preference].filter(Boolean).join(' · '))}</p>`
      : '';
    const pendingHint = status === 'payment_pending'
      ? '<p class="text-xs text-er-primary mt-1">등록 준비 완료 · 결제 확인 대기</p>'
      : '';

    const isBasicCourse = isBasicCourseApplication(row);
    const canSendRegistration = isBasicCourse && (status === 'received' || status === 'contacted' || status === 'payment_pending');
    const registrationBtn = canSendRegistration
      ? `<button type="button" onclick="sendRegistrationPaymentEmail('${row.id}')" class="px-3 py-1.5 rounded-full text-[11px] font-bold border border-er-accent bg-er-accent/10 text-er-dark hover:bg-er-accentLight/40">등록 준비</button>`
      : '';
    const cohortLabel = row.cohort_key
      ? `<p class="text-xs text-er-dark mt-1">기수: ${escapeHtml(String(row.cohort_key))}</p>`
      : '';

    return `
      <div class="border border-gray-100 rounded-2xl p-4 space-y-3" data-application-id="${escapeHtml(row.id)}">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-bold text-gray-900">${escapeHtml(row.name || '-')}</p>
            <p class="text-xs text-gray-500 mt-1 break-all">연락처: ${escapeHtml(row.contact || '-')}</p>
            <p class="text-xs text-gray-500 mt-1">유입: ${escapeHtml(row.apply_source || row.source || '-')}</p>
            ${cohortLabel}
            <p class="text-xs text-gray-400 mt-1">접수: ${formatDateTime(row.created_at)}</p>
            ${paymentMeta}
            ${paymentPreferenceMeta}
            ${pendingHint}
          </div>
          <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-er-base text-er-dark border border-er-accentLight">
            ${escapeHtml(formatProgramApplicationStatus(status))}
          </span>
        </div>
        ${row.message ? `<pre class="text-xs text-gray-600 whitespace-pre-wrap font-sans bg-gray-50 rounded-xl p-3 max-h-32 overflow-y-auto">${escapeHtml(row.message)}</pre>` : ''}
        <div class="flex flex-wrap gap-2 items-center">
          <select onchange="updateProgramApplicationStatus('${row.id}', this.value)" class="rounded-xl border border-gray-200 px-3 py-2 text-xs">
            ${statusOptions}
          </select>
          ${registrationBtn}
          ${isBasicCourse ? `<button type="button" onclick="sendProgramApplicationEmail('${row.id}', 'pre_survey')" class="px-3 py-1.5 rounded-full text-[11px] font-bold border border-er-accent/40 text-er-dark hover:bg-er-accentLight/30">강의계획안·자기관찰보고서</button>` : ''}
          <button type="button" onclick="sendProgramApplicationEmail('${row.id}', 'graduation')" class="px-3 py-1.5 rounded-full text-[11px] font-bold border border-gray-200 text-gray-500 hover:bg-gray-50">수료 안내</button>
        </div>
      </div>
    `;
  }).join('');
}

async function updateProgramApplicationStatus(applicationId, status) {
  if (!ensureCoachAccess() || !canManageCoachAdmin() || !supabaseClient) return;

  const application = state.programApplications?.find((row) => row.id === applicationId);
  const sendPreSurvey = status === 'confirmed' && isBasicCourseApplication(application)
    && confirm('등록 확정으로 변경합니다.\n\n[확인] 강의계획안·자기관찰보고서 안내도 함께 발송\n[취소] 등록 확정만 저장');

  const { error } = await supabaseClient.rpc('admin_update_program_application_status', {
    p_id: applicationId,
    p_status: status
  });

  if (error) {
    alert('상태 변경 실패: ' + error.message);
    await loadProgramApplications();
    return;
  }

  if (status === 'confirmed' && sendPreSurvey) {
    try {
      await sendProgramApplicationEmail(applicationId, 'pre_survey');
      return;
    } catch (err) {
      alert('등록은 확정되었으나 강의계획안·자기관찰보고서 안내 발송에 실패했습니다: ' + (err instanceof Error ? err.message : String(err)));
    }
  }

  await loadProgramApplications();
}

async function sendRegistrationPaymentEmail(applicationId) {
  if (!ensureCoachAccess() || !canManageCoachAdmin() || !supabaseClient) return;

  const proceed = confirm('정원을 확인하고 등록을 준비합니다. 접수·결제 안내를 이미 보낸 신청에는 메일을 다시 보내지 않습니다. 진행할까요?');
  if (!proceed) return;

  try {
    const result = await coachFunctionFetch('/functions/v1/notify-program-application', {
      application_id: applicationId,
      event: 'registration'
    });
    const prepared = result.registration?.prepared ? '등록 준비가 완료되었습니다. ' : '';
    if (result.email?.skipped && result.email.reason === 'already_sent') {
      alert(prepared + '접수·결제 안내는 이미 발송되어 다시 보내지 않았습니다.');
    } else if (result.email?.skipped) {
      alert(prepared + '메일 발송은 보류되었습니다. 발송 설정을 확인해 주세요.');
    } else if (result.email?.id) {
      alert(prepared + '접수·결제 안내 메일이 발송되었습니다.');
    } else {
      alert(prepared + '메일 발송 결과를 확인하지 못했습니다. 발송 기록을 확인해 주세요.');
    }
    await loadProgramApplications();
  } catch (err) {
    alert('등록 준비 처리 중 확인이 필요합니다. ' + (err instanceof Error ? err.message : String(err)));
    await loadProgramApplications();
  }
}

async function sendProgramApplicationEmail(applicationId, event) {
  if (!ensureCoachAccess() || !canManageCoachAdmin() || !supabaseClient) return;

  try {
    const result = await coachFunctionFetch('/functions/v1/notify-program-application', {
      application_id: applicationId,
      event
    });
    alert(result.email?.skipped ? '메일 발송이 보류되었습니다. 발송 설정을 확인해 주세요.'
      : result.email?.id ? '안내 메일이 발송되었습니다.' : '메일 발송 결과를 확인하지 못했습니다. 발송 기록을 확인해 주세요.');
    await loadProgramApplications();
  } catch (err) {
    alert('메일 발송 실패: ' + (err instanceof Error ? err.message : String(err)));
  }
}

window.loadProgramApplications = loadProgramApplications;
window.updateProgramApplicationStatus = updateProgramApplicationStatus;
window.sendRegistrationPaymentEmail = sendRegistrationPaymentEmail;
window.sendProgramApplicationEmail = sendProgramApplicationEmail;
