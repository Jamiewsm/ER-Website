# Typing-session accuracy handoff (2026-12-05 → 2026-12-06)

Track: **test** only (`js/test.js`, `css/test.css`, related tests/docs).  
Branch: `cursor/typing-session-accuracy-f882`  
Versions: questions `typing-session-2026-12-06`, scoring `typing-lookalike-2026-12-06`.

## Source

Anara proposals from typing-session analysis (`anara.md` / coach sessions + subtype 101 reverse table). Local Anara worktree was never pushed; this branch re-implements the unfinished BUILD NOW items on current `main` (after narrative side-balance #259).

## Implemented

| Proposal | Status | Where |
|---|---|---|
| Same-behavior / different-reason bundles + resurrection | Done | `BEHAVIOR_REASON_BUNDLES`, clarify UI, `collectBehaviorResurrectionTypes` |
| Instincts before core compare + role-strip note | Done | clarify stage top block via `renderInstinctClarifyBlock` |
| Lookalike hints from reverse confusion table | Done | `LOOKALIKE_BY_APPEARANCE`, `collectLookalikeHints` (hint badges only; no auto-select) |
| Motivation cards (avoid / automatic / appears) | Done | `TYPE_MOTIVATION_CARDS` on nine clarify cards |
| Weak pairs 1↔3, 1↔7, 3↔6, 7↔8 as A/B | Done | `tb31`, `tb71`, `tb36`, `tb78` with KO/EN |
| External feedback item | Done | `EXTERNAL_FEEDBACK_QUESTION` appended to narrative set |
| Blind inner confirmation before phase4/result | Done | `needsBlindConfirmation`, `renderBlindConfirmation`, `submitBlindConfirmation` |
| Soften type-6 word valence | Done | `WORD_SCREENING_BANK` type 6 terms |
| Side-balance (prior #259) | Already on main | Keep; new scoring version supersedes label only |

## Explicitly not done (needs data / approval)

- Core weight changes or extra points beyond A/B resurrection metadata
- Auto-adding lookalike types into the required 3–4 candidates
- Broad question-bank rewrite beyond the four weak pairs
- Chestnut PDF page-by-page audit of the lookalike table (notes + session based)

## Flow (word-narrative-v2)

1. Word screening (81) → suggested 3–4  
2. Clarify: behavior-reason → instincts (+ role strip) → nine motivation cards (+ lookalike/suggest badges)  
3. Narrative A/B pairs (+ external feedback)  
4. Optional score tie-break  
5. Blind inner description (1st vs 2nd); runner-up choice holds core  
6. Phase4 subtype/wing → result

## Verify

```bash
node --check js/test.js
node --test tests/premium-word-narrative.test.mjs
```

## Next agent

1. Mobile visual pass of clarify (long page: 4 bundles + 3 instincts + 9 cards)  
2. Pilot felt-agreement rows before any weight change  
3. Optionally tighten lookalike table against Complete Enneagram `pNNN` citations  
