const typeScenes = [
    {
        "name": "올바른 사람",
        "scene": "다들 잘했다고 하는데, 집에 오는 길엔 한 가지 실수만 떠올라요.",
        "practice": "오늘 고치고 싶은 점을 적기 전에, 잘해낸 일 한 가지를 먼저 적어 보세요.",
        "question": "잘한 일보다 작은 실수가 더 오래 마음에 남는 이유는 뭘까요?"
    },
    {
        "name": "아낌없이 주는 사람",
        "scene": "친구들 생일은 다 챙기면서, 정작 제 생일에 뭘 하고 싶냐고 물으면 막막해요.",
        "practice": "가까운 사람에게 오늘 내가 원하는 작은 것 하나를 말해 보세요.",
        "question": "남을 챙기는 일은 익숙한데 내 바람을 말하기는 왜 어려울까요?"
    },
    {
        "name": "열매맺는 사람",
        "scene": "큰일을 마쳤는데도 쉬기가 어색해서 다음 할 일을 찾아요.",
        "practice": "오늘은 성과를 설명하지 않고 하루가 어땠는지 한 문장으로 나눠 보세요.",
        "question": "무언가를 해내지 않는 날에도 내 가치를 느낄 수 있을까요?"
    },
    {
        "name": "독창적인 사람",
        "scene": "다 같이 즐겁게 보낸 날에도, 내 마음을 알아준 사람은 없었던 것 같아요.",
        "practice": "알아주길 바랐던 마음 하나를 믿을 만한 사람에게 직접 전해 보세요.",
        "question": "어떤 순간에 나는 누군가가 내 마음을 알아줬다고 느낄까요?"
    },
    {
        "name": "지혜로운 사람",
        "scene": "회의에서 좋은 생각이 떠올라도 좀 더 정리해서 말하려다 기회를 놓쳐요.",
        "practice": "다음 대화에서는 “아직 생각 중인데요”로 말을 시작해 보세요.",
        "question": "아직 생각이 다 정리되지 않았을 때 내게 필요한 건 무엇일까요?"
    },
    {
        "name": "충실한 사람",
        "scene": "여행 준비를 다 마치고도 혹시 빠뜨린 게 있을까 봐 가방을 다시 열어요.",
        "practice": "걱정되는 일 하나와 이미 준비한 것 하나를 나란히 적어 보세요.",
        "question": "충분히 준비한 뒤에도 마음을 놓기 어려운 이유는 무엇일까요?"
    },
    {
        "name": "열정적인 사람",
        "scene": "친구가 속상한 얘기를 꺼내면 어느새 즐거운 계획을 제안하고 있어요.",
        "practice": "새로운 제안을 하기 전에 “그때 어떤 마음이었어?”라고 물어보세요.",
        "question": "누군가의 속상함을 마주할 때 내 안에는 어떤 감정이 떠오를까요?"
    },
    {
        "name": "보호하는 사람",
        "scene": "가족이 힘들다고 하면 제가 먼저 나서서 해결부터 하려고 해요.",
        "practice": "“같이 방법을 찾아볼까, 일단 들어줄까?”라고 먼저 물어보세요.",
        "question": "내가 아끼는 사람을 지키고 싶을 때 어떤 마음이 앞설까요?"
    },
    {
        "name": "조화로운 사람",
        "scene": "다들 편한 시간에 만나자고 해놓고, 나중에 제 일정을 전부 옮겨요.",
        "practice": "약속을 정할 때 내가 편한 시간을 하나 먼저 제안해 보세요.",
        "question": "내가 원하는 것을 말하면 우리 사이에 어떤 일이 생길 것 같나요?"
    }
];

function basicCourseInvitation(question = '같은 행동에도 다른 마음이 있어요.') {
    return `<section class="journey-course">
        <div class="course-copy">
            <span class="er-kicker">ER　 /　 BASIC COURSE</span>
            <h2>성경적 에니어그램 8주 기본과정</h2>
            <p>${question}</p>
            <p>아홉 유형의 이야기를 통해 나를 움직이는 마음을 살피고, 매주 코치와 함께 내 삶의 한 장면을 돌아봅니다.</p>
            <div class="course-facts"><span>온라인 Zoom</span><span>정원 8명</span><span>1:1 멘토링 총 5회</span></div>
            <a href="/basic-course" class="journey-action">8주 과정과 일정 보기　→</a>
        </div>
    </section>`;
}

function typeScenePanel(index) {
    const { name, scene, practice, question } = typeScenes[index];
    return `<div class="journey-feature journey-scene">
        <div><span class="er-kicker">Type 0${index + 1}　/　${name}</span><blockquote>“${scene}”</blockquote></div>
        <div><h3 class="er-kicker">오늘 해볼 한 가지</h3><p>${practice}</p></div>
    </div>${basicCourseInvitation(question)}`;
}

function selectTypeScene(button, index) {
    const panel = document.getElementById('type-scene');
    if (!panel || !typeScenes[index]) return;
    for (const sibling of button.parentElement.children) sibling.setAttribute('aria-pressed', sibling === button);
    panel.innerHTML = typeScenePanel(index);
}

function renderTypesGuide() {
    return `<section class="er-hero er-hero--types"><div class="er-hero-inner">
        <span class="er-kicker">Nine Types</span>
        <h1>내 이야기 같은 순간이 있나요?</h1>
        <p>아홉 가지 일상 장면에서 내게 익숙한 모습을 찾아보세요.</p>
        <a class="mt-5 underline underline-offset-4" href="/#test">유형 검사 해보기 →</a>
    </div></section>
    <div class="journey">
        <h2>아홉 가지 마음의 습관</h2>
        <p>번호를 눌러 예시를 읽어 보세요. 한 장면만으로 유형을 정할 수는 없어요.</p>
        <div class="journey-tabs journey-numbers" role="group" aria-label="유형별 일상 장면">
            ${typeScenes.map(({name}, index) => `<button aria-pressed="${index === 0}" aria-label="${index + 1}번 ${name}"
                onclick="selectTypeScene(this, ${index})">${index + 1}</button>`).join('')}
        </div>
        <div id="type-scene" aria-live="polite">${typeScenePanel(0)}</div>
    </div>`;
}
