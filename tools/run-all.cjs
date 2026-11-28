// Runs every tools/verify-*.cjs against the clone (start it first: python tools/serve.py).
// A test that fails is run once more: some checks wait on frames and timers and miss under heavy machine load. A
// test that passes only on the retry is reported as "flaky" (it still counts as passed); a second failure fails the run.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const dir = __dirname;
const tests = fs.readdirSync(dir).filter(f => /^verify-.*\.cjs$/.test(f)).sort();
const env = { ...process.env, NODE_PATH: [path.join(dir, '..', 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
const run = t => spawnSync(process.execPath, [path.join(dir, t)], { env, encoding: 'utf8' });
let failed = 0, flaky = 0;
for (const t of tests) {
  const r = run(t);
  if (r.status === 0) { console.log(`pass  ${t}`); continue; }
  const again = run(t);
  if (again.status === 0) { flaky++; console.log(`flaky ${t} (passed on the retry; first run:)\n${((r.stdout || '') + (r.stderr || '')).split('\n').slice(0, 4).join('\n')}`); continue; }
  failed++;
  console.log(`FAIL  ${t}\n${(again.stdout || '') + (again.stderr || '')}`);
}
console.log(`${tests.length - failed}/${tests.length} passed${flaky ? ` (${flaky} on a retry)` : ''}`);
process.exit(failed ? 1 : 0);
