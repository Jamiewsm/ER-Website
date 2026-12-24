# Deploy Ledger — Live state SSOT

이 문서는 **er-coaching.com 에 실제로 올라가 있는 상태**를 기록한다.  
Git `main`, feature branch, 수동 wrangler deploy 가 서로 다를 수 있으므로, **배포·머지·롤백 전에 반드시 이 표를 먼저 읽는다.**

**갱신 규칙:** production deploy가 끝날 때마다 Cursor Cloud **메인 에이전트**가 같은 PR 또는 follow-up commit으로 이 파일을 갱신한다. Codex·Claude·로컬 Cursor 세션은 이 파일을 **읽기만** 한다.

---

## Live state (마지막 배포 검증: 2026-12-24T16:25:28Z)

| Surface | Git ref (의도) | Live SHA / fingerprint | Deployed at (UTC) | Method | Notes |
|---------|----------------|------------------------|-------------------|--------|-------|
| **Site** (landing, menu, home, child-type-test shell) | `source` @ `62a9487e2339669313c7e99b473367ef0429ee54` | source `62a9487e2339669313c7e99b473367ef0429ee54`; live guard passed | 2026-12-24T16:25:28Z | GitHub Actions Deploy Production | guard success; [run](https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1); merged PR #325: site: 내부 문서·SQL 공개 차단, test.html .hidden 안전망·메타, 유입 귀속 화이트리스트 보완 |
| **Test runtime** | `source` @ `62a9487e2339669313c7e99b473367ef0429ee54` | source `62a9487e2339669313c7e99b473367ef0429ee54`; live guard passed | 2026-12-24T16:25:28Z | GitHub Actions Deploy Production | guard success; [run](https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1); merged PR #325: site: 내부 문서·SQL 공개 차단, test.html .hidden 안전망·메타, 유입 귀속 화이트리스트 보완 |
| **Supabase Edge — 신청 관련 2함수** | 서버 source `0696f7dd5b20b7f8cfe7fc73a19e11e78b0e807f` (#321); merge `61c9f8b3635d7da19d37f62b7108b7e367c37426` | `submit-application` v41 / `notify-program-application` v27; ACTIVE; 새 사역자 반액 신청 운영 메일 간결화 | submit 2026-12-20T07:05:17.418Z / notify 2026-12-20T07:05:10.296Z | Supabase MCP Edge Function 배포 | project `osdynbadhtfgoxilgmpy`; JWT false/true 보존; 웹 배포와 분리; `SCHOLARSHIP_NOTIFY_EMAIL` 미등록, 장학 알림은 기존 `APPLICATION_NOTIFY_EMAIL` 경로 |

### Drift 요약

- **Site:** source `62a9487e2339669313c7e99b473367ef0429ee54`; 2026-12-24T16:25:28Z live guard success. [배포 실행](https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1)과 원장 PR 병합 커밋을 구분한다.
- **Test runtime:** source `62a9487e2339669313c7e99b473367ef0429ee54`; 2026-12-24T16:25:28Z test-only guard success. [배포 실행](https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1).
- **Supabase 신청 함수:** #321 반영 후 live `submit-application` v41 / `notify-program-application` v27. JWT false/true 유지. 사이트·테스트 runtime은 재배포하지 않음.
- **CI ledger 저장:** 보호된 main에 직접 push하지 않고 CI 원장 PR로 저장한다. 이전 GH006 실패 기록은 아래 배포 이력에 보존한다.
- **과거 사고 패턴:** full deploy / `.assetsignore` test 제외로 test 404 가능 → bundle prune + assetsignore 수정 (#67).


---

## Deploy tracks (경로 분리)

| Track | 경로 prefix | Git source | Deploy 방식 | Ledger 컬럼 |
|-------|-------------|------------|-------------|-------------|
| **A — Site** | `index.html`, `js/sections/*`, `child-type-test/*`, `css/style.css`, images | `main` only | CI → full wrangler (추후) 또는 CF Pages `main` | Site |
| **B — Test runtime** | `test.html`, `js/test.js`, `css/test.css`, `js/diagnostic-*.js`, `js/report-support-materials.js`, `test-results/*` | feature → `main` | **test-only bundle** ([DEPLOYMENT_SAFETY.md](./DEPLOYMENT_SAFETY.md)) | Test runtime |
| **C — Supabase Edge** | `supabase/functions/*` | 별도 PR | Supabase CLI / MCP | Supabase Edge |

**금지:** Track B 작업을 Track A PR에 섞기. Track A merge 시 test runtime이 legacy로 rollback 되지 않도록, test 변경은 **먼저 main 동기화 + test-only deploy** 또는 CI 분리 deploy.

---

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/39178073612/attempts/1 -->
### 2026-10-18T23:49:32Z — deploy site
- Source: `6d41f16a1fe31deb01c635fb9a6982ad68b91935`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/39178073612/attempts/1), by auto-merge. merged PR #180: fix(ci): PostgreSQL 전체 검사와 배포 원장 PR 저장 복구

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/42390798868/attempts/1 -->
### 2026-11-07T16:21:11Z — deploy site
- Source: `c92a15f4af6a888534728cde9cecfb570f08fdd2`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/42390798868/attempts/1), by auto-merge. merged PR #225: fix(site): 사역팀·개인·기관 경로와 상품명 구분

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/42491957302/attempts/1 -->
### 2026-11-08T14:53:24Z — deploy site
- Source: `faa72a17db5ddb78f8b5947612e0253fcfd47951`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/42491957302/attempts/1), by auto-merge. merged PR #227: fix(site): 채팅 공유 썸네일을 랜딩 히어로 사진으로 교체

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/43582987591/attempts/1 -->
### 2026-11-14T09:58:58Z — deploy site
- Source: `0d4898db1fd84e96cabb6c5f9295494af684d668`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/43582987591/attempts/1), by auto-merge. merged PR #244: fix(site): split couple and teamwork program pages

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/47590522022/attempts/1 -->
### 2026-12-06T00:58:03Z — deploy test
- Source: `1eccb6d341c915b7de1d15f7b2d0d20b29fa4200`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: skipped; Test job: success. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/47590522022/attempts/1), by auto-merge. merged PR #261: feat(test): typing-session accuracy proposals (Anara unfinished items)

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50047939965/attempts/1 -->
### 2026-12-17T12:01:41Z — deploy site
- Source: `157c9fcdd64dd71e5d806e4ac0ae158fd674c196`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50047939965/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50067750453/attempts/1 -->
### 2026-12-17T13:48:27Z — deploy site
- Source: `2235a6b022889871d46f45a9efcc19ff807ebb78`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50067750453/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50079097287/attempts/1 -->
### 2026-12-17T14:44:01Z — deploy site
- Source: `5a1dfeb002df7e6ae030b3c3295c95f9ee5222ca`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50079097287/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50082017326/attempts/1 -->
### 2026-12-17T14:59:20Z — deploy site
- Source: `5a4e6abf5903abb97534fe6c36f9764c1c88be03`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50082017326/attempts/1), by auto-merge. merged PR #281: feat(site): 부모교육·부부 세미나 시간별 요금 및 대면 교통비 명시

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50088384364/attempts/1 -->
### 2026-12-17T15:27:53Z — deploy site
- Source: `4969e8b33ee285131498f8341103c18f35400cf0`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50088384364/attempts/1), by auto-merge. merged PR #285: feat(site): 홈 참여 실적과 함께한 교회·기관 9곳 소개

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50091386926/attempts/1 -->
### 2026-12-17T15:41:29Z — deploy site
- Source: `0cacd8c0a40066aa9ab48178c86ff9b8fdd22ae8`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50091386926/attempts/1), by auto-merge. merged PR #287: fix(site): 사역팀 팀워크 세미나 요금 통일

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50093784785/attempts/1 -->
### 2026-12-17T15:52:26Z — deploy site
- Source: `86da3cef6d154ca51260b05b4484a6f990628314`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50093784785/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50313796118/attempts/1 -->
### 2026-12-18T14:19:11Z — deploy site
- Source: `16e9ff4b8869597cb9b865afc2dea50454152905`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50313796118/attempts/1), by cursor. Recovery after #304 merge: Deploy Production cancelled by concurrency; need site deploy + ledger for 16e9ff4

