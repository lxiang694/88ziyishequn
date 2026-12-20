import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { NUTRIENT_SEEDS } from '../lib/nutrientSeeds.ts'

test('additive nutrient migration seeds content, protects API roles and preserves edits on retry', async () => {
  const db = new PGlite()
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
      GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;`)
    const sql = await readFile(new URL('../migrations/nutrient_entries.sql', import.meta.url), 'utf8')
    await db.exec(sql)
    const rows = await db.query<{slug:string;content:Record<string,unknown>;is_published:boolean; sort_order:number}>('SELECT slug, content, is_published, sort_order FROM nutrient_entries ORDER BY sort_order')
    assert.equal(rows.rows.length,NUTRIENT_SEEDS.length)
    for(let i=0;i<rows.rows.length;i++){
      const {slug,is_published,sort_order,updated_at,...content}=NUTRIENT_SEEDS[i]
      assert.deepEqual(rows.rows[i],{slug,content,is_published,sort_order})
    }
    await db.exec('SET ROLE service_role')
    await db.exec("UPDATE nutrient_entries SET is_published=false WHERE slug='magnesium'")
    assert.equal((await db.query('SELECT slug FROM nutrient_entries WHERE is_published')).rows.length,32)
    await db.exec('RESET ROLE')
    await db.exec(sql)
    assert.equal((await db.query('SELECT slug FROM nutrient_entries WHERE NOT is_published')).rows.length,1)
    for (const role of ['anon','authenticated']) {
      await db.exec(`SET ROLE ${role}`)
      try {
        await assert.rejects(db.query('SELECT * FROM nutrient_entries'), /permission denied/)
        await assert.rejects(db.query("UPDATE nutrient_entries SET is_published=true WHERE slug='magnesium'"), /permission denied/)
      } finally { await db.exec('RESET ROLE') }
    }
  } finally { await db.close() }
})
