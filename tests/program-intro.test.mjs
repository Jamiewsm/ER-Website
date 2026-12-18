import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('program introductions distinguish individual registration from hosted seminars', () => {
  const context = vm.createContext({});
  vm.runInContext(read('js/sections/program-intro.js'), context);
  for (const [theme, personal] of [['parenting', 'parenting_workshop'], ['couple', 'couple']]) {
    const html = context.renderProgramIntro(theme);
    assert.ok(html.includes('href="/#apply?track=paid&amp;focus=' + personal + '"'));
    assert.ok(html.includes('href="/#apply?track=org&amp;focus=' + theme + '_seminar"'));
  }
  const team = context.renderProgramIntro('team');
  assert.match(team, /track=org&amp;focus=teamwork_seminar/);
  assert.doesNotMatch(team, /track=paid/);
});

test('the study and bilingual test buttons have matching focus targets in their pages', () => {
  const context = vm.createContext({state: {}, window: {addEventListener() {}}, adaptiveLang: 'ko'});
  for (const name of ['program-intro', 'test-embed', 'coach-training']) {
    vm.runInContext(read('js/sections/' + name + '.js'), context);
  }
  for (const [lang, label] of [['ko', '내러티브 테스트 시작'], ['en', 'Start the test']]) {
    context.adaptiveLang = lang;
    const html = context.renderTest();
    assert.ok(html.includes(label));
    assert.match(html, /aria-controls="test-start"/);
    assert.match(html, /id="test-start" tabindex="-1"/);
    assert.match(html, /id="adaptive-test-iframe-slot"/);
  }
  const training = context.renderCoachTraining();
  for (const id of ['study-list', 'coach-tracks']) {
    assert.ok(training.includes('aria-controls="' + id + '"'));
    assert.ok(training.includes('id="' + id + '" tabindex="-1"'));
  }
});
