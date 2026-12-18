import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';

const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const programsSource = readFileSync(new URL('../js/sections/programs.js', import.meta.url), 'utf8');
const applySource = readFileSync(new URL('../js/sections/apply.js', import.meta.url), 'utf8');
const homeSource = readFileSync(new URL('../js/sections/home.js', import.meta.url), 'utf8');
const communitySource = readFileSync(new URL('../js/sections/community.js', import.meta.url), 'utf8');
const stringsSource = readFileSync(new URL('../js/strings.js', import.meta.url), 'utf8');
const appStateSource = readFileSync(new URL('../js/app-state.js', import.meta.url), 'utf8');
const deployTracksSource = readFileSync(new URL('../scripts/deploy-tracks.mjs', import.meta.url), 'utf8');

test('main-site identity is church and Christian ministry focused', () => {
  assert.match(indexHtml, /기독교 세계관과 에니어그램을 통합해 개인과 가정, 교회와 사역 공동체/);
  assert.match(indexHtml, /사역팀 팀워크/);
  assert.match(indexHtml, /목회자·선교사 사역지원/);
  assert.match(indexHtml, /assets\/er-social-share-landing\.jpg/);
  assert.match(homeSource, /기독교 에니어그램으로 회복을 배우는 곳/);
  assert.match(homeSource, /그리스도의 복음 안에서 하나님이 주신 고유한 아름다움을 회복하여 사람을 살리고 공동체를 세우며 세상을 섬기는 여정/);
  assert.match(homeSource, /\/teamwork-seminar/);
  assert.match(homeSource, /교인 대상 부모·부부 세미나와는 별도/);
});

test('enterprise consulting details are removed from active main-site content', () => {
  const activeContent = [indexHtml, programsSource, applySource, stringsSource, appStateSource].join('\n');

  for (const forbidden of [
    /개인·가정·기업/,
    /기업\/조직/,
    /기업\/팀 프로그램/,
    /기업\/팀 워크숍 문의/,
    /비즈니스\/조직 워크숍/,
    /채용·배치 자문/,
    /\$2,000–\$5,000/,
    /\$5,000부터/,
    /tab: 'business'/,
    /focus: 'team'/,
  ]) {
    assert.doesNotMatch(activeContent, forbidden);
  }

  assert.doesNotMatch(programsSource, /\bbusiness:\s*\{/);
  assert.doesNotMatch(stringsSource, /\bbusiness:\s*\{/);
});

test('Business links are explicit handoffs, not internal service tabs', () => {
  assert.match(indexHtml, /<a href="https:\/\/business\.er-coaching\.com\/"/);
  assert.match(programsSource, /https:\/\/business\.er-coaching\.com\/programs/);
  assert.match(applySource, /https:\/\/business\.er-coaching\.com\/contact/);

  const context = {
    state: {
      currentPayload: { tab: 'business' },
      programFilter: 'business',
      latestTestResult: {},
    },
    publicTestimonials: { stories: [] },
    window: {},
  };
  vm.createContext(context);
  vm.runInContext(readFileSync(new URL('../js/app-helpers.js', import.meta.url), 'utf8'), context);
  vm.runInContext(readFileSync(new URL('../js/sections/program-intro.js', import.meta.url), 'utf8'), context);
  vm.runInContext(programsSource, context, { filename: 'js/sections/programs.js' });
  vm.runInContext(applySource, context, { filename: 'js/sections/apply.js' });

  assert.match(context.renderPrograms(), /ER Business 프로그램 보기/);
  assert.match(context.renderApply({ focus: 'team' }), /business\.er-coaching\.com\/contact/);
  assert.match(
    context.renderApply({ track: 'org', focus: 'church' }),
    /value="교회·기관 프로그램 문의" data-focus="church" selected/,
  );

  let routedApply = null;
  context.renderSection = (sectionId, payload) => {
    routedApply = { sectionId, payload };
  };
  context.state.programFilter = 'church';
  context.openProgramApply();
  assert.equal(routedApply.sectionId, 'apply');
  assert.equal(routedApply.payload.track, 'org');
  assert.equal(routedApply.payload.focus, 'teamwork_seminar');
  context.state.programFilter = 'individual';
  context.openProgramApply();
  assert.equal(routedApply.payload.track, 'paid');
  assert.equal(routedApply.payload.focus, 'couple');

  context.state.currentPayload = { tab: 'unknown' };
  context.state.programFilter = 'unknown';
  assert.match(context.renderPrograms(), /나와 가족을 위한 상담·코칭/);
  assert.doesNotMatch(context.renderPrograms(), /tab-individual|tab-church|updateProgramView\('church'\)/);
  assert.match(programsSource, /filterType !== 'individual' && filterType !== 'church'/);

  context.state.currentPayload = { tab: 'church' };
  context.state.programFilter = 'church';
  const cards = context.getProgramPageData('church').selected.cards;
  assert.equal(cards.length, 1);
  assert.equal(cards[0].t, '사역팀 팀워크 세미나');
  for (const focus of ['ministry_team', 'teamwork_seminar']) {
    assert.match(context.renderApply({ track: 'org', focus }), /data-focus="teamwork_seminar" selected/);
  }
  const churchPage = context.renderPrograms();
  assert.match(churchPage, /2시간<\/dt><dd>기관당 \$450/);
  assert.match(churchPage, /4시간<\/dt><dd>기관당 \$850/);
  assert.match(churchPage, /대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담/);
  assert.match(churchPage, /사역팀 팀워크/);
  assert.match(churchPage, /일정·대상 협의/);
  assert.doesNotMatch(churchPage, /회기 구성 선택|회기별 운영|4회·8회 패키지/);
  assert.doesNotMatch(churchPage, /tab-individual|나와 가족을 위한 상담·코칭과 사역팀/);
  assert.doesNotMatch(programsSource, /교인을 위한 부모교육·부부 세미나는/);
  assert.doesNotMatch(programsSource, /href="\/parenting-seminar"/);
  assert.doesNotMatch(programsSource, /href="\/couple-seminar"/);
  assert.doesNotMatch(programsSource, /반액 장학으로 별도 안내합니다/);
});

test('church programs and forms stay intact with ministry-specific language', () => {
  assert.match(programsSource, /title: '사역팀 팀워크'/);
  assert.match(programsSource, /목사·전도사·평신도 사역자/);
  assert.match(programsSource, /href: '\/teamwork-seminar'/);
  assert.doesNotMatch(programsSource, /사역팀 (기본|집중) 워크숍|\$500부터|\$1,300/);
  assert.doesNotMatch(programsSource, /title: '부모교육 세미나'/);
  assert.doesNotMatch(applySource, /사역팀 팀워크·소통 문의|교회 공동체 워크숍 문의/);
  assert.match(communitySource, /사역팀 세미나 개최 문의.*'org', 'teamwork_seminar'/);
  assert.match(communitySource, /사역·공동체/);
  assert.doesNotMatch(communitySource, /impactChart/);
  assert.doesNotMatch(stringsSource, /교회·공동체 프로그램 비중/);
  assert.match(indexHtml, /Parenting/);
  assert.match(indexHtml, /에니어그램 교육/);
  assert.match(stringsSource, /4주 부모교육 워크숍 — 일정 확정 전/);
});

test('site deploy includes every changed runtime source', () => {
  assert.match(deployTracksSource, /'js\/app-state\.js'/);
  assert.match(deployTracksSource, /'js\/strings\.js'/);
  assert.match(deployTracksSource, /'js\/sections\/\*\*'/);
  assert.match(deployTracksSource, /'assets\/er-social-share-landing\.jpg'/);
});
