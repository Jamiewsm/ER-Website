// Keep the existing story links from the program pages working.
const storyTopics = [
    { label: '전체', keys: [], tags: [] },
    { label: '자기이해', keys: ['personal', 'training'], tags: ['자기이해', '자기성찰'] },
    { label: '부부관계', keys: ['couple'], tags: ['부부관계'] },
    { label: '부모·자녀', keys: ['parenting'], tags: ['양육상담'] },
    { label: '사역·공동체', keys: ['church', 'team', 'ministry', 'leadership'], tags: ['선교·사역', '교회·공동체'] }
];

function storyInvitation(tag) {
    const actions = {
        '부부관계': ['부부 코칭 신청', 'paid', 'couple'],
        '양육상담': ['자녀 기질상담 문의', 'paid', 'parenting'],
        '선교·사역': ['개인 코칭 신청', 'paid', 'coaching_single'],
        '교회·공동체': ['사역팀 세미나 개최 문의', 'org', 'teamwork_seminar']
    };
    const action = actions[tag];
    if (!action) return '<a href="/#programs?tab=individual">상담 종류 살펴보기 →</a>';
    const [label, track, focus] = action;
    return `<a href="/#apply?track=${track}&amp;focus=${focus}">${label} →</a>`;
}

function storyCards(topic) {
    const stories = (publicTestimonials.stories || []).filter(item => !topic.tags.length || topic.tags.includes(item.tag));
    if (!stories.length) return '<p>이 주제의 후기를 준비하고 있습니다.</p>';
    const [lead, ...others] = stories;
    const attribution = item => escapeHtml([item.person, item.meta].filter(Boolean).join(' · '));
    const split = lead.quote.indexOf('. ') + 1 || lead.quote.length;
    return `<article class="journey-feature journey-quote">
        <div><blockquote>${escapeHtml(lead.quote.slice(0, split))}</blockquote>
            <span class="er-kicker">${attribution(lead)}</span></div>
        <div><p>${escapeHtml(lead.quote.slice(split))}</p>${storyInvitation(lead.tag)}</div>
    </article>
    <div class="journey-grid">${others.map(item => `<article>
        <span class="er-kicker">${attribution(item)}</span>
        <p>${escapeHtml(item.quote)}</p>${storyInvitation(item.tag)}
    </article>`).join('')}</div>`;
}

function selectStoryTopic(button, index) {
    for (const sibling of button.parentElement.children) sibling.setAttribute('aria-pressed', sibling === button);
    document.getElementById('story-cards').innerHTML = storyCards(storyTopics[index]);
}

function renderCommunity() {
    const selected = storyTopics.find(topic => topic.keys.includes(state.currentPayload?.story)) || storyTopics[0];
    return `<section class="er-hero er-hero--stories"><div class="er-hero-inner">
        <span class="er-kicker">Stories</span>
        <h1>회복이 시작된 순간들</h1>
        <p>나를 이해하고 가족과 동료를 새롭게 만난 분들의 이야기입니다.</p>
    </div></section>
    <div class="journey">
        <div class="journey-tabs" role="group" aria-label="후기 주제">
            ${storyTopics.map((topic, index) => `<button aria-pressed="${selected === topic}"
                onclick="selectStoryTopic(this, ${index})">${topic.label}</button>`).join('')}
        </div>
        <div id="story-cards" aria-live="polite">${storyCards(selected)}</div>
        ${basicCourseInvitation()}
    </div>`;
}
