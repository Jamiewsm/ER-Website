// 목적별 신청 화면과 개인정보 안내, 안전한 폼 제출 연결을 렌더링한다.
function escapeApplyAttribute(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function handleApplyFormSubmit(event) {
    const form = event.currentTarget || event.target;
    const selectedTopic = form.elements?.category?.selectedOptions?.[0]?.dataset.focus;
    const focus = normalizeApplyFocus(selectedTopic || form.dataset.applyFocus);
    const source = form.dataset.submitSource || 'paid';
    const submitSource = selectedTopic
        ? buildApplySubmitSource('org', focus, form.dataset.attribution || source.split(':')[2])
        : source;
    return handleApplySubmit(event, submitSource, focus ? { focus } : undefined);
}

function renderApplyPrivacyNotice() {
    return `<p class="text-xs leading-relaxed text-er-muted break-keep">
        입력하신 정보는 신청 접수와 연락·등록 안내에 사용됩니다. 나누고 싶은 이야기는 필요한 내용만 적어 주세요.
        <a href="/#privacy" target="_blank" rel="noopener noreferrer" class="font-bold text-er-green underline underline-offset-2">개인정보 안내 (새 창)</a>에서 처리 항목과 열람·정정·삭제 요청 방법을 확인할 수 있습니다.
    </p>`;
}

function isParentingWorkshopFocus(focus) {
    const normalizedFocus = String(focus || '').trim();
    return normalizedFocus === 'parenting_workshop' || normalizedFocus === 'parents_workshop';
}

function getErInstagramAccounts() {
    const social = (typeof window !== 'undefined' && window.ER_SOCIAL) || {};
    return {
        parenting: {
            url: social.instagramParenting || 'https://www.instagram.com/er_parenting/',
            handle: social.instagramParentingHandle || 'er_parenting',
            label: '양육'
        },
        official: {
            url: social.instagram || 'https://www.instagram.com/er_official_Korea/',
            handle: social.instagramHandle || 'er_official_Korea',
            label: '공식'
        }
    };
}

/** @param {'parenting'|'both'} mode */
function renderInstagramInquiryLine(mode = 'both') {
    const { parenting, official } = getErInstagramAccounts();
    if (mode === 'parenting') {
        return `<a href="${parenting.url}" target="_blank" rel="noopener noreferrer" class="font-bold underline">@${parenting.handle}</a>`;
    }
    return `<a href="${parenting.url}" target="_blank" rel="noopener noreferrer" class="font-bold underline">@${parenting.handle}</a>`
        + `<span class="mx-1.5 text-er-muted">·</span>`
        + `<a href="${official.url}" target="_blank" rel="noopener noreferrer" class="font-bold underline">@${official.handle}</a>`;
}

/** @param {'parenting'|'both'} mode */
function renderInstagramThankYouButtons(mode = 'both') {
    const { parenting, official } = getErInstagramAccounts();
    const btnClass = 'w-full rounded-lg border border-er-accentLight py-3 text-sm font-bold text-er-dark transition-colors hover:bg-er-accentLight/30';
    if (mode === 'parenting') {
        return `<a href="${parenting.url}" target="_blank" rel="noopener noreferrer" class="${btnClass}">Instagram @${parenting.handle}</a>`;
    }
    return `<a href="${parenting.url}" target="_blank" rel="noopener noreferrer" class="${btnClass}">Instagram @${parenting.handle} <span class="font-normal text-er-muted">· ${parenting.label}</span></a>`
        + `<a href="${official.url}" target="_blank" rel="noopener noreferrer" class="${btnClass}">Instagram @${official.handle} <span class="font-normal text-er-muted">· ${official.label}</span></a>`;
}

function isBasicCourseFocus(focus) {
    const normalizedFocus = String(focus || '').trim();
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.isBasicCourseFocusKey === 'function') {
        return window.ERProgramCatalog.isBasicCourseFocusKey(normalizedFocus);
    }
    return normalizedFocus === 'enneagram_basic_july'
        || normalizedFocus === 'basic_course_july'
        || normalizedFocus === 'enneagram_basic_october'
        || normalizedFocus === 'basic_course_october'
        || normalizedFocus === 'enneagram_basic'
        || normalizedFocus === 'enneagram_basic_spring'
        || normalizedFocus === 'enneagram_basic_summer'
        || normalizedFocus === 'enneagram_basic_autumn';
}

function getBasicCourseCohortsForApply() {
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.getBasicCourseCohorts === 'function') {
        return window.ERProgramCatalog.getBasicCourseCohorts();
    }
    return [];
}

function resolveBasicCourseCohortForApply(focus) {
    let resolved = null;
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.resolveBasicCourseCohort === 'function') {
        resolved = window.ERProgramCatalog.resolveBasicCourseCohort(focus);
    }
    // 마감된 기수 딥링크는 열린 기수로 대체해 포스터·셀렉트·제출 기수를 일치시킨다.
    if (resolved?.open) return resolved;
    const open = getBasicCourseCohortsForApply().find((cohort) => cohort.open);
    return open || resolved || null;
}

function toggleApplyDetails(checkbox, targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;

    const isOpen = Boolean(checkbox?.checked);
    target.classList.toggle('hidden', !isOpen);
    target.setAttribute('aria-hidden', String(!isOpen));
    if (checkbox) checkbox.setAttribute('aria-expanded', String(isOpen));

    target.querySelectorAll('[data-required-when-visible]').forEach((field) => {
        field.disabled = !isOpen;
        field.required = isOpen;
    });
}

if (typeof window !== 'undefined') {
    window.toggleApplyDetails = toggleApplyDetails;
}

/** @deprecated 호환용 — isBasicCourseFocus 사용 */
function isJulyBasicCourseFocus(focus) {
    return isBasicCourseFocus(focus);
}

function isBasicCourseRecruitmentOpen() {
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.isBasicCourseRecruitmentOpen === 'function') {
        return window.ERProgramCatalog.isBasicCourseRecruitmentOpen();
    }
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.isJulyBasicRecruitmentOpen === 'function') {
        return window.ERProgramCatalog.isJulyBasicRecruitmentOpen();
    }
    return getBasicCourseCohortsForApply().some((cohort) => cohort.open);
}

/** @deprecated 호환용 — isBasicCourseRecruitmentOpen 사용 */
function isJulyBasicRecruitmentOpen() {
    return isBasicCourseRecruitmentOpen();
}

function getPaidApplyCategoryOptions() {
    if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.getPaidCategoryOptions === 'function') {
        return window.ERProgramCatalog.getPaidCategoryOptions();
    }
    return [
        '테스트 결과지 해석상담 ($50)',
        '유형(Typing) 상담 ($100)',
        '개별 코칭 1회 ($80)',
        '우리자녀 기질상담 문의',
        '회복 코칭 4회 ($300)',
        '회복 코칭 8회 ($480)',
        '부부 코칭 1회 ($220)'
    ];
}

function hydrateLatestTestResult() {
    if (state.latestTestResult) return;
    try {
        const raw = sessionStorage.getItem('er_latest_test_result');
        if (raw) state.latestTestResult = JSON.parse(raw);
    } catch (_err) {
        // ignore parse failures
    }
}

function hydrateChildTypeTestResult() {
    try {
        const raw = sessionStorage.getItem('er_child_type_result');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed?.source === 'child_type_test' ? parsed : null;
    } catch (_err) {
        return null;
    }
}

function formatChildTypeTestSummary(summary) {
    if (!summary) return '';
    const top = Array.isArray(summary.topTypes)
        ? summary.topTypes.filter((t) => t !== summary.coreType).map((t) => `${t}번`).join(', ')
        : '';
    const parts = [
        `부모 관찰형 검사 결과: ${summary.finalLabel}`,
        `코어 ${summary.coreType}번${summary.coreTitle ? ` (${summary.coreTitle})` : ''}`,
        `날개 ${summary.wingLabel}`,
        `본능 ${summary.instinctSummary} (${summary.subtypeSummary})`,
        `점수 확신도 ${summary.confidenceLabel}`,
        `관찰 신뢰도 ${summary.reliabilityLabel}`,
    ];
    if (top) parts.push(`보조 후보 ${top}`);
    if (summary.selectedSituations?.length) {
        parts.push(`관찰 상황 ${summary.selectedSituations.length}건`);
    }
    return parts.join(', ');
}

