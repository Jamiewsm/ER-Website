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
    return `<div class="er-edition">
        <section class="pub-hero" style="--scene:url(/assets/er-visual/basic-course-hero.webp)">
            <div class="pub-wrap">
                <div class="pub-ey">Stories　 /　 회복 이야기</div>
                <h1>“에니어그램을 배운 후<br>하나님이 만드신 나를<br>더욱 사랑하게 되었어요.”</h1>
                <p>에니어그램 기본과정 수료생</p>
                <div class="pub-row">
                    <button type="button" class="pub-btn" aria-controls="voices" onclick="focusProgramContent('voices')">다른 이야기 읽기　↓</button>
                    <a class="pub-line" href="/basic-course">기본과정 보기 →</a>
                </div>
            </div>
        </section>
        <div id="voices" tabindex="-1">
            <section>
                <div class="pub-wrap pub-pad">
                    <div class="pub-split">
                        <img alt="" loading="lazy" class="pub-photo" src="/assets/er-visual/basic-course-hero.webp">
                        <div>
                            <div class="pub-ey">배움에서 삶으로</div>
                            <blockquote class="pub-quote">“1:1 멘토링에서 나눈 이야기가 강의 내용과 연결되면서, 머리로 아는 것이 마음으로 내려오는 시간이었습니다.”</blockquote>
                            <p>기본과정·멘토링 참여자</p>
                            <div class="pub-row">
                                <a class="pub-btn" href="/basic-course">8주 동안 무엇을 배우나요? →</a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
        <section class="pub-paper">
            <div class="pub-wrap pub-pad">
                <div class="pub-ey">관계에서 경험한 변화</div>
                <h2>가까운 사람을 다시 만난 순간</h2>
                <div class="pub-cards">
                    <article>
                        <img alt="" loading="lazy" src="/assets/er-visual/home-parent-child-1100.webp">
                        <div class="pub-ey">기본과정 수강 · 부모와 자녀</div>
                        <blockquote class="pub-story">“상담을 통해 부모의 반응 패턴과 아이들의 기질 차이를 함께 이해하면서, 각 아이에게 맞는 양육 언어를 적용할 수 있게 되었습니다.”</blockquote>
                        <a class="pub-line" href="/#parenting">부모교육 보기 →</a>
                    </article>
                    <article>
                        <img alt="" loading="lazy" src="/assets/er-visual/home-couple-1100.webp">
                        <div class="pub-ey">심화과정 수강 · 부부</div>
                        <blockquote class="pub-story">“부부가 함께 심리를 배우며 서로의 기질 차이를 이해하게 되었고, 상대를 바꾸려 하기보다 존중하는 대화 방식으로 전환할 수 있었습니다.”</blockquote>
                        <a class="pub-line" href="/#programs?tab=individual">상담·코칭 보기 →</a>
                    </article>
                    <article>
                        <img alt="" loading="lazy" src="/assets/er-visual/home-team-1100.webp">
                        <div class="pub-ey">개인 상담 · 사역</div>
                        <blockquote class="pub-story">“상담을 통해 고유한 강점과 약점 패턴을 분리해서 보게 되었고, 사역 현장에서 제 리더십과 소통 방식을 더 명확하게 조정할 수 있었습니다.”</blockquote>
                        <a class="pub-line" href="/teamwork-seminar">사역팀 세미나 보기 →</a>
                    </article>
                </div>
                <p class="pub-caption">ER 홈페이지에 공개된 참여 후기에서 발췌했습니다. 사진은 이해를 돕기 위한 이미지입니다.</p>
            </div>
        </section>
        <section class="pub-wrap pub-pad">
            <div class="pub-ey">성경적 에니어그램 8주 기본과정</div>
            <h2>수료생이 직접 남긴 이야기</h2>
            <div id="course-stories" aria-live="polite">후기를 불러오는 중입니다.</div>
            <a class="pub-line" href="/insights/next/#review">수료 후기 남기기 →</a>
        </section>
    </div>
    <details class="journey" ${selected !== storyTopics[0] ? 'open' : ''}>
        <summary class="cursor-pointer text-xl font-bold">주제별 회복 이야기 더 보기</summary>
        <div class="journey-tabs" role="group" aria-label="후기 주제">
            ${storyTopics.map((topic, index) => `<button aria-pressed="${selected === topic}"
                onclick="selectStoryTopic(this, ${index})">${topic.label}</button>`).join('')}
        </div>
        <div id="story-cards" aria-live="polite">${storyCards(selected)}</div>
    </details>
    <div class="er-edition">${renderGivingInvitation()}</div>`;
}

async function loadCourseStories() {
    const container = document.getElementById('course-stories');
    if (!container) return;
    try {
        const { data, error } = await window.supabaseClient.rpc('published_course_reviews');
        if (error) throw error;
        container.replaceChildren();
        if (!data.length) container.textContent = '기본과정을 마치셨나요? 일상에서 경험한 변화를 나눠 주세요.';
        const questions = { concern: '수강 전 고민', discovery: '새롭게 발견한 나', change_story: '일상에서 달라진 장면' };
        for (const story of data) {
            const entries = Object.entries(questions).filter(([key]) => story[key]);
            const expandable = entries.length > 1;
            const card = document.createElement(expandable ? 'details' : 'article');
            card.className = 'py-4 border-b';
            card.style.overflowWrap = 'anywhere';
            if (expandable) {
                const summary = document.createElement('summary');
                summary.className = 'cursor-pointer font-bold';
                const quote = Array.from(story.change_story || story.discovery || story.concern);
                const preview = quote.slice(0, 48).join('') + (quote.length > 48 ? '…' : '');
                summary.textContent = preview;
                card.ontoggle = () => { summary.textContent = card.open ? '후기 접기' : preview; };
                card.append(summary);
            }
            for (const [key, title] of entries) {
                const label = document.createElement('h3');
                label.textContent = title;
                const body = document.createElement('p');
                body.style.whiteSpace = 'pre-wrap';
                body.textContent = story[key];
                card.append(label, body);
            }
            container.append(card);
        }
    } catch {
        container.textContent = '지금은 새 후기를 불러올 수 없습니다. 잠시 후 다시 확인해 주세요.';
    }
}
