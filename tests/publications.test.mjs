import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { matchesSitePath } from '../scripts/infer_deploy_track.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

function pages() {
  const context = vm.createContext({ state: {}, publicTestimonials: { stories: [] } });
  for (const name of ['publications', 'community']) {
    vm.runInContext(read('js/sections/' + name + '.js'), context);
  }
  return context;
}

test('annual reporting separates cohorts in progress from cumulative tuition relief', () => {
  const { renderAnnualReport, renderScholarshipNews, renderCommunity } = pages();
  const report = renderAnnualReport();
  const news = renderScholarshipNews();
  assert.match(report, /11개 기수/);
  assert.match(report, /진행 중인 101과 코치 트레이닝/);
  assert.match(report, /href="\/#scholarship_news"/);
  assert.match(news, /90명 이상.*1,100만/);
  assert.match(news, /누적 수강료 감면액/);
  assert.doesNotMatch(news, /href="\/#scholarship_news"/);
  for (const html of [report, news, renderCommunity()]) {
    assert.match(html, /href="\/#support"/);
    for (const [, target] of html.matchAll(/aria-controls="([^"]+)"/g)) {
      assert.ok(html.includes('id="' + target + '" tabindex="-1"'));
    }
  }
});

test('publication downloads are deployable PDFs with the matching inquiry links', () => {
  const seminarPage = read('church-programs.html');
  for (const name of ['parenting', 'couple', 'teamwork', 'er-2026']) {
    const path = 'images/publications/' + name + '.pdf';
    assert.ok(matchesSitePath(path));
    const pdf = readFileSync(new URL('../' + path, import.meta.url)).toString('latin1');
    assert.ok(pdf.startsWith('%PDF-'));
    assert.ok(!pdf.includes('file://'));
    const href = 'download href="/' + path + '"';
    if (name === 'er-2026') {
      assert.ok(pages().renderAnnualReport().includes(href));
      assert.ok(pdf.includes('https://er-coaching.com/#support'));
    } else {
      assert.ok(seminarPage.includes(href));
      assert.ok(read(name + '-seminar.html').includes(href));
      assert.ok(pdf.includes('https://er-coaching.com/#apply?track=org&focus=' + name + '_seminar'));
    }
  }
});
