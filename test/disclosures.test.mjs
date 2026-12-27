import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('published advisories show severity without a score, separate from CVEs and upstream fixes', async t => {
  const out = await mkdtemp(path.join(tmpdir(), 'void-prompt-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  execFileSync(process.execPath, ['build.mjs'], {
    cwd: new URL('../', import.meta.url), env: { ...process.env, SITE_OUTPUT: out }
  });
  const home = await readFile(path.join(out, 'index.html'), 'utf8');
  const [cves, rest] = home.split('公开安全公告 · Published Security Advisories');
  assert.ok(rest, 'missing advisory section');
  const [advisories, fixes] = rest.split('上游已修复 · Upstream fixes');
  assert.match(cves, /Moderate · 5\.9.*CVSS 3\.1/s);
  assert.match(cves, /High · 8\.7.*CVSS 4\.0/s);
  assert.doesNotMatch(advisories, /CVSS|undefined|null<|NaN/);
  for (const [id, level, version] of [
    ['GHSA-qf6h-cg3p-94rm', 'Moderate', 'v4.18.0'],
    ['GHSA-9m54-4gch-vgjv', 'Low', '2.73.0'],
    ['GHSA-8c9h-fp4r-6pmq', 'Moderate', '2.5.0']
  ]) {
    const card = advisories.split('</a>').find(row => row.includes('/security/advisories/' + id + '"'));
    assert.ok(card?.includes('>' + id + '<'), id);
    assert.ok(card.includes('>' + level + '</span>'));
    assert.ok(card.includes('Reporter · 修复版本 ' + version));
  }
  assert.match(fixes, /rusqlite #1969.*rusqlite #1970/s);
});