function renderParentingWorkshopApply(submitSource) {
    // 일정·참가비 확정 전에는 관심·알림 등록만 받는다.
    return `
        <div class="parenting-apply-page min-h-screen bg-er-base px-4 pb-12 pt-6 md:px-6 md:py-10">
            <div class="mx-auto max-w-xl rounded-2xl border border-er-sand bg-white p-6 shadow-soft sm:p-8" data-apply-focus="parenting_workshop" data-workshop-status="waitlist">
                <p class="text-xs font-bold uppercase tracking-[0.16em] text-er-green">개인·가정</p>
                <h1 class="mt-3 text-2xl font-bold text-er-dark break-keep">4주 부모교육 워크숍 일정 알림</h1>
                <p class="mt-3 text-sm leading-relaxed text-er-body break-keep">
                    모집 일정과 참가비는 확정 후 안내합니다. 기본과정 수료 여부와 관계없이 참여할 수 있습니다. 관심 등록을 남겨 주시면 일정이 정해질 때 연락드립니다.
                </p>
                <form id="apply-form" class="mt-6 space-y-4" data-submit-source="${escapeApplyAttribute(submitSource)}" data-apply-focus="parenting_workshop" onsubmit="handleApplyFormSubmit(event)">
                    <input type="hidden" name="category" value="4주 부모교육 워크숍 일정 알림">
                    <div>
                        <label for="apply-name" class="mb-2 block text-sm font-bold text-gray-700">이름</label>
                        <input type="text" name="name" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="성함" id="apply-name">
                    </div>
                    <div>
                        <label for="apply-contact" class="mb-2 block text-sm font-bold text-gray-700">연락처</label>
                        <input type="text" name="contact" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="이메일 또는 전화번호" id="apply-contact">
                    </div>
                    <div>
                        <label for="apply-message" class="mb-2 block text-sm font-bold text-gray-700">남기고 싶은 말 <span class="font-normal text-gray-400">(선택)</span></label>
                        <textarea name="message" rows="3" class="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="관심 이유나 희망 시간대를 적어 주세요." id="apply-message"></textarea>
                    </div>
                    <div class="rounded-lg border border-gray-200 bg-gray-50 p-4">
                        ${renderApplyPrivacyNotice()}
                        <p class="mb-1 mt-3 text-xs font-bold text-gray-600">보안 확인</p>
                        <p class="mb-2 text-[11px] text-gray-500 break-keep">스팸 방지를 위해 확인을 완료한 뒤 버튼을 눌러 주세요.</p>
                        <p id="apply-turnstile-status" class="mb-2 hidden text-xs text-gray-500 break-keep" role="status" aria-live="polite"></p>
                        <div id="apply-turnstile-widget" class="min-h-[70px] w-full"></div>
                        <button type="button" id="apply-turnstile-retry" class="mt-2 hidden w-full rounded-lg border border-er-accent/40 py-2 text-xs font-bold text-er-dark hover:bg-er-accentLight/30" onclick="initApplyTurnstile()">
                            보안 확인 다시 불러오기
                        </button>
                        <input type="hidden" name="turnstile_token" value="" id="apply-turnstile-token">
                    </div>
                    <p id="apply-submit-status" class="hidden rounded-lg px-4 py-3 text-sm break-keep" role="status" aria-live="polite"></p>
                    <button id="apply-submit-btn" type="submit" data-default-label="일정 알림 남기기" data-loading-label="접수 중..." class="w-full rounded-lg bg-er-dark py-4 font-bold text-white shadow-md transition-colors hover:bg-gray-800">
                        일정 알림 남기기
                    </button>
                </form>
                <div class="mt-6 flex flex-col gap-3 border-t border-er-sand pt-5 sm:flex-row sm:flex-wrap">
                    <button type="button" onclick="renderSection('apply', { track: 'paid', focus: 'parenting', apply_source: 'workshop_waitlist' })" class="inline-flex min-h-11 items-center justify-center rounded-full border border-er-sand px-5 text-sm font-bold text-er-dark hover:bg-er-base">우리자녀 기질상담 신청</button>
                    <a href="/parenting-workshop" class="inline-flex min-h-11 items-center justify-center rounded-full border border-er-sand px-5 text-sm font-bold text-er-dark hover:bg-er-base">4주 과정 안내</a>
                    <a href="/parenting-seminar" class="inline-flex min-h-11 items-center justify-center rounded-full border border-er-sand px-5 text-sm font-bold text-er-dark hover:bg-er-base">교회·기관 부모교육 세미나</a>
                </div>
            </div>
        </div>
    `;
}

const organizationPrograms = {
    parenting_seminar: ['부모교육 세미나', '부모교육 세미나 개최 문의'],
    couple_seminar: ['부부 세미나', '부부 세미나 개최 문의'],
    teamwork_seminar: ['사역팀 팀워크 세미나', '사역팀 팀워크 세미나 개최 문의'],
    organization_education: ['에니어그램 맞춤 교육', '교회·기관 에니어그램 교육 문의'],
    church: ['교회·기관 프로그램', '교회·기관 프로그램 문의'],
    church_debrief: ['교회 리더 디브리핑', '교회 리더 디브리핑 문의'],
    organization_other: ['기타 기독교기관 프로그램', '기독교 기관 프로그램 문의']
};

function isOrganizationProgramFocus(focus) {
    return Object.hasOwn(organizationPrograms, focus);
}

function applicationSwitch(isOrganization) {
    return isOrganization
        ? `<div class="journey-switch">나와 가족을 위한 상담을 찾으시나요? <a href="/#apply?track=paid">개인·가정 상담 신청 →</a></div>`
        : `<div class="journey-switch">교회나 기관에서 강사를 초청하시나요? <a href="/#apply?track=org">기관 세미나 개최 문의 →</a></div>`;
}

function changeCounselingSelection(select) {
    const form = select.form;
    const option = select.selectedOptions[0];
    if (!option) return;
    const message = form.elements.message;
    // Never overwrite a visitor's edits when switching services.
    if (message.value === message.defaultValue) {
        message.value = message.defaultValue = option.dataset.message || '';
    }
    const focus = normalizeApplyFocus(option.dataset.service);
    form.dataset.applyFocus = focus;
    form.dataset.submitSource = buildApplySubmitSource('paid', focus, form.dataset.attribution);
    document.getElementById('counseling-title').textContent = '개인·가정 상담 신청';
    document.getElementById('counseling-description').textContent = option.dataset.description || '본인이나 가족을 위한 상담을 선택해 주세요.';
    document.getElementById('counseling-intro')?.remove();
}

function renderOrganizationProgramApply(submitSource, focus, attribution = '') {
    return `
        <div class="parenting-apply-page min-h-screen bg-er-base pb-12">
            <section class="er-hero er-hero--org er-hero--compact">
                <div class="er-hero-inner">
                    <span class="er-kicker">Seminars</span>
                    <h1>교회·기관 세미나 개최 문의</h1>
                    <p>교회·선교단체·기독교기관의 요청으로 진행합니다. 강사를 초청할 기관 담당자가 작성해 주세요.</p>
                </div>
            </section>
            ${applicationSwitch(true)}
            <div class="mx-auto max-w-2xl px-4 mt-8">
                <section class="rounded-lg border border-er-accentLight bg-white p-5 shadow-soft sm:p-7">
                    <h2 class="text-lg font-bold text-er-dark">교회·기관 개최 문의 정보</h2>
                    <p class="mb-6 mt-2 text-sm leading-relaxed text-er-primary break-keep">
                        담당자 정보를 남겨 주시면 대상·일정·형식을 함께 조율합니다. 기업 팀 교육은 <a href="https://business.er-coaching.com/contact" class="font-bold text-er-green underline">ER Business</a>에서 문의할 수 있습니다.
                    </p>

                    <form id="apply-form" class="space-y-5" data-attribution="${escapeApplyAttribute(attribution)}" data-submit-source="${escapeApplyAttribute(submitSource)}" data-apply-focus="${focus}" onsubmit="handleApplyFormSubmit(event)">
                        <div>
                            <label for="apply-category" class="mb-2 block text-sm font-bold text-gray-700">희망 주제</label>
                            <select id="apply-category" name="category" required onchange="document.getElementById('seminar-cost').hidden = !(this.selectedOptions[0].dataset.focus || '').endsWith('_seminar')" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                ${!focus ? '<option value="" selected disabled>개최 주제를 선택해 주세요</option>' : ''}
                                ${Object.entries(organizationPrograms).map(([key, [label, category]]) => `
                                    <option value="${category}" data-focus="${key}" ${key === focus ? 'selected' : ''}>${label}</option>
                                `).join('')}
                            </select>
                            <p id="seminar-cost" ${!focus || focus.endsWith('_seminar') ? '' : 'hidden'} class="mt-3 text-sm leading-relaxed text-er-body break-keep">
                                세미나 기관당 2시간 $450 · 4시간 $850<br>대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담
                            </p>
                        </div>

                        <div>
                            <label for="apply-name" class="mb-2 block text-sm font-bold text-gray-700">담당자 이름</label>
                            <input type="text" name="name" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="담당자 성함" id="apply-name">
                        </div>

                        <div>
                            <label for="apply-org" class="mb-2 block text-sm font-bold text-gray-700">교회·기관명</label>
                            <input type="text" name="organization" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: ○○교회 / ○○선교단체" id="apply-org">
                        </div>

                        <div>
                            <label for="apply-contact" class="mb-2 block text-sm font-bold text-gray-700">담당자 연락처</label>
                            <input type="text" name="contact" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="전화번호 또는 이메일" id="apply-contact">
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="apply-role" class="mb-2 block text-sm font-bold text-gray-700">역할·직분 <span class="font-normal text-gray-400">(선택)</span></label>
                                <input type="text" name="role" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: 교육목사, 사역팀장" id="apply-role">
                            </div>
                            <div>
                                <label for="apply-preferred-time" class="mb-2 block text-sm font-bold text-gray-700">희망 일정·예상 인원 <span class="font-normal text-gray-400">(선택)</span></label>
                                <input type="text" name="preferred_time" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: 3월 / 약 40명" id="apply-preferred-time">
                            </div>
                        </div>

                        <div>
                            <label for="apply-message" class="mb-2 block text-sm font-bold text-gray-700">요청 내용 <span class="font-normal text-gray-400">(선택)</span></label>
                            <textarea name="message" rows="3" class="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="참여 대상, 희망 지역 또는 온라인 여부, 기대하는 방향을 남겨 주세요." id="apply-message"></textarea>
                        </div>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 p-4">
                            ${renderApplyPrivacyNotice()}
                            <p class="mb-1 mt-3 text-xs font-bold text-gray-600">보안 확인</p>
                            <p class="mb-2 text-[11px] text-gray-500 break-keep">스팸 방지를 위해 확인을 완료한 뒤 문의 버튼을 눌러 주세요.</p>
                            <p id="apply-turnstile-status" class="mb-2 hidden text-xs text-gray-500 break-keep" role="status" aria-live="polite"></p>
                            <div id="apply-turnstile-widget" class="min-h-[70px] w-full"></div>
                            <button type="button" id="apply-turnstile-retry" class="mt-2 hidden w-full rounded-lg border border-er-accent/40 py-2 text-xs font-bold text-er-dark hover:bg-er-accentLight/30" onclick="initApplyTurnstile()">
                                보안 확인 다시 불러오기
                            </button>
                            <input type="hidden" name="turnstile_token" value="" id="apply-turnstile-token">
                        </div>

                        <p id="apply-submit-status" class="hidden rounded-lg px-4 py-3 text-sm break-keep" role="status" aria-live="polite"></p>
                        <button id="apply-submit-btn" type="submit" data-default-label="개최 문의 보내기" data-loading-label="접수 중..." class="w-full rounded-lg bg-er-dark py-4 font-bold text-white shadow-md transition-colors hover:bg-gray-800">
                            개최 문의 보내기
                        </button>
                    </form>

                    <p class="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-er-primary">
                        문의
                        <a href="mailto:restoration.son@gmail.com" class="ml-2 font-bold underline">Email</a>
                        <span class="mx-2 text-er-muted">|</span>
                        ${renderInstagramInquiryLine('parenting')}
                    </p>
                </section>
            </div>
        </div>
    `;
}

