// Site/test deploy track allowlists and premium test guard markers (SSOT)
export const DEFAULT_SITE = 'https://er-coaching.com';

/** Only these paths may change on site deploy. Test runtime is preserved from live. */
export const SITE_OVERLAY_GLOBS = [
  'index.html',
  'oauth-consent.html',
  'christian-enneagram/**',
  'theology/**',
  'biblical-enneagram/**',
  'enneagram-certification/**',
  'css/reading.css',
  'css/menu-pages.css',
  'css/site-header.css',
  'partials/site-header.html',
  'design-system/tokens.css',
  '_redirects',
  'js/sections/**',
  'child-type-test/**',
  'css/style.css',
  'css/site-tailwind.css',
  'apply.html',
  'basic-course.html',
  'css/basic-course-landing.css',
  'assets/er-visual/basic-course-hero.jpg',
  'assets/er-visual/basic-course-hero.webp',
  'parenting-workshop.html',
  'parenting-seminar.html',
  'couple-seminar.html',
  'teamwork-seminar.html',
  'church-programs.html',
  'css/program-guide.css',
  'css/org-seminar-landing.css',
  'parents-brochure.html',
  'parents-workshop.html',
  'css/parenting-*.css',
  'favicon.ico',
  'favicon*.png',
  'js/parents-workshop-promo.js',
  'js/program-catalog.js',
  'js/api.js',
  'js/app-state.js',
  'js/app-core.js',
  'js/app-helpers.js',
  'js/app-init.js',
  'js/config.js',
  'js/strings.js',
  'js/sections/**',
  'images/**',
  'insights/**',
  'assets/er-social-share-landing.jpg',
  'assets/er-visual/home-*.webp',
  'assets/er-visual/hosts/*.png',
  'assets/parenting/**',
  'ER-logo-*.png',
  'IEA-logo.webp',
  'son-profile-picture.webp',
  'wrangler.toml',
  '.assetsignore',
  'robots.txt',
  'sitemap.xml',
];

/** Test runtime — only updated via test-only bundle deploy, never site full deploy. */
export const TEST_RUNTIME_ALLOWLIST = [
  'test.html',
  'css/test.css',
  'js/test.js',
  'js/diagnostic-experiment.js',
  'js/diagnostic-report-content.js',
  'js/report-support-materials.js',
  'test-results/background.png',
  'test-results/background_card.png',
  'test-results/background_vase.png',
  'test-results/backgrdound_road.png',
];

/** Required in js/test.js — legacy pre-premium test must not return to main or live. */
export const PREMIUM_TEST_REQUIRED_MARKERS = [
  'buildResponseQualitySnapshot',
  'buildConfidenceExplanation',
  'center_auto_1',
  'instinct_attention_1',
  'tb_2_9_1',
  'er-report-application-map',
  'SUBTYPE_BEHAVIOR_ITEMS',
];

/** Legacy markers that must NOT appear once premium test is canonical. */
export const LEGACY_TEST_FORBIDDEN_MARKERS = [
  "id:'t2', triad:[2,3,4]",
  "id:'t5', triad:[5,6,7]",
  "id:'t8', triad:[8,9,1]",
];

/** test.html must load premium support layer. */
export const PREMIUM_TEST_HTML_MARKERS = [
  'js/report-support-materials.js',
  'js/diagnostic-experiment.js',
  'css/test.css',
  'js/test.js',
];

/** Never upload these paths from deploy bundles (wrangler asset size / secret leak). */
export const DEPLOY_BUNDLE_EXCLUDE_DIRS = [
  '.git',
  'node_modules',
  '.github',
  '.claude',
  '.cursor',
  '.wrangler',
  '.playwright-cli',
  'business',
  'supabase',
  'docs',
  'tests',
  'scripts',
];

export function assertPremiumTestSource(testJs, testHtml) {
  const errors = [];
  for (const marker of PREMIUM_TEST_REQUIRED_MARKERS) {
    if (!testJs.includes(marker)) errors.push(`missing required marker: ${marker}`);
  }
  for (const marker of LEGACY_TEST_FORBIDDEN_MARKERS) {
    if (testJs.includes(marker)) errors.push(`legacy marker forbidden: ${marker}`);
  }
  for (const marker of PREMIUM_TEST_HTML_MARKERS) {
    if (!testHtml.includes(marker)) errors.push(`test.html missing: ${marker}`);
  }
  return errors;
}
