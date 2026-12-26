'use client';
import { can, CASES, RULES, type Settings } from '@/lib/engine';
import { log, resetAll, update, useStore } from '@/lib/store';
import { view } from '@/components/case';
import { Button, Card, Skeleton, Stat } from '@/components/ui';
export default function Admin() {
  const s = useStore();
  if (!s) return <><h1>Admin</h1><Skeleton /></>;
  const ok = can(s.role, 'settings'), g = s.settings;
  const set = (p: Partial<Settings>, name: string, old: unknown, val: unknown) => { update(x => ({ ...x, settings: { ...x.settings, ...p } })); log('-', 'change_setting', `${name}: ${old} to ${val}`); };
  const events = s.audit.filter(e => e.action === 'change_setting').slice(-5).reverse();
  return <><h1>Admin</h1>{!ok && <p role="alert">These controls need the Operations manager role. <a href="/demo-admin">Open the admin demo</a></p>}
    <Card title="Settings"><p><label>Readiness threshold <input type="number" min={60} max={100} key={g.threshold} defaultValue={g.threshold} disabled={!ok} onBlur={e => { const n = Math.min(100, Math.max(60, Math.round(+e.target.value) || 85)); e.target.value = String(n); if (n !== g.threshold) set({ threshold: n }, 'threshold', g.threshold, n); }} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} /></label></p>
      <p><label><input type="checkbox" checked={g.ai} disabled={!ok} onChange={e => set({ ai: e.target.checked }, 'ai', g.ai, e.target.checked)} />AI on (the offline extractor runs when off)</label></p>
      <p><label><input type="checkbox" checked={g.physicianReview} disabled={!ok} onChange={e => set({ physicianReview: e.target.checked }, 'physicianReview', g.physicianReview, e.target.checked)} />Physician review for standard requests</label></p><p className="small">Expedited requests and appeals always require a physician.</p>
      <Button disabled={!ok} onClick={resetAll}>Reset demo</Button></Card>
    <Card title="Rules"><p className="small">Synthetic payer policy. A disabled rule is removed, and the remaining weights are scaled to 100.</p>{RULES.filter(r => r.service_code !== '*').map(r => <div key={r.rule_id} style={{ borderBottom: '1px solid var(--rule)' }}><label><input type="checkbox" checked={!g.disabled.includes(r.rule_id)} disabled={!ok} onChange={e => set({ disabled: e.target.checked ? g.disabled.filter(x => x !== r.rule_id) : [...g.disabled, r.rule_id] }, r.rule_id, e.target.checked ? 'off' : 'on', e.target.checked ? 'on' : 'off')} />{r.rule_id}, {r.criterion} ({r.weight})</label></div>)}</Card>
    <Card title="Cases recalculated"><div className="scroll"><table><thead><tr><th>Case</th><th>Readiness</th><th>Risk points</th></tr></thead><tbody>{CASES.map(c => { const v = view(c.case_id, s.cases[c.case_id], g); return <tr key={c.case_id}><td>{c.case_id}</td><td>{v.rules.length ? <Stat ok={v.readiness >= g.threshold}>{v.readiness}</Stat> : 'Manual'}</td><td>{v.rules.length ? v.risk : 'Manual'}</td></tr>; })}</tbody></table></div></Card>
    <Card title="Recent changes">{events.length ? events.map(e => <p key={e.hash} className="small">{e.time.slice(0, 19)}, {e.role}, {e.detail}</p>) : <p>No events yet</p>}<a href="/audit">Open the audit trail</a></Card></>;
}
