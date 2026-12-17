function renderHomeParticipation(participation) {
    return participation.map(([label, description, links]) => `
        <details class="mt-3 rounded-xl border border-er-sand bg-er-base px-4 py-3 text-sm break-keep">
            <summary class="min-h-11 cursor-pointer font-extrabold text-er-green">
                ${label}
                <span class="block pt-1 text-xs font-medium text-er-muted">${description}</span>
            </summary>
            ${links.map(([href, text]) => `
                <a href="${href.replaceAll('&', '&amp;')}" class="mt-2 flex min-h-11 items-center font-bold text-er-green underline underline-offset-2">
                    <span class="inline-block whitespace-nowrap">${text}</span>
                </a>
            `).join('')}
        </details>
    `).join('');
}

function renderHome() {
    const journey = [
        ['창조', '하나님은 우리 각자에게 고유한 아름다움을 주셨습니다.'],
        ['깨어짐', '죄로 하나님과의 관계가 깨어지면서 우리는 저마다 자신을 지키는 법을 익힙니다.'],
        ['회복', '그리스도의 복음 안에서 성령께서 우리의 고유함을 회복시키십니다.'],
        ['열매', '그 고유함으로 사람을 살리고 공동체를 세우며 세상을 섬기는 부르심을 살아갑니다.'],
    ];

    const stories = Array.isArray(publicTestimonials?.stories) ? publicTestimonials.stories : [];
    const findStory = (matcher, fallback) => stories.find((story) => matcher(story)) || fallback;
    const fallbackStory = { quote: 'ER은 각 사람과 공동체의 실제 이야기를 먼저 듣고, 맞는 회복의 방향을 함께 정리합니다.', person: 'ER', meta: '상담 사례' };

    const parentingStory = findStory(
        (story) => /양육/.test(story.tag || '') || /우리 아이|자녀 양육/.test(story.meta || ''),
        fallbackStory
    );
    const coupleStory = findStory(
        (story) => /부부/.test(story.tag || '') || /부부/.test(story.meta || ''),
        fallbackStory
    );
    const teamStory = findStory(
        (story) => /선교·사역/.test(story.tag || '') || /리더십|사역 현장/.test(story.meta || ''),
        fallbackStory
    );

    const initials = (name) => {
        const cleaned = String(name || 'ER').replace(/\s+/g, '');
        return cleaned.slice(0, 2).toUpperCase();
    };

    const showBasicCourseRecruitment = (() => {
        if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.isBasicCourseRecruitmentOpen === 'function') {
            return window.ERProgramCatalog.isBasicCourseRecruitmentOpen();
        }
        if (typeof window !== 'undefined' && window.ERProgramCatalog && typeof window.ERProgramCatalog.isJulyBasicRecruitmentOpen === 'function') {
            return window.ERProgramCatalog.isJulyBasicRecruitmentOpen();
        }
        return Date.now() <= Date.parse('2026-09-28T23:59:59-07:00');
    })();

    const benefits = [
        { icon: 'fa-regular fa-gem', title: '에니어그램 전문성', text: '검증된 이론과 실전 경험' },
        { icon: 'fa-solid fa-people-group', title: '따뜻한 온라인 커뮤니티', text: '함께 성장하는 안전한 공간' },
        { icon: 'fa-regular fa-calendar-check', title: '일상 속 변화와 실천', text: '작은 변화가 만드는 큰 성장' }
    ];

    const stats = [
        { value: '500명 이상', label: '누적 참여' },
        { value: '3개 기수', label: '기본과정 수료', date: '2026년' },
        { value: '21명', label: '심화·코치 훈련 참여 중', date: '2026년 12월 기준' }
    ];

    const hostPath = 'assets/er-visual/hosts';
    const seminarHosts = [
        ['휴스턴 순복음교회 (FGH)', `${hostPath}/fgh.png`],
        ['FGH TheWell', `${hostPath}/thewell.png`],
        ['LA 호산나 평화교회'],
        ['부산효광교회', `${hostPath}/hg.png`],
        ['덴버 뉴라이프 선교교회', `${hostPath}/newlife.png`],
        ['예수전도단 원주지부', `${hostPath}/ywam.png`, '원주지부'],
        ['예수전도단 울산지부', `${hostPath}/ywam.png`, '울산지부'],
        ['SOIM (인도)', 'SOIM-Logo.png'],
        ['세종 온누리교회', `${hostPath}/sejong.png`]
    ];
    const hostItems = seminarHosts.map(([name, logo, branch]) => {
        if (!logo) return `<li>${name}</li>`;
        const mark = `<img src="${logo}" alt="" width="160" height="60" decoding="async" onerror="this.hidden=true">`;
        const caption = branch ? `<span aria-hidden="true">${branch}</span>` : '';
        return `<li>${mark}${caption}<span class="host-name">${name}</span></li>`;
    }).join('');
    const oliveBranch = `<svg aria-hidden="true" viewBox="0 0 100 40" fill="currentColor">
        <path d="M2 22H49Q73 22 96 5M51 22Q74 24 88 32" fill="none" stroke="currentColor" stroke-width="1.2"/>
        <path d="M49 22Q34 20 31 9Q44 10 49 22M55 22Q40 24 37 33Q50 33 55 22M66 20Q52 14 52 3Q64 7 66 20M76 16Q80 3 99 3Q93 14 76 16M71 24Q87 22 94 35Q80 35 71 24"/>
        <ellipse cx="66" cy="30" rx="4.5" ry="6" transform="rotate(-32 66 30)" class="fill-er-greenDark"/>
    </svg>`;

    const images = {
        background: { src: 'assets/er-visual/home-background-1535.webp', srcset: 'assets/er-visual/home-background-480.webp 480w, assets/er-visual/home-background-768.webp 768w, assets/er-visual/home-background-1535.webp 1535w', width: 1535, height: 864 },
        parenting: { src: 'assets/er-visual/home-parent-child-768.webp', srcset: 'assets/er-visual/home-parent-child-480.webp 480w, assets/er-visual/home-parent-child-768.webp 768w, assets/er-visual/home-parent-child-1100.webp 1100w', width: 1100, height: 605 },
        couple: { src: 'assets/er-visual/home-couple-768.webp', srcset: 'assets/er-visual/home-couple-480.webp 480w, assets/er-visual/home-couple-768.webp 768w, assets/er-visual/home-couple-1100.webp 1100w', width: 1100, height: 605 },
        team: { src: 'assets/er-visual/home-team-768.webp', srcset: 'assets/er-visual/home-team-480.webp 480w, assets/er-visual/home-team-768.webp 768w, assets/er-visual/home-team-1100.webp 1100w', width: 1100, height: 605 },
        hands: { src: 'assets/er-visual/home-hands-green-763.webp', srcset: 'assets/er-visual/home-hands-green-480.webp 480w, assets/er-visual/home-hands-green-763.webp 763w', width: 763, height: 386 }
    };

    const familySeminarFee = {
        price: '기관당 2시간 $450 · 4시간 $850',
        note: '대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담'
    };
    const programCards = [
        {
            badge: '시작',
            title: '에니어그램 기질 검사',
            text: '나의 반복 패턴과 기질을 먼저 정리하는 무료 진단',
            price: '무료',
            image: images.hands,
            position: 'center',
            button: '검사 시작하기',
            action: "renderSection('test')"
        },
        {
            badge: '교회·기관',
            title: '부부 세미나',
            text: '교회·기관이 교인 부부를 위해 개최를 요청하는 세미나입니다. 개인 부부는 상담·코칭으로 신청합니다.',
            ...familySeminarFee,
            image: images.couple,
            position: 'center top',
            button: '부부 세미나 안내',
            action: "window.location.href='/couple-seminar?apply_source=home_programs'"
        },
        {
            badge: '교회·기관',
            title: '부모교육 세미나',
            text: '교회·기관이 부모님들을 위해 개최를 요청하는 세미나입니다. 개인은 우리자녀 기질상담·4주 부모교육 워크숍으로 신청합니다.',
            ...familySeminarFee,
            image: images.parenting,
            position: 'center top',
            button: '부모교육 세미나 안내',
            action: "window.location.href='/parenting-seminar.html?apply_source=home_programs'"
        },
        {
            badge: '사역팀',
            title: '사역팀 팀워크 세미나',
            text: '목사·전도사·평신도 사역자가 함께 일할 때의 소통·역할·갈등을 다룹니다. 교인 대상 부모·부부 세미나와는 별도입니다.',
            price: '워크숍 2시간 $500부터 · 6시간 $1,300부터',
            image: images.team,
            position: 'center',
            button: '사역팀 팀워크 안내',
            action: "window.location.href='/teamwork-seminar?apply_source=home_programs'"
        },
        {
            badge: showBasicCourseRecruitment ? '모집 중' : '모집 마감',
            title: '성경적 에니어그램 기본과정 8주',
            text: showBasicCourseRecruitment ? '연 3회(봄·여름·가을) · 정원 8명 · 8주 온라인 과정' : '다음 기수 일정은 확정 후 안내',
            price: '한국 ₩450,000 · 미국 $330',
            image: images.background,
            position: 'center',
            button: '과정 자세히 보기',
            action: "window.location.href='/basic-course.html'"
        },
        {
            badge: '양성',
            title: '에니어그램 교육',
            text: '성경적 에니어그램을 삶과 관계, 사역 현장에 적용하는 교육입니다.',
            participation: [
                ['개인 수강 과정', '8주 기본과정에서 시작해 심화과정과 코치 트레이닝으로 이어갈 수 있습니다.', [
                    ['/basic-course', '8주 기본과정 안내'], ['/#coach_training', '심화·코치 트레이닝 안내']
                ]],
                ['교회·기관 맞춤 교육', '부모·부부·사역팀 세미나를 한눈에 보고, 개최를 문의할 수 있습니다.', [
                    ['/church-programs', '세미나 한눈에 보기']
                ]]
            ],
            price: '과정 안내',
            image: images.team,
            position: 'center top',
            button: '전문가 과정 보기',
            action: "renderSection('coach_training')"
        }
    ];

    const testimonials = [
        {
            quote: '제 자녀를 같은 방식으로 양육하면 된다고 생각했는데, 아이마다 필요한 반응이 달라 계속 부딪혔습니다. 상담을 통해 부모의 반응 패턴과 아이들의 기질 차이를 함께 이해하면서, 각 아이에게 맞는 양육 언어를 적용할 수 있게 되었습니다.',
            person: parentingStory.person || '김OO 님',
            label: '에니어그램 기본과정 수강',
            avatar: '김'
        },
        {
            quote: '아내와의 차이를 자꾸 문제로 해석하다 보니 대화가 반복해서 막혔습니다. 부부가 함께 심리를 배우며 서로의 기질 차이를 이해하게 되었고, 상대를 바꾸려 하기보다 존중하는 대화 방식으로 전환할 수 있었습니다.',
            person: coupleStory.person || '이OO 님',
            label: '심화과정 수강',
            avatar: '이'
        },
        {
            quote: '제 성향이 왜 상황마다 달라 보이는지 스스로도 설명하기 어려웠습니다. 상담을 통해 고유한 강점과 약점 패턴을 분리해서 보게 되었고, 사역 현장에서 제 리더십과 소통 방식을 더 명확하게 조정할 수 있었습니다.',
            person: teamStory.person || '박OO 님',
            label: '개인 상담 진행',
            avatar: '박'
        }
    ];

    const footerBenefits = [
        { icon: 'fa-solid fa-shield-halved', title: '안전한 환경', text: '검증된 전문가와 안전한 공간에서' },
        { icon: 'fa-regular fa-clipboard', title: '체계적인 시스템', text: '검증된 프로그램과 단계별 학습' },
        { icon: 'fa-brands fa-pagelines', title: '지속적인 지원', text: '수료 후에도 계속되는 커뮤니티와 지원' },
        { icon: 'fa-solid fa-hand-holding-dollar', title: '합리적인 가격', text: '가치 있는 변화의 여정을 합리적인 가격으로' }
    ];

    const restorationCards = [
        {
            eyebrow: '부모와 자녀',
            title: '아이를 바꾸기 전에, 아이를 이해하는 눈이 필요합니다',
            text: '아이의 행동 뒤에는 각자의 두려움과 욕구가 있고, 부모의 반응 뒤에도 익숙한 패턴이 있습니다.',
            image: images.parenting,
            position: 'center top',
            caption: '행동보다 마음을 이해하는 부모교육',
            points: ['부모의 유형과 양육 패턴', '자녀의 기질과 반응 이해', '반복되는 부모-자녀 갈등 분석'],
            participation: [
                ['우리 가정을 위한 양육 도움', '우리 집의 양육 고민을 우리자녀 기질상담에서 살피고, 필요에 따라 단기·장기 코칭을 협의합니다. 4주 부모교육 워크숍에서는 실제 대화와 대응을 연습합니다.', [
                    ['/#parenting', '우리자녀 기질상담 보기'], ['/parenting-workshop', '4주 부모교육 워크숍']
                ]],
                ['우리 공동체를 위한 부모교육', '교회·기독교기관이 교인 부모님들을 위한 부모교육 세미나 개최를 요청할 수 있습니다.', [
                    ['/parenting-seminar?apply_source=home_programs', '부모교육 세미나 안내']
                ]]
            ]
        },
        {
            eyebrow: '부부와 가정',
            title: '판단을 멈추고, 긍휼과 은혜로 다시 연결되기',
            text: '부부 갈등은 한 번의 사건보다 말투와 침묵, 통제와 회피, 인정 욕구가 반복되며 만들어지는 패턴일 때가 많습니다.',
            image: images.couple,
            position: 'center top',
            caption: '상대를 고치려는 자리에서, 이해하는 자리로',
            points: ['같은 문제로 반복되는 갈등 이해', '배우자의 방어기제를 자극하지 않는 대화', '복음 안에서 안전한 관계 다시 세우기'],
            participation: [
                ['우리 부부를 위한 관계 코칭', '한 번의 상담으로 반복되는 갈등을 살피고, 필요한 변화에 맞춰 단기·장기 코칭을 협의합니다.', [
                    ['/#apply?track=paid&focus=couple&apply_source=home_relationship_couple', '부부 상담·코칭 신청']
                ]],
                ['우리 공동체를 위한 부부 세미나', '교회·기독교기관이 교인 부부를 위해 부부 세미나 개최를 요청할 수 있습니다.', [
                    ['/couple-seminar?apply_source=home_programs', '부부 세미나 안내']
                ]]
            ]
        },
        {
            eyebrow: '사역팀 팀워크',
            title: '다름을 이해하고, 복음 안에서 함께 섬기는 팀으로',
            text: '사역 현장의 오해와 소진은 헌신의 부족이 아니라, 목사·전도사·평신도 사역자마다 다른 동기와 소통 방식이 겹치며 생길 때가 많습니다.',
            image: images.team,
            position: 'center top',
            caption: '함께 섬기는 사역팀의 역할과 소통을 정렬합니다',
            points: ['사역자의 강점과 소명 이해', '리더와 사역팀의 소통·의사결정 패턴', '갈등을 줄이고 동역을 세우는 팀의 언어'],
            participation: [
                ['우리 사역팀을 위한 팀워크', '교인 대상 세미나가 아닙니다. 교회·기관이 사역팀의 소통·역할·갈등을 다루는 세미나·워크숍 개최를 요청할 수 있습니다.', [
                    ['/teamwork-seminar?apply_source=home_programs', '사역팀 팀워크 안내']
                ]]
            ]
        }
    ];

    const recommendationItems = [
        '깨어진 관계로 고통 중에 계신 분',
        '배우자와의 관계를 더 건강히 세우고 싶은 분',
        '아이의 기질을 이해하고 맞춤육아를 하고 싶은 분',
        '하나님이 창조하신 진짜 나를 발견하고 성장하고 싶은 분'
    ];

    return `
        <div class="bg-[#fcfbf6] text-er-ink">
            <section class="relative overflow-hidden bg-er-base">
                <div class="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_12%_12%,rgba(236,229,211,0.75),transparent_34%),linear-gradient(90deg,#fbfaf5_0%,#fbfaf5_43%,rgba(251,250,245,0)_70%)]"></div>
                <div class="relative mx-auto grid min-h-[720px] max-w-[1520px] lg:grid-cols-[minmax(0,0.95fr)_minmax(520px,1.05fr)]">
                    <div class="relative z-10 px-6 pb-10 pt-7 sm:px-10 sm:pt-14 lg:px-12 lg:pb-16 lg:pt-20 xl:px-14">
                        <div class="inline-flex items-center gap-2 rounded-full bg-[#f0f3e8] px-4 py-2 text-xs font-bold text-er-green shadow-sm">
                            <i class="fa-brands fa-pagelines text-[11px]" aria-hidden="true"></i>
                            기독교 에니어그램으로 회복을 배우는 곳
                        </div>

                        <h1 class="font-display mt-6 max-w-3xl text-[2.18rem] font-extrabold leading-[1.28] tracking-[-0.03em] text-er-ink break-keep sm:mt-8 sm:text-5xl sm:leading-[1.28] lg:text-[3.05rem] xl:text-[3.35rem]">
                            하나님이 지으신<br>
                            나를 발견하고,<br>
                            너를 이해하며,<br>
                            <span class="text-[#68785a]">함께 회복되어 가는 우리</span>
                        </h1>

                        <p class="mt-4 max-w-2xl text-base font-medium leading-[1.75] text-[#5f6258] break-keep sm:mt-6 sm:text-lg">
                            ER은 기독교 세계관과 에니어그램을 바탕으로 자신과 타인을 깊이 이해하고, 그리스도의 복음 안에서 하나님이 주신 고유한 아름다움을 회복하여 사람을 살리고 공동체를 세우며 세상을 섬기는 여정을 함께합니다.
                        </p>

                        <p class="mt-4 text-sm">
                            <a href="/christian-enneagram/" class="inline-flex min-h-11 items-center font-semibold text-er-green underline underline-offset-4 hover:text-er-greenDark">기독교 에니어그램이란? ER의 관점 읽기</a>
                        </p>

                        ${showBasicCourseRecruitment ? `
                        <div class="mt-5 max-w-2xl rounded-2xl border border-[#d8cbb7] bg-er-surface/95 p-4 text-left shadow-[0_16px_32px_rgba(63,50,33,0.12)]">
                            <div class="flex items-start justify-between gap-3">
                                <div class="min-w-0">
                                    <span class="inline-flex rounded-full bg-er-greenTint px-2.5 py-1 text-[10px] font-black text-er-green ring-1 ring-[#dce7cd]">모집 중</span>
                                    <p class="mt-2 text-xl font-black leading-tight tracking-[-0.01em] text-er-ink break-keep">에니어그램 8주 기본과정 모집 중</p>
                                    <p class="mt-1 text-xs font-bold text-[#6f6b60] break-keep">연 3회 · Spring · 여름 · 가을 · 정원 8명</p>
                                </div>
                                <button onclick="renderSection('apply', { track: 'paid', focus: 'enneagram_basic', apply_source: 'home_hero_offer' })" class="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-er-green px-4 text-xs font-extrabold text-white shadow-[0_10px_20px_rgba(101,116,83,0.2)] transition-all hover:bg-er-greenDark active:scale-95">신청</button>
                            </div>
                        </div>
                        ` : `
                        <div class="mt-5 max-w-2xl rounded-2xl border border-[#d8cbb7] bg-er-surface/95 p-4 text-left shadow-[0_16px_32px_rgba(63,50,33,0.12)]">
                            <div class="flex items-start justify-between gap-3">
                                <div class="min-w-0">
                                    <span class="inline-flex rounded-full bg-er-greenTint px-2.5 py-1 text-[10px] font-black text-er-green ring-1 ring-[#dce7cd]">안내</span>
                                    <p class="mt-2 text-xl font-black leading-tight tracking-[-0.01em] text-er-ink break-keep">기본과정 연 3회 안내</p>
                                    <p class="mt-1 text-xs font-bold text-[#6f6b60] break-keep">과정 소개는 계속 열려 있습니다</p>
                                </div>
                                <button onclick="window.location.href='/basic-course.html'" class="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-er-green px-4 text-xs font-extrabold text-white shadow-[0_10px_20px_rgba(101,116,83,0.2)] transition-all hover:bg-er-greenDark active:scale-95">안내</button>
                            </div>
                        </div>
                        `}

                        <div class="mt-6 grid max-w-3xl gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
                            ${benefits.map((item) => `
                                <div class="flex items-start gap-2.5 sm:gap-3">
                                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f4efe6] text-[#68785a] ring-1 ring-[#e8dfcf] sm:h-11 sm:w-11">
                                        <i class="${item.icon} text-base" aria-hidden="true"></i>
                                    </span>
                                    <span>
                                        <span class="block text-sm font-extrabold text-[#2c2e26] break-keep">${item.title}</span>
                                        <span class="mt-1 block text-xs font-medium text-[#858174] break-keep sm:block">${item.text}</span>
                                    </span>
                                </div>
                            `).join('')}
                        </div>

                        <div class="mt-7 flex max-w-2xl flex-col gap-3 sm:mt-9 sm:flex-row">
                            <button onclick="document.getElementById('home-featured-programs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })" class="inline-flex min-h-[3.4rem] flex-1 items-center justify-center gap-2 rounded-lg bg-er-green px-6 py-4 text-sm font-extrabold text-white shadow-[0_18px_36px_rgba(101,116,83,0.18)] transition-all hover:-translate-y-0.5 hover:bg-er-greenDark active:scale-95">
                                대표 프로그램 살펴보기
                                <i class="fas fa-arrow-right text-xs opacity-80" aria-hidden="true"></i>
                            </button>
                            <button onclick="renderSection('test')" class="inline-flex min-h-[3.4rem] flex-1 items-center justify-center gap-2 rounded-lg border border-[#ded6c8] bg-white/80 px-6 py-4 text-sm font-extrabold text-er-ink shadow-sm transition-all hover:border-[#7f8b68] hover:bg-white active:scale-95">
                                에니어그램 기질 검사
                                <i class="far fa-clipboard text-xs text-[#68785a]" aria-hidden="true"></i>
                            </button>
                        </div>
                    </div>

                    <div class="absolute inset-x-0 top-0 h-[600px] overflow-hidden sm:relative sm:inset-auto sm:h-auto sm:min-h-[500px] lg:min-h-[720px]">
                        <img src="${images.background.src}" srcset="${images.background.srcset}" sizes="(min-width: 1520px) 798px, (min-width: 1024px) 53vw, 100vw" width="1535" height="864" fetchpriority="high" decoding="async" alt="" class="absolute inset-0 h-full w-full object-cover object-[72%_center] opacity-60 sm:object-right sm:opacity-100" style="filter:saturate(1.02) contrast(0.98) brightness(1.05);">
                        <div class="absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-er-base via-er-base/70 to-transparent lg:block"></div>
                        <div class="absolute inset-0 bg-gradient-to-t from-[#f4efe6]/20 via-transparent to-white/10"></div>
                        <div class="absolute inset-0 bg-gradient-to-b from-er-base/45 via-er-base/55 to-er-base sm:hidden"></div>

                    </div>
                </div>
            </section>

            <section class="relative bg-[#405239] px-4 sm:px-6">
                <div class="mx-auto grid grid-cols-2 max-w-[1170px] py-3 md:grid-cols-3">
                    ${stats.map((stat, index) => `
                        <div class="border-white/20 px-2 py-4 text-center sm:px-5 sm:py-6 ${index === 0 ? 'col-span-2 border-b md:col-span-1 md:border-b-0' : 'md:border-l'} ${index === 2 ? 'border-l' : ''}">
                            <p class="text-2xl font-extrabold text-er-surface lg:text-3xl">${stat.value}</p>
                            <p class="mt-1 text-sm font-medium text-er-surface/90 break-keep">${stat.label}</p>
                            ${stat.date ? `<p class="mt-1 text-xs text-er-surface/90">${stat.date}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
            </section>

            <section aria-labelledby="seminar-hosts-title" class="seminar-hosts border-b border-er-sand bg-er-surface py-9 lg:py-12">
                <h2 id="seminar-hosts-title" class="text-center text-xl font-extrabold tracking-tight text-er-inkSoft lg:text-2xl">${oliveBranch}함께한 교회와 기관${oliveBranch}</h2>
                <p class="mt-2 px-5 text-center text-sm text-er-muted break-keep">ER 세미나로 만난 한국·미국·인도의 공동체입니다.</p>
                <button type="button" aria-controls="seminar-host-list" aria-expanded="false"
                    onclick="this.setAttribute('aria-expanded', this.getAttribute('aria-expanded') !== 'true')"
                    class="mx-auto min-h-11 px-4 text-sm text-er-greenDark hover:underline">
                    <span>멈추고 모두 보기</span><span>다시 재생</span>
                </button>
                <div id="seminar-host-list" class="mt-6">
                    <div class="seminar-track">
                        <ul>${hostItems}</ul>
                        <ul aria-hidden="true">${hostItems}</ul>
                    </div>
                </div>
            </section>

            <section class="mx-auto max-w-[1380px] px-5 pt-12 sm:px-10 lg:px-16 lg:pt-20">
                <div class="text-er-inkSoft">
                    <div class="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-14">
                        <div>
                            <div class="flex items-center gap-4">
                                <div class="h-px w-24 bg-[#dfd6c2]"></div>
                            </div>
                            <p class="mt-6 text-sm font-black text-er-green">회복의 도구, 에니어그램</p>
                            <h2 class="mt-3 max-w-xl text-3xl font-black leading-tight tracking-[-0.02em] text-er-inkSoft break-keep sm:text-4xl">
                                같은 자리에서 반복되는 갈등을<br>
                                <span class="text-er-green">다른 시선으로 봅니다</span>
                            </h2>
                            <p class="mt-5 max-w-2xl text-sm font-medium leading-8 text-[#65675f] break-keep sm:text-base">
                                ER은 갈등을 단순한 성격 차이로만 설명하지 않습니다. 그 안에 숨어 있는 두려움, 욕구, 방어 방식, 상처와 관계 패턴을 복음 안에서 조명하고 회복의 방향을 함께 찾아갑니다.
                            </p>
                        </div>

                        <div class="rounded-xl bg-[#eeefe5] p-5 sm:p-7">
                            <h3 class="text-lg font-black text-er-inkSoft break-keep">이런 분께 추천합니다</h3>
                            <div class="mt-4 grid gap-3 sm:grid-cols-2">
                                ${recommendationItems.map((item) => `
                                    <div class="flex items-start gap-3 py-2">
                                        <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e7efdc] text-[10px] text-er-green">
                                            <i class="fas fa-check" aria-hidden="true"></i>
                                        </span>
                                        <p class="text-sm font-bold leading-6 text-er-body break-keep">${item}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <section id="er-restoration-journey" aria-labelledby="journey-title" class="mt-10 scroll-mt-24 border-t border-er-sand pt-8 break-keep">
                        <h2 id="journey-title" class="text-2xl font-extrabold tracking-tight">ER의 회복 여정</h2>
                        <ol class="mt-5 grid gap-4 lg:grid-cols-4 lg:gap-8">
                            ${journey.map(([title, description], index) => `
                                <li class="grid grid-cols-[4rem_1fr] items-baseline gap-3 lg:block">
                                    <h3 class="text-lg font-extrabold text-er-greenDark">
                                        ${title}${index < journey.length - 1 ? '<span aria-hidden="true" class="ml-3 hidden text-er-green lg:inline">→</span>' : ''}
                                    </h3>
                                    <p class="text-[0.95rem] leading-7 text-er-body lg:mt-2">${description}</p>
                                </li>
                            `).join('')}
                        </ol>
                    </section>

                    <div class="mt-10 lg:mt-14">
                        ${restorationCards.map((card) => `
                            <article class="group grid items-center gap-6 border-t border-[#d6d6ca] py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
                                <div class="aspect-[16/10] overflow-hidden rounded-lg bg-er-greenTint lg:aspect-[1.08] lg:group-even:col-start-2 lg:group-even:row-start-1">
                                    <img src="${card.image.src}" srcset="${card.image.srcset}" sizes="(min-width: 1380px) 594px, (min-width: 1024px) 44vw, 94vw" width="${card.image.width}" height="${card.image.height}" loading="lazy" decoding="async" alt="" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" style="object-position:${card.position}; filter:saturate(0.96) brightness(1.04);">
                                </div>
                                <div>
                                    <p class="inline-flex rounded-full bg-er-greenTint px-3 py-1 text-xs font-black text-er-green ring-1 ring-[#dce5ce]">${card.eyebrow}</p>
                                    <p class="mt-4 text-base font-bold leading-6 text-er-green break-keep">${card.caption}</p>
                                    <h3 class="mt-2 text-2xl font-extrabold leading-snug tracking-[-0.04em] text-er-inkSoft break-keep lg:text-3xl">${card.title}</h3>
                                    <p class="mt-4 text-base font-medium leading-7 text-[#65675f] break-keep">${card.text}</p>
                                    <ul class="mt-5 space-y-2.5">
                                        ${card.points.map((point) => `
                                            <li class="flex items-start gap-2 text-sm font-semibold text-er-body break-keep">
                                                <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a956f]"></span>
                                                <span>${point}</span>
                                            </li>
                                        `).join('')}
                                    </ul>
                                    ${renderHomeParticipation(card.participation)}
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>
            </section>

            <section id="home-featured-programs" class="mx-auto max-w-[1380px] scroll-mt-24 px-5 pb-12 sm:px-10 lg:px-16 lg:pb-20">
                <div class="border-t border-[#d6d6ca] pt-12 lg:pt-16">
                    <div class="space-y-16 lg:space-y-20">
                        <div>
                            <p class="text-sm font-black text-er-green">ER의 대표 프로그램</p>
                            <h2 class="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#36472f] break-keep lg:text-[2.5rem]">검사·상담부터 교회 세미나까지</h2>
                            <p class="mt-3 text-sm font-semibold leading-7 text-er-muted break-keep">개인은 검사·상담·4주 워크숍으로, 교회·기관은 부모교육·부부 세미나와 사역팀 팀워크 개최 문의로 이어집니다.</p>

                            <div class="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-x-7 lg:grid-cols-3 lg:gap-x-9">
                                ${programCards.map((card) => `
                                    <article class="group flex flex-col pb-7">
                                        <div class="relative aspect-[1.55] overflow-hidden rounded-lg bg-er-greenTint">
                                            <img src="${card.image.src}" srcset="${card.image.srcset}" sizes="(min-width: 1380px) 394px, (min-width: 1024px) 29vw, (min-width: 640px) 45vw, 94vw" width="${card.image.width}" height="${card.image.height}" loading="lazy" decoding="async" alt="" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" style="object-position:${card.position}; filter:saturate(0.95) brightness(1.08);">
                                            <span class="absolute left-3 top-3 rounded-full bg-er-green px-3 py-1 text-[10px] font-black text-er-surface shadow-sm">${card.badge}</span>
                                        </div>
                                        <div class="flex flex-1 flex-col pt-5">
                                            <h3 class="text-[1.375rem] font-extrabold leading-snug tracking-[-0.035em] text-er-inkSoft break-keep">${card.title}</h3>
                                            <p class="mt-3 text-sm font-medium leading-7 text-[#696a62] break-keep">${card.text}</p>
                                            ${card.participation ? renderHomeParticipation(card.participation) : `
                                                <div class="mt-auto pt-6">
                                                    <p class="text-sm font-normal leading-6 text-er-body break-keep">${card.price}</p>
                                                    ${card.note ? `<p class="mt-1 text-sm font-normal leading-6 text-er-muted break-keep">${card.note}</p>` : ''}
                                                    <button onclick="${card.action}" class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#dccfbc] bg-er-surface px-4 py-3 text-sm font-extrabold text-er-inkSoft transition-all hover:border-er-green hover:bg-er-green hover:text-er-surface">${card.button}</button>
                                                </div>
                                            `}
                                        </div>
                                    </article>
                                `).join('')}
                            </div>
                        </div>

                        <div class="rounded-xl bg-[#ebeee3] px-6 py-10 sm:p-10 lg:p-14">
                            <p class="text-sm font-black text-[#7a766a]">함께한 사람들의 이야기</p>
                            <h2 class="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#36472f] break-keep lg:text-[2.5rem]">변화를 경험한 사람들의 진솔한 후기</h2>

                            <div class="mt-8 grid gap-8 lg:grid-cols-3">
                                ${testimonials.map((item) => `
                                    <article class="flex flex-col border-t border-[#bec8b2] pt-6">
                                        <p class="mb-6 text-base font-semibold leading-8 text-[#3e4039] break-keep">“${item.quote}”</p>
                                        <div class="mt-auto flex items-center justify-between gap-4">
                                            <p class="text-sm font-extrabold text-er-muted break-keep">${item.person} <span class="mx-2 text-[#cfc5b6]">|</span> ${item.label}</p>
                                            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e7efdc] text-sm font-black text-er-green ring-4 ring-er-surface">${item.avatar}</div>
                                        </div>
                                    </article>
                                `).join('')}
                            </div>

                        </div>
                    </div>

                    <div class="mt-10 overflow-hidden rounded-2xl border border-[#d8cbb8] bg-er-green text-er-surface shadow-[0_24px_60px_rgba(101,116,83,0.18)]">
                        <div class="relative min-h-[21rem] px-6 py-10 sm:px-10 lg:px-20 lg:py-14">
                            <img src="assets/er-visual/home-green-seat-764.webp" srcset="assets/er-visual/home-green-seat-480.webp 480w, assets/er-visual/home-green-seat-764.webp 764w" sizes="(min-width: 1480px) 1344px, 100vw" width="764" height="391" loading="lazy" decoding="async" alt="" class="absolute inset-0 h-full w-full object-cover" style="object-position:center right; filter:saturate(0.94) brightness(0.92);">
                            <div class="absolute inset-0 bg-gradient-to-r from-er-greenDeep via-[#3f5530]/88 to-er-greenDeep/12"></div>
                            <div class="relative max-w-xl">
                                <h2 class="text-3xl font-black leading-tight tracking-[-0.02em] break-keep sm:text-4xl">지금, 당신의 변화를 시작하세요</h2>
                                <p class="mt-5 text-base font-bold leading-8 text-er-surface/88 break-keep">작은 용기가 큰 변화를 만듭니다.<br>ER이 당신의 여정을 함께할게요.</p>
                                <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                    <button onclick="renderSection('apply', { track: 'paid' })" class="inline-flex min-h-[3.5rem] min-w-[14rem] items-center justify-center rounded-xl bg-er-surface px-8 py-4 text-sm font-black text-er-inkSoft shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5 hover:bg-[#f5efe5]">상담·코칭 신청</button>
                                    <a href="/church-programs" class="inline-flex min-h-[3.5rem] min-w-[14rem] items-center justify-center rounded-xl border border-er-surface/42 bg-er-surface/5 px-8 py-4 text-sm font-black text-er-surface transition-all hover:-translate-y-0.5 hover:bg-er-surface/12">교회·기관 개최 문의</a>
                                    <button onclick="renderSection('test')" class="inline-flex min-h-[3.5rem] min-w-[14rem] items-center justify-center rounded-xl border border-er-surface/42 bg-er-surface/5 px-8 py-4 text-sm font-black text-er-surface transition-all hover:-translate-y-0.5 hover:bg-er-surface/12">무료 검사로 시작하기</button>
                                </div>
                            </div>
                        </div>

                        <div class="grid gap-0 bg-er-surface text-er-inkSoft sm:grid-cols-2 lg:grid-cols-4">
                            ${footerBenefits.map((item, index) => `
                                <div class="flex items-start gap-4 px-6 py-6 ${index > 0 ? 'lg:border-l lg:border-[#ebe2d4]' : ''}">
                                    <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f2eedf] text-xl text-er-green">
                                        <i class="${item.icon}" aria-hidden="true"></i>
                                    </span>
                                    <span>
                                        <span class="block text-base font-black break-keep">${item.title}</span>
                                        <span class="mt-1.5 block text-sm font-medium leading-relaxed text-[#73756b] break-keep">${item.text}</span>
                                    </span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;
}
