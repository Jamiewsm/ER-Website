// ER-Website: Apply form / Turnstile and submit-application API (depends on config.js; uses global state, renderSection)
var applyTurnstileWidgetId = null;
var applyTurnstileInitTimer = null;
var applyTurnstileResizeObserver = null;

function getApplyTurnstileSize(container) {
  return typeof container.getBoundingClientRect === 'function' && container.getBoundingClientRect().width < 300 ? 'compact' : 'flexible';
}

function setApplyTurnstileStatus(message, tone) {
  var el = document.getElementById('apply-turnstile-status');
  var retryBtn = document.getElementById('apply-turnstile-retry');
  if (!el) return;
  if (!message) {
    el.classList.add('hidden');
    el.textContent = '';
    if (retryBtn) retryBtn.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  el.textContent = message;
  el.className = 'text-xs mb-2 break-keep ' + (
    tone === 'error'
      ? 'text-red-600'
      : tone === 'success'
        ? 'text-green-700'
        : 'text-gray-500'
  );
  if (retryBtn) {
    retryBtn.classList.toggle('hidden', tone !== 'error');
  }
}

function clearApplyTurnstileInitTimer() {
  if (applyTurnstileInitTimer !== null) {
    clearInterval(applyTurnstileInitTimer);
    applyTurnstileInitTimer = null;
  }
}

function mountApplyTurnstileWidget() {
  var container = document.getElementById('apply-turnstile-widget');
  var tokenInput = document.getElementById('apply-turnstile-token');
  var sitekey = (window.TURNSTILE_SITE_KEY || '').trim();
  if (!container || !tokenInput) return false;

  if (!sitekey) {
    setApplyTurnstileStatus('보안 확인 설정이 없습니다. 잠시 후 다시 시도하거나 이메일로 문의해 주세요.', 'error');
    return false;
  }

  if (!window.turnstile || typeof window.turnstile.render !== 'function') {
    return false;
  }

  tokenInput.value = '';
  container.innerHTML = '';
  if (applyTurnstileResizeObserver) applyTurnstileResizeObserver.disconnect();
  applyTurnstileResizeObserver = null;
  if (applyTurnstileWidgetId !== null) {
    try { window.turnstile.remove(applyTurnstileWidgetId); } catch (_e) {}
    applyTurnstileWidgetId = null;
  }

  try {
    var widgetSize = getApplyTurnstileSize(container);
    applyTurnstileWidgetId = window.turnstile.render('#apply-turnstile-widget', {
      sitekey: sitekey,
      theme: 'light',
      // flexible도 최소 300px이 필요하므로 실제 폼 안쪽 너비를 기준으로 선택한다.
      size: widgetSize,
      callback: function (token) {
        tokenInput.value = token;
        setApplyTurnstileStatus('보안 확인이 완료되었습니다. 아래 신청하기를 눌러 주세요.', 'success');
      },
      'expired-callback': function () {
        tokenInput.value = '';
        setApplyTurnstileStatus('보안 확인이 만료되었습니다. 다시 완료해 주세요.', 'error');
      },
      'error-callback': function () {
        tokenInput.value = '';
        setApplyTurnstileStatus('보안 확인을 표시하지 못했습니다. 아래 버튼으로 다시 시도해 주세요.', 'error');
      }
    });
    if (typeof ResizeObserver === 'function') {
      var resizeObserver = new ResizeObserver(function () {
        if (applyTurnstileResizeObserver !== resizeObserver) return;
        if (!container.isConnected) {
          resizeObserver.disconnect();
          return;
        }
        // 방향 전환으로 크기 모드가 바뀔 때만 토큰을 갱신한다. 작성 내용은 유지한다.
        if (getApplyTurnstileSize(container) !== widgetSize) mountApplyTurnstileWidget();
      });
      applyTurnstileResizeObserver = resizeObserver;
      resizeObserver.observe(container);
    }
    setApplyTurnstileStatus('', null);
    return true;
  } catch (err) {
    setApplyTurnstileStatus('보안 확인을 표시하지 못했습니다. 새로고침 후 다시 시도해 주세요.', 'error');
    return false;
  }
}

function initApplyTurnstile() {
  clearApplyTurnstileInitTimer();
  var container = document.getElementById('apply-turnstile-widget');
  var tokenInput = document.getElementById('apply-turnstile-token');
  if (!container || !tokenInput) return;

  setApplyTurnstileStatus('보안 확인을 불러오는 중입니다…', null);

  function attemptMount() {
    if (mountApplyTurnstileWidget()) {
      clearApplyTurnstileInitTimer();
      return true;
    }
    return false;
  }

  if (attemptMount()) return;

  var attempts = 0;
  applyTurnstileInitTimer = setInterval(function () {
    if (attemptMount()) return;
    attempts += 1;
    if (attempts >= 80) {
      clearApplyTurnstileInitTimer();
      setApplyTurnstileStatus(
        '보안 확인 창이 보이지 않으면 광고 차단을 끄거나 페이지를 새로고침한 뒤, 아래 「다시 불러오기」를 눌러 주세요.',
        'error'
      );
    }
  }, 100);
}

window.initApplyTurnstile = initApplyTurnstile;

function setApplySubmitStatus(message, tone) {
  var el = document.getElementById('apply-submit-status');
  if (!el) return false;
  if (!message) {
    el.className = 'hidden rounded-lg px-4 py-3 text-sm break-keep';
    el.textContent = '';
    return true;
  }
  el.className = 'rounded-lg px-4 py-3 text-sm break-keep ' + (
    tone === 'error'
      ? 'border border-red-100 bg-red-50 text-red-700'
      : 'border border-er-accentLight bg-er-base text-er-primary'
  );
  el.textContent = message;
  return true;
}

async function handleApplySubmit(event, source, successPayload) {
  if (source === undefined) source = 'website';
  event.preventDefault();
  setApplySubmitStatus('', null);
  var config = window.SUPABASE_CONFIG;
  if (!config || !config.url) {
    if (!setApplySubmitStatus('접수 기능을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', 'error')) {
      alert('제출 기능 초기화에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return;
  }

  var form = event.target;
  var formData = new FormData(form);
  var name = (formData.get('name') || '').toString().trim();
  var contact = (formData.get('contact') || '').toString().trim();
  var phone = (formData.get('phone') || '').toString().trim();
  var kakaoId = (formData.get('kakao_id') || '').toString().trim();
  var country = (formData.get('country') || '').toString().trim();
  var preferredTime = (formData.get('preferred_time') || '').toString().trim();
  var organization = (formData.get('organization') || '').toString().trim();
  var role = (formData.get('role') || '').toString().trim();
  var category = (formData.get('category') || '').toString().trim();
  var rawMessage = (formData.get('message') || '').toString().trim();
  var experience = (formData.get('enneagram_experience') || '').toString().trim();
  var referralSource = (formData.get('referral_source') || '').toString().trim();
  var referralName = (formData.get('referral_name') || '').toString().trim();
  var paymentRegion = (formData.get('payment_region') || '').toString().trim();
  var paymentPreference = (formData.get('payment_preference') || '').toString().trim();
  var installmentPreference = (formData.get('installment_preference') || '').toString().trim();
  var oneLine = function (value) { return String(value || '').replace(/\s*[\r\n]+\s*/g, ' ').trim(); };
  var isFullTimeMinistry = Boolean(formData.get('is_full_time_ministry'));
  var ministryContext = oneLine(formData.get('ministry_context'));
  var isCoupleApplication = Boolean(formData.get('is_couple_application'));
  var spouseName = oneLine(formData.get('spouse_name'));
  var isScholarshipRequest = Boolean(formData.get('is_scholarship_request'));
  var scholarshipContext = oneLine(formData.get('scholarship_context'));
  var isProxyApplication = Boolean(formData.get('is_proxy_application'));
  var proxyName = (formData.get('proxy_name') || '').toString().trim();
  var proxyRelationship = (formData.get('proxy_relationship') || '').toString().trim();
  var proxyContact = (formData.get('proxy_contact') || '').toString().trim();
  var payerName = (formData.get('payer_name') || '').toString().trim();
  var covenantAgree = formData.get('covenant_agree') ? '동의함' : '';
  var extraLines = [];
  if (phone) extraLines.push('전화번호: ' + phone);
  if (kakaoId) extraLines.push('카카오톡 ID: ' + kakaoId);
  if (organization) extraLines.push('교회·기관명: ' + organization);
  if (role) extraLines.push('역할·직분: ' + role);
  if (country) extraLines.push('거주 국가: ' + country);
  if (preferredTime) extraLines.push('희망 시간대: ' + preferredTime);
  var earlyCohortKey = (formData.get('cohort_key') || '').toString().trim();
  if (earlyCohortKey) extraLines.push('희망 기수: ' + earlyCohortKey);
  if (isFullTimeMinistry) {
    // Request review without the legacy marker that awards an automatic discount.
    extraLines.push('사역자 반액 장학 신청: 희망');
    if (ministryContext) extraLines.push('사역 정보: ' + ministryContext);
  }
  if (isCoupleApplication) {
    extraLines.push('부부 동반 신청: 해당');
    if (spouseName) extraLines.push('배우자 이름: ' + spouseName);
  }
  if (isFullTimeMinistry || isScholarshipRequest) {
    extraLines.push('장학 신청: 희망');
    if (scholarshipContext) extraLines.push('재정 상황: ' + scholarshipContext);
  }
  if (isProxyApplication) {
    extraLines.push('대리 신청: 해당');
    if (proxyName) extraLines.push('대리 신청자 이름: ' + proxyName);
    if (proxyRelationship) extraLines.push('수강자와의 관계: ' + proxyRelationship);
    if (proxyContact) extraLines.push('대리 신청자 연락처: ' + proxyContact);
    if (payerName) extraLines.push('결제자·입금자명: ' + payerName);
  }
  if (experience) extraLines.push('에니어그램 경험: ' + experience);
  if (referralSource) extraLines.push('신청 경로: ' + referralSource + (referralName ? ' — ' + referralName : ''));
  if (paymentRegion) extraLines.push('결제 지역: ' + paymentRegion);
  if (paymentPreference) extraLines.push('희망 결제수단: ' + paymentPreference);
  if (installmentPreference) extraLines.push('납부 방식: ' + installmentPreference);
  if (covenantAgree) extraLines.push('공동체 약속: ' + covenantAgree);
  var message = extraLines.length
    ? (extraLines.map(oneLine).join('\n') + (rawMessage ? '\n\n' + rawMessage : ''))
    : rawMessage;
  var turnstileToken = (formData.get('turnstile_token') || '').toString().trim();
  if (!turnstileToken && window.turnstile && applyTurnstileWidgetId !== null) {
    try {
      var liveToken = window.turnstile.getResponse(applyTurnstileWidgetId);
      if (liveToken) turnstileToken = String(liveToken).trim();
    } catch (_e) {}
  }
  var submitBtn = document.getElementById('apply-submit-btn');
  var requestedProgramKey = successPayload && successPayload.focus
    ? String(successPayload.focus).trim()
    : '';
  var isBasicCourseApplication = (typeof isBasicCourseFocus === 'function' && isBasicCourseFocus(requestedProgramKey))
    || requestedProgramKey === 'enneagram_basic_october'
    || requestedProgramKey === 'basic_course_october'
    || requestedProgramKey === 'enneagram_basic_july'
    || requestedProgramKey === 'basic_course_july'
    || requestedProgramKey === 'enneagram_basic'
    || requestedProgramKey === 'enneagram_basic_spring'
    || requestedProgramKey === 'enneagram_basic_summer'
    || requestedProgramKey === 'enneagram_basic_autumn'
    || Boolean(window.ERProgramCatalog && window.ERProgramCatalog.isBasicCourseFocusKey
      && window.ERProgramCatalog.isBasicCourseFocusKey(requestedProgramKey));
  var selectedCohortKey = (formData.get('cohort_key') || '').toString().trim();
  var resolvedCohort = window.ERProgramCatalog && typeof window.ERProgramCatalog.resolveBasicCourseCohort === 'function'
    ? window.ERProgramCatalog.resolveBasicCourseCohort(selectedCohortKey || requestedProgramKey)
    : null;
  if (resolvedCohort && resolvedCohort.key) selectedCohortKey = resolvedCohort.key;
  // 오래된 일반 폼의 선택지도 필수 입력 없는 기본과정 요청을 보내지 않는다.
  var basicCategory = /기본과정|basic/i.test(category);
  if (basicCategory && !isBasicCourseApplication) {
    if (!setApplySubmitStatus('기본과정은 기수별 전용 안내에서 신청해 주세요. 아래 기본과정 기수 신청을 확인해 주세요.', 'error')) {
      alert('기본과정은 기수별 전용 안내에서 신청해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication) {
    var recruitmentOpen = typeof isBasicCourseRecruitmentOpen === 'function'
      ? isBasicCourseRecruitmentOpen()
      : Boolean(window.ERProgramCatalog && window.ERProgramCatalog.isBasicCourseRecruitmentOpen && window.ERProgramCatalog.isBasicCourseRecruitmentOpen());
    if (!recruitmentOpen) {
      if (typeof renderSection === 'function') renderSection('apply', { track: 'paid', focus: 'enneagram_basic' });
      return;
    }
    if (!selectedCohortKey) {
      if (!setApplySubmitStatus('희망 기수를 선택해 주세요.', 'error')) {
        alert('희망 기수를 선택해 주세요.');
      }
      return;
    }
  }
  if (!name || !contact || !category) {
    if (!setApplySubmitStatus('이름과 연락받으실 곳을 확인해 주세요.', 'error')) {
      alert('이름, 연락처, 신청 분야를 확인해 주세요.');
    }
    return;
  }
  var organizationRequired = typeof form.querySelector === 'function'
    && Boolean(form.querySelector('[name="organization"][required]'));
  if (organizationRequired && !organization) {
    if (!setApplySubmitStatus('교회·기관명을 입력해 주세요.', 'error')) {
      alert('교회·기관명을 입력해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication && !phone) {
    if (!setApplySubmitStatus('전화번호를 입력해 주세요. (연락 및 현금영수증 발급 용도)', 'error')) {
      alert('전화번호를 입력해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication && isFullTimeMinistry && !ministryContext) {
    if (!setApplySubmitStatus('사역 정보를 입력해 주세요.', 'error')) {
      alert('사역 정보를 입력해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication && isCoupleApplication && !spouseName) {
    if (!setApplySubmitStatus('함께 신청하는 배우자의 이름을 입력해 주세요.', 'error')) {
      alert('배우자 이름을 입력해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication && isScholarshipRequest && !scholarshipContext) {
    if (!setApplySubmitStatus('장학 검토를 위해 재정 상황을 간단히 적어 주세요.', 'error')) {
      alert('재정 상황을 입력해 주세요.');
    }
    return;
  }
  if (isBasicCourseApplication && isProxyApplication && (!proxyName || !proxyRelationship || !proxyContact || !payerName)) {
    if (!setApplySubmitStatus('대리 신청자 이름, 수강자와의 관계, 연락처, 결제자·입금자명을 모두 입력해 주세요.', 'error')) {
      alert('대리 신청 정보를 모두 입력해 주세요.');
    }
    return;
  }
  if (!turnstileToken) {
    if (!setApplySubmitStatus('보안 확인을 완료한 뒤 다시 신청해 주세요.', 'error')) {
      alert('「보안 확인」 체크를 완료해 주세요. 확인 창이 보이지 않으면 「다시 불러오기」를 눌러 주세요.');
    }
    return;
  }

  var defaultSubmitLabel = submitBtn && submitBtn.dataset.defaultLabel
    ? submitBtn.dataset.defaultLabel
    : '신청하기';
  var loadingSubmitLabel = submitBtn && submitBtn.dataset.loadingLabel
    ? submitBtn.dataset.loadingLabel
    : '제출 중...';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = loadingSubmitLabel;
  }
  setApplySubmitStatus('신청 내용을 접수하고 있습니다.', null);

  // 기존 운영 Edge Function과의 무중단 호환을 위해 program_key는 유지하고,
  // 실제 기수는 cohort_key로 별도 전송한다.
  var programKey = isBasicCourseApplication ? 'enneagram_basic_july' : requestedProgramKey;
  var payload = {
    name: name,
    contact: contact,
    category: category,
    message: message,
    source: source,
    user_id: (window.state && window.state.user) ? window.state.user.id : null,
    turnstile_token: turnstileToken,
    program_key: programKey || undefined,
    cohort_key: isBasicCourseApplication ? selectedCohortKey : undefined,
    phone: phone || undefined,
    country: country || undefined,
    preferred_time: preferredTime || undefined,
    enneagram_experience: experience || undefined,
    referral_source: referralSource || undefined,
    referral_name: referralName || undefined,
    payment_region: paymentRegion || undefined,
    payment_preference: paymentPreference || undefined,
    installment_preference: installmentPreference || undefined,
    covenant_agreed: Boolean(formData.get('covenant_agree'))
  };
  try {
    var response = await fetch(config.url + '/functions/v1/submit-application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      var errorText = await response.text();
      var responseError;
      try { responseError = JSON.parse(errorText); } catch (_) {}
      throw new Error(responseError?.error === 'recruitment_closed' ? 'recruitment_closed' : errorText || 'HTTP ' + response.status);
    }

    var result;
    try { result = await response.json(); } catch (_) { throw new Error('application_result_uncertain'); }
    if (result?.ok !== true || typeof result.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(result.id)) {
      throw new Error('application_result_uncertain');
    }
    var receipt = { id: result.id, warning: typeof result.warning === 'string' ? result.warning : '' };
    try {
      sessionStorage.setItem('er_application_receipt', JSON.stringify({ receipt: receipt, focus: String(successPayload?.focus || ''), savedAt: Date.now() }));
    } catch (_) {}
    if (typeof renderSection === 'function') renderSection('thankyou', { ...(successPayload || {}), applicationReceipt: receipt }, { replaceHash: true });
  } catch (err) {
    var msg = err instanceof Error ? err.message : String(err);
    var failureMessage = msg === 'recruitment_closed'
      ? '이번 기본과정 모집은 마감되었습니다. 재신청하지 말고 다음 기수 안내를 확인해 주세요.'
      : msg === 'application_result_uncertain'
      ? '접수 결과를 확인하지 못했습니다. 중복 신청을 피하려면 재신청하지 말고 담당자에게 문의해 주세요.'
      : '신청을 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    if (!setApplySubmitStatus(failureMessage, 'error')) {
      alert('제출에 실패했습니다: ' + msg);
    }
    if (window.turnstile && applyTurnstileWidgetId !== null) {
      try { window.turnstile.reset(applyTurnstileWidgetId); } catch (_e) {}
    }
    var tokenInput = document.getElementById('apply-turnstile-token');
    if (tokenInput) tokenInput.value = '';
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = defaultSubmitLabel;
    }
  }
}
