function showProgramTestimonials(filterKey) {
    const storyTagMap = {
        parenting: ['양육상담'],
        couple: ['부부관계'],
        personal: ['자기이해', '자기성찰'],
        ministry: ['선교·사역'],
        church: ['부부관계', '선교·사역'],
        leadership: ['자기성찰', '선교·사역'],
        training: ['자기이해', '자기성찰']
    };
    const stories = Array.isArray(publicTestimonials?.stories) ? publicTestimonials.stories : [];
    const allowedTags = storyTagMap[filterKey] || null;
    const filtered = allowedTags ? stories.filter(s => allowedTags.includes(s.tag)) : stories;
    const visible = filtered.length ? filtered : stories;

    const existing = document.getElementById('program-testimonials-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'program-testimonials-modal';
    modal.className = 'fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/40 backdrop-blur-sm';
    modal.innerHTML = `
        <div class="bg-white rounded-[2rem] w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl animate-fade-in-up">
            <div class="sticky top-0 bg-white rounded-t-[2rem] px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                    <span class="text-er-accent font-bold text-[10px] tracking-widest uppercase">함께한 이야기</span>
                    <h3 class="text-lg font-bold text-er-dark mt-0.5">마음에 머무는 이야기</h3>
                </div>
                <button onclick="document.getElementById('program-testimonials-modal').remove()" class="flex h-11 w-11 items-center justify-center rounded-full bg-er-base text-gray-500 transition-colors hover:bg-er-dark hover:text-white" aria-label="후기 닫기">
                    <i class="fas fa-times text-sm"></i>
                </button>
            </div>
            <div class="p-6 grid gap-4">
                ${visible.map(item => `
                    <div class="bg-er-base rounded-2xl p-5 border border-white/40">
                        <div class="flex items-center justify-between gap-3 mb-3">
                            <span class="inline-flex px-2.5 py-1 rounded-full bg-white text-er-accent text-[10px] font-bold uppercase tracking-[0.15em]">${item.tag}</span>
                            <div class="flex text-er-accent text-[10px] gap-0.5">
                                <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                            </div>
                        </div>
                        <p class="text-gray-600 italic text-sm leading-relaxed break-keep mb-4">${item.quote}</p>
                        <div class="pt-3 border-t border-gray-200">
                            <p class="text-sm font-bold text-gray-900">${item.person}</p>
                            <p class="text-[11px] text-gray-400 uppercase tracking-[0.15em]">${item.meta}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

function renderBusinessHandoff(destination = 'programs') {
    const isContact = destination === 'contact';
    const businessHref = isContact
        ? 'https://business.er-coaching.com/contact'
        : 'https://business.er-coaching.com/programs';
    const businessLabel = isContact ? 'ER Business에 문의하기' : 'ER Business 프로그램 보기';

    return `
        <div class="min-h-screen bg-er-base px-4 py-20">
            <section class="mx-auto max-w-3xl rounded-[2.5rem] border border-er-sand/60 bg-er-surface p-8 text-center shadow-soft md:p-12">
                <span class="inline-flex rounded-full bg-er-greenTint px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-er-green">ER Business</span>
                <h2 class="mt-5 text-2xl font-bold text-er-ink md:text-4xl break-keep">기업·팀 서비스는 독립된<br class="hidden sm:block"> ER Business에서 안내합니다.</h2>
                <p class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-er-body md:text-base break-keep">
                    기업교육, 팀 워크숍과 조직 컨설팅은 Business 전용 사이트로 통합되었습니다. 이곳 ER Coaching은 개인·가정과 교회·사역 공동체의 회복에 집중합니다.
                </p>
                <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <a href="${businessHref}" class="inline-flex min-h-12 items-center justify-center rounded-full bg-er-green px-7 py-3 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-er-greenDark">
                        ${businessLabel} <span class="ml-2" aria-hidden="true">↗</span>
                    </a>
                    <button type="button" onclick="renderSection('programs', { tab: 'church' })" class="inline-flex min-h-12 items-center justify-center rounded-full border border-er-sand bg-white px-7 py-3 text-sm font-bold text-er-ink transition-colors hover:border-er-green hover:text-er-green">
                        교회·사역 프로그램 보기
                    </button>
                </div>
            </section>
        </div>
    `;
}

function openProgramApply() {
    const isChurchProgram = state.programFilter === 'church';
    renderSection('apply', isChurchProgram
        ? { track: 'org', focus: 'teamwork_seminar' }
        : { track: 'paid', focus: 'couple' });
}

function getProgramPageData(filterType) {
    if (filterType !== 'individual' && filterType !== 'church') {
        filterType = 'individual';
    }
    const pages = {
        individual: {
            heroTitle: '나와 가족을 위한 상담·코칭',
            heroLead: '지금 마음에 걸리는 일부터 시작하세요. 상황에 맞는 상담과 비용을 비교할 수 있어요.',
            cards: [
                { t: '결과지 해석상담', question: '검사 결과를 함께 읽고 싶어요', d: '이미 받은 결과지에서 헷갈리는 유형과 핵심 동기를 함께 짚습니다.', duration: '60분', p: '$50', applyFocus: 'result_consult' },
                { t: '유형 심층상담', question: '제 유형이 아직 헷갈려요', d: '사전 설문과 인터뷰로 비슷해 보이는 유형의 차이를 살펴봅니다.', duration: '90분', p: '$100', applyFocus: 'identity_session' },
                { t: '개인 코칭', question: '혼자 풀기 어려운 관계가 있어요', d: '최근 마음에 남은 대화를 돌아보고 다음에 해볼 행동을 정합니다.', duration: '60분', p: '$80', applyFocus: 'coaching_single' },
                { t: '부부 코칭', question: '부부가 같은 일로 자꾸 다퉈요', d: '두 사람이 함께 대화가 엇갈리는 순간을 살피고 다른 표현을 연습합니다.', duration: '1회', p: '$220', applyFocus: 'couple' },
                { t: '우리자녀 기질상담', question: '아이에게 맞는 대화법을 찾고 싶어요', d: '아이의 기질과 부모의 반응을 함께 살펴봅니다.', duration: '', p: '비용 문의', applyFocus: 'parenting' },
                { t: '회복 코칭', question: '꾸준히 연습하고 싶어요', d: '일상에서 시도한 일을 다음 회기에 돌아보고 변화를 이어갑니다.', duration: '', p: '4회 $300 · 8회 $480', applyFocus: 'recovery_journey_4' }
            ]
        },
        church: {
            heroTitle: '사역팀 팀워크',
            heroLead: '목사·전도사·평신도 사역자가 함께 일할 때의 소통·역할·동역을 돕습니다.',
            title: '사역팀 팀워크',
            descLines: [
                '목사·전도사·평신도 사역자가 함께 일할 때 필요한 팀워크·소통·역할 정렬을 돕습니다.'
            ],
            problems: [
                { t: '사역팀 소통이 엇갈려요', d: '같은 비전을 말해도 동기와 업무 방식이 달라 현장에서는 엇박자가 납니다. 서로의 강점과 취약 지점을 먼저 이해합니다.', i: 'fas fa-people-group', f: 'church' },
                { t: '역할과 의사결정이 불분명해요', d: '리더의 방향과 팀원의 실행이 어긋날 때, 의사결정·보고·피드백의 패턴을 함께 정리합니다.', i: 'fas fa-comments', f: 'leadership' },
                { t: '동역이 소진으로 이어져요', d: '헌신의 부족이 아니라 맞지 않는 역할과 반복되는 마찰이 소진을 키울 때가 많습니다.', i: 'fas fa-hand-holding-heart', f: 'ministry' }
            ],
            cards: [
                { b: '세미나', t: '사역팀 팀워크 세미나', p: '기관당 2시간 $450 · 4시간 $850 · 대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담', d: '사역팀의 역할·소통·갈등을 다룹니다.', o: '팀의 대화와 동역 원칙 정리', i: 'fas fa-people-group', href: '/teamwork-seminar' }
            ]
        }
    };
    return { filterType, selected: pages[filterType] };
}

function updateProgramView(filterType) {
    const page = getProgramPageData(filterType);
    filterType = page.filterType;
    state.programFilter = filterType;
    const selected = page.selected;

    if (filterType === 'individual') return;
    const heroTitleEl = document.getElementById('program-hero-title');
    const heroLeadEl = document.getElementById('program-hero-lead');
    const kickerEl = document.getElementById('program-kicker');
    const problemCardsEl = document.getElementById('program-problem-cards');
    const cardsEl = document.getElementById('program-cards');
    const primaryCtaEl = document.getElementById('program-primary-cta');

    if (!selected || !selected.cards) return;

    if (heroTitleEl) heroTitleEl.textContent = selected.heroTitle;
    if (heroLeadEl) heroLeadEl.textContent = selected.heroLead;

    if (primaryCtaEl) {
        primaryCtaEl.textContent = filterType === 'church'
            ? '사역팀 세미나 개최 문의'
            : '부부 상담·코칭 신청';
    }

    if (kickerEl) {
        kickerEl.textContent = page.filterType === 'church' ? 'Ministry Teams' : 'Relationships';
        kickerEl.closest('[data-program]').dataset.program = page.filterType;
    }

    if (problemCardsEl) {
        problemCardsEl.innerHTML = (selected.problems || []).map(p => `
            <div class="er-story-block">
                <div class="w-10 h-10 rounded-xl bg-er-base text-er-accent flex items-center justify-center mb-3">
                    <i class="${p.i}"></i>
                </div>
                <h4 class="text-sm md:text-base font-bold text-er-dark mb-2 break-keep">${p.t}</h4>
                <p class="text-xs text-gray-600 leading-relaxed break-keep">${p.d}</p>
                ${p.to
                    ? `<button onclick="renderSection('${p.to}')" class="mt-2 inline-flex min-h-11 items-center gap-1 text-xs font-bold text-er-accent transition-colors hover:text-er-dark">Parenting에서 자세히 보기 <i class="fas fa-arrow-right text-[10px]"></i></button>`
                    : `<button onclick="showProgramTestimonials('${p.f || ''}')" class="mt-2 inline-flex min-h-11 items-center gap-1 text-xs font-bold text-er-accent transition-colors hover:text-er-dark">후기 보기 <i class="fas fa-comment-dots text-[10px]"></i></button>`}
            </div>
        `).join('');
    }

    if (cardsEl) {
        cardsEl.classList.toggle('md:grid-cols-2', selected.cards.length > 1);
        cardsEl.innerHTML = selected.cards.map(c => `
            <div class="bg-er-surface rounded-2xl p-6 border ${c.featured ? 'border-er-green shadow-card ring-1 ring-er-green/30' : 'border-er-sand/60 shadow-sm'} hover:shadow-card transition-all group flex flex-col h-full relative">
                ${c.featured ? `<span class="absolute -top-3 right-4 px-3 py-1 rounded-full bg-er-accent text-white text-[10px] font-bold tracking-wide">가장 많이 선택</span>` : ''}
                <div class="flex items-center justify-between mb-4">
                    <span class="px-2.5 py-1 rounded-full bg-er-base text-er-accent text-[10px] font-bold uppercase tracking-wider">${c.b}</span>
                    <div class="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-er-dark group-hover:text-white transition-colors text-sm">
                        <i class="${c.i}"></i>
                    </div>
                </div>
                <h4 class="text-base font-bold text-gray-900 mb-2">${c.t}</h4>
                <p class="text-gray-500 text-xs leading-relaxed mb-4 flex-grow break-keep whitespace-pre-line">${c.d}</p>
                <p class="text-sm font-normal text-er-dark mb-5">${c.p || ''}</p>
                <p class="text-[11px] text-gray-500 mb-5 break-keep"><span class="font-bold text-er-dark">기대 효과:</span> ${c.o || ''}</p>
                ${c.href
                    ? `<a href="${c.href}" class="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-er-sand px-4 text-xs font-bold text-er-green hover:bg-er-greenTint">프로그램 안내</a>`
                    : `<button onclick="renderSection('apply', { track: '${filterType === 'church' ? 'org' : 'paid'}'${c.applyFocus ? `, focus: '${c.applyFocus}', source: 'programs'` : ''} })" class="min-h-11 w-full rounded-xl px-4 ${c.featured ? 'bg-er-accent text-white border border-transparent shadow-md hover:bg-er-accentDark hover:-translate-y-0.5' : 'border border-gray-200 text-gray-600 hover:bg-er-dark hover:text-white hover:border-transparent'} font-bold text-xs transition-all">
                    신청/문의
                </button>`}
            </div>
        `).join('');
    }
}

function renderCounselingPage(selected) {
    return `<section class="er-hero" data-program="individual">
        <div class="er-hero-inner">
            <span class="er-kicker">Counseling &amp; Coaching</span>
            <h1>${selected.heroTitle}</h1><p>${selected.heroLead}</p>
        </div>
    </section>
    ${applicationSwitch(false)}
    <div class="journey">
        <h2>지금 어떤 도움이 필요하세요?</h2>
        <div class="journey-grid">
            ${selected.cards.map(card => `<article>
                <span class="er-kicker">${card.t}</span>
                <h3>${card.question}</h3>
                <p>${card.d}</p>
                <div class="journey-price">
                    <strong>${card.duration ? card.duration + ' · ' : ''}${card.p}</strong>
                    ${card.applyFocus === 'recovery_journey_4' ? `
                        <a href="/#apply?track=paid&amp;focus=recovery_journey_4">4회 신청 →</a>
                        <a href="/#apply?track=paid&amp;focus=recovery_journey_8">8회 신청 →</a>` :
                        `<a href="/#apply?track=paid&amp;focus=${card.applyFocus}">${card.t} ${card.applyFocus === 'parenting' ? '문의' : '신청'} →</a>`}
                </div>
            </article>`).join('')}
        </div>
        <h2>신청 전에 자주 묻는 질문</h2>
        <details><summary>아이와의 관계를 더 배우고 싶어요.</summary>
            <a href="/#parenting">Parenting에서 자세히 보기 →</a></details>
        <details><summary>결과지 해석과 유형 심층상담은 어떻게 다른가요?</summary>
            <p>기존 결과지를 함께 읽으려면 해석상담을, 설문과 인터뷰로 유형을 탐색하려면 심층상담을 선택하세요.</p></details>
        <details><summary>부부 코칭과 부부 세미나는 누가 신청하나요?</summary>
            <p>두 분의 관계를 다루려면 부부 코칭을 신청하세요. 여러 부부를 대상으로 교육을 열려면 주최 측 담당자가 세미나를 문의해 주세요.</p>
            <a href="/#apply?track=org&amp;focus=couple_seminar">부부 세미나 개최 문의 →</a></details>
        <details><summary>비용과 장학 혜택은 어떻게 되나요?</summary>
            <p>미국 달러 기준이며 결제 수단과 환율에 따라 최종 청구액이 달라질 수 있습니다. 목회자·선교사·사역자·사모와 그 가족은 반액 장학을 신청할 수 있습니다.</p>
            <a href="/#apply?track=ministry">반액 장학 신청 →</a></details>
        <a href="/#community">참여자들의 회복 이야기 읽기 →</a>
    </div>`;
}

function renderPrograms() {
    if (state.currentPayload?.tab === 'business' || state.programFilter === 'business') {
        return renderBusinessHandoff();
    }

    const page = getProgramPageData(state.currentPayload?.tab || state.programFilter);
    state.programFilter = page.filterType;
    const { selected } = page;
    if (page.filterType === 'individual') return renderCounselingPage(selected);

    return `
        <div class="bg-er-base min-h-screen">
            <section class="er-hero" data-program="${page.filterType}">
                <div class="er-hero-inner">
                    <span class="er-kicker" id="program-kicker">Ministry Teams</span>
                    <h2 id="program-hero-title">${selected.heroTitle}</h2>
                    <p id="program-hero-lead">${selected.heroLead}</p>
                </div>
            </section>

            <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <h3 class="er-section-heading">팀에서 무엇이 어렵나요?</h3>
                <div id="program-problem-cards" class="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                </div>
                
                <h3 class="er-section-heading">프로그램과 비용</h3>
                <div id="program-cards" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    </div>

                <div class="mt-20">
                    <div class="text-center mb-10">
                        <span class="text-er-accent font-bold text-xs tracking-widest uppercase">Process</span>
                        <h3 class="text-xl md:text-2xl font-bold text-er-dark mt-2">진행 과정</h3>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 max-w-4xl mx-auto">
                        <div class="bg-er-surface p-6 md:p-8 rounded-3xl text-center shadow-soft relative group floating-card border border-er-sand/50">
                            <div class="absolute top-1/2 -right-4 hidden md:block text-gray-200 z-10"><i class="fas fa-chevron-right text-xl"></i></div>
                            <div class="w-12 h-12 bg-er-base text-er-accent rounded-2xl flex items-center justify-center text-xl mx-auto mb-4 group-hover:scale-110 transition-transform"><i class="far fa-file-alt"></i></div>
                            <h4 class="font-bold text-base mb-1">1. 개최 문의</h4>
                            <p class="text-xs text-gray-500 break-keep">담당자 연락처와 희망 일정을 남겨 주세요.</p>
                        </div>
                        <div class="bg-er-surface p-6 md:p-8 rounded-3xl text-center shadow-soft relative group floating-card border border-er-sand/50">
                            <div class="absolute top-1/2 -right-4 hidden md:block text-gray-200 z-10"><i class="fas fa-chevron-right text-xl"></i></div>
                            <div class="w-12 h-12 bg-er-base text-er-accent rounded-2xl flex items-center justify-center text-xl mx-auto mb-4 group-hover:scale-110 transition-transform"><i class="far fa-comments"></i></div>
                            <h4 class="font-bold text-base mb-1">2. 일정·대상 협의</h4>
                            <p class="text-xs text-gray-500 break-keep">대상과 인원에 맞춰 진행 시간과 주제를 정합니다.</p>
                        </div>
                        <div class="bg-er-surface p-6 md:p-8 rounded-3xl text-center shadow-soft group floating-card border border-er-sand/50">
                            <div class="w-12 h-12 bg-er-base text-er-accent rounded-2xl flex items-center justify-center text-xl mx-auto mb-4 group-hover:scale-110 transition-transform"><i class="fas fa-chalkboard-teacher"></i></div>
                            <h4 class="font-bold text-base mb-1">3. 세미나 진행</h4>
                            <p class="text-xs text-gray-500 break-keep">사역팀의 소통과 역할 분담, 갈등을 다룹니다.</p>
                        </div>
                    </div>
                    <div class="text-center mt-10">
                        <button id="program-primary-cta" onclick="openProgramApply()" class="bg-er-dark text-white px-8 py-3.5 rounded-full font-bold shadow-soft hover:bg-gray-800 hover:-translate-y-0.5 transition-all text-sm w-full sm:w-auto">
                            사역팀 세미나 개최 문의
                        </button>
                    </div>
                </div>

                <aside class="mt-12 rounded-[2rem] border border-er-sand/60 bg-er-greenTint/40 p-6 text-center shadow-soft md:p-8">
                    <h3 class="text-lg font-bold text-er-ink">기업·팀 교육을 찾고 계신가요?</h3>
                    <p class="mx-auto mt-2 max-w-2xl text-sm text-er-body break-keep">일반 기업교육과 조직 컨설팅은 독립된 ER Business에서 안내합니다.</p>
                    <a href="https://business.er-coaching.com/programs" class="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-er-green/30 bg-white px-6 py-3 text-sm font-bold text-er-green transition-colors hover:border-er-green hover:bg-er-surface">
                        ER Business 프로그램 보기 <span class="ml-2" aria-hidden="true">↗</span>
                    </a>
                </aside>

            </div>
        </div>
    `;
}
