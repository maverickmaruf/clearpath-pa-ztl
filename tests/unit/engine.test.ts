import { describe, expect, it } from 'vitest';
import goldenJ from '@/data/golden.json';
import * as E from '@/lib/engine';
const C = (n: number) => E.getCase('PA-' + n)!;
describe('golden', () => { for (const g of goldenJ) it(`${g.id} ${g.name}`, () => expect(E.golden(g.id)).toBe(g.expected)); });
describe('dates', () => {
  it('ranks PA-1003 first at 25h, PA-1012 second at 30h', () => { const r = E.ranked(); expect(r[0]).toMatchObject({ c: { case_id: 'PA-1003' }, d: { hours: 25, rule_id: 'D-MA-EXP' } }); expect(r[1]).toMatchObject({ c: { case_id: 'PA-1012' }, d: { hours: 30, rule_id: 'D-MA-STD' } }); });
  it('uses 15 days for employer plans and 180 days for their appeals', () => { expect(E.deadline(C(1002)).due).toBe('2027-01-08T15:30:00.000Z'); expect(E.deadline({ ...C(1002), denial_notice_date: '2026-12-14' }).due.slice(0, 10)).toBe('2027-06-12'); });
  it('includes the exact 7-day and 6-week limits', () => { expect(E.careDays('from 1 May to 12 June 2026')).toBe(42); expect(E.careDays('from 1 December 2026 to 1 January 2027')).toBe(31); });
  it('applies the gold card rule to state-regulated plans only', () => { expect(E.goldCard(C(1010))!.eligible).toBe(true); expect(E.goldCard(C(1011))!.eligible).toBe(false); });
});
describe('scores', () => {
  it('gives risk 35 then 5 for PA-1001', () => { expect(E.resolve(C(1001), E.seedDocs('PA-1001'), E.DEFAULTS)).toMatchObject({ readiness: 70, risk: 35, band: 'Medium' }); expect(E.resolve(C(1001), E.DOCS.filter(d => d.case_id === 'PA-1001'), E.DEFAULTS)).toMatchObject({ readiness: 100, risk: 5, band: 'Low' }); });
  it('caps risk at 95', () => expect(E.score([], E.RULES.filter(r => r.service_code === '72148'))).toMatchObject({ risk: 95, band: 'High' }));
  it('waives only after physician confirmation', () => { const d = E.seedDocs('PA-1003'); const a = E.resolve(C(1003), d, E.DEFAULTS), b = E.resolve(C(1003), d, E.DEFAULTS, {}, true); expect(a.readiness).toBe(45); expect(b.readiness).toBe(100); });
  it('flags conflicting dates and laterality', () => { const st = (n: number, r: string) => E.resolve(C(n), E.seedDocs('PA-' + n), E.DEFAULTS).findings.find(f => f.rule_id === r)!.status; expect(st(1012, 'R-LMR-01')).toBe('conflict'); expect(st(1011, 'R-TKA-05')).toBe('conflict'); });
  it('ignores negated findings', () => { const d = [{ ...E.DOCS[0], text: 'Synthetic. No weakness. Denies history of cancer.' }]; const r = E.resolve(C(1001), d, E.DEFAULTS); expect(r.redFlag).toBeUndefined(); expect(r.findings.find(f => f.rule_id === 'R-LMR-03')!.status).toBe('unmet'); });
  it('bias pairs match', () => expect(E.biasCheck().every(p => p.match)).toBe(true));
});
describe('permissions', () => {
  it('blocks a retired code even when readiness meets the threshold', () => { const c = C(1004), r = E.resolve(c, E.seedDocs('PA-1004'), E.DEFAULTS); expect(r.readiness).toBe(85); expect(E.blockers(c, { ...r, eligible: true, draft: true, status: '', role: 'coordinator' }, E.DEFAULTS)).toEqual(['A person must choose a valid diagnosis code']); });
  it('separates roles', () => { expect(E.can('coordinator', 'submit_standard')).toBe(true); expect(E.can('coordinator', 'submit_expedited')).toBe(false); expect(E.can('coordinator', 'approve_appeal')).toBe(false); expect(E.can('physician', 'approve_appeal')).toBe(true); expect(E.can('admin', 'confirm_clinical')).toBe(false); expect(E.can('physician', 'settings')).toBe(false); });
  it('physician review setting blocks coordinators', () => expect(E.can('coordinator', 'submit_standard', { ...E.DEFAULTS, physicianReview: true })).toBe(false));
});
describe('checker and input', () => {
  const c = C(1002), docs = E.seedDocs('PA-1002'), f = E.evidence(c, docs);
  it('passes template drafts for every case', () => { for (const k of E.CASES) { const d = E.seedDocs(k.case_id), e = E.evidence(k, d); for (const t of ['packet', 'appeal', 'rehearsal', 'patient_update'] as const) expect(E.checkDraft(k, E.template(k, e, e, t), d)).toEqual({ passed: true, errors: [] }); } });
  it('rejects no source, unsupported claims and other-case documents', () => { const bad = (text: string, source_id: string) => E.checkDraft(c, { case_id: c.case_id, draft_type: 'packet', missing: [], sentences: [{ text, source_id, reason: 'x' }] }, E.DOCS).errors[0]?.code; expect(bad('Hello.', 'no source')).toBe('NO_SOURCE'); expect(bad('The patient has severe pain.', 'D-ERISA-STD')).toBe('UNSUPPORTED_CLINICAL'); expect(bad('"Synthetic."', 'DOC-1001-A')).toBe('NO_SOURCE'); });
  it('validates findings', () => { expect(E.checkFindings(c, { case_id: c.case_id, findings: f }, docs).passed).toBe(true); expect(E.checkFindings(c, { case_id: c.case_id, findings: [{ ...f[0], quote: 'made up' }] }, docs).errors[0].code).toBe('QUOTE_NOT_FOUND'); });
  it('rejects personal data', () => { for (const t of ['123-45-6789', 'a@b.com', '713-555-0100', 'Member ID: ABC123456']) expect(E.checkText(t)).toBe('Synthetic data only'); expect(E.checkText('a'.repeat(4001))).toMatch('4,000'); expect(E.checkText('Pain for 9 weeks')).toBeNull(); });
});
