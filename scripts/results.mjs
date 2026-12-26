// Collates real test output into public/test-results.json. Usage: node scripts/results.mjs <typecheck exit> <build exit> <secret scan exit>
import fs from 'node:fs';
import { CLAIMS } from '../lib/claims.ts';
const [tc, build, scan] = process.argv.slice(2), ok = x => (x === '0' ? 'passed' : 'failed');
const unit = JSON.parse(fs.readFileSync('test-results/unit.json')), e2e = JSON.parse(fs.readFileSync('test-results/e2e.json'));
const target = process.env.BASE_URL ?? 'local production build', rows = [];
for (const s of e2e.suites.flatMap(function f(x) { return [...(x.specs ?? []), ...(x.suites ?? []).flatMap(f)]; })) for (const t of s.tests) {
  const r = t.results.at(-1), c = CLAIMS.find(k => k.id === s.title), route = s.title.replace('route ', '');
  rows.push({ claim: s.title, viewport: t.projectName, status: r.status, url: c ? c.where : route.startsWith('/') ? route : 'journey', expected: c ? c.see : 'Page opens, no console errors, no sideways scroll', actual: r.status === 'passed' ? 'As expected' : (r.error?.message ?? r.status).split('\n')[0].replace(/\x1b\[\d+m/g, ''), time: r.startTime });
}
const pass = rows.filter(r => r.status === 'passed').length;
fs.writeFileSync('public/test-results.json', JSON.stringify({ generated_at: new Date().toISOString(), target, summary: [
  { check: 'Type check', status: ok(tc), detail: 'tsc --noEmit' }, { check: 'Production build', status: ok(build), detail: 'next build' },
  { check: 'Unit tests', status: unit.success ? 'passed' : 'failed', detail: `${unit.numPassedTests} of ${unit.numTotalTests} passed` },
  { check: 'Browser tests', status: pass === rows.length ? 'passed' : 'failed', detail: `${pass} of ${rows.length} passed` },
  { check: 'Secret scan', status: ok(scan), detail: 'source and browser bundle, key patterns' } ],
  claims: rows.filter(r => /^F\d+$/.test(r.claim)), routes: rows.filter(r => !/^F\d+$/.test(r.claim)),
  pending: ['Public deployment and live-link checks: Not run. No Vercel credentials were available.', 'Physical phone check: Pending. Phone emulation was used instead.', 'Live model mode: Not tested. No API key was available.'] }, null, 1));