### 2026-12-20T07:05:17Z — supabase #321 사역자 장학 운영 메일 문구
- Source: `0696f7dd5b20b7f8cfe7fc73a19e11e78b0e807f`, merge `61c9f8b3635d7da19d37f62b7108b7e367c37426` ([PR #321](https://github.com/Jamiewsm/ER-Website/pull/321)).
- Auto Deploy On Merge [run 50594446671](https://github.com/Jamiewsm/ER-Website/actions/runs/50594446671): track `skip` (supabase-only). Site/Test job 없음.
- Supabase MCP: notify v26→v27 (2026-12-20T07:05:10.296Z, JWT true) 후 submit v40→v41 (2026-12-20T07:05:17.418Z, JWT false), ACTIVE.
- 배포 후 `get_edge_function`으로 notify 6파일 / submit 7파일을 main source와 대조해 일치.
- SHA-256: submit index `cd846d6221101e338ca6a36ff69d12a8a12de99536e703edc85ec8e6fa3d5c03`; notify index `84e69de3fe4e4ef5adadc3e7fb07c460daa3d887126dd8590d9025eb8a61d894`; email-templates `2a4edc8a5e67cc23c06a05d83e1d8299575e19bc79cbe25b8d216bb844b75ae2`; program-pricing `e70ff13253191feddc08bcc67934097246f5ba4ce697cca4c97f7b4b2f49cd81`.
- 운영 확인: submit OPTIONS 200, notify 무인증 POST 401. 실제 신청·메일 발송 없음. live site cache-bust `20261220-ministry`와 premium test marker 유지.
- 수신처: `SCHOLARSHIP_NOTIFY_EMAIL`을 새로 등록하지 않음. 장학 대기 알림은 기존 `APPLICATION_NOTIFY_EMAIL`(미설정 시 `json@er-coaching.com`)을 사용.

### 2026-12-19T15:34:42Z — supabase #317 사역자 장학 메일
- Source: `968fc7be09fe42e1feed6ee7de4d609413e4bdbc`, merge `decc1042caecec320f500335a41baf004d1f0400` ([PR #317](https://github.com/Jamiewsm/ER-Website/pull/317)).
- Auto Deploy On Merge [run 50505532748](https://github.com/Jamiewsm/ER-Website/actions/runs/50505532748): track `skip` (supabase-only). Site/Test job 없음.
- Supabase MCP: notify v25→v26 (2026-12-19T15:34:33.289Z, JWT true) 후 submit v39→v40 (2026-12-19T15:34:42.614Z, JWT false), ACTIVE.
- 배포 후 `get_edge_function`으로 notify 6파일 / submit 7파일을 main source와 대조해 일치.
- SHA-256: submit index `2bd832af962bf662ddaadc1d4c506de5a75705730c21576546c4abd45c198416`; notify index `84e69de3fe4e4ef5adadc3e7fb07c460daa3d887126dd8590d9025eb8a61d894`; email-templates `2b2d63c8c9ab550f1eaba53268a332065129b43ba833362bd89c7758511bd6fe`; program-pricing `e70ff13253191feddc08bcc67934097246f5ba4ce697cca4c97f7b4b2f49cd81`.
- 운영 확인: submit OPTIONS 200, notify 무인증 POST 401. 실제 신청·메일 발송 없음.
- 수신처: 사용자 결정으로 `SCHOLARSHIP_NOTIFY_EMAIL`을 새로 등록하지 않음. 장학 대기 알림은 기존 `APPLICATION_NOTIFY_EMAIL`(미설정 시 `json@er-coaching.com`)을 사용.

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50490811934/attempts/1 -->
### 2026-12-19T13:05:12Z — deploy site
- Source: `8cb1b2d10bc28fc491e851e9ce7927851acb2c26`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50490811934/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/50565710969/attempts/1 -->
### 2026-12-20T01:36:09Z — deploy site
- Source: `5fac51aa07c6ab6fed5844482c090c3447146785`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/50565710969/attempts/1), by main-push. auto path inference on main push

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/51009643593/attempts/1 -->
### 2026-12-22T08:22:36Z — deploy site
- Source: `8881d8d8022ff674fd5a7cf2b67baf32cee1ffe3`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: skipped. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/51009643593/attempts/1), by auto-merge. merged PR #323: site: 기본과정 상세 디자인 개편 및 멘토링 총 5회 안내

<!-- deploy-run:https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1 -->
### 2026-12-24T16:25:28Z — deploy site+test
- Source: `62a9487e2339669313c7e99b473367ef0429ee54`. 검증 시각이며 별도 실제 upload 완료 시각을 추정하지 않는다.
- Site job: success; Test job: success. 성공한 트랙만 위 표를 갱신한다.
- [배포 및 guard 로그](https://github.com/Jamiewsm/ER-Website/actions/runs/51624088542/attempts/1), by auto-merge. merged PR #325: site: 내부 문서·SQL 공개 차단, test.html .hidden 안전망·메타, 유입 귀속 화이트리스트 보완

## 갱신 템플릿 (배포 후 복사)

```markdown
### YYYY-MM-DD — <짧은 설명>
| Surface | Git ref | Live fingerprint | Method | By |
|---------|---------|------------------|--------|-----|
| Site | main @ abc1234 | landing markers OK | CI site deploy | cursor-main |
| Test runtime | main @ def5678 | js/test.js sha256 … | test-only bundle | cursor-main |
```

### 2026-10-15 — 신청 흐름 운영 반영 기록 (#173/#174/#175/#176)

- **실제 Site source:** [`6c1797b63370f1d0b9929f0d23d4a42c55c75b66`](https://github.com/Jamiewsm/ER-Website/commit/6c1797b63370f1d0b9929f0d23d4a42c55c75b66), tree `39ac1fe28b3120c7cc4f6a9e34dd6de648e33f8a`. 기록 문서의 후속 merge는 배포 source와 구분한다.
- [main push run 38660855498 / Site job](https://github.com/Jamiewsm/ER-Website/actions/runs/38660855498/job/116181522625): site-only upload/trigger 완료 00:35:31 UTC, Worker `43d1eaad-60b4-4b89-935f-e723eeeead6c`, guard 00:35:32 UTC success.
- [최종 자동 dispatch run 38660871331 / Site job](https://github.com/Jamiewsm/ER-Website/actions/runs/38660871331/job/116181814859): site-only upload/trigger 완료 00:36:30 UTC, Worker `03a37943-6ec6-43fa-a830-0688a6935253`, guard 00:36:32 UTC success. 두 실행은 기존 main-push와 [Auto Deploy On Merge](https://github.com/Jamiewsm/ER-Website/actions/runs/38660855144)가 자동으로 시작했으며 별도 수동 배포 요청은 없었다.
- **Test 재배포 없음:** 두 run의 deploy-test는 skipped. site-only build가 live TEST_RUNTIME_ALLOWLIST 10개를 보존했고 00:39:32 UTC 공개 GET 해시를 배포 전과 대조했다. `test.html`은 Cloudflare beacon script tag만 제거했으며 나머지는 원문 바이트로 비교했다.
- **Supabase 운영 반영:** project `osdynbadhtfgoxilgmpy`, [서버 source `34a7a270`](https://github.com/Jamiewsm/ER-Website/commit/34a7a2709a27c3dfd7c5769f06e7b7a4d7bb0b52) tree `6ad42d3959eb3c9a83c32fad5c02b1fa70dcb3fe` 기준. submit v35→v36 (00:26:54.944 UTC, JWT false) / notify v21→v22 (00:26:59.672 UTC, JWT true), ACTIVE. 배포 후 get_edge_function으로 index 포함 7파일/6파일 전체를 생성 payload와 비교해 일치했다. 모집 helper를 포함한 import closure와 기존 JWT를 보존했다.
- **운영 source fingerprint:** submit index SHA-256 `8fcb3b39eda61bb0b9df3f60d164dcf0491ef12eb13ef0a207e8e6beea988871`; notify index `ea28ce63b437d0087e14bb958af15eced1c4f884c67750ccd83ba009786bd93f`; 두 함수의 공유 resend `9d382339762e85f013f557bea4524548cfc279e1009282e0e5f57fd0bf411a1d`; submit 모집 helper `152a4587a412f6a33871958909733ef8f74853c58f92541efcf96ce0eb6352e6`.
- **검사·리뷰:** 모의 통합 504/504, 서버 관련 127/127, [Site CI 83/83](https://github.com/Jamiewsm/ER-Website/actions/runs/38660695709), MacBook PostgreSQL18.6 독립 두 파일 7/7, [Education CI](https://github.com/Jamiewsm/ER-Website/actions/runs/38660238492)의 PostgreSQL16.15 두 파일 6+1 통과. 네 PR의 리뷰 대화를 해결했고 별도 독립 리뷰에서도 중요한 미해결 코드 문제 없음.
- **실브라우저:** 사용자 MacBook Chrome에서 홈·소개·신청 진입의 마감 일관성, 기본과정 form/submit 미표시, 일반 유료 option의 기본과정 제외, 320/390px 가로 넘침 없음 확인.
- **추가 키보드 (2026-10-15T00:50:52.555Z):** 기존 MacBook Chrome 연결에서 label 6개, 이름→연락처→국가→시간대→세션의 Tab, 세션→시간대 Shift+Tab, 안내 링크→이야기 입력 Tab, Enter 안내 진입 및 마감 화면의 안내 링크→홈 버튼 Tab을 확인했다. 기본과정 form0/submit0. 네이티브 select 방향키 값 변경은 이번 연결에서 확인되지 않아 성공으로 주장하지 않는다. 실제 신청·메일·새 로그인·권한 요청 없음.
- **자동 저장 실패 증거:** [push ledger job](https://github.com/Jamiewsm/ER-Website/actions/runs/38660855498/job/116181653720) 00:35:51 UTC 및 [dispatch ledger job](https://github.com/Jamiewsm/ER-Website/actions/runs/38660871331/job/116181954727) 00:36:44 UTC main push는 GH006/PR 필수 규칙으로 거부됐다. 아래 hash 대조와 실제 deployment job 성공이 배포 근거이며 ledger job의 success 표시를 저장 근거로 사용하지 않는다.

공개 live site source 7개 SHA-256 (2026-10-15 00:39:32 UTC 대조, 모두 배포 source와 일치):

| Path | SHA-256 |
|------|---------|
| `index.html` | `4e349192b11bb539ef4c01db771fce02eb96c44d3cdb2626fd1149beea05d732` |
| `basic-course.html` | `9ee6d48948d40eb5ff99b10dbd6f0389b87d1d2d1cbed67c66d5f742101bdb88` |
| `js/api.js` | `b9d514addee68a61377a50364b87da6d7f8cfa36e26d9e8a227908b3f72f77a2` |
| `js/program-catalog.js` | `381cd5108047c0d2975b59ead996fe8b4cb6801b1818616468e6a25d6b02ac24` |
| `js/app-core.js` | `f4f22cd572c2e4339b04e4ba0852ea1310ad1a71b95374430596f7c4af97dd0e` |
| `js/sections/apply.js` | `62712b102f6da102b53797129f9c99755d3744b729b52bb70a05b136ca9d4ab4` |
| `js/sections/home.js` | `179f86543b38bae5924e3fdbe35431c945158caeb86e93a9acea7625f06b29df` |

보존된 live test runtime 10개 SHA-256 (배포 전후 동일, 새 test 배포 기록이 아님):

| Path | SHA-256 |
|------|---------|
| `test.html` | `e72806e4bf00ea3ec1fd04f69bec28b8454d3449c3aa85ac62ad3ac7a3c6a8bf` |
| `css/test.css` | `01862a71bc2448e7e02948c2532dfafa889dbabd672f7e39f1a6467f8149a077` |
| `js/test.js` | `3a0a4d5ce571367eb8c73dd73e0e1d59f239489055422be626b8a6e7845da595` |
| `js/diagnostic-experiment.js` | `1b0340ee45d016ceaa86a9faacc4a30a50b4d846d2f2ae95f76f89e77016e571` |
| `js/diagnostic-report-content.js` | `a5c4bb03b5694ed5545b64be0d1b60883746c77cdbabd64ffd73d5ca448932aa` |
| `js/report-support-materials.js` | `fba328dfe146cf0d8c39bd70c0f95ba0023ede3ca1b13d8fcb14582099e07bc7` |
| `test-results/background.png` | `39e2b3f3682e388932af57d86d5bf54f68d252f3ba0b5a1fae0beba79cee6e7d` |
| `test-results/background_card.png` | `3a8fe940abeeac17f40c302815398bccd5b4805213bacaac164bf0a868e04c55` |
| `test-results/background_vase.png` | `0080c70261b43d965615a554a4a05544e2c8172e9eec9c8fd6681efcdcf68e34` |
| `test-results/backgrdound_road.png` | `c10ba329f07c512cd2ab73156cf6901e6152bc7020e15146a49239de4219a7e6` |

### 2026-10-13 — 내러티브 검사 배포 기록 정정 (#169/#170)

- 배포 소스: [`0d89d959218abeeb18d830c53579eb8961238de6`](https://github.com/Jamiewsm/ER-Website/commit/0d89d959218abeeb18d830c53579eb8961238de6), [Deploy Production run 38363480410](https://github.com/Jamiewsm/ER-Website/actions/runs/38363480410), track `both`.
- [Test job](https://github.com/Jamiewsm/ER-Website/actions/runs/38363480410/job/115183054818): 2026-10-13 07:34:48 UTC 배포 완료, 07:34:49 UTC live guard 통과.
- [Site job](https://github.com/Jamiewsm/ER-Website/actions/runs/38363480410/job/115183194583): 2026-10-13 07:35:14 UTC 배포 완료, 07:35:19 UTC 최종 live guard 8개 항목 모두 OK (child-type-test HTML 31,901 bytes). Site-only bundle은 live test runtime을 보존했다.
- [Ledger job](https://github.com/Jamiewsm/ER-Website/actions/runs/38363480410/job/115183372454): 07:35:28 UTC 파일 생성·runner 로컬 commit `24e3166`; 07:35:29 UTC `GH006: Protected branch update failed for refs/heads/main` 및 `Changes must be made through a pull request`로 push 실패(exit 1). 이 시각은 배포 완료 시각이 아니다.
- [배포 당시 workflow](https://github.com/Jamiewsm/ER-Website/blob/0d89d959218abeeb18d830c53579eb8961238de6/.github/workflows/deploy-production.yml#L280-L288)의 `continue-on-error: true` 때문에 run은 success였다. [PR #171 검토 지적](https://github.com/Jamiewsm/ER-Website/pull/171#discussion_r4255958413)에 따라 CI 자동 저장 실패와 실제 배포 성공을 구분해 기록한다.

### 2026-09-15 — reading TOC + footer (#142)
| Surface | Git ref | Live fingerprint | Method | By |
|---------|---------|------------------|--------|-----|
| Site | main @ 2ccdf76 | theology TOC single numbers; reading footers match About/Coaches | CI site+test deploy | cursor-main |
| Test runtime | main @ 2ccdf76 | premium markers OK | test-only bundle | cursor-main |


### 2026-09-15 — reading pages header IA (#140)
| Surface | Git ref | Live fingerprint | Method | By |
|---------|---------|------------------|--------|-----|
| Site | main @ 6c4f7d4 | reading.css 1d954e19… | CI site+test deploy | cursor-main |
| Test runtime | main @ 6c4f7d4 | premium markers OK | test-only bundle | cursor-main |


---

## 빠른 확인 명령

```bash
git fetch origin
git log origin/main -1 --oneline

# Live test fingerprint (legacy vs premium 구분)
curl -sSL https://er-coaching.com/js/test.js | shasum -a 256
curl -sSL https://er-coaching.com/js/test.js | rg "buildResponseQualitySnapshot|center_auto_1|'t2'" | head -3

# PR #59 merge 후 사용 (scripts는 해당 branch/merge 이후)
node scripts/verify_live_test_deploy.mjs --site https://er-coaching.com
```

---

## 관련 문서

- [DEPLOYMENT_SAFETY.md](./DEPLOYMENT_SAFETY.md) — test-only bundle, wrangler 금지, verify
- [DEPLOY_REQUEST_PROTOCOL.md](./DEPLOY_REQUEST_PROTOCOL.md) — Codex/Claude → CI 배포 요청
- [MAIN_AGENT.md](./MAIN_AGENT.md) — merge/deploy 조율
- [../AGENTS.md](../../AGENTS.md) — Codex / Claude / Cursor 역할 분리
- `.github/workflows/deploy-production.yml` — production deploy CI

