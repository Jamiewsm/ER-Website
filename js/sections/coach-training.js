// ER Section: Coach Training
function renderAdvancedStudyCourse(course) {
    const required = course.required
        ? '<span class="shrink-0 px-2.5 py-1 rounded-full border border-er-green/30 text-er-green text-[10px] font-bold">필수</span>'
        : '<span class="shrink-0 px-2.5 py-1 rounded-full border border-er-sand text-er-muted text-[10px] font-bold">선택</span>';
    return `
        <article class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5 flex flex-col gap-3">
            <div class="flex items-start justify-between gap-3">
                <div>
                    <p class="text-[10px] font-bold tracking-wider text-er-green uppercase">${course.code}</p>
                    <h4 class="mt-1 text-base font-bold text-er-inkSoft break-keep">${course.title}</h4>
                </div>
                ${required}
            </div>
            <p class="text-sm text-er-body leading-relaxed break-keep">${course.blurb}</p>
        </article>
    `;
}

function renderCoachTraining() {
    const theoryCourses = [
        {
            code: '101',
            title: '하위유형 스터디 I',
            required: true,
            blurb: '본능과 하위유형의 기초, 유형별 고착의 결을 함께 살핍니다. 1급 과정 지원을 위한 필수 심화입니다.'
        },
        {
            code: '102',
            title: '하위유형 스터디 II',
            required: false,
            blurb: '101에서 다룬 하위유형을 더 깊게 확장하고, 역유형과 관계 장면에서의 패턴을 다룹니다.'
        },
        {
            code: '103',
            title: '트라이타입 스터디',
            required: false,
            blurb: '머리·가슴·장의 조합으로 나타나는 트라이타입을 살펴 자기이해와 타인 이해의 폭을 넓힙니다.'
        },
        {
            code: '104',
            title: '습관의 고리 스터디',
            required: false,
            blurb: '반복되는 습관의 고리를 알아차리고, 일상의 반응을 부드럽게 바꾸는 연습을 나눕니다.'
        }
    ];
    const lifeCourses = [
        {
            code: '201',
            title: '자녀교육',
            required: false,
            blurb: '자녀의 기질과 부모인 나의 유형을 함께 보며, 양육의 긴장과 돌봄을 구체적 장면으로 풀어갑니다.'
        },
        {
            code: '202',
            title: '커플·부부 관계',
            required: false,
            blurb: '가까운 관계에서 반복되는 갈등과 돌봄의 패턴을 에니어그램으로 읽고, 대화의 여지를 넓힙니다.'
        },
        {
            code: '203',
            title: '직장생활',
            required: false,
            blurb: '일터의 역할·경계·협업 장면에서 드러나는 동기를 살펴 관계와 일의 리듬을 정리합니다.'
        }
    ];
    const storyCourses = [
        {
            code: '301',
            title: '성경인물 스터디',
            required: false,
            blurb: '성경 인물의 이야기를 통해 동기와 고착, 회복의 장면을 함께 읽고 자기 삶에 연결합니다.'
        },
        {
            code: '302',
            title: '드라마 스터디',
            required: false,
            blurb: '드라마 속 인물과 관계를 관찰하며, 유형·하위유형의 언어를 현장감 있게 익힙니다.'
        }
    ];

    return `
        <div class="bg-er-base min-h-screen">
            <div class="er-edition">
                <section class="pub-hero" style="--scene:url(/images/chair.png)">
                    <div class="pub-wrap">
                        <div class="pub-ey">Coach training　 /　 ER 전문가 과정</div>
                        <h1>나의 회복에서,<br>다른 사람의 회복을<br>돕는 사람으로.</h1>
                        <p>내 이야기를 이해하는 데서 출발해, 다른 사람의 이야기를 듣고 함께 걸어가는 코치로 성장합니다.</p>
                        <div class="pub-row">
                            <button type="button" class="pub-btn" aria-controls="path" onclick="focusProgramContent('path')">성장 단계 살펴보기　↓</button>
                            <button type="button" class="pub-line" aria-controls="er-cert-title" onclick="focusProgramContent('er-cert-title')">과정 상세 안내 ↓</button>
                        </div>
                    </div>
                </section>
                <div id="path" tabindex="-1">
                    <section>
                        <div class="pub-wrap pub-pad">
                            <div class="pub-ey">Growth path　 /　 단계별 안내</div>
                            <h2>지금 어디에서 시작할까요?</h2>
                            <p class="pub-intro">성경적 에니어그램 8주 기본과정, 101 하위유형 스터디, 선택 심화, 1년 코칭스쿨로 이어집니다. 심화 스터디 중 코칭스쿨 지원에는 101만 필수입니다.</p><br>
                            <div class="pub-step">
                                <div class="pub-label">01</div>
                                <div>
                                    <h3>성경적 에니어그램 8주 기본과정</h3>
                                    <small>자신을 이해하는 시간</small>
                                </div>
                                <div>
                                    <p>내가 어떤 상황에서 마음을 닫는지, 비슷한 갈등을 왜 반복하는지 실제 경험을 통해 살핍니다.</p>
                                    <div class="pub-prompt">온라인 강의와 1:1 멘토링 총 5회 · 수료 후 2급 검정 응시 가능</div>
                                    <a class="pub-line" href="/basic-course">기본과정 일정 보기 →</a>
                                </div>
                            </div>
                            <div class="pub-step">
                                <div class="pub-label">02</div>
                                <div>
                                    <h3>101 하위유형 스터디</h3>
                                    <small>같은 유형 안의 차이를 배우는 시간</small>
                                </div>
                                <div>
                                    <p>나와 같은 유형이라도 무엇에 주의를 기울이는지에 따라 삶의 모습이 달라집니다. 서로의 경험을 듣고 해석을 넓힙니다.</p>
                                    <div class="pub-prompt">기본과정 수료 후 · 101 필수 · 201 등 추가 심화는 선택</div>
                                    <button type="button" class="pub-line" aria-controls="study-list" onclick="focusProgramContent('study-list')">심화과정 살펴보기 ↓</button>
                                </div>
                            </div>
                            <div class="pub-step">
                                <div class="pub-label">03</div>
                                <div>
                                    <h3>1년 코칭스쿨</h3>
                                    <small>곁에서 듣고 질문하는 연습</small>
                                </div>
                                <div>
                                    <p>자신의 반응을 알아차리며 상대가 스스로 이야기를 풀어 가도록 돕습니다. 코칭 기술과 강의 훈련을 통합 실습으로 연결합니다.</p>
                                    <div class="pub-prompt">2급 취득과 101 수료 후 지원 · 이수 후 1급 검정 응시 가능</div>
                                    <button type="button" class="pub-line" aria-controls="coach-tracks" onclick="focusProgramContent('coach-tracks')">코치 훈련 살펴보기 ↓</button>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
            <div class="px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div class="max-w-6xl mx-auto">
                <section aria-labelledby="er-cert-title" class="er-course-intro mb-8">
                    <div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                        <div>
                            <p class="text-[10px] font-bold tracking-[0.18em] uppercase text-er-green">Registered Private Qualification</p>
                            <h3 id="er-cert-title" tabindex="-1" class="mt-2 text-xl md:text-2xl font-bold text-er-inkSoft break-keep">ER에니어그램전문가</h3>
                            <p class="mt-2 text-sm text-er-body leading-relaxed break-keep max-w-2xl">등록 민간자격(제 2026-008332호). 발급기관은 에니어그램 포 레스토레이션입니다. 국가 공인자격이 아니며, 과정 수료만으로 자동 발급되지 않습니다.</p>
                        </div>
                        <div class="rounded-2xl border border-er-green/30 bg-er-greenTint/40 px-5 py-4 min-w-[16rem]">
                            <p class="text-[10px] font-bold tracking-wider uppercase text-er-green">민간자격 등록번호</p>
                            <p class="mt-1 font-display text-lg md:text-xl font-extrabold text-er-inkSoft tracking-tight">제 2026-008332호</p>
                        </div>
                    </div>

                    <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <article class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5">
                            <div class="flex items-center justify-between gap-3">
                                <h4 class="text-base font-bold text-er-inkSoft break-keep">ER에니어그램전문가 2급</h4>
                                <span class="shrink-0 px-2.5 py-1 rounded-full border border-er-green/30 text-er-green text-[10px] font-bold">2급</span>
                            </div>
                            <p class="mt-3 text-sm text-er-body leading-relaxed break-keep">기본과정 수료 후 2급 검정에 응시해 취득합니다.</p>
                        </article>
                        <article class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5">
                            <div class="flex items-center justify-between gap-3">
                                <h4 class="text-base font-bold text-er-inkSoft break-keep">ER에니어그램전문가 1급</h4>
                                <span class="shrink-0 px-2.5 py-1 rounded-full border border-er-green/30 text-er-green text-[10px] font-bold">1급</span>
                            </div>
                            <p class="mt-3 text-sm text-er-body leading-relaxed break-keep">2급 + 101 하위유형 스터디 + 1년 코치훈련 이수 후 1급 검정에 응시합니다.</p>
                        </article>
                    </div>

                    <div class="mt-5 rounded-2xl bg-er-greenTint border border-er-green/20 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-er-body">
                        <p class="break-keep leading-relaxed">비용·환불·발급기관·공인 아님 고지 등 표시의무 상세는 자격 전용 페이지에 모아 두었습니다.</p>
                        <a href="/enneagram-certification/" class="shrink-0 inline-flex px-4 py-2 rounded-full bg-er-green text-white font-bold hover:bg-er-greenDark transition-colors">
                            자격 안내 자세히 보기
                        </a>
                    </div>
                </section>

                <div id="advanced-studies" class="program-target">
                    ${renderProgramIntro('advanced')}
                    <div id="study-list" tabindex="-1" class="program-target space-y-8 bg-er-surface rounded-2xl p-6 md:p-8">
                        <div>
                            <div class="flex items-center gap-2 mb-3">
                                <h4 class="text-base font-bold text-er-inkSoft break-keep">100 · 이론·자기 심화</h4>
                                <span class="text-xs text-er-muted">필수 101 + 선택</span>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${theoryCourses.map(renderAdvancedStudyCourse).join('')}
                            </div>
                        </div>
                        <div>
                            <div class="flex items-center gap-2 mb-3">
                                <h4 class="text-base font-bold text-er-inkSoft break-keep">200 · 삶·관계 적용</h4>
                                <span class="text-xs text-er-muted">선택</span>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                ${lifeCourses.map(renderAdvancedStudyCourse).join('')}
                            </div>
                        </div>
                        <div>
                            <div class="flex items-center gap-2 mb-3">
                                <h4 class="text-base font-bold text-er-inkSoft break-keep">300 · 이야기·문화 스터디</h4>
                                <span class="text-xs text-er-muted">선택</span>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${storyCourses.map(renderAdvancedStudyCourse).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                ${renderProgramIntro('coach')}
                <div id="coach-tracks" tabindex="-1" class="program-target rounded-[2rem] bg-er-surface border border-er-sand/60 p-6 md:p-8 shadow-soft">
                    <h4 class="text-lg font-bold text-er-inkSoft mb-3">1년 코칭스쿨 의무 트랙 (요약)</h4>
                    <div class="grid md:grid-cols-2 gap-4 text-sm text-er-body mb-4">
                        ${[
                            ['A. Formation Track', '개인 회복/성장, 월 1회 Formation Lab, N번 보고서, 연말 리트릿 연계'],
                            ['B. ER 전문 강사 트랙', '복음적 재해석 역량, 격주 스터디, 독서/요약/강의법 훈련'],
                            ['C. 코칭 스킬 트랙', '월 1회 Coaching Lab, 이론·윤리·경계선·롤플레잉 기반 실전 훈련'],
                            ['D. 통합 실습 트랙', '강의/상담 참관, 옵저베이션 보고서, 코티칭, 스터디 리딩']
                        ].map(([title, body]) => `
                        <div class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5">
                            <p class="font-bold text-er-inkSoft mb-2">${title}</p>
                            <p>${body}</p>
                        </div>`).join('')}
                    </div>
                    <h4 class="text-base font-bold text-er-inkSoft mb-3">한 달 운영 샘플 (주 1회 모임 구조)</h4>
                    <div class="grid md:grid-cols-2 gap-4 text-sm text-er-body">
                        <div class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5">
                            <p>1) Formation Lab 월 1회</p>
                            <p>2) 스터디 모임 격주 1회</p>
                            <p>3) Coaching Lab 월 1회</p>
                            <p>4) 실습/참관: 기회별 진행</p>
                        </div>
                        <div class="rounded-2xl bg-er-base/60 border border-er-sand/50 p-5">
                            <p>5) 연중 소임 강의법 학기 수료</p>
                            <p>6) 연 1~2회 리트릿</p>
                            <p>7) 개인 과제: N번 보고서/스터디 보고서/코칭랩 과제/실습 보고서/연간 독서 3권</p>
                        </div>
                    </div>
                    <p class="mt-4 text-xs text-er-muted break-keep">연말 리트릿에서 한 해를 정리하고, 다음 해 개인 훈련 목표를 수립합니다.</p>
                    <div class="mt-6 rounded-2xl bg-er-greenTint/50 border border-er-sand/60 p-5">
                        <p class="text-sm text-er-body leading-relaxed break-keep">전문가 과정 전체를 별도 기수로 모집하거나 별도 신청을 받지 않습니다. 시작을 원하시면 현재 모집 중인 성경적 에니어그램 8주 기본과정부터 확인해 주세요.</p>
                        <a href="/basic-course.html" class="mt-4 inline-flex px-6 py-3 rounded-full bg-er-green text-white text-sm font-bold hover:bg-er-greenDark transition-all">
                            현재 기본과정 안내 보기
                        </a>
                    </div>
                </div>
            </div>
            </div>
        </div>
    `;
}
