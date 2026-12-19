function renderGivingInvitation(showNews = true) {
    return `
        <section id="give" tabindex="-1" class="pub-night pub-wide">
            <div class="pub-wrap" style="padding-block:clamp(28px,5vw,80px)">
                <div class="pub-ey">함께하는 장학 사역</div>
                <h2>받은 회복을,<br>다음 한 사람에게.</h2>
                <p>누군가를 돌보느라 자신의 마음을 미뤄 온 사역자가<br>비용 때문에 배움을 포기하지 않도록 함께해 주세요.</p>
                <div class="pub-row">
                    <a class="pub-btn" href="/#support">장학 후원 방법 보기　→</a>
                    ${showNews ? '<a class="pub-line" href="/#scholarship_news">장학 소식 읽기</a>' : ''}
                </div>
            </div>
        </section>`;
}

function renderAnnualReport() {
    return `<div class="er-edition">
        <section class="pub-hero" style="--scene:url(/assets/er-visual/home-menu-audience.webp)">
            <div class="pub-wrap">
                <div class="pub-ey">Annual report　 /　 연간 사역 보고서</div>
                <div class="pub-year">2026 ER,</div>
                <h1>함께 걸어온<br>회복의 여정</h1>
                <p>한 사람이 자신을 이해하기 시작할 때,<br>가족과 이웃을 바라보는 눈도 조금씩 달라집니다.</p>
                <div class="pub-row">
                    <button type="button" class="pub-btn" aria-controls="year" onclick="focusProgramContent('year')">올해의 이야기　↓</button>
                    <a class="pub-line" href="/#scholarship_news">장학 소식 보기</a>
                    <a class="pub-line" download href="/images/publications/er-2026.pdf">보고서 PDF ↓</a>
                </div>
            </div>
        </section>
        <div id="year" tabindex="-1">
            <div class="pub-stats">
                <div class="pub-wrap">
                    <div>
                        <strong>5개 기수</strong>
                        <small>성경적 에니어그램 8주 기본과정</small>
                    </div>
                    <div>
                        <strong>4개 기수</strong>
                        <small>심화과정 101</small>
                    </div>
                    <div>
                        <strong>1개 기수</strong>
                        <small>심화과정 201</small>
                    </div>
                    <div>
                        <strong>첫 기수</strong>
                        <small>1년 코치 트레이닝</small>
                    </div>
                </div>
            </div>
        </div>
        <section>
            <div class="pub-wrap pub-pad">
                <div class="pub-split">
                    <img alt="" loading="lazy" class="pub-photo" src="/assets/er-visual/home-menu-study.webp">
                    <div>
                        <div class="pub-ey">01　 /　 2026년 12월 기준</div>
                        <h2>올해, 11개 기수에서<br>함께 배웠습니다.</h2>
                        <p>기본과정에서는 나를 움직이는 마음을 살폈습니다. 심화과정에서는 같은 유형 안에서도 각자의 이야기가 어떻게 다른지 배웠습니다.</p>
                        <p>첫 1년 코치 트레이닝이 마무리 단계에 들어섰습니다. 자신을 돌아보던 이들이 이제 다른 사람의 이야기에 귀 기울이는 훈련을 이어가고 있습니다.</p>
                        <div class="pub-prompt">
                            <b>21명</b>　심화과정과 코치 훈련에 참여 중
                        </div>
                        <small>운영 기수에는 진행 중인 101과 코치 트레이닝도 포함됩니다.</small>
                        <div class="pub-row">
                            <a class="pub-btn" href="/#coach_training">전문가 성장 여정 보기　→</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        <section class="pub-paper pub-end">
            <div class="pub-wrap pub-pad">
                <div class="pub-ey">02　 /　 수료생의 목소리</div>
                <blockquote class="pub-quote">“에니어그램을 배운 후 하나님이 만드신 나를 더욱 사랑하게 되었어요.”</blockquote>
                <p>에니어그램 기본과정 수료생</p>
                <div class="pub-row">
                    <a class="pub-btn" href="/#community">회복 이야기 읽기　→</a>
                    <a class="pub-line" href="/insights/share/?card=report">보고서 공유하기</a>
                </div>
            </div>
        </section>
        <section>
            <div class="pub-wrap pub-pad">
                <div class="pub-split">
                    <img alt="" loading="lazy" class="pub-photo" src="/assets/er-visual/home-team-1100.webp">
                    <div>
                        <div class="pub-ey">03　 /　 교회와 기관</div>
                        <h2>가정에서, 교회에서,<br>다시 대화를 시작하도록.</h2>
                        <p>아이와 부모의 기질 차이, 부부의 엇갈린 대화, 사역팀의 서로 다른 일하는 방식까지. 교회와 기관이 만나는 실제 고민을 세미나에서 나누었습니다.</p>
                        <div class="pub-prompt">
                            <b>그동안 함께한 교회와 기관</b>
                            <p class="pub-muted">휴스턴 순복음교회 (FGH) · FGH TheWell · LA 호산나 평화교회 · 부산효광교회 · 덴버 뉴라이프 선교교회 · 예수전도단 원주지부 · 예수전도단 울산지부 · SOIM (인도) · 세종 온누리교회</p>
                        </div>
                        <a class="pub-line" href="/church-programs">주제별 세미나 소개서 보기 →</a>
                    </div>
                </div>
            </div>
        </section>
        ${renderGivingInvitation()}
        <section class="pub-end">
            <div class="pub-wrap pub-pad">
                <div class="pub-ey">2027　 /　 다음 걸음</div>
                <h2>새해에도 함께 걸어요.</h2>
                <p>2월 둘째 주, 온라인으로 8주 기본과정을 시작합니다.</p>
                <div class="pub-row">
                    <a class="pub-btn" href="/basic-course">2027년 성경적 에니어그램 8주 기본과정 보기 →</a>
                    <a class="pub-line" href="/church-programs">세미나 초청 안내</a>
                </div>
            </div>
        </section>
    </div>`;
}