function updateMinistryEstimate(form) {
    const fields = form.elements;
    const requested = fields.is_full_time_ministry.checked;
    const summary = form.querySelector('#ministry-estimate');
    summary.hidden = !requested;
    form.querySelector('#basic-transfer-guide').hidden = requested;
    if (!requested) return;

    const cohort = getBasicCourseCohortsForApply().find(c => c.key === fields.cohort_key.value);
    const early = cohort?.earlyBirdEnd && Date.now() <= Date.parse(cohort.earlyBirdEnd);
    const discount = fields.is_couple_application.checked ? '부부 동반 10% 할인' : early ? '얼리버드 10% 할인' : '';
    const region = fields.payment_region.value;
    const amount = (kr, us) => region === 'KR' ? kr : region === 'OVERSEAS' ? us : kr + ' / ' + us;
    const regular = amount('₩450,000', '$330');
    summary.querySelector('[data-regular]').textContent = regular;
    summary.querySelector('[data-approved]').textContent = amount('₩225,000', '$165');
    summary.querySelector('[data-declined]').textContent = discount ? amount('₩405,000', '$297') : regular;
    summary.querySelector('[data-discount]').textContent = discount || '정가 적용';
}

function renderBasicCourseApply(submitSource, focus) {
    const cohorts = getBasicCourseCohortsForApply();
    const openCohorts = cohorts.filter((cohort) => cohort.open);
    // catalog가 로드된 뒤에만 '전부 마감' 화면을 쓴다. (미로드 시 빈 배열이면 폼을 유지)
    if (cohorts.length > 0 && openCohorts.length === 0) {
        return renderBasicCourseClosed();
    }
    const selected = resolveBasicCourseCohortForApply(focus) || openCohorts[0] || cohorts[0] || null;
    const selectedKey = selected?.key || '';
    const posterEyebrow = selected?.eyebrow || 'Year-round · 3 cohorts';
    const posterLead = selected
        ? `${selected.startShortKo} · 온라인 Zoom · 정원 8명`
        : '봄 · 여름 · 가을 · 온라인 Zoom · 정원 8명';
    const earlyBirdCohort = cohorts.find((cohort) => cohort.open && cohort.earlyBirdEnd && Date.now() <= Date.parse(cohort.earlyBirdEnd));
    const deadlines = openCohorts.filter(c => c.deadlineKo).map(c => c.labelKo + ' ' + c.deadlineKo);
    const earlyBirdNote = earlyBirdCohort
        ? `<li>${escapeApplyAttribute(earlyBirdCohort.labelKo)} 얼리버드 · ${escapeApplyAttribute(earlyBirdCohort.earlyBirdEndKo)} 오후 11시 59분까지(미국 태평양 시간) 10% 할인 · 1인 ₩405,000 / $297</li>`
        : '';
    const periodLabel = selected
        ? `${selected.startKo} 개강 · 8주`
        : '연 3회 · 각 8주';
    const cohortOptions = openCohorts.length
        ? openCohorts
        : [
            { key: 'enneagram_basic_2027_02', labelKo: '2027 봄반', startShortKo: '2월 둘째 주 개강' },
            { key: 'enneagram_basic_2027_06', labelKo: '2027 여름반', startShortKo: '6월 개강' },
            { key: 'enneagram_basic_2027_10', labelKo: '2027 가을반', startShortKo: '10월 개강' }
        ];
    const cohortSelectHtml = cohortOptions.map((cohort) => `
                                <option value="${escapeApplyAttribute(cohort.key)}" ${cohort.key === selectedKey ? 'selected' : ''}>${escapeApplyAttribute(cohort.labelKo)} · ${escapeApplyAttribute(cohort.startShortKo)}</option>
                            `).join('');

    return `
        <div class="course-apply-page min-h-screen bg-er-base px-4 pb-12 pt-6 md:px-6 md:py-10">
            <div class="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[minmax(300px,0.92fr)_minmax(430px,1fr)] lg:items-start">
                <section class="overflow-hidden rounded-lg border border-er-accentLight bg-white shadow-soft">
                    <div class="grid gap-0 md:grid-cols-[0.78fr_1fr] lg:grid-cols-1">
                        <div class="course-apply-poster-wrap flex min-h-48 flex-col items-center justify-center bg-er-greenDeep px-8 py-10 text-center text-white sm:min-h-60 lg:min-h-[28rem]">
                            <span class="text-[11px] font-bold uppercase tracking-[0.28em] text-er-greenTint">${posterEyebrow}</span>
                            <p class="mt-4 font-display text-3xl font-extrabold leading-tight break-keep">성경적 에니어그램<br>8주 기본과정</p>
                            <p class="mt-4 text-sm text-white/80 break-keep">${posterLead}</p>
                            <a class="mt-3 text-sm text-white underline" href="/enneagram-certification/" target="_blank" rel="noopener">ER에니어그램전문가 2급 자격증 과정 · 검정 별도 ↗</a>
                        </div>
                        <div class="p-5 sm:p-6">
                            <h1 class="text-[1.65rem] font-bold leading-tight text-er-dark sm:text-3xl break-keep" style="text-wrap: balance">성경적 에니어그램 8주 기본과정</h1>
                            <p class="mt-2 text-base font-semibold leading-relaxed text-er-primary break-keep">
                                관계 속에서 드러나는 나를 이해하는 시간
                            </p>
                            <p class="mt-4 text-sm leading-relaxed text-gray-600 break-keep">
                                내 안의 패턴을 이해하고, 하나님 안에서 본래의 나로 회복되는 여정을 시작합니다. 매년 봄·여름·가을 세 번 개강합니다.
                            </p>
                            <div class="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-er-accentLight pt-4 text-sm text-er-dark">
                                <p><span class="block text-[11px] text-er-muted">기간</span>${periodLabel}</p>
                                <p><span class="block text-[11px] text-er-muted">방식</span>온라인 Zoom</p>
                                <p><span class="block text-[11px] text-er-muted">구성</span>교재 + 강의 + 1:1 멘토링 총 5회</p>
                                <p><span class="block text-[11px] text-er-muted">정원</span>8명</p>
                                <p class="col-span-2"><span class="block text-[11px] text-er-muted">정가</span>한국 계좌이체 ₩450,000 · 미국 Zelle·Venmo $330</p>
                                <p class="col-span-2"><span class="block text-[11px] text-er-muted">요일·시간</span>참여자 희망 시간대를 모아 조율합니다</p>
                            </div>
                            <a href="/basic-course.html" class="mt-4 inline-block text-sm font-bold text-er-green underline underline-offset-2 hover:text-er-greenDark">과정 상세 안내 보기 →</a>
                        </div>
                    </div>
                </section>

                <section class="rounded-lg border border-er-accentLight bg-white p-5 shadow-soft sm:p-7">
                    <h2 class="text-lg font-bold text-er-dark">기본과정 신청 정보</h2>
                    <p class="mb-6 mt-2 text-sm leading-relaxed text-er-primary break-keep">
                        희망 기수를 선택한 뒤 신청해 주세요. 일반 신청은 접수와 결제 안내를 한 통의 메일로 보내드립니다. 한국은 원화, 해외는 USD 기준이며, 장학금을 신청하신 분은 심사 결과와 최종 금액을 안내받은 뒤 납부해 주세요.
                    </p>

                    <form id="apply-form" class="space-y-5" data-submit-source="${escapeApplyAttribute(submitSource)}" data-apply-focus="enneagram_basic" onsubmit="handleApplyFormSubmit(event)" onchange="updateMinistryEstimate(this)">
                        <input type="hidden" name="category" value="성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)">

                        <div>
                            <label for="apply-cohort" class="mb-2 block text-sm font-bold text-gray-700">희망 기수</label>
                            <select id="apply-cohort" name="cohort_key" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent">
                                ${cohortSelectHtml}
                            </select>
                            <p class="mt-2 text-xs text-gray-500 break-keep">연 3회(2월 둘째 주 · 6월 · 10월) 개강합니다. 정원은 기수별 8명입니다.</p>
                        </div>

                        <div>
                            <label for="apply-name" class="mb-2 block text-sm font-bold text-gray-700">수강자 이름</label>
                            <input type="text" name="name" required autocomplete="name" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="실제로 수강하실 분의 성함" id="apply-name">
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="apply-contact" class="mb-2 block text-sm font-bold text-gray-700">수강자 이메일</label>
                                <input type="email" name="contact" required autocomplete="email" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="자동 안내를 받을 이메일" id="apply-contact">
                            </div>
                            <div>
                                <label for="apply-phone" class="mb-2 block text-sm font-bold text-gray-700">수강자 전화번호</label>
                                <p class="mb-2 text-xs text-gray-500 break-keep">(연락 및 현금영수증 발급 용도)</p>
                                <input type="tel" name="phone" required autocomplete="tel" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: 010-1234-5678" id="apply-phone">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="apply-kakao-id" class="mb-2 block text-sm font-bold text-gray-700">카카오톡 ID <span class="font-normal text-gray-400">(선택)</span></label>
                                <input type="text" name="kakao_id" autocomplete="off" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="카카오톡 ID를 적어주세요" id="apply-kakao-id">
                            </div>
                            <div>
                                <label for="apply-country" class="mb-2 block text-sm font-bold text-gray-700">거주 국가 <span class="font-normal text-gray-400">(선택)</span></label>
                                <input type="text" name="country" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: USA, Korea" id="apply-country">
                            </div>
                        </div>

                        <div>
                            <label for="apply-preferred-time" class="mb-2 block text-sm font-bold text-gray-700">희망 요일·시간대</label>
                            <input type="text" name="preferred_time" required class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: 목요일 저녁 / Dallas PM" id="apply-preferred-time">
                        </div>

                        <div class="rounded-lg border border-amber-200 bg-amber-50 p-4">
                            <p class="text-sm font-bold text-gray-700">정가 ₩450,000 / $330</p>
                            <ul class="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-gray-600 break-keep">
                                ${earlyBirdNote}
                                <li>부부 동반 10% 할인 · 1인 ₩405,000 / $297 · 두 분 합계 ₩810,000 / $594</li>
                                ${deadlines.length ? `<li>부부 신청 마감 · ${escapeApplyAttribute(deadlines.join(' · '))} (각 미국 태평양 시간 오후 11시 59분)</li>` : ''}
                                <li>할인은 중복 적용되지 않고, 얼리버드와 부부 할인 중 하나만 적용됩니다.</li>
                            </ul>

                            <label class="mt-4 flex cursor-pointer items-start gap-3">
                                <input type="checkbox" name="is_couple_application" value="yes" aria-controls="basic-course-couple-details" aria-expanded="false" onchange="toggleApplyDetails(this, 'basic-course-couple-details')" class="mt-0.5 h-4 w-4 shrink-0 accent-er-green">
                                <span>
                                    <span class="block text-sm font-bold text-gray-700 break-keep">부부가 함께 신청합니다</span>
                                    <span class="mt-1 block text-xs leading-relaxed text-gray-500 break-keep">배우자도 같은 기수에 각자 신청서를 제출해 주세요. 두 분 모두 10% 할인이 적용됩니다.</span>
                                </span>
                            </label>
                            <div id="basic-course-couple-details" class="mt-4 hidden" aria-hidden="true">
                                <label for="apply-spouse-name" class="mb-2 block text-sm font-bold text-gray-700">배우자 이름</label>
                                <input type="text" name="spouse_name" disabled data-required-when-visible class="w-full rounded-lg border border-amber-200 bg-white px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="함께 신청하는 배우자의 성함" id="apply-spouse-name">
                            </div>

                        </div>

                        <div class="rounded-lg border border-er-accentLight bg-er-base/60 p-4">
                            <label class="flex cursor-pointer items-start gap-3">
                                <input type="checkbox" name="is_full_time_ministry" value="yes" aria-controls="basic-course-ministry-details" aria-expanded="false" onchange="toggleApplyDetails(this, 'basic-course-ministry-details')" class="mt-0.5 h-4 w-4 shrink-0 accent-er-green">
                                <span>
                                    <span class="block text-sm font-bold text-gray-700 break-keep">풀타임 사역자(또는 배우자)로서 반액 장학을 신청합니다</span>
                                    <span class="mt-1 block text-xs leading-relaxed text-gray-500 break-keep">목회자·선교사·선교단체 간사와 배우자가 신청할 수 있습니다. 검토 후 승인되면 본인 부담금은 ₩225,000 / $165입니다.</span>
                                </span>
                            </label>
                            <div id="basic-course-ministry-details" class="mt-4 hidden" aria-hidden="true">
                                <label for="ministry-person" class="mb-2 block text-sm font-bold text-gray-700">누가 풀타임으로 사역하시나요?</label>
                                <select name="ministry_person" id="ministry-person" disabled data-required-when-visible class="w-full rounded-lg border bg-white px-4 py-3">
                                    <option value="">선택해 주세요</option>
                                    <option value="self">수강자 본인</option>
                                    <option value="spouse">수강자의 배우자</option>
                                </select>
                                <label for="ministry-org" class="mt-4 mb-2 block text-sm font-bold text-gray-700">사역 중인 교회·선교단체 또는 사역지</label>
                                <input name="ministry_org" id="ministry-org" type="text" maxlength="100" disabled data-required-when-visible class="w-full rounded-lg border bg-white px-4 py-3">
                                <label for="apply-ministry-context" class="mt-4 mb-2 block text-sm font-bold text-gray-700">풀타임 사역 내용을 소개해 주세요</label>
                                <p id="ministry-help" class="mb-2 text-sm leading-relaxed text-er-primary break-keep">본인 또는 배우자의 직분과 맡은 사역, 한 주 동안 어떤 일정으로 전임 사역을 하시는지 적어 주세요. 다른 분의 이름이나 연락처는 적지 않으셔도 됩니다.</p>
                                <textarea name="ministry_context" rows="4" maxlength="700" disabled data-required-when-visible aria-describedby="ministry-help" class="w-full resize-none rounded-lg border bg-white px-4 py-3" placeholder="예) 배우자가 전임 교육목사로 주 5일 청소년부 예배와 교사 훈련, 가정 심방을 담당합니다." id="apply-ministry-context"></textarea>
                            </div>
                        </div>

                        <div class="rounded-lg border border-er-accentLight bg-er-base/60 p-4">
                            <label class="flex cursor-pointer items-start gap-3">
                                <input type="checkbox" name="is_proxy_application" value="yes" aria-controls="basic-course-proxy-details" aria-expanded="false" onchange="toggleApplyDetails(this, 'basic-course-proxy-details')" class="mt-0.5 h-4 w-4 shrink-0 accent-er-green">
                                <span>
                                    <span class="block text-sm font-bold text-er-dark break-keep">다른 사람이나 가정을 위해 대신 신청하고 비용을 납부합니다</span>
                                    <span class="mt-1 block text-xs leading-relaxed text-er-primary break-keep">위에는 실제 수강자의 정보를, 아래에는 대리 신청자와 결제자 정보를 적어주세요.</span>
                                </span>
                            </label>
                            <div id="basic-course-proxy-details" class="mt-4 hidden" aria-hidden="true">
                                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label for="apply-proxy-name" class="mb-2 block text-sm font-bold text-gray-700">대리 신청자 이름</label>
                                        <input type="text" name="proxy_name" disabled data-required-when-visible autocomplete="name" class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="신청서를 작성하시는 분" id="apply-proxy-name">
                                    </div>
                                    <div>
                                        <label for="apply-proxy-relationship" class="mb-2 block text-sm font-bold text-gray-700">수강자와의 관계</label>
                                        <input type="text" name="proxy_relationship" disabled data-required-when-visible class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="예: 부모, 배우자, 후원자" id="apply-proxy-relationship">
                                    </div>
                                    <div>
                                        <label for="apply-proxy-contact" class="mb-2 block text-sm font-bold text-gray-700">대리 신청자 연락처</label>
                                        <input type="text" name="proxy_contact" disabled data-required-when-visible class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="이메일 또는 전화번호" id="apply-proxy-contact">
                                    </div>
                                    <div>
                                        <label for="apply-payer-name" class="mb-2 block text-sm font-bold text-gray-700">결제자·입금자명</label>
                                        <input type="text" name="payer_name" disabled data-required-when-visible class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="결제 확인에 사용할 이름" id="apply-payer-name">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="rounded-lg border border-er-accentLight bg-er-base/60 p-4">
                            <p class="text-sm font-bold text-er-dark">결제 정보</p>
                            <section id="ministry-estimate" hidden aria-live="polite" class="mt-4 rounded-lg bg-white p-4 text-sm leading-relaxed text-er-dark">
                                <h3 class="font-bold">사역자 반액 장학 · 1인 예상 수강료</h3>
                                <dl class="mt-3 space-y-2">
                                    <div class="flex justify-between gap-2"><dt>정가</dt><dd data-regular></dd></div>
                                    <div class="flex justify-between gap-2 text-er-green"><dt>승인 시</dt><dd data-approved></dd></div>
                                    <div class="flex justify-between gap-2"><dt>미승인 시</dt><dd data-declined></dd></div>
                                </dl>
                                <p class="mt-1 text-xs text-er-muted">미승인 시 <span data-discount></span> · 접수 시점 기준</p>
                                <p class="mt-3 break-keep">지금은 결제수단만 선택해 주세요. 심사 결과와 최종 금액을 이메일로 받으신 후 납부해 주세요.</p>
                            </section>
                            <p id="basic-transfer-guide" class="mt-1 text-xs leading-relaxed text-er-primary break-keep">한국은 카카오뱅크 3333-37-8817302 계좌이체, 미국은 Zelle 또는 Venmo로 안내드립니다.</p>
                            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label for="apply-payment-region" class="mb-2 block text-sm font-bold text-gray-700">결제 지역</label>
                                    <select name="payment_region" required class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-700 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" id="apply-payment-region">
                                        <option value="" disabled selected>선택해 주세요</option>
                                        <option value="KR">한국 · 원화(KRW)</option>
                                        <option value="OVERSEAS">미국 · 달러(USD)</option>
                                    </select>
                                </div>
                                <div>
                                    <label for="apply-payment-preference" class="mb-2 block text-sm font-bold text-gray-700">희망 결제수단</label>
                                    <select name="payment_preference" required class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-700 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" id="apply-payment-preference">
                                        <option value="" disabled selected>선택해 주세요</option>
                                        <option value="kr_bank">한국 원화 계좌이체</option>
                                        <option value="zelle">미국 Zelle</option>
                                        <option value="venmo">미국 Venmo</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mt-4">
                                <label for="apply-installment-preference" class="mb-2 block text-sm font-bold text-gray-700">납부 방식 <span class="font-normal text-gray-400">(선택)</span></label>
                                <select name="installment_preference" class="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-700 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" id="apply-installment-preference">
                                    <option value="full">일시불</option>
                                    <option value="split_consult">2회 분납 상담 요청</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label for="apply-enneagram-experience" class="mb-2 block text-sm font-bold text-gray-700">에니어그램을 어느 정도 접해보셨나요?</label>
                            <div class="relative">
                                <select name="enneagram_experience" required class="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-gray-700 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" id="apply-enneagram-experience">
                                    <option value="" disabled selected>선택해 주세요</option>
                                    <option>처음 접합니다</option>
                                    <option>책이나 글을 읽어본 적이 있습니다</option>
                                    <option>강의를 들어본 적이 있습니다</option>
                                    <option>코칭 또는 타이핑을 받아본 적이 있습니다</option>
                                    <option>어느 정도 공부해본 경험이 있습니다</option>
                                </select>
                                <div class="pointer-events-none absolute right-4 top-3.5 text-gray-400"><i class="fas fa-chevron-down"></i></div>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label for="apply-referral-source" class="mb-2 block text-sm font-bold text-gray-700">어디서 알게 되셨나요?</label>
                                <div class="relative">
                                    <select name="referral_source" required class="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-gray-700 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" id="apply-referral-source">
                                        <option value="" disabled selected>선택해 주세요</option>
                                        <option>인스타그램</option>
                                        <option>유튜브·영상</option>
                                        <option>웹사이트·검색</option>
                                        <option>지인 소개</option>
                                        <option>교회·사역자 소개</option>
                                        <option>ER 강의·세미나·워크샵</option>
                                        <option>기타</option>
                                    </select>
                                    <div class="pointer-events-none absolute right-4 top-3.5 text-gray-400"><i class="fas fa-chevron-down"></i></div>
                                </div>
                            </div>
                            <div>
                                <label for="apply-referral-name" class="mb-2 block text-sm font-bold text-gray-700">소개해 주신 분 <span class="font-normal text-gray-400">(선택)</span></label>
                                <input type="text" name="referral_name" class="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="지인·사역자 소개인 경우" id="apply-referral-name">
                            </div>
                        </div>

                        <div>
                            <label for="apply-message" class="mb-2 block text-sm font-bold text-gray-700">전하고 싶은 내용 <span class="font-normal text-gray-400">(선택)</span></label>
                            <textarea name="message" rows="3" class="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-er-accent" placeholder="신청 동기나 궁금한 점을 편하게 적어주세요." id="apply-message"></textarea>
                        </div>

                        <label class="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 cursor-pointer">
                            <input type="checkbox" name="covenant_agree" required class="mt-0.5 h-4 w-4 shrink-0 accent-er-green">
                            <span class="text-xs leading-relaxed text-gray-600 break-keep">수업과 멘토링에서 나눈 개인 이야기를 외부에 공유하지 않으며, 서로 존중하는 안전한 공동체를 만드는 데 협력하고, 강의와 멘토링에 성실히 참여하겠습니다.</span>
                        </label>

                        <div class="rounded-lg border border-gray-200 bg-gray-50 p-4">
                            ${renderApplyPrivacyNotice()}
                            <p class="mb-1 mt-3 text-xs font-bold text-gray-600">보안 확인</p>
                            <p class="mb-2 text-[11px] text-gray-500 break-keep">스팸 방지를 위해 확인을 완료한 뒤 신청 버튼을 눌러 주세요.</p>
                            <p id="apply-turnstile-status" class="mb-2 hidden text-xs text-gray-500 break-keep" role="status" aria-live="polite"></p>
                            <div id="apply-turnstile-widget" class="min-h-[70px] w-full"></div>
                            <button type="button" id="apply-turnstile-retry" class="mt-2 hidden w-full rounded-lg border border-er-accent/40 py-2 text-xs font-bold text-er-dark hover:bg-er-accentLight/30" onclick="initApplyTurnstile()">
                                보안 확인 다시 불러오기
                            </button>
                            <input type="hidden" name="turnstile_token" value="" id="apply-turnstile-token">
                        </div>

                        <p id="apply-submit-status" class="hidden rounded-lg px-4 py-3 text-sm break-keep" role="status" aria-live="polite"></p>
                        <button id="apply-submit-btn" type="submit" data-default-label="성경적 에니어그램 8주 기본과정 신청하기" data-loading-label="접수 중..." class="w-full rounded-lg bg-er-dark py-4 font-bold text-white shadow-md transition-colors hover:bg-gray-800">
                            성경적 에니어그램 8주 기본과정 신청하기
                        </button>
                    </form>

                    <p class="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-er-primary">
                        신청 전 문의
                        <a href="mailto:json@er-coaching.com" class="ml-2 font-bold underline">Email</a>
                        <span class="mx-2 text-er-muted">|</span>
                        ${renderInstagramInquiryLine('both')}
                    </p>
                </section>
            </div>
        </div>
    `;
}

