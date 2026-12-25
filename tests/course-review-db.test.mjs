import test from 'node:test';
const { PGlite } = await import(
  process.env.PGLITE_MODULE ||
    new URL('./education/node_modules/@electric-sql/pglite/dist/index.js', import.meta.url).href
);
import fs from 'node:fs';
import assert from 'node:assert/strict';
test('only head coach can publish consented answers and withdraw them', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create function auth.uid() returns uuid language sql as $$ select '10000000-0000-4000-8000-000000000000'::uuid $$;
create function public.coach_portal_is_head_coach() returns boolean language sql as $$ select current_setting('test.head',true)='yes' $$;`);
  await db.exec(
    fs.readFileSync(
      new URL('../supabase/migrations/20261219150000_course_reviews.sql', import.meta.url),
      'utf8',
    ),
  );
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await db.exec('set role service_role');
  for (const consent of [false, true]) {
    await q(
      "insert into course_reviews(request_id,consent,concern,discovery,change_story) values(gen_random_uuid(),$1,'hello','','')",
      [consent],
    );
  }
  await db.exec('set role anon');
  await assert.rejects(q('select * from course_reviews'), /permission denied/);
  await assert.rejects(q('select * from admin_course_reviews()'), /permission denied/);
  await db.exec('set role authenticated');
  await assert.rejects(q('select * from admin_course_reviews()'), /head coach/);
  await assert.rejects(q("select moderate_course_review(gen_random_uuid(),'published',null)"), /head coach/);
  await db.exec("set test.head='yes'");
  const rows = await q('select * from admin_course_reviews()');
  const pub = rows.find((x) => x.consent), priv = rows.find((x) => !x.consent);
  const change = (id, status, at = null) => q('select moderate_course_review($1,$2,$3)', [id, status, at]);
  await assert.rejects(change(priv.id, 'published'), /not permitted/);
  await change(priv.id, 'held');
  await change(pub.id, 'published');
  await assert.rejects(change(pub.id, 'held'), /changed/);
  await db.exec('set role anon');
  assert.deepEqual(await q('select * from published_course_reviews()'), [{
    concern: 'hello',
    discovery: '',
    change_story: '',
  }]);
  await db.exec('set role authenticated');
  await q("select moderate_course_review(id,'held',reviewed_at) from admin_course_reviews() where consent");
  assert.equal((await q('select * from published_course_reviews()')).length, 0);
});
