'use client';
import { useState } from 'react';
import { CASES, deadline, fmtDate, fmtTime, left, NOW, ranked, SERVICE } from '@/lib/engine';
import { useReset, useStore } from '@/lib/store';
import { Skeleton, Stat } from './ui';
import { Tour, view } from './case';
export function Queue() {
  useReset();
  const s = useStore(), [q, setQ] = useState('');
  if (!s) return <><h1>Working queue</h1><Skeleton label="Loading queue" /></>;
  const list = ranked().filter(({ c }) => `${c.case_id} ${c.patient_alias} ${c.plan_type} ${s.cases[c.case_id].status}`.toLowerCase().includes(q.toLowerCase()));
  return <><h1>Working queue</h1><Tour s={s} /><p>{CASES.length} Synthetic cases, nearest deadline first.</p>
    <div className="ribbon" role="group" aria-label="7-day deadline ribbon">{Array.from({ length: 7 }, (_, i) => <span className="day" key={i} style={{ left: `${(i / 7) * 100}%` }}>{new Date(Date.parse(NOW) + i * 864e5).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'America/Chicago' })}</span>)}
      {ranked().map(({ c, d }, i) => <a key={c.case_id} href={`/app/case/${c.case_id}`} className={d.hours < 48 ? 'urgent' : ''} aria-label={`${c.case_id}, ${left(d.hours)}`} title={`${c.case_id}, ${left(d.hours)}`} style={{ left: `${Math.min(100, (d.hours / 168) * 100)}%`, bottom: 4 + (i % 4) * 27 }}><span>{c.case_id.slice(3)}</span></a>)}</div>
    <p className="small muted">Square: under 48 hours. A case at the right edge is due after 7 days.</p>
    <label>Find a case <input value={q} onChange={e => setQ(e.target.value)} /></label>
    {list.length ? <div className="scroll"><table data-testid="queue"><thead><tr><th>Case</th><th>Time left</th><th>Due (Central)</th><th>Rule</th><th>Service</th><th>Readiness</th><th>Status</th></tr></thead><tbody>
      {list.map(({ c, d }) => { const k = s.cases[c.case_id], v = view(c.case_id, k, s.settings), ok = v.readiness >= s.settings.threshold; return <tr key={c.case_id}><td><a href={`/app/case/${c.case_id}`} style={{ display: 'inline-block', minHeight: 44 }}><strong>{c.case_id}</strong><br />{c.patient_alias}</a></td><td>{d.hours < 48 ? <Stat ok={false}>{left(d.hours)}</Stat> : left(d.hours)}</td><td>{d.rule_id.includes('APPEAL') ? fmtDate(d.due) : fmtTime(d.due)}</td><td><span className="chip">{d.rule_id}</span></td><td>{SERVICE[c.service_code]}<br /><span className="small muted">{c.plan_type}</span></td><td>{v.rules.length ? <Stat ok={ok}>{v.readiness}</Stat> : 'Manual'}</td><td>{k.status}<br /><span className="small muted">Synthetic</span></td></tr>; })}</tbody></table></div> : <p>No cases match</p>}</>;
}
export const dueOf = (id: string) => deadline(CASES.find(c => c.case_id === id)!);