/** @deprecated 호환용 — renderBasicCourseApply 사용 */
function renderJulyBasicCourseApply(submitSource, focus) {
    return renderBasicCourseApply(submitSource, focus);
}

function renderBasicCourseClosed() {
    return `
        <div class="course-apply-page min-h-screen bg-er-base px-4 pb-12 pt-6 md:px-6 md:py-10">
            <div class="mx-auto max-w-xl">
                <section class="overflow-hidden rounded-lg border border-er-accentLight bg-white p-6 shadow-soft sm:p-8 text-center">
                    <span class="inline-flex rounded-full bg-er-greenTint px-3 py-1 text-[11px] font-bold text-er-green ring-1 ring-[#dce7cd]">모집 마감</span>
                    <h1 class="mt-4 text-[1.65rem] font-bold leading-tight text-er-dark sm:text-3xl break-keep">현재 모집 중인 기본과정 기수가 없습니다</h1>
                    <p class="mt-4 text-sm leading-relaxed text-er-primary break-keep">
                        기본과정은 매년 봄·여름·가을에 열립니다.<br>
                        과정 소개와 다음 개강 일정은 아래에서 확인하실 수 있습니다.
                    </p>
                    <div class="mt-8 grid gap-3">
                        <a href="/basic-course.html" class="w-full rounded-lg bg-er-dark py-3.5 text-sm font-bold text-white transition-colors hover:bg-gray-800">과정 안내 보기</a>
                        <button type="button" onclick="renderSection('home')" class="w-full rounded-lg border border-er-accentLight py-3.5 text-sm font-bold text-er-dark transition-colors hover:bg-er-accentLight/30">ER 홈으로</button>
                        <a href="mailto:json@er-coaching.com?subject=다음%20기본과정%20알림%20요청" class="w-full rounded-lg border border-er-accentLight py-3.5 text-sm font-bold text-er-dark transition-colors hover:bg-er-accentLight/30">다음 기수 알림 문의</a>
                    </div>
                </section>
            </div>
        </div>
    `;
}

