import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';

const catalogSource = readFileSync(new URL('../js/program-catalog.js', import.meta.url), 'utf8');
const homeSource = readFileSync(new URL('../js/sections/home.js', import.meta.url), 'utf8');
const programsSource = readFileSync(new URL('../js/sections/programs.js', import.meta.url), 'utf8');

function loadCatalog(nowIso) {
  const RealDate = Date;
  class FakeDate extends RealDate {
    static now() {
      return RealDate.parse(nowIso);
    }
    static parse(value) {
      return RealDate.parse(value);
    }
  }
  const context = { window: {}, Date: FakeDate };
  vm.createContext(context);
  vm.runInContext(catalogSource, context, { filename: 'js/program-catalog.js' });
  return context.window.ERProgramCatalog;
}

test('year-round basic cohorts keep result consultation first and basic course second', () => {
  // 2027 Spring 모집이 열려 있는 시점 (가을 기수 모집 종료 이후에도 Spring 부스트 유지)
  const catalog = loadCatalog('2026-09-29T12:00:00-07:00');
  const steps = catalog.buildNextSteps(['유형(Typing) 상담', '회복 코칭 8회', 'ER 전문가 과정']);

  assert.equal(steps[0].programKey, 'result_consult');
  assert.equal(steps[0].program, '테스트 결과지 해석상담');
  assert.equal(steps[0].applyAction.payload.focus, 'result_consult');
  assert.equal(steps[1].programKey, 'basic_course');
  assert.equal(steps[2].programKey, 'identity_session');
});

test('Spring recruitment window keeps result consultation first and basic course second', () => {
  const catalog = loadCatalog('2026-11-15T12:00:00-08:00');
  const steps = catalog.buildNextSteps(['유형(Typing) 상담', '회복 코칭 8회', 'ER 전문가 과정']);

  assert.equal(steps[0].programKey, 'result_consult');
  assert.equal(steps[1].programKey, 'basic_course');
  assert.equal(steps[2].programKey, 'identity_session');
});

test('live SPA home highlights core programs and programs section keeps result_consult CTA', () => {
  assert.match(homeSource, /title:\s*'에니어그램 기질 검사'/);
  assert.match(homeSource, /title:\s*'부부 세미나'/);
  assert.match(homeSource, /\/couple-seminar/);
  assert.match(homeSource, /title:\s*'부모교육 세미나'/);
  assert.match(homeSource, /title:\s*'사역팀 팀워크 세미나'/);
  assert.match(homeSource, /title:\s*'성경적 에니어그램 기본과정 8주'/);
  assert.match(homeSource, /title:\s*'에니어그램 교육'/);
  assert.doesNotMatch(homeSource, /1:1 유형\(Typing\) 상담/);
  assert.doesNotMatch(homeSource, /관계·부부 코칭 보기/);

  assert.match(programsSource, /t:\s*'결과지 해석상담'/);
  assert.match(programsSource, /p:\s*'\$50'/);
  assert.match(programsSource, /applyFocus:\s*'result_consult'/);
});