function renderScholarshipNews() {
    return `<div class="er-edition">
        <section class="pub-hero" style="--scene:url(/assets/er-visual/home-menu-study.webp)">
            <div class="pub-wrap">
                <div class="pub-ey">Scholarships　 /　 장학 사역 소식</div>
                <h1>한 사람을 위한<br>배움의 자리</h1>
                <p>하루 종일 다른 사람의 이야기를 듣는 사역자에게도<br>자신의 이야기를 나눌 시간이 필요합니다.</p>
                <div class="pub-row">
                    <button type="button" class="pub-btn" aria-controls="give" onclick="focusProgramContent('give')">후원으로 함께하기　↓</button>
                    <button type="button" class="pub-line" aria-controls="record" onclick="focusProgramContent('record')">지원 내역 보기</button>
                </div>
            </div>
        </section>
        <div id="record" tabindex="-1">
            <section class="pub-end">
                <div class="pub-wrap pub-pad">
                    <div class="pub-ey">한국과 미국에서 이어 온 장학 지원</div>
                    <h2>그동안 배움의 문턱을<br>함께 낮춰 왔습니다.</h2>
                    <div class="pub-headline">90명 이상　 ·　 약 1,100만&nbsp;원</div>
                    <p>장학 지원을 받은 수강생 수와 누적 수강료 감면액입니다.</p>
                    <p class="pub-muted">한국과 미국에서 지원을 시작한 때부터 집계한 수강료 감면 실적입니다.</p>
                </div>
            </section>
        </div>
        <section class="pub-paper">
            <div class="pub-wrap pub-pad">
                <div class="pub-split">
                    <img alt="" loading="lazy" class="pub-photo" src="/assets/er-visual/home-menu-window.webp">
                    <div>
                        <div class="pub-ey">2026년 12월　 /　 장학 소식</div>
                        <h2>먼저 돌보는 분도<br>돌봄을 받을 수 있도록</h2>
                        <p>목회자와 선교사, 사역자와 사모님, 그리고 그 가족이 배움을 이어갈 수 있도록 ER은 비용의 절반을 지원해 왔습니다. 경제적 어려움이 큰 분께는 전액을 지원한 사례도 있습니다.</p>
                        <p>다음 한 사람에게도 매주 자신의 이야기를 꺼내고 코치와 함께 돌아보는 시간이 열리기를 바랍니다.</p>
                        <a class="pub-line" href="/#report2026">2026 연간 사역 보고서 읽기 →</a>
                    </div>
                </div>
            </div>
        </section>
        <section>
            <div class="pub-wrap pub-pad">
                <div class="pub-ey">후원으로 함께하는 방법</div>
                <h2>작은 금액도 함께 모이면<br>한 사람의 배움이 됩니다.</h2>
                <p>2027년 8주 기본과정 수강료를 기준으로 든 예시입니다. 원하시는 금액으로 참여하실 수 있습니다.</p>
                <div class="pub-list pub-rule">
                    <div>
                        <span>한 사람의 수강료 절반</span>
                        <strong>22만 5천 원 / $165</strong>
                    </div>
                    <div>
                        <span>한 사람의 수강료 전액</span>
                        <strong>45만 원 / $330</strong>
                    </div>
                </div>
                <p class="pub-caption">장학 지원이 필요하신가요? <a class="pub-line" href="/#apply?track=ministry">사역자 장학 신청 안내 →</a>
                </p>
            </div>
        </section>
        ${renderGivingInvitation(false)}
    </div>`;
}
