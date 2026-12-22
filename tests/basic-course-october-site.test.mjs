import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

const landing = read('basic-course.html');
const apply = read('js/sections/apply.js');
const promo = read('js/basic-course-promo.js');
const home = read('js/sections/home.js');
const training = read('js/sections/coach-training.js');
const notices = read('js/strings.js');
const catalog = read('js/program-catalog.js');
const decemberNotice = notices.slice(notices.indexOf('{ id: 8'), notices.indexOf('{ id: 7'));

test('October basic course publishes matching KRW and USD prices across active entry points', () => {
  for (const source of [landing, apply, promo, home, catalog]) {
    assert.match(source, /₩450,000/);
    assert.match(source, /\$330/);
    assert.doesNotMatch(source, /₩470,000/);
  }
  for (const source of [landing, promo, home, decemberNotice]) {
    assert.doesNotMatch(source, /₩420,000|₩380,000|\$300|\$270/);
  }
  assert.doesNotMatch(apply, /에니어그램 기본과정 8주 \(\$300 \/ ₩420,000\)/);
  assert.doesNotMatch(catalog, /basic_course:\s*\{[^}]*total:\s*300/);
});

test('October public copy keeps capacity at eight without exposing internal class operations', () => {
  for (const source of [landing, apply, promo, home, catalog]) {
    assert.match(source, /정원[^<\n']*8명|정원<\/span>8명/);
    assert.doesNotMatch(source, /A\/B|A반|B반|분반|지원 13명/);
  }
  assert.doesNotMatch(decemberNotice, /A\/B|A반|B반|분반|지원 13명/);
  assert.match(catalog, /정원 수로 폼을 자동 폐쇄하지 않는다/);
  assert.match(catalog, /enneagram_basic_2027_02/);
  assert.match(catalog, /enneagram_basic_2027_06/);
  assert.match(catalog, /enneagram_basic_2027_10/);
});

test('October application route uses October focus and collects region-aware payment preferences', () => {
  assert.match(landing, /focus=enneagram_basic(?:_spring|_summer|_autumn)?/);
  assert.doesNotMatch(landing, /focus=enneagram_basic_july/);
  assert.match(apply, /data-apply-focus="enneagram_basic"/);
  assert.match(apply, /name="cohort_key" required/);
  assert.match(apply, /name="payment_region" required/);
  assert.match(apply, /name="payment_preference" required/);
  assert.match(apply, /name="installment_preference"/);
  assert.match(apply, /name="kakao_id"/);
  assert.match(apply, /name="is_full_time_ministry"/);
  assert.match(apply, /name="ministry_context"/);
  assert.doesNotMatch(apply, /name="is_scholarship_request"|name="scholarship_context"/);
  assert.match(apply, /풀타임 사역자\(또는 배우자\)로서 반액 장학을 신청합니다/);
  assert.match(apply, /name="is_proxy_application"/);
  assert.match(apply, /name="proxy_name"/);
  assert.match(apply, /name="proxy_relationship"/);
  assert.match(apply, /name="proxy_contact"/);
  assert.match(apply, /name="payer_name"/);
  assert.match(apply, /value="kr_bank"/);
  assert.match(apply, /value="zelle"/);
  assert.match(apply, /value="venmo"/);
  assert.doesNotMatch(apply, /value="(?:kr_card|kakao_pay|naver_pay|paypal|card_installment)"/);
  assert.match(landing, /카카오뱅크 3333-37-8817302/);
  assert.match(apply, /카카오뱅크 3333-37-8817302/);
});

test('expert course is an umbrella journey and has no standalone application CTA', () => {
  assert.match(training, /성경적 에니어그램 8주 기본과정, 101 하위유형 스터디, 선택 심화, 1년 코칭스쿨/);
  assert.match(training, /href="\/basic-course\.html"/);
  assert.doesNotMatch(training, /renderSection\('apply'/);
  assert.doesNotMatch(training, /신청\/문의|코치양성 문의/);
  assert.doesNotMatch(notices, /전문가 양성반 5기·6기 모집/);
  assert.doesNotMatch(notices, /양성반 안내 보기|양성반 신청/);
});

test('expert course surfaces registered private qualification without claiming national accreditation', () => {
  assert.match(training, /제 2026-008332호/);
  assert.match(training, /등록 민간자격/);
  assert.match(training, /ER에니어그램전문가 2급/);
  assert.match(training, /ER에니어그램전문가 1급/);
  assert.match(training, /href="\/enneagram-certification\/"/);
  assert.match(training, /국가 공인자격이 아니며/);
  assert.doesNotMatch(training, /국가공인 자격|국가자격|국가에서 인정/);
  assert.doesNotMatch(notices, /국가공인|국가자격/);
  assert.match(notices, /제 2026-008332호/);
  assert.match(notices, /심화성장 101|101 하위유형/);
});

test('expert course catalogs advanced study tracks with 101 required and electives', () => {
  assert.match(training, /id="advanced-studies"/);
  assert.match(training, /101/);
  assert.match(training, /하위유형 스터디 I/);
  assert.match(training, /하위유형 스터디 II/);
  assert.match(training, /트라이타입 스터디/);
  assert.match(training, /습관의 고리 스터디/);
  assert.match(training, /자녀교육/);
  assert.match(training, /커플·부부 관계/);
  assert.match(training, /직장생활/);
  assert.match(training, /성경인물 스터디/);
  assert.match(training, /드라마 스터디/);
  assert.match(training, /101만 필수/);
  assert.doesNotMatch(training, /진행 중|모집 준비|개설 예정/);
  assert.match(notices, /101 하위유형 스터디/);
});

test('July cohort graduation is bundled and December education update replaces October recruiting', () => {
  assert.match(notices, /\{ id: 9, tag: '축하', title: '에니어그램 기본과정 수료 — 7월반 13명'/);
  assert.match(notices, /\{ id: 10, tag: '축하', title: '에니어그램 기본과정 수료 — 10월반 11명'/);
  assert.match(notices, /10월 A반 6명·B반 5명/);
  assert.match(notices, /\{ id: 11, tag: '예정', title: 'ER에니어그램전문가 자격 검정 — 2027년 1월'/);
  assert.match(notices, /1월 중 2급·1급 검정 예정/);
  assert.match(decemberNotice, /tag: '진행중'/);
  assert.match(decemberNotice, /10월 수료·심화·자격 검정·2월 개강/);
  assert.match(decemberNotice, /지난주 수료 완료/);
  assert.match(decemberNotice, /201 Parenting 스터디/);
  assert.match(decemberNotice, /1년 과정 코칭스쿨/);
  assert.match(decemberNotice, /2급·1급 자격 검정 예정/);
  assert.match(decemberNotice, /focus=enneagram_basic_spring/);
  assert.doesNotMatch(notices, /10월 기수 모집/);
  assert.doesNotMatch(decemberNotice, /현재 12월 진행 중|10월 기본과정 진행 중/);
  assert.doesNotMatch(decemberNotice, /\$300|모집중/);
});

test('Spring 2027 개강 시기와 할인·장학 안내가 카탈로그와 랜딩에 일관되게 노출된다', () => {
  const catalog = read('js/program-catalog.js');
  assert.match(catalog, /startKo: '2027년 2월 둘째 주'/);
  assert.match(catalog, /earlyBirdEnd: '2027-01-10T23:59:59-08:00'/);
  assert.doesNotMatch(landing + apply + catalog, /2월 초/);
  assert.match(landing, /얼리버드[^<]*1월 10일까지/);
  assert.match(landing, /부부 함께 신청/);
  assert.match(landing, /풀타임 사역자\(목회자·선교사·선교단체 간사\)와 배우자는 신청서에서 반액 장학을 신청할 수 있습니다/);
  assert.doesNotMatch(landing, /장학 신청란|재정 지원 장학금/);
});

test('기본과정 상단에 정가를 먼저 표시하고 2급 자격 취득 조건을 분리한다', () => {
  const hero = landing.split('<section class="er-feature er-course">')[1].split('</section>')[0];
  assert.match(hero, /정가 ₩450,000 \/ \$330[\s\S]*er-course-offer/);
  assert.match(landing, /얼리버드 10% 할인 · ₩405,000 \/ \$297/);
  assert.match(hero, /ER에니어그램전문가 2급 자격증 과정/);
  assert.match(hero, /href="#credential"/);
  const credential = landing.split('<div id="credential">')[1].split('</section>')[0];
  assert.match(credential, /수료 후 2급 검정에 합격/);
  assert.match(credential, /등록 민간자격[\s\S]*2026-008332[\s\S]*국가공인 자격이 아닙니다/);
  assert.match(credential, /검정료 ₩30,000 별도/);
  assert.match(apply, /정가 ₩450,000 \/ \$330[\s\S]*\$\{earlyBirdNote\}/);
});

test('기본과정은 8주 동안 멘토링 총 5회로 안내한다', () => {
  for (const source of [landing, home, apply, catalog, read('insights/gift/index.html'), read('insights/share/index.html'), read('js/sections/coach-training.js')]) {
    assert.match(source, /1:1 멘토링 총 5회/);
    assert.doesNotMatch(source, /매주 1:1 멘토링|멘토링 8시간/);
  }
});
