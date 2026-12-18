// Public account details only; no online payment or contribution intake.
function scholarshipButtonStyle(primary = false) {
    if (primary) return 'inline-flex min-h-11 items-center justify-center rounded-full bg-er-green px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-er-greenDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-er-green focus-visible:ring-offset-2';
    return 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-er-sand bg-er-surface px-6 py-3 text-sm font-bold text-er-inkSoft transition-colors hover:bg-er-greenTint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-er-green focus-visible:ring-offset-2';
}

// Keep the hash router unchanged while moving keyboard focus with the reader.
function scrollToScholarshipSection(id) {
    const section = document.getElementById(id);
    if (!section) return;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function renderScholarshipGivingPanel() {
    const { bank, us, receiptNotice } = window.ER_SCHOLARSHIP_SUPPORT;
    const regions = [
        ['한국', bank.name, bank.number, bank.holder, '계좌번호', ['3만 원', '22만 5천 원', '45만 원']],
        ['미국', us.methods, us.address, us.holder, '송금 정보', ['$30', '$165', '$330']],
    ];
    const panels = regions.map(([country, service, address, holder, label, fees], i) => {
        const examples = [
            fees[0] + '으로 한 사람의 수강료 부담을 덜어 주세요.',
            '한 사람의 8주 기본과정 수강료 중 절반이 ' + fees[1] + '입니다.',
            '한 사람의 8주 기본과정 수강료 전액이 ' + fees[2] + '입니다.',
        ];
        return `<div data-country ${i ? 'hidden' : ''}>
            <div class="amounts" role="group" aria-label="후원 금액 예시">
                ${fees.map((fee, k) => `<button aria-pressed="${k === 0}" data-example="${examples[k]}" onclick="selectScholarshipExample(this)">${fee}<small>${['마음 보태기', '반액 예시', '전액 예시'][k]}</small></button>`).join('')}
            </div>
            <p class="impact" aria-live="polite">${examples[0]}</p>
            <p class="quiet">기본과정 ${country} 수강료 ${fees[2]} 기준입니다. 원하시는 금액으로 참여하실 수 있습니다.</p>
            <details>
                <summary class="primary">${country} ${i ? '송금 방법' : '후원 계좌'} 보기</summary>
                <div class="transfer">
                    <div class="gift-row">
                        <div><small>${country} · ${escapeHtml(service)}</small>
                            <strong>${escapeHtml(address)}</strong>
                            <small>${i ? '수취인' : '예금주'} · ${escapeHtml(holder)}</small>
                        </div>
                        <button class="copy" onclick="copyScholarshipAddress(this)">${label} 복사</button>
                    </div>
                    <p role="status"></p>
                    <p>은행이나 송금 앱에서 직접 보내시고 송금 메모에 <b>‘후원’</b>을 적어 주세요.</p>
                    <p class="quiet">${escapeHtml(receiptNotice)}</p>
                    <a class="textlink" href="mailto:hello@er-coaching.com?subject=ER%20장학%20후원">수령 확인서 요청·후원 문의</a>
                </div>
            </details>
        </div>`;
    });
    return `<div class="panel">
        <div class="gift-row"><h3>일시후원 안내</h3>
            <div class="options" role="group" aria-label="송금 지역">
                ${regions.map(([country], i) => `<button aria-pressed="${i === 0}" onclick="selectScholarshipRegion(this)">${country}</button>`).join('')}
            </div>
        </div>
        ${panels.join('')}
    </div>`;
}

function selectScholarshipRegion(button) {
    const panel = button.closest('.panel');
    const buttons = panel.querySelectorAll('.options button');
    panel.querySelectorAll('[data-country]').forEach((region, i) => {
        region.hidden = buttons[i] !== button;
        buttons[i].setAttribute('aria-pressed', String(!region.hidden));
        if (region.hidden) {
            region.querySelector('details').open = false;
            region.querySelector('[role=status]').textContent = '';
        }
    });
}

function selectScholarshipExample(button) {
    const region = button.closest('[data-country]');
    region.querySelectorAll('.amounts button').forEach(option => {
        option.setAttribute('aria-pressed', String(option === button));
    });
    region.querySelector('.impact').textContent = button.dataset.example;
}

async function copyScholarshipAddress(button) {
    const transfer = button.closest('.transfer');
    const status = transfer.querySelector('[role=status]');
    try {
        await navigator.clipboard.writeText(transfer.querySelector('strong').textContent);
        status.textContent = '송금 정보를 복사했습니다.';
    } catch {
        status.textContent = '자동 복사가 되지 않았습니다. 위 송금 정보를 직접 선택해 복사해 주세요.';
    }
}

async function shareScholarshipPage() {
    const url = new URL('/#support', window.location.origin).href;
    const status = document.getElementById('scholarship-share-status');
    try {
        if (navigator.share) {
            await navigator.share({ title: '받은 회복을, 다음 한 사람에게', text: '한 사람의 배움과 회복이 섬김의 자리로 이어지도록. 사역자 장학에 함께해 주세요.', url });
            if (status) status.textContent = '나눔에 함께해 주셔서 감사합니다.';
        } else {
            await navigator.clipboard.writeText(url);
            if (status) status.textContent = '후원 페이지 주소를 복사했습니다.';
        }
    } catch (error) {
        if (status && error.name !== 'AbortError') status.textContent = `이 주소를 복사해 나눠 주세요: ${url}`;
    }
}

function renderSupport() {
    const { receiptNotice } = window.ER_SCHOLARSHIP_SUPPORT;
    return `<div class="er-giving">
        <section class="hero"><div class="wrap">
                <div class="tag">ER　 /　 사역자 장학 후원</div>
                <h1>받은 회복을,<br>다음 한 사람에게</h1>
                <p class="intro">늘 누군가의 이야기를 들어온 사역자가<br>오늘은 자신의 이야기를 꺼낼 수 있도록.<br>그 한 사람의 배움과 회복을 함께해 주세요.</p>
                <div class="actions"><button class="primary" onclick="scrollToScholarshipSection('scholarship-giving-panel')">한 사람의 배움 후원하기 <span>↓</span></button><button class="textlink" onclick="scrollToScholarshipSection('scholarship-how')">장학 이야기 읽기</button></div>
            </div></section>
        <section class="record"><div class="wrap">
                <div><h3>한국과 미국에서 이어 온 장학 지원</h3><small>ER의 누적 수강료 감면 실적입니다.</small></div>
                <div class="number"><strong>90명 이상</strong><small>장학 지원을 받은 수강생</small></div>
                <div class="number"><strong>약 1,100만 원</strong><small>누적 수강료 감면액</small></div>
            </div></section>
        <section class="letter wrap" id="scholarship-how" tabindex="-1">
            <figure role="img" aria-label="햇살이 비치는 대화의 자리"></figure>
            <div><div class="tag">ER에서 드리는 편지</div>
                <h2>늘 다른 이의 곁을 지킨 분께<br>잠시 자신을 돌볼 시간을.</h2>
                <p>한 주 내내 성도와 이웃의 이야기를 듣고 집으로 돌아온 사역자는 정작 자신의 마음을 어디에서 나눌 수 있을까요?</p>
                <p>ER은 목회자와 선교사, 사역자와 사모님, 그리고 그 가족이 비용 때문에 배움을 포기하지 않도록 수강료의 절반을 지원해 왔습니다. 형편이 특히 어려운 분께는 전액을 지원하기도 했습니다.</p>
                <p>이 배움의 자리를 다음 한 사람에게도 열어 두고 싶습니다. 그분이 하나님 앞에서 자신을 돌아보고, 사랑하는 가족과 이웃을 새로운 마음으로 만날 수 있도록 함께해 주세요.</p>
                <div class="sign">ER 드림</div>
                <a class="textlink" href="#scholarship_news">장학 사역 소식 보기 →</a><br>
                <button class="textlink" onclick="scrollToScholarshipSection('scholarship-giving-panel')">장학 후원하기 ↓</button></div></section>
        <section class="gift" id="scholarship-giving-panel" tabindex="-1"><div class="wrap">
                <div class="tag">장학금으로 함께하기</div><h2>한 사람의 8주를 함께해 주세요</h2>
                <p class="lead">매주 강의에서 자신을 배우고, 코치와 단둘이 한 주의 이야기를 나누는 시간. 여러 사람의 작은 후원이 모이면 한 사람의 교육비 부담이 줄어듭니다.</p>
                ${renderScholarshipGivingPanel()}
            </div></section>
        <section class="faq wrap" ><h2>후원 전에 궁금한 점</h2>
            <details open>
                <summary>후원금은 어디에 쓰이나요?</summary>
                <p>목회자·선교사·사역자·사모님과 그 가족이 ER 교육과 상담·코칭에 참여할 때 비용 부담을 덜어 주는 장학금으로 사용합니다. 위 금액은 기본과정 수강료를 기준으로 한 예시입니다.</p>
            </details>
            <details>
                <summary>전액 장학도 받을 수 있나요?</summary>
                <p>목회자·선교사·사역자·사모와 그 가족은 모든 프로그램·상담·코칭 비용의 절반을 지원하는 반액 장학금을 신청할 수 있습니다. 신청 후 검토를 거쳐 지원 여부를 안내합니다. 경제적 어려움이 큰 분께 전액을 지원한 사례가 있습니다. 참여를 희망하는 과정과 상황을 알려 주시면 등록 전에 지원 가능 여부와 비용을 안내드립니다.</p>
            </details>
            <details>
                <summary>후원금이 어떻게 쓰였는지 알 수 있나요?</summary>
                <p>장학을 받은 분들의 이름이나 개인 사정을 공개하지 않고 전체 집계로 안내하겠습니다. 배움의 이야기는 당사자가 동의한 범위에서만 나눕니다.</p>
            </details>
            <details>
                <summary>후원금 수령 확인서는 어떻게 받나요?</summary>
                <p>${escapeHtml(receiptNotice)}</p>
            </details>
            <div class="help"><a class="textlink" href="mailto:hello@er-coaching.com">후원 문의 · hello@er-coaching.com</a>
                <a class="textlink" href="/insights/share/?card=scholarship">후원 카드 만들기</a>
                <button class="textlink" onclick="shareScholarshipPage()">후원 페이지 공유하기</button></div>
            <p id="scholarship-share-status" role="status"></p>
            <div class="help"><span>장학 지원이 필요하신가요?</span><a class="textlink" target=_blank rel=noopener href="/#apply?track=ministry">사역자 장학 신청 안내 ↗</a></div>
        </section>
        <section class="closing"><div class="wrap"><h2>내가 받았던 따뜻한 관심을<br>이제 다음 한 사람에게.</h2><p>한 사람의 회복이 가정과 교회, 그가 섬기는 이웃에게까지 이어지기를 소망합니다.</p><button class="primary" onclick="scrollToScholarshipSection('scholarship-giving-panel')">장학 후원에 함께하기 <span>↑</span></button></div></section>
    </div>`;
}

// Keep previously shared inquiry URLs useful without collecting donor information.
function renderScholarshipInquiry() {
    return `<div class="min-h-screen bg-er-base px-6 py-16"><div class="mx-auto max-w-xl">
        <h1 class="font-display text-3xl font-extrabold text-er-ink">장학 후원 문의</h1>
        <p class="mt-5 leading-relaxed text-er-body break-keep">후원에 관해 궁금한 내용은 이메일로 연락해 주세요.</p>
        <a href="mailto:hello@er-coaching.com?subject=ER%20장학%20후원%20수령%20확인서%20요청" class="${scholarshipButtonStyle()} mt-6">이메일로 문의·수령 확인서 요청</a>
        <p class="mt-3 break-all text-sm text-er-muted">hello@er-coaching.com</p>
        <a href="#support" class="mt-6 inline-flex min-h-11 items-center text-sm font-bold text-er-green underline underline-offset-4">후원 계좌 보기</a>
    </div></div>`;
}
