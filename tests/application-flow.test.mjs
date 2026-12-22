import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {inferDeployTrackFromPaths} from '../scripts/infer_deploy_track.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const receiptId = '20000000-0000-4000-8000-000000000001';
function app(options = {}) {
  const clock = {now: Date.parse(options.open ? '2026-12-01T12:00:00Z' : '2027-10-05T12:00:00Z')};
  class Clock extends Date { static now() { return clock.now; } }
  const nodes = new Map(), saved = new Map(), requests = [], routes = [];
  const storage = {getItem: k => saved.get(k) || null, setItem: (k,v) => {saved.set(k,v);}};
  const context = {
    Date: Clock, state: {latestTestResult:null}, publicTestimonials:{stories:[]},
    window:{SUPABASE_CONFIG:{url:'https://never-requested.invalid'},state:{user:null}},
    sessionStorage:storage, URLSearchParams,
    document:{getElementById(id) { if(!nodes.has(id))nodes.set(id,{className:'',textContent:'',value:'',disabled:false,dataset:{}});return nodes.get(id); }},
    FormData:class {constructor(form){this.values=form.values;}get(name){return this.values[name] || '';}},
    fetch:async (url,init) => {
      requests.push({url,payload:JSON.parse(init.body)});
      if(options.networkError)throw Error('offline');
      if(options.closedResponse)return {ok:false,status:409,text:async()=>JSON.stringify({error:'recruitment_closed'})};
      return {ok:true,json:async()=> {
        if(options.badJson)throw Error('invalid JSON');
        return options.result || {ok:true,id:receiptId};
      }};
    },
    renderSection(...args){routes.push(args);}, alert(){}, setInterval,clearInterval
  };
  vm.createContext(context);
  for(const path of ['js/app-helpers.js','js/program-catalog.js','js/sections/support.js','js/sections/apply.js','js/sections/home.js','js/api.js'])vm.runInContext(read(path),context,{filename:path});
  return {context,clock,nodes,saved,requests,routes,submit:async(values,focus) => context.handleApplySubmit(
    {preventDefault(){},target:{values:{name:'Synthetic',contact:'synthetic@example.test',category:'유형(Typing) 상담 ($100)',turnstile_token:'mock-only',...values}}},
    'paid', focus ? {focus} : undefined)};
}
function assertLabels(html) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,'IDs must be unique in each rendered form');
  const tags = [...html.matchAll(/<(input|select|textarea)\b[^>]*\bname="([^"]+)"[^>]*>/g)];
  for(const match of tags) {
    const tag=match[0],name=match[2];
    if(tag.includes('type="hidden"'))continue;
    if(tag.includes('type="checkbox"')) {
      assert.match(html,new RegExp('<label\\b[^>]*>(?:(?!</label>)[\\s\\S])*<input\\b[^>]*name="'+name+'"'));
    } else {
      const id=tag.match(/\bid="([^"]+)"/)?.[1];
      assert.ok(id,'missing ID for '+name);
      assert.ok(html.includes('for="'+id+'"'),'missing label for '+name);
    }
  }
  return tags.length;
}

