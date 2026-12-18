// Public program introductions. Only fixed editorial content belongs here.
const programIntroductions = {
    test: {
        name: '에니어그램 유형검사', label: 'SELF DISCOVERY',
        headline: '내게 가까운 단어에서<br>시작해 보세요.',
        description: '81개의 단어와 일상의 이야기를 따라가며 내 선택에 자주 담기는 마음을 살펴봅니다.',
        action: '내러티브 테스트 시작', target: 'test-start',
        facts: [['첫 단계', '단어 81개'], ['응답 방식', '예 · 모르겠다 · 아니요'], ['지원 언어', '한국어 · 영어']],
        question: '검사는 어떻게 진행되나요?',
        answer: '단어 하나를 두고 오래 고민하지 않아도 괜찮아요. 평소 내 모습과 가까운지 답하고, 이어지는 이야기 속에서 내 마음을 살펴보세요.'
    },
    advanced: {
        name: '에니어그램 심화과정', label: 'ADVANCED STUDIES',
        headline: '같은 유형인데도<br>왜 다르게 반응할까요?',
        description: '기본과정에서 찾은 내 유형을 출발점으로, 본능과 관계 속에서 드러나는 차이를 실제 사례로 탐구합니다.',
        action: '스터디별 주제 보기', target: 'study-list',
        facts: [['참여 대상', '기본과정 수료자'], ['1급 과정 지원 필수', '101 하위유형 스터디'], ['선택 심화', '이론 · 생활 · 이야기']],
        question: '어떤 순서로 배우나요?',
        answer: '101에서 본능과 하위유형을 살펴봅니다. 이후 관심에 따라 102–104 이론 스터디, 200번대 생활 주제, 300번대 성경 인물과 드라마 스터디를 선택할 수 있습니다.'
    },
    parenting: {
        name: '4주 부모교육 워크숍', label: 'PARENTING',
        headline: '오늘 저녁, 아이에게<br>어떤 말을 건넬까요?',
        description: '집에서 자꾸 반복되는 갈등 한 장면을 가져오세요. 아이가 보내는 신호를 읽고, 다음에 건넬 말을 함께 연습합니다.',
        action: '4주 일정 알림 받기', href: '/#apply?track=paid&amp;focus=parenting_workshop',
        secondary: { text: '교회·기관 부모교육 세미나 문의', href: '/#apply?track=org&amp;focus=parenting_seminar' },
        facts: [['참여 대상', '부모 · 보호자'], ['참여 조건', '기본과정 수료 무관'], ['모집 상태', '다음 일정 알림 접수']],
        question: '한 주씩 무엇을 연습하나요?',
        answer: '1주차에는 갈등이 시작되는 순간을 찾고, 2주차에는 아이의 신호를 읽습니다. 3주차에는 다른 말과 행동을 연습하고, 4주차에 우리 집 실천 계획을 세웁니다. 일정과 참가비는 확정 후 안내합니다.'
    },
    couple: {
        name: '부부 관계 코칭', label: 'COUPLES',
        headline: '말을 꺼내는 사람과<br>잠시 멈추고 싶은 사람',
        description: '한 사람은 지금 풀고 싶고, 다른 사람은 생각할 시간이 필요할 때. 두 분의 대화가 멈추는 순간을 함께 돌아봅니다.',
        action: '부부 코칭 신청', href: '/#apply?track=paid&amp;focus=couple',
        secondary: { text: '교회·기관 부부 세미나 문의', href: '/#apply?track=org&amp;focus=couple_seminar' },
        facts: [['참여 대상', '부부 두 사람'], ['진행 단위', '1회 코칭'], ['비용', '$220']],
        question: '두 사람이 함께 다루는 것',
        answer: '최근 서로의 뜻이 엇갈린 장면에서 각자가 지키고 싶었던 것이 무엇인지 살펴봅니다. 다음 대화에서 시도할 표현을 함께 정합니다.'
    },
    team: {
        name: '사역팀 팀워크 세미나', label: 'MINISTRY TEAMS',
        headline: '같은 비전을 품고도<br>회의가 자꾸 엇갈릴 때',
        description: '결정을 서두르는 사람과 더 듣고 싶은 사람. 사역팀 안에서 서로의 일하는 방식을 이해하고 역할과 소통의 기준을 세웁니다.',
        action: '기관 세미나 개최 문의', href: '/#apply?track=org&amp;focus=teamwork_seminar',
        note: '대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담',
        facts: [['초청 대상', '교회 · 선교단체'], ['2시간', '기관당 $450'], ['4시간', '기관당 $850']],
        question: '어떤 팀에 적합한가요?',
        answer: '의사결정이 자꾸 미뤄지거나 역할이 겹쳐 갈등을 겪는 목회자·전도사·평신도 사역팀을 위한 세미나입니다. 희망 일정과 예상 인원을 알려주세요.'
    },
    coach: {
        name: '1년 코칭스쿨', label: 'COACH TRAINING',
        headline: '한 사람의 이야기를<br>끝까지 듣는 코치로',
        description: '자신의 회복을 돌아보며 질문하고 경청하는 법을 익힙니다. 강의 참관과 코칭 실습을 거쳐 한 사람의 성장을 돕는 역량을 기릅니다.',
        action: '필수 훈련 4개 살펴보기', target: 'coach-tracks',
        facts: [['지원 자격', '2급 자격 + 101 수료'], ['훈련 기간', '1년'], ['이수 후', '1급 검정 응시 가능']],
        question: '지원 자격과 수료 후 과정',
        answer: '2급 자격을 취득하고 101 하위유형 스터디를 수료한 뒤 지원합니다. 개인 성장, ER 전문 강사, 코칭 스킬, 통합 실습 네 트랙을 모두 이수하면 1급 검정에 응시할 수 있습니다.'
    },
    testEnglish: {
        name: 'Enneagram Narrative Test', label: 'SELF DISCOVERY',
        headline: 'Start with words that<br>feel like you.',
        description: 'Explore what motivates your choices through 81 words and stories from everyday life.',
        action: 'Start the test', target: 'test-start',
        facts: [['First step', '81 words'], ['Responses', 'Yes · Unsure · No'], ['Languages', 'Korean · English']],
        question: 'How does it work?',
        answer: 'Choose whether each word feels like you. Then explore how you respond to everyday situations.'
    }
};

function focusProgramContent(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
}

function renderProgramIntro(key) {
    const item = programIntroductions[key];
    const nested = key === 'advanced' || key === 'coach';
    const heading = nested ? 'h3' : 'h1';
    const label = `${item.action}<span aria-hidden="true">→</span>`;
    const action = item.href
        ? `<a class="program-action" href="${item.href}">${label}</a>`
        : `<button type="button" class="program-action" aria-controls="${item.target}" onclick="focusProgramContent('${item.target}')">${label}</button>`;
    return `<section class="program-intro${nested ? ' program-nested' : ''}" data-theme="${key === 'testEnglish' ? 'test' : key}" aria-labelledby="${key}-intro-title">
        <div class="program-banner">
            <div class="program-copy">
                <${heading} id="${key}-intro-title"><small lang="en">${item.label}</small>${item.name}</${heading}>
                <p class="program-headline">${item.headline}</p>
                <p class="program-description">${item.description}</p>
                ${action}
            </div>
        </div>
        <dl>${item.facts.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${item.secondary ? `<a class="program-secondary" href="${item.secondary.href}">${item.secondary.text} →</a>` : ''}
        ${item.note ? `<p class="program-note">${item.note}</p>` : ''}
        <details><summary>${item.question}</summary><p>${item.answer}</p></details>
    </section>`;
}