/** @deprecated 호환용 — renderBasicCourseClosed 사용 */
function renderJulyBasicCourseClosed() {
    return renderBasicCourseClosed();
}

function renderApply(payload = null) {
    hydrateLatestTestResult();
    const fromTest = payload?.source === 'test';
    const fromChildTypeTest = payload?.apply_source === 'child_type_test';
    const childTypeResult = fromChildTypeTest ? hydrateChildTypeTestResult() : null;
    let focus = normalizeApplyFocus(payload?.focus);
    if (focus === 'ministry_team') focus = 'teamwork_seminar';
    if (focus === 'parents_workshop') focus = 'parenting_workshop';
    if (focus === 'team' || focus === 'business' || focus === 'business_team') {
        return renderBusinessHandoff('contact');
    }
    const focusConfig = {
        parenting: {
            track: 'paid',
            title: '우리자녀 기질상담 신청',
            desc: '부모와 아이의 기질 차이, 반복되는 충돌 장면, 집에서 바로 적용할 양육 언어를 함께 정리합니다.',
            bannerTitle: '우리자녀 기질상담 안내',
            bannerBody: '아이만 바꾸려 하기보다 부모와 아이의 기질 차이를 함께 읽고, 실제 집 안 대화 장면에 적용하는 방향으로 안내합니다.',
            category: '우리자녀 기질상담 문의',
            message: '우리자녀 기질상담을 신청합니다.'
        },
        enneagram_basic: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '연 3회(봄·여름·가을) · 정원 8명 · 온라인 기본과정 신청을 남겨 주세요.',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 신청합니다.'
        },
        enneagram_basic_july: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '연 3회(봄·여름·가을) · 정원 8명 · 온라인 기본과정 신청을 남겨 주세요.',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 신청합니다.'
        },
        enneagram_basic_october: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '연 3회(봄·여름·가을) · 정원 8명 · 온라인 기본과정 신청을 남겨 주세요.',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 신청합니다.'
        },
        enneagram_basic_spring: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '2027 봄반 · 2월 둘째 주 개강 · 정원 8명',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 봄반 신청합니다.'
        },
        enneagram_basic_summer: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '2027 여름반 · 6월 개강 · 정원 8명',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 여름반 신청합니다.'
        },
        enneagram_basic_autumn: {
            track: 'paid',
            title: '성경적 에니어그램 8주 기본과정 신청',
            desc: '2027 가을반 · 10월 개강 · 정원 8명',
            bannerTitle: '성경적 에니어그램 8주 기본과정',
            bannerBody: '9가지 유형의 핵심 동기와 패턴을 배우고, 관계와 회복의 관점으로 삶에 적용하는 온라인 과정입니다.',
            category: '성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)',
            message: '성경적 에니어그램 8주 기본과정 가을반 신청합니다.'
        },
        couple: {
            track: 'paid',
            title: '부부 코칭 상담',
            desc: '부부의 차이와 반복되는 갈등 패턴을 함께 정리하고 실제 대화 방식을 설계합니다. 상담 후 필요에 따라 단기·장기 코칭을 협의할 수 있습니다.',
            bannerTitle: '부부 관계 상담 안내',
            bannerBody: '서로의 다름을 문제로만 보지 않고, 반복되는 갈등 구조를 이해하고 대화 가능한 관계로 전환하는 방향을 함께 찾습니다.',
            category: '부부 코칭 1회 ($220)',
            message: '부부 관계 코칭을 원합니다.'
        },
        identity_session: {
            track: 'paid',
            title: '유형(Typing) 상담 신청',
            desc: '90분 심층 세션에서 사전 설문·인터뷰 기반 타이핑과 핵심 동기·방어 패턴을 함께 정리합니다.',
            bannerTitle: '테스트 후 추천 — Typing 상담',
            bannerBody: '약식 테스트 결과를 바탕으로, 인터뷰 기반 타이핑으로 코어·날개·하위유형을 함께 확인합니다.',
            category: '유형(Typing) 상담 ($100)',
            message: '유형(Typing) 상담 신청합니다.'
        },
        result_consult: {
            track: 'paid',
            title: '테스트 결과지 해석상담 신청',
            desc: '결과지를 함께 읽으며 핵심 유형, 하위유형, 날개, 신뢰도, 헷갈리는 유형을 1시간 동안 정리합니다. (1시간 $50)',
            bannerTitle: '내러티브 테스트 후 추천 — 결과지 해석상담',
            bannerBody: '결과지는 방향을 보여줍니다. 상담에서는 이 결과가 실제 삶의 반복 장면과 어떻게 연결되는지 함께 확인하고, 다음 적용 방향을 정리합니다. (1시간 $50)',
            category: '테스트 결과지 해석상담 ($50)',
            message: '테스트 결과지 해석상담 신청합니다.'
        },
        coaching_single: {
            track: 'paid',
            title: '개별 코칭 1회 신청',
            desc: '60분 실전 코칭으로 관계·감정의 막힌 지점을 실제 장면에 적용합니다.',
            bannerTitle: '개별 코칭 신청',
            bannerBody: '결과지에서 읽은 패턴을 일상 관계 장면에 바로 연결하는 1회 세션입니다.',
            category: '개별 코칭 1회 ($80)',
            message: '개별 코칭 1회 신청합니다.'
        },
        recovery_journey_4: {
            track: 'paid',
            title: '회복 코칭 프로그램 (4회) 신청',
            desc: '4회 집중 코스로 패턴 인식부터 실행 루틴까지 이어갑니다. 회당 $75 (단회 $80 대비 소폭 할인).',
            bannerTitle: '회복 코칭 4회',
            bannerBody: '짧은 기간에 집중적으로 회복 방향을 정착시키고 싶을 때 추천합니다.',
            category: '회복 코칭 4회 ($300)',
            message: '회복 코칭 4회 프로그램 신청합니다.'
        },
        recovery_journey_8: {
            track: 'paid',
            title: '회복 코칭 프로그램 (8회) 신청',
            desc: '8회 심화 코스로 감정·관계·실행 루틴까지 이어지는 지속적 변화를 돕습니다. 회당 $60.',
            bannerTitle: '회복 코칭 8회 — 가장 많이 선택',
            bannerBody: '단회 대비 가장 경제적이며, 회복이 습관으로 정착하기 좋은 프로그램입니다.',
            category: '회복 코칭 8회 ($480)',
            message: '회복 코칭 8회 프로그램 신청합니다.'
        }
    };

    const selectedFocus = focusConfig[focus] || null;
    // 아이 유형검사에서 넘어온 부모에게는 성인 테스트용 카피 대신 양육 문맥 카피를 노출(상품·가격·category 무변경).
    const childResultFocus = fromChildTypeTest ? {
        title: '아이 유형검사 결과 해석상담',
        desc: '아이 관찰 결과를 함께 읽으며 상위 후보, 본능 성향, 부모의 관찰 편향 가능성, 그리고 아이에게 맞는 양육 방향을 1시간 동안 정리합니다.',
        bannerTitle: '아이 검사 후 추천 — 결과 해석상담',
        bannerBody: '아이 유형검사는 방향을 보여줍니다. 해석상담에서는 점수와 상위 후보, 부모의 관찰 편향 가능성을 함께 검토하고 아이에게 맞는 양육 언어와 다음 적용을 정리합니다. (1시간 $50)'
    } : null;
    const requestedTrack = normalizeApplyTrack(payload?.track);
    const track = isOrganizationProgramFocus(focus) ? 'org' : selectedFocus?.track || requestedTrack;
    const isSupportTrack = track === 'support';
    if (isSupportTrack) return renderScholarshipInquiry(payload);
    const isMinistryTrack = track === 'ministry';
    const isParentingApplyContext = focus === 'parenting' || fromChildTypeTest;
    const applyAttribution = fromTest ? 'test' : (fromChildTypeTest ? 'child_type_test' : (payload?.apply_source || ''));
    const submitSource = buildApplySubmitSource(track, focus, applyAttribution);
    if (track === 'org') {
        const organizationFocus = isOrganizationProgramFocus(focus) ? focus : '';
        return renderOrganizationProgramApply(buildApplySubmitSource('org', organizationFocus, applyAttribution), organizationFocus, applyAttribution);
    }
    if (isParentingWorkshopFocus(focus)) {
        return renderParentingWorkshopApply(submitSource);
    }
    if (isJulyBasicCourseFocus(focus)) {
        if (!isJulyBasicRecruitmentOpen()) return renderJulyBasicCourseClosed();
        return renderJulyBasicCourseApply(submitSource, focus);
    }
    const testSummary = fromTest && state.latestTestResult
        ? `약식 테스트 결과: ${state.latestTestResult.finalLabel}, 코어 ${state.latestTestResult.coreType}번, 날개 ${state.latestTestResult.wingLabel}, 하위유형 ${state.latestTestResult.subtypeSummary}, 본능 ${state.latestTestResult.instinctSummary}`
        : (fromChildTypeTest && childTypeResult ? formatChildTypeTestSummary(childTypeResult) : '');

    const trackTitle = childResultFocus?.title || selectedFocus?.title || (
        isSupportTrack
            ? '후원·협력 문의'
            : isMinistryTrack
                ? '반액 장학 신청'
                : '개인·가정 상담 신청'
    );
    const trackDesc = childResultFocus?.desc || selectedFocus?.desc || (
        isSupportTrack
            ? '후원 및 협력 관련 문의를 남겨 주세요.'
            : isMinistryTrack
                ? '목회자·선교사·사역자·사모와 그 가족을 위한 반액 장학 신청입니다.'
                : '본인이나 가족을 위한 상담과 코칭을 신청하는 곳입니다.'
    );

    const categoryOptions = isSupportTrack
        ? ['후원 문의', '협력 파트너십 문의', '공동 프로그램 제안', '기타 협력 문의']
        : isMinistryTrack
            ? ['목회자 사역지원 신청', '선교사 사역지원 신청', '긴급 지원 요청', '기타 사역지원 문의']
            : getPaidApplyCategoryOptions();
    const serviceByCategory = new Map(Object.entries(focusConfig).map(([key, service]) => [service.category, { key, ...service }]));
    const allowServiceChange = !isMinistryTrack && !fromTest && !fromChildTypeTest;
    const selectedCategory = selectedFocus && categoryOptions.includes(selectedFocus.category)
        ? selectedFocus.category
        : (allowServiceChange ? '' : categoryOptions[0]);
    const seededMessage = (fromTest || fromChildTypeTest) && testSummary
        ? `${testSummary}\n${selectedFocus?.message || '유형(Typing) 상담 신청합니다.'}`
        : (selectedFocus?.message || '');
    const bannerTitle = childResultFocus?.bannerTitle || selectedFocus?.bannerTitle || (
        fromTest
            ? '테스트 후 추천 트랙'
            : isSupportTrack
                ? '후원·협력 전용 창구'
                : isMinistryTrack
                    ? '사역지원 신청 안내'
                    : ''
    );
    const bannerBody = childResultFocus?.bannerBody || selectedFocus?.bannerBody || (
        fromTest
            ? '약식 테스트 결과를 바탕으로 유형(Typing) 상담에서 현재 패턴과 회복 방향을 구체적으로 정리해 드립니다.'
            : isSupportTrack
                ? '후원 문의, 교회·선교단체 파트너십, 공동 프로그램 협력 요청을 이곳에 남겨주세요. 현재 후원은 개별 안내로 진행됩니다.'
                : isMinistryTrack
                    ? '반액 장학은 안내 후 적용됩니다.'
                    : ''
    );

    return `
        <div class="bg-er-base min-h-screen pb-12">
            <section class="er-hero er-hero--apply er-hero--compact">
                <div class="er-hero-inner">
                    <span class="er-kicker">Application</span>
                    <h1 id="counseling-title">${trackTitle}</h1>
                    <p id="counseling-description">${trackDesc}</p>
                </div>
            </section>
            ${isMinistryTrack ? '' : applicationSwitch(false)}
            <div class="max-w-2xl mx-auto mt-8 px-4">
                
                <div class="bg-white rounded-3xl shadow-card floating-card p-8 md:p-10 animate-fade-in-up border border-white/40" style="animation-delay: 0.1s;">
                    ${bannerTitle ? `
                        <div id="counseling-intro" class="mb-6 p-4 rounded-2xl border border-er-accent/30 bg-er-accent/10">
                            <p class="text-sm font-bold text-er-dark mb-1">${bannerTitle}</p>
                            <p class="text-xs text-gray-600 break-keep">${bannerBody}</p>
                        </div>
                    ` : ''}

                    <form id="apply-form" class="space-y-6" data-attribution="${escapeApplyAttribute(applyAttribution)}" data-submit-source="${escapeApplyAttribute(submitSource)}" data-apply-focus="${escapeApplyAttribute(focus || '')}" onsubmit="handleApplyFormSubmit(event)">
                        
                        <div>
                            <label for="apply-category" class="block text-sm font-bold text-gray-700 mb-2">희망하는 세션</label>
                            <div class="relative">
                                <select name="category" class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 appearance-none focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all text-gray-600" id="apply-category" required
                                    ${allowServiceChange ? 'onchange="changeCounselingSelection(this)"' : ''}>
                                    ${!selectedCategory ? '<option value="" selected disabled>상담 종류를 선택해 주세요</option>' : ''}
                                    ${categoryOptions.map(opt => {
                                        const service = serviceByCategory.get(opt);
                                        const data = allowServiceChange && service
                                            ? `data-service="${service.key}" data-description="${escapeApplyAttribute(service.desc)}" data-message="${escapeApplyAttribute(service.message)}"`
                                            : '';
                                        return `<option ${opt === selectedCategory ? 'selected' : ''} ${data}>${opt}</option>`;
                                    }).join('')}
                                </select>
                                <div class="absolute right-4 top-3.5 text-gray-400 pointer-events-none"><i class="fas fa-chevron-down"></i></div>
                            </div>
                            ${!isSupportTrack && !isMinistryTrack ? '<p class="mt-2 text-xs leading-relaxed text-er-muted"><a class="underline" href="/#programs?tab=individual">상담 종류와 비용 비교하기</a>　 <a href="/#apply?track=paid&focus=enneagram_basic" class="font-bold text-er-green underline underline-offset-2">기본과정 기수 신청</a></p>' : ''}
                        </div>
                        <div>
                            <label for="apply-name" class="block text-sm font-bold text-gray-700 mb-2">이름</label>
                            <input type="text" name="name" required class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all" placeholder="성함을 남겨주세요" id="apply-name">
                        </div>
                        
                        <div>
                            <label for="apply-contact" class="block text-sm font-bold text-gray-700 mb-2">연락받으실 곳</label>
                            <input type="text" name="contact" required class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all" placeholder="010-0000-0000 또는 이메일" id="apply-contact">
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label for="apply-country" class="block text-sm font-bold text-gray-700 mb-2">거주 국가</label>
                                <input type="text" name="country" class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all" placeholder="예: USA, Korea, Canada" id="apply-country">
                            </div>
                            <div>
                                <label for="apply-preferred-time" class="block text-sm font-bold text-gray-700 mb-2">희망 시간대</label>
                                <input type="text" name="preferred_time" class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all" placeholder="예: Weekday PM (Dallas)" id="apply-preferred-time">
                            </div>
                        </div>
                        <div>
                            <label for="apply-message" class="block text-sm font-bold text-gray-700 mb-2">나누고 싶은 이야기</label>
                            <textarea name="message" rows="4" class="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-er-accent focus:border-transparent outline-none transition-all resize-none" placeholder="지금의 고민이나 바라는 도움을 편하게 적어주세요." id="apply-message">${seededMessage}</textarea>
                        </div>

                        <div class="bg-er-base/50 p-4 rounded-xl flex gap-3 items-start">
                            <i class="fas fa-info-circle text-er-primary mt-0.5"></i>
                            <p class="text-xs text-gray-500 leading-relaxed">
                                ${isSupportTrack
                                    ? '후원금은 목회자·선교사 사역지원 트랙의 접근성을 유지하는 데 우선 사용됩니다. 후원은 개별 안내 방식으로 연결됩니다.'
                                    : isMinistryTrack
                                        ? '사역지원 트랙은 월별 슬롯 기반으로 운영됩니다. 접수 후 심사 및 일정 가능 여부를 안내드립니다.'
                                        : 'ER의 모든 세션은 USD 기준으로 운영됩니다. 최종 결제 금액은 결제 수단 및 환율에 따라 달라질 수 있습니다.'}
                                접수 후 24시간 이내에 담당자가 연락드립니다.
                            </p>
                        </div>

                        <div class="bg-gray-50 border border-gray-200 rounded-xl p-4">
                            ${renderApplyPrivacyNotice()}
                            <p class="text-xs font-bold text-gray-600 mb-1 mt-3">보안 확인</p>
                            <p class="text-[11px] text-gray-500 mb-2 break-keep">스팸 방지를 위해 아래 확인을 완료한 뒤 신청하기를 눌러 주세요.</p>
                            <p id="apply-turnstile-status" class="text-xs text-gray-500 mb-2 break-keep hidden" role="status" aria-live="polite"></p>
                            <div id="apply-turnstile-widget" class="min-h-[70px] w-full"></div>
                            <button type="button" id="apply-turnstile-retry" class="hidden mt-2 w-full py-2 rounded-lg border border-er-accent/40 text-er-dark text-xs font-bold hover:bg-er-accentLight/30" onclick="initApplyTurnstile()">
                                보안 확인 다시 불러오기
                            </button>
                            <input type="hidden" name="turnstile_token" value="" id="apply-turnstile-token">
                        </div>
                        
                        <button id="apply-submit-btn" type="submit" data-default-label="${isMinistryTrack ? '반액 장학 신청하기' : '상담 신청하기'}" class="w-full py-4 bg-er-dark text-white rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all hover:-translate-y-1">
                            ${isMinistryTrack ? '반액 장학 신청하기' : '상담 신청하기'}
                        </button>
                        <p id="apply-submit-status" class="hidden text-sm leading-relaxed break-keep" role="status" aria-live="polite"></p>
                    </form>

                    <p class="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-er-primary">
                        신청 전 문의
                        <a href="mailto:hello@er-coaching.com" class="ml-2 font-bold underline">Email</a>
                        <span class="mx-2 text-er-muted">|</span>
                        ${renderInstagramInquiryLine(isParentingApplyContext ? 'parenting' : 'both')}
                    </p>
                </div>
            </div>
        </div>
    `;
}