test('generic categories always use the dedicated basic-course path, before and after closing', () => {
  for(const open of [false,true]){
    const a=app({open});
    assert.equal(a.context.window.ERProgramCatalog.isBasicCourseRecruitmentOpen(),open);
    assert.ok(a.context.window.ERProgramCatalog.getPaidCategoryOptions().every(v=>!v.includes('기본과정')));
    const html=a.context.renderApply({track:'paid'});
    assert.doesNotMatch(html,/<option[^>]*>[^<]*기본과정/);
    assert.match(html,/기본과정 기수 신청/);
    assert.match(html,/focus=enneagram_basic/);
    assert.match(html,/테스트 결과지 해석상담|부모교육 세미나/);
  }
});
test('catalog fallback also excludes basic course from the generic form', () => {
  const a=app();delete a.context.window.ERProgramCatalog;
  assert.doesNotMatch(a.context.renderApply({track:'paid'}),/<option[^>]*>[^<]*기본과정/);
});
test('closed home and landing agree on recruitment without inventing a new cohort', () => {
  const a=app(), html=a.context.renderHome();
  const card=html.match(/<article[^>]*>(?:(?!<\/article>)[\s\S])*성경적 에니어그램 8주 기본과정(?:(?!<\/article>)[\s\S])*<\/article>/)?.[0];
  assert.ok(card);assert.match(card,/모집 마감/);assert.doesNotMatch(card,/모집 중/);
  assert.match(a.context.renderApply({focus:'enneagram_basic'}),/모집 중인 기본과정 기수가 없습니다|모집 마감/);
  const landing=read('basic-course.html');
  assert.match(landing, /<h1>성경적 에니어그램<br>8주 기본과정<\/h1>/);
  assert.match(landing, /property="og:title" content="성경적 에니어그램 8주 기본과정 \| ER"/);
  assert.match(landing,/연 3회|Spring|여름|가을/);
  assert.match(landing,/₩450,000/);assert.match(landing,/\$330/);
});
test('past open fixtures keep the dedicated basic form and original required fields', () => {
  const a=app({open:true}),html=a.context.renderApply({track:'paid',focus:'enneagram_basic_october'});
  assert.match(html,/name="phone" required/);
  assert.match(html,/type="email" name="contact" required/);
  assert.match(html,/name="payment_region" required/);
  assert.match(html,/name="covenant_agree" required/);
  assertLabels(html);
});
for(const payload of [{track:'paid'}, {track:'paid',focus:'parenting_workshop'}, {track:'support'}, {track:'ministry'}, {track:'org'}]){
  test('all visible controls are labeled: '+JSON.stringify(payload),()=>{
    const a=app(),html=a.context.renderApply(payload);
    const count=assertLabels(html);
    if(html.includes('id="apply-form"'))assert.ok(count>=5);
    else assert.doesNotMatch(html,/<(?:input|select|textarea)\b/);
  });
}
test('generic stale basic choice cannot send a request even while recruitment was open', async () => {
  const a=app({open:true});
  await a.submit({category:'성경적 에니어그램 기본과정 8주 ($330 / ₩450,000)'});
  assert.equal(a.requests.length,0);assert.equal(a.routes.length,0);
  assert.match(a.nodes.get('apply-submit-status').textContent,/전용 안내/);
});
test('stale focused basic form cannot submit after closing', async () => {
  const a=app();
  await a.submit({phone:'000',category:'성경적 에니어그램 기본과정',cohort_key:'enneagram_basic_2027_02'},'enneagram_basic');
  assert.equal(a.requests.length,0);
  assert.equal(a.routes[0][0],'apply');assert.equal(a.routes[0][1].focus,'enneagram_basic');
});
test('focused basic form during an open fixture rejects missing phone then preserves the original contract', async () => {
  const a=app({open:true});
  await a.submit({category:'성경적 에니어그램 기본과정',cohort_key:'enneagram_basic_2027_02'},'enneagram_basic_spring');
  assert.equal(a.requests.length,0);assert.match(a.nodes.get('apply-submit-status').textContent,/전화번호/);
  await a.submit({phone:'000',category:'성경적 에니어그램 기본과정',cohort_key:'enneagram_basic_2027_02',payment_region:'KR',payment_preference:'kr_bank',covenant_agree:'on'},'enneagram_basic_spring');
  assert.equal(a.requests[0].payload.program_key,'enneagram_basic_july');
  assert.equal(a.requests[0].payload.cohort_key,'enneagram_basic_2027_02');
  assert.equal(a.requests[0].payload.phone,'000');
  assert.equal(a.requests[0].payload.covenant_agreed,true);
  assert.equal(a.routes[0][1].applicationReceipt.id,receiptId);
});
test('server closure is shown even when the client clock says recruitment is open', async () => {
  const a=app({open:true,closedResponse:true});
  await a.submit({phone:'000',category:'성경적 에니어그램 기본과정',cohort_key:'enneagram_basic_2027_02'},'enneagram_basic');
  assert.equal(a.requests.length,1);assert.equal(a.routes.length,0);
  assert.match(a.nodes.get('apply-submit-status').textContent,/모집은 마감|재신청하지 말고/);
  assert.doesNotMatch(a.nodes.get('apply-submit-status').textContent,/다시 시도/);
  assert.equal(a.saved.size,0);
});
for(const warning of ['receipt_email_failed','email_delivery_uncertain','email_sent_record_failed','unknown_future_warning']){
  test('saved application warning is visible without claiming the mail was sent: '+warning, async()=>{
    const a=app({open:true,result:{ok:true,id:receiptId,warning}});
    await a.submit({phone:'000',category:'성경적 에니어그램 기본과정'},'enneagram_basic_october');
    const route=a.routes[0],html=a.context.renderThankYou(route[1]);
    assert.equal(route[0],'thankyou');assert.equal(route[2].replaceHash,true);
    assert.match(html,new RegExp(receiptId));assert.match(html,/재신청하지 말고/);
    assert.doesNotMatch(html,/담긴 메일을 확인해 주세요/);
  });
}
for(const [category,focus] of [
  ['유형(Typing) 상담 ($100)',undefined],['회복 코칭 8회 ($480)',undefined],
  ['Enneagram for Parenting 4주 ($120)','parenting_workshop'],
  ['목회자 사역지원 신청',undefined],['교회·기관 프로그램 문의',undefined],['후원 문의',undefined]
]){
  test('other program/inquiry payload and receipt survive: '+category,async()=>{
    const a=app();await a.submit({category,message:'Synthetic inquiry'},focus);
    assert.equal(a.requests.length,1);assert.equal(a.requests[0].payload.category,category);
    assert.equal(a.requests[0].payload.message,'Synthetic inquiry');
    const html=a.context.renderThankYou(a.routes[0][1]);assert.match(html,new RegExp(receiptId));
    assert.doesNotMatch(html,/재신청하지 말고/);
  });
}
test('receipt survives confirmation reload, stores no personal fields, and expires', async()=>{
  const a=app({result:{ok:true,id:receiptId,warning:'receipt_email_failed'}});
  await a.submit({name:'Private synthetic',contact:'private@example.test'},'parenting_workshop');
  const raw=a.saved.get('er_application_receipt');
  assert.doesNotMatch(raw,/Private synthetic|private@example/);
  assert.match(a.context.renderThankYou({focus:'parenting_workshop'}),new RegExp(receiptId));
  assert.doesNotMatch(a.context.renderThankYou({focus:'result_consult'}),new RegExp(receiptId));
  a.clock.now+=31*60*1000;
  assert.doesNotMatch(a.context.renderThankYou({focus:'parenting_workshop'}),new RegExp(receiptId));
});
test('blocked session storage does not turn successful receipt into a failed request',async()=>{
  const a=app();a.context.sessionStorage.setItem=()=>{throw Error('blocked');};
  await a.submit({});assert.equal(a.routes[0][1].applicationReceipt.id,receiptId);
  assert.match(a.context.renderThankYou(a.routes[0][1]),new RegExp(receiptId));
});
test('invalid or unreadable success JSON advises verification instead of a new application',async()=>{
  for(const options of [{badJson:true},{result:{ok:true}},{result:{ok:true,id:'<script>bad</script>'}},{result:{ok:false,id:receiptId}}]){
    const a=app(options);await a.submit({});
    assert.equal(a.routes.length,0);assert.match(a.nodes.get('apply-submit-status').textContent,/재신청하지 말고/);
  }
});
test('receipt cannot inject markup or enter the route URL',()=>{
  const a=app();assert.doesNotMatch(a.context.renderThankYou({applicationReceipt:{id:'<img src=x>',warning:'<script>'}}),/<img src=x>|<script>/);
  const c={URLSearchParams};vm.createContext(c);vm.runInContext(read('js/app-core.js'),c);
  const hash=c.buildSectionHash('thankyou',{focus:'parenting_workshop',applicationReceipt:{id:receiptId,warning:'receipt_email_failed'}});
  assert.equal(hash,'#thankyou?focus=parenting_workshop');assert.ok(!hash.includes(receiptId));
});
test('application files independently trigger site deploy and the application CI gate',()=>{
  for(const path of ['js/api.js','js/sections/apply.js','js/program-catalog.js']){
    assert.equal(inferDeployTrackFromPaths([path]).track,'site');
    assert.ok(read('.github/workflows/site-seo-checks.yml').includes("- '"+path+"'"));
  }
  assert.match(read('.github/workflows/site-seo-checks.yml'),/tests\/application-flow\.test\.mjs/);
  assert.match(read('.github/workflows/site-seo-checks.yml'),/tests\/apply-workshop-render\.test\.mjs/);
});