function applicationReceipt(payload) {
    const valid = (value) => value && typeof value === 'object'
        && typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.id || '');
    if (valid(payload?.applicationReceipt)) return payload.applicationReceipt;
    try {
        const saved = JSON.parse(sessionStorage.getItem('er_application_receipt') || 'null');
        if (saved && saved.focus === String(payload?.focus || '')
            && Number.isFinite(saved.savedAt) && Date.now() - saved.savedAt >= 0
            && Date.now() - saved.savedAt < 30 * 60 * 1000 && valid(saved.receipt)) return saved.receipt;
    } catch (_) {}
    return null;
}

function renderApplicationReceipt(receipt) {
    if (!receipt) return '';
    return `<section class="my-5 rounded-xl border border-er-sand bg-er-base p-4 text-left text-sm" role="status"><p class="font-bold text-er-ink">접수번호</p><p class="mt-1 break-all font-mono text-er-body">${receipt.id}</p>${receipt.warning ? '<p class="mt-3 leading-relaxed text-er-body">신청은 접수되었습니다. 안내 메일의 발송 확인이 필요하므로 재신청하지 말고, 담당자에게 이 접수번호를 알려 주세요.</p>' : '<p class="mt-2 text-xs text-er-muted">문의하실 때 이 번호를 알려 주세요.</p>'}</section>`;
}

function renderThankYou(payload = null) {
    if (payload?.scholarshipInquiry) return renderScholarshipInquiry();
    const receipt = applicationReceipt(payload);
    const receiptHtml = renderApplicationReceipt(receipt);
    if (isOrganizationProgramFocus(payload?.focus) || isParentingWorkshopFocus(payload?.focus)) {
        const seminarThanks = isOrganizationProgramFocus(payload?.focus);
        return `
            <div class="min-h-screen bg-er-base px-4 py-14">
                <div class="mx-auto max-w-md rounded-lg border border-er-accentLight bg-white p-8 text-center shadow-soft">
                    <div class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-xl text-green-600">
                        <i class="fas fa-check"></i>
                    </div>
                    <h2 class="mb-3 text-xl font-bold text-er-dark">${seminarThanks ? '개최 문의가 접수되었습니다' : '일정 알림이 접수되었습니다'}</h2>
                    ${receiptHtml}
                    <p class="text-sm leading-relaxed text-er-primary break-keep">
                        ${seminarThanks
                            ? '남겨주신 교회·기관 연락처로 개최 일정과 형식을 조율해 안내드리겠습니다.<br>보통 24시간 이내에 연락드립니다.'
                            : '모집 일정이 확정되면 남겨주신 연락처로 안내드리겠습니다.<br>보통 24시간 이내에 접수 확인을 드립니다.'}
                    </p>
                    <div class="mt-8 grid gap-3">
                        <button onclick="renderSection('home')" class="w-full rounded-lg bg-er-dark py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800">
                            ER 홈페이지로 돌아가기
                        </button>
                        ${(!seminarThanks || payload?.focus === 'parenting_seminar') ? renderInstagramThankYouButtons('parenting') : ''}
                    </div>
                </div>
            </div>
        `;
    }
    if (isJulyBasicCourseFocus(payload?.focus)) {
        const ministry = receipt?.ministry === true;
        const nextStep = ministry
            ? '수석코치가 신청 내용을 확인하는 대로 검토하고, 심사 결과와 최종 수강료를 이메일로 안내드립니다. <strong>결과를 받기 전에는 납부하지 마세요.</strong>'
            : receipt?.warning ? '결제 안내를 받기 전에는 납부하지 마세요.'
            : receipt ? '신청 접수와 결제 안내가 담긴 메일을 확인해 주세요. 한국은 원화, 해외는 USD 기준으로 안내드립니다.'
            : '일반 신청은 신청 접수와 결제 안내가 담긴 메일을 확인해 주세요. 한국은 원화, 해외는 USD 기준입니다. 사역자 반액 장학 신청자는 심사 결과를 받은 뒤 납부해 주세요.';
        return `
            <div class="min-h-screen bg-er-base px-4 py-14">
                <div class="mx-auto max-w-md rounded-lg border border-er-accentLight bg-white p-8 text-center shadow-soft">
                    <div class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-xl text-green-600">
                        <i class="fas fa-check"></i>
                    </div>
                    <h2 class="mb-3 text-xl font-bold text-er-dark">${ministry ? '사역자 장학금 신청이 접수되었습니다' : '기본과정 신청이 접수되었습니다'}</h2>
                    ${ministry ? '<p class="text-sm text-er-primary">ER 회복의 여정에 함께해 주셔서 감사합니다.</p>' : ''}
                    ${receiptHtml}
                    <p class="text-sm leading-relaxed text-er-primary break-keep">
                        ${nextStep}<br><br>
                        담당자가 결제 내역과 수강 가능 여부를 확인한 뒤 등록을 확정하고, <strong>강의계획안과 자기관찰보고서 작성 안내</strong>를 보내드립니다. 메일이 보이지 않으면 스팸함을 확인하거나 <a href="mailto:json@er-coaching.com" class="underline">json@er-coaching.com</a>으로 문의해 주세요.
                    </p>
                    <div class="mt-8 grid gap-3">
                        <button onclick="renderSection('home')" class="w-full rounded-lg bg-er-dark py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800">
                            ER 홈페이지로 돌아가기
                        </button>
                        ${renderInstagramThankYouButtons('both')}
                    </div>
                </div>
            </div>
        `;
    }
    const thankYouInstagramMode = (
        String(payload?.focus || '').trim() === 'parenting'
        || String(payload?.apply_source || '') === 'child_type_test'
    ) ? 'parenting' : 'both';
    return `
        <div class="min-h-screen flex items-center justify-center bg-er-base px-6">
            <div class="bg-white rounded-[2rem] shadow-card floating-card p-10 max-w-sm w-full text-center animate-fade-in-up border border-white/40">
                <div class="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-2xl mx-auto mb-6">
                    <i class="fas fa-check"></i>
                </div>
                <h2 class="text-xl font-bold text-gray-900 mb-2">소중한 이야기를 잘 받았습니다</h2>
                ${receiptHtml}
                <p class="text-gray-500 mb-8 leading-relaxed text-xs break-keep">
                    마음을 나누어 주셔서 감사합니다.<br>
                    남겨주신 연락처로 곧 정성껏 연락드리겠습니다.
                </p>
                <div class="grid gap-3">
                    <button onclick="renderSection('home')" class="w-full py-3 rounded-xl bg-er-dark text-white hover:bg-gray-800 transition-colors font-bold shadow-md text-sm">
                        처음 화면으로 돌아가기
                    </button>
                    ${renderInstagramThankYouButtons(thankYouInstagramMode)}
                </div>
            </div>
        </div>
    `;
}