test('home restoration journey connects original design to fruit before program selection', () => {
  const html = app().context.renderHome();
  const journey = html.match(/<section id="er-restoration-journey"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(journey);
  assert.equal(journey.match(/<li\b/g)?.length, 4);
  assert.match(journey, /창조[\s\S]*깨어짐[\s\S]*회복[\s\S]*성령께서[\s\S]*고유함[\s\S]*열매[\s\S]*세상을 섬기는 부르심/);
  assert.doesNotMatch(journey, /<details|필요한 사람이 되어야|제가 할게요/);
  assert.ok(html.indexOf(journey) < html.indexOf('<section id="home-featured-programs"'));
});

test('all seminar fees and travel terms agree on home, comparison and detail pages', () => {
  const home = app().context.renderHome();
  const comparison = read('church-programs.html');
  for (const page of [home, comparison, read('couple-seminar.html'), read('parenting-seminar.html'), read('teamwork-seminar.html')]) {
    const count = page === home ? 3 : 1;
    assert.equal(page.split('기관당 2시간 $450 · 4시간 $850').length - 1, count);
    assert.equal(page.split('대면 교통비 별도 · 사전 협의 후 주최 측 실비 부담').length - 1, count);
  }
  const team = read('teamwork-seminar.html').split('<main').pop();
  assert.doesNotMatch(team, /워크[숍샵]|ts-.*-workshop|\$500|\$1,300/);
  for (const source of [home, comparison, read('partials/site-header.html'), read('index.html')]) {
    assert.doesNotMatch(source, /사역팀 워크숍|세미나·워크숍|워크숍 2시간 \$500/);
  }
  assert.ok(home.includes('4주 부모교육 워크숍'));
});

test('home distinguishes cumulative attendance, annual cohorts and ongoing training', () => {
  const html = app().context.renderHome();
  assert.match(html, /500명 이상[\s\S]*누적 참여/);
  assert.match(html, /11개 기수[\s\S]*2026년 운영/);
  assert.match(html, /에니어그램 기본과정 · 3개월<\/p>\s*<strong>5개 기수/);
  assert.match(html, /심화과정 101 · 10주<\/p>\s*<strong>4개 기수<\/strong>\s*<small>진행 중인 기수 포함/);
  assert.match(html, /심화과정 201 · 10주<\/p>\s*<strong>1개 기수/);
  assert.match(html, /코치 트레이닝 · 1년<\/p>\s*<strong>1개 기수<\/strong>\s*<small>첫 기수 마무리 중/);
  assert.match(html, /2027년 성경적 에니어그램 8주 기본과정 보기/);
  assert.match(html, /21명[\s\S]*심화·코치 훈련 참여 중[\s\S]*2026년 12월 기준/);
  assert.doesNotMatch(html, /전문가 경험|10년\+|10년 이상/);
  const hosts = html.match(/class="seminar-track">\s*<ul>(.*?)<\/ul>\s*<ul aria-hidden="true">(.*?)<\/ul>/);
  assert.ok(hosts);
  assert.equal(hosts[1], hosts[2]);
  assert.equal(new Set(hosts[1].match(/<li>.*?<\/li>/g)).size, 9);
  const logos = [...hosts[1].matchAll(/<img src="([^"]+)" alt=""/g)];
  assert.equal(logos.length, 8);
  for (const [, src] of logos) assert.ok(read(src).length > 0);
  assert.doesNotMatch(read('js/sections/community.js'), /누적 참여|협력 교회·선교단체|누적 상담·코칭 세션/);
  assert.ok(html.includes('한국·미국·인도에서 ER 세미나를 함께한 교회와 기관입니다.'));
  assert.match(hosts[1], /SOIM \(인도\)/);
});

test('coach profile separates general counseling from scholarship applications', () => {
  const {context} = app();
  for (const path of ['js/strings.js', 'js/sections/coaches.js']) vm.runInContext(read(path), context);
  const html = context.renderCoaches();
  assert.match(html, /track: 'paid'/);
  assert.match(html, /href="\/#apply\?track=ministry"/);
  assert.match(html, /href="\/#support"/);
});

test('each public type has a scene, practice and basic course invitation without deep lesson content', () => {
  const {context} = app();
  vm.runInContext(read('js/sections/types-guide.js'), context);
  const html = context.renderTypesGuide();
  assert.equal(html.match(/onclick="selectTypeScene/g).length, 9);
  assert.doesNotMatch(html, /openTypeDetail/);
  const panels = new Set();
  for (let index = 0; index < 9; index++) {
    const panel = context.typeScenePanel(index);
    assert.match(panel, /<blockquote>“.+”<\/blockquote>/);
    assert.match(panel, /오늘 해볼 한 가지/);
    assert.match(panel, /href="\/basic-course"/);
    assert.match(panel, /<h2>성경적 에니어그램 8주 기본과정<\/h2>/);
    assert.match(panel, /정원 8명.*1:1 멘토링 총 5회/);
    panels.add(panel.match(/<p>([^<]+[?])<\/p>/)[1]);
  }
  assert.equal(panels.size, 9);
});

test('unfocused inquiries require a choice and cross-link without preselecting an offer', () => {
  const {context} = app();
  for (const track of ['paid', 'org']) {
    const html = context.renderApply({track});
    assert.match(html, /<option value="" selected disabled>/);
    assert.match(html, new RegExp('href="/#apply[?]track=' + (track === 'paid' ? 'org' : 'paid') + '"'));
  }
});

test('changing personal service updates the submission and preserves user-written text', () => {
  const {context} = app();
  context.document.getElementById('counseling-intro').remove = () => {};
  const message = {value: '직접 쓴 내용', defaultValue: '기본 안내'};
  const form = {dataset: {applyFocus: 'couple'}, elements: {message}};
  const option = {dataset: {service: 'coaching_single', message: '개인 코칭'}};
  context.changeCounselingSelection({form, selectedOptions: [option]});
  assert.equal(form.dataset.applyFocus, 'coaching_single');
  assert.equal(form.dataset.submitSource, 'paid:coaching_single');
  assert.equal(message.value, '직접 쓴 내용');
});

test('homepage offer follows the enrollment and discount cutoffs in the course catalog', () => {
  const {context, clock} = app({open: true});
  const spring = context.window.ERProgramCatalog.getNextBasicCourseCohort();
  const offer = () => context.renderHome().match(/<aside class="er-enrollment">([\s\S]*?)<\/aside>/)[1];
  clock.now = Date.parse(spring.earlyBirdEnd);
  assert.match(offer(), /정가[\s\S]*₩450,000 \/ \$330[\s\S]*얼리버드 10% 할인[\s\S]*₩405,000 \/ \$297/);
  assert.match(offer(), /1월 10일 오후 11시 59분까지/);
  assert.match(offer(), /ER에니어그램전문가 2급 자격증 과정/);
  clock.now++;
  assert.doesNotMatch(offer(), /10%/);
  assert.match(offer(), /focus=enneagram_basic_spring/);
  clock.now = Date.parse(spring.recruitmentEnd) + 1;
  assert.match(offer(), /focus=enneagram_basic_summer/);
  assert.doesNotMatch(offer(), /봄반|10%/);
  clock.now = Date.parse('2028-01-01');
  assert.doesNotMatch(offer(), /수강 신청|10%/);
});

test('basic course keeps ministry half scholarship request and ignores financial aid fields', async () => {
  const a = app({open:true});
  const html = a.context.renderApply({ track: 'paid', focus: 'enneagram_basic' });
  assert.match(html, /name="is_full_time_ministry"/);
  assert.match(html, /name="ministry_context"/);
  assert.doesNotMatch(html, /name="is_scholarship_request"|name="scholarship_context"|재정 지원 장학금을 신청합니다|장학금 신청/);
  assert.match(html, /풀타임 사역자\(또는 배우자\)로서 반액 장학을 신청합니다/);
  await a.submit({
    phone:'000', category:'성경적 에니어그램 기본과정', cohort_key:'enneagram_basic_2027_02',
    payment_region:'KR', payment_preference:'kr_bank', covenant_agree:'on',
    is_full_time_ministry:'yes', ministry_person:'spouse', ministry_org:'가상교회', ministry_context:'교회 사역',
    is_scholarship_request:'yes', scholarship_context:'재정 지원 요청'
  }, 'enneagram_basic_spring');
  const message = a.requests[0].payload.message;
  assert.match(message, /^사역자 반액 장학 신청: 희망$/m);
  assert.match(message, /^사역 정보: 배우자 · 가상교회 · 교회 사역$/m);
  const done = a.context.renderThankYou(a.routes[0][1]);
  assert.match(done, /사역자 장학금 신청이 접수되었습니다/);
  assert.match(done, /결과를 받기 전에는 납부하지 마세요/);
  assert.doesNotMatch(done, /일반 신청은/);
  assert.doesNotMatch(a.saved.get('er_application_receipt'), /가상교회|배우자/);
  assert.doesNotMatch(message, /^장학 신청: 희망$/m);
  assert.doesNotMatch(message, /재정 상황:|전임 사역자 및 사모: 해당/);
});

test('ministry request requires person, organization and description; normal receipt omits scholarship instructions', async () => {
  const fields = { phone:'000', category:'성경적 에니어그램 기본과정', cohort_key:'enneagram_basic_2027_02',
    payment_region:'KR', payment_preference:'kr_bank', covenant_agree:'on' };
  const ministry = {is_full_time_ministry:'yes', ministry_person:'self', ministry_org:'가상교회', ministry_context:'전임 교육목사'};
  for (const key of ['ministry_person', 'ministry_org', 'ministry_context']) {
    const a = app({open:true});
    await a.submit({...fields, ...ministry, [key]:' '}, 'enneagram_basic_spring');
    assert.equal(a.requests.length, 0);
    assert.match(a.nodes.get('apply-submit-status').textContent, /풀타임 사역 내용/);
  }
  const a = app({open:true});
  await a.submit(fields, 'enneagram_basic_spring');
  const page = a.context.renderThankYou(a.routes[0][1]);
  assert.match(page, /신청 접수와 결제 안내/);
  assert.doesNotMatch(page, /장학|심사 결과/);
});
