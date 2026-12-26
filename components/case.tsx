'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { activeRules, blockers, can, checkText, deadline, eligibility, fmtDate, fmtTime, getCase, goldCard, left, REPLACEMENTS, resolve, sentences, SERVICE, type Check, type Doc, type Draft, type Finding, type Rule, type Settings } from '@/lib/engine';
import { docsFor } from '@/lib/docs';
import { log, patch, ruleVersions, update, useReset, useStore, type CS, type State } from '@/lib/store';
import { T } from '@/lib/i18n';
import { Button, Card, ROLE, Skeleton, Stat } from './ui';

const WORD = { met: 'Met', unmet: 'Gap', conflict: 'Conflict', waived: 'Waived' };
export function Meter({ readiness, risk, band, threshold }: { readiness: number; risk: number; band: string; threshold: number }) {
  return <div className="meter" aria-live="polite"><dl><div><dt>Readiness</dt><dd data-testid="readiness">{readiness}</dd></div><div><dt>Denial risk: risk points, not a probability</dt><dd><span data-testid="risk">{risk}</span> {band}</dd></div><div><dt>Threshold</dt><dd>{threshold}</dd></div></dl>
    <div className="bar"><i style={{ width: readiness + '%' }} /><b style={{ left: `calc(${threshold}% - 1px)` }} /></div></div>;
}
export function Thread({ rules, findings, docs, accepted, onAccept, extra }: { rules: Rule[]; findings: Finding[]; docs: Doc[]; accepted: string[]; onAccept?: (id: string) => void; extra?: (f: Finding) => React.ReactNode }) {
  const [sel, setSel] = useState(0), box = useRef<HTMLDivElement>(null), [path, setPath] = useState('');
  const n = findings.length, cur = findings[Math.min(sel, n - 1)];
  const draw = useCallback(() => {
    const b = box.current, a = b?.querySelector('[aria-pressed=true]'), m = b?.querySelector('mark');
    if (!b || !a || !m) return setPath('');
    const o = b.getBoundingClientRect(), p = a.getBoundingClientRect(), q = m.getClientRects()[0];
    const x1 = p.right - o.left, y1 = p.top - o.top + 24, x2 = q.left - o.left, y2 = q.bottom - o.top;
    setPath(`M${x1} ${y1} C${x1 + 45} ${y1} ${x1 + 10} ${y2} ${x1 + 60} ${y2} L${x2} ${y2}`);
  }, []);
  useEffect(() => { draw(); const ro = new ResizeObserver(draw); if (box.current) ro.observe(box.current); return () => ro.disconnect(); }, [draw, sel, findings, docs.length]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (/INPUT|SELECT|TEXTAREA/.test(el.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'j') setSel(i => (i + 1) % n); else if (k === 'k') setSel(i => (i - 1 + n) % n);
      else if (e.key === 'Enter' && onAccept && cur && (el === document.body || el.classList.contains('crit'))) { e.preventDefault(); onAccept(cur.rule_id); }
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [n, cur, onAccept]);
  if (!n) return <p>No Synthetic criteria are loaded for this service. Use the manual checklist: confirm the plan's drug or service policy, the diagnosis code and the plan timeline.</p>;
  return <><div className="thread" ref={box}>
    <svg aria-hidden="true"><path data-testid="thread-line" d={path} fill="none" stroke="var(--ink)" strokeWidth="1.5" /></svg>
    <div><ol className="ledger">{findings.map((f, i) => { const r = rules.find(x => x.rule_id === f.rule_id)!, on = f === cur, ok = f.status === 'met' || f.status === 'waived';
      return <li key={f.rule_id}><button type="button" className="crit" aria-pressed={on} onClick={() => setSel(i)}><span className="top"><span className="small">{f.rule_id}, weight {r.weight}</span><Stat ok={ok}>{WORD[f.status]}{accepted.includes(f.rule_id) ? ', accepted' : ''}</Stat></span>{r.criterion}</button>
        {on && <div className={'quote' + (ok ? '' : ' gapline')} data-testid="quote">{f.quote && <p className="q">“{f.quote}”</p>}<p className="small"><span className="chip">{f.document_id}</span> {f.reason}</p>
          {onAccept && ok && f.document_id !== 'no source' && !accepted.includes(f.rule_id) && <Button onClick={() => onAccept(f.rule_id)}>Accept evidence</Button>}{extra?.(f)}</div>}</li>; })}</ol>
      <div className="sticky"><Button onClick={() => setSel(i => (i + 1) % n)}>Next criterion</Button></div>
      <p className="small muted">Keyboard: J next, K previous{onAccept ? ', Enter accepts' : ''}. Source: Synthetic payer policy.</p></div>
    <div>{docs.length ? docs.map(d => <article className="paper" key={d.document_id}><header><strong>{d.document_id}</strong><span>{d.type}</span><span>{fmtDate(d.date)}</span><span>{d.author_role}</span></header>
      {d.text.split(/(?<=[.!?])\s+/).map((t, i) => <span key={i}>{cur.document_id === d.document_id && cur.quote === t ? <mark>{t}</mark> : sentences([{ ...d, text: t }]).quarantined.length ? <s>{t}</s> : t} </span>)}</article>) : <p>No documents attached</p>}</div>
  </div></>;
}
export function DraftView({ draft, caption }: { draft: Draft; caption: string }) {
  return <div data-testid="draft">{draft.sentences.map((s, i) => <div className="sent" key={i}><p>{s.text}</p><span className="chip">{s.source_id}</span> <span className="small muted">{s.reason}</span></div>)}
    {draft.missing.length > 0 && <p className="small gap">Not included, no accepted evidence: {draft.missing.join(', ')}</p>}<p className="small muted">{caption}</p></div>;
}
type Api = { draft?: Draft; objection?: Finding | null; candidates?: Finding[]; quarantined?: { text: string; document_id: string }[]; mode: string; path: string; check: Check; duration: number; prompt_version: string };
export async function call(route: string, id: string, s: State, draft_type?: string): Promise<Api> {
  const k = s.cases[id];
  const corrections = Object.fromEntries(Object.entries(k.corrections).map(([r, c]) => [r, { status: c.status, role: c.role }]));
  const res = await fetch('/api/' + route, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ case_id: id, attached: k.attached, code: k.code, ai: s.settings.ai, accepted: k.accepted, disabled: s.settings.disabled, waiver: k.waiver, corrections, draft_type }) });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error ?? 'Request failed');
  log(id, draft_type ? 'packet_agent' : 'evidence_agent', `${draft_type ?? 'evidence'}; mode ${j.mode}; path ${j.path}; prompt ${j.prompt_version}; rules ${ruleVersions(getCase(id)!.service_code)}; ${j.duration} ms; check ${j.check.passed ? 'passed' : 'failed'}`);
  return j;
}
export const view = (id: string, k: CS, settings: Settings) => { const c = getCase(id)!, docs = docsFor(id, k.attached, k.code); return { c, docs, rules: activeRules(c, settings), ...resolve(c, docs, settings, k.corrections, k.waiver) }; };
const Badge = ({ mode }: { mode?: string }) => <span className="chip" data-testid="mode">{mode ?? 'Offline extractor'}</span>;
const Crumb = ({ id, page }: { id: string; page?: string }) => <p className="small"><a href="/app/queue">Queue</a> / {page ? <a href={`/app/case/${id}`}>{id}</a> : id}{page && ` / ${page}`}</p>;
export function Tour({ s }: { s: State }) {
  return s.tour ? <div className="tour"><span className="small">1. Pick the nearest deadline. 2. Follow the evidence. 3. Approve the packet.</span><Button onClick={() => update(x => ({ ...x, tour: false }))}>Dismiss tour</Button></div> : null;
}

export function CaseScreen({ id }: { id: string }) {
  useReset(id);
  const s = useStore(), [busy, setBusy] = useState(''), [err, setErr] = useState(''), [note, setNote] = useState<Api | null>(null), [codes, setCodes] = useState(false), [why, setWhy] = useState('');
  const role = s?.role;
  const accept = useCallback((r: string) => {
    if (!s || !role || !can(role, 'draft') && !can(role, 'confirm_clinical')) return setErr('This role cannot accept evidence');
    const v = view(id, s.cases[id], s.settings), f = v.findings.find(x => x.rule_id === r);
    if (!f || f.document_id === 'no source' || (f.status !== 'met' && f.status !== 'waived') || s.cases[id].accepted.includes(r)) return;
    patch(id, { accepted: [...s.cases[id].accepted, r] }); log(id, 'accept_evidence', `${r} ${f.document_id}`);
  }, [s, id, role]);
  if (!s) return <Skeleton label="Checking 5 criteria" />;
  const k = s.cases[id], v = view(id, k, s.settings), { c } = v, dl = deadline(c), e = eligibility(c), gold = goldCard(c);
  const denied = !!c.denial_notice_date, stop = blockers(c, { ...v, eligible: k.eligible, draft: !!k.draft, status: k.status, role: s.role }, s.settings);
  const run = async (type: 'packet' | 'appeal' | '') => {
    setBusy(type || 'note'); setErr('');
    try { const r = await call(type ? 'draft' : 'evidence', id, s, type || undefined);
      if (!type) setNote(r); else if (r.check.passed) patch(id, type === 'appeal' ? { appeal: r.draft, mode: r.mode } : { draft: r.draft, mode: r.mode }); else setErr('The Checker rejected this draft. Send it to manual review.');
    } catch (x) { setErr((x as Error).message + (k.draft ? '. The last saved draft is shown.' : '')); } setBusy('');
  };
  const may = can(s.role, 'draft'), acceptable = v.findings.filter(f => f.document_id !== 'no source' && (f.status === 'met' || f.status === 'waived')).map(f => f.rule_id), all = acceptable.every(r => k.accepted.includes(r));
  const change = (p: Partial<CS>) => patch(id, { draft: undefined, ...p });
  const correct = (f: Finding, status: 'met' | 'unmet') => {
    const bad = !why.trim() ? 'Write a reason first' : checkText(why); if (bad) return setErr(bad);
    setErr(''); change({ corrections: { ...k.corrections, [f.rule_id]: { status, reason: why.trim(), role: s.role } }, accepted: k.accepted.filter(r => r !== f.rule_id) }); log(id, 'correct_finding', `${f.rule_id} ${f.status} to ${status}; reason kept with the case`); setWhy('');
  };
  return <><Crumb id={id} /><Tour s={s} />
    <h1>{c.patient_alias}, {SERVICE[c.service_code]}</h1>
    <p><span className="chip">Synthetic</span> {id}, {c.plan_type}, code {c.service_code}, service {fmtDate(c.service_date)}. {dl.kind} <strong className={dl.hours < 48 ? 'gap' : ''}>{denied ? fmtDate(dl.due) : fmtTime(dl.due)}</strong>, {left(dl.hours)}, rule <span className="chip">{dl.rule_id}</span> Status: <strong>{k.status}</strong></p>
    {dl.rule_id === 'D-DRUG' && <p>Not covered by CMS-0057-F. This case follows a Synthetic plan drug timeline.</p>}
    {gold && <p><Stat ok={gold.eligible}>{gold.text}</Stat> <span className="chip">D-TX-GOLD</span></p>}
    {v.rules.length > 0 && <Meter {...v} threshold={s.settings.threshold} />}
    <div className="row">
      {!k.eligible && <Button primary={!v.docs.length || id !== 'PA-1001'} disabled={!may} onClick={() => { patch(id, { eligible: true }); log(id, 'check_eligibility', e.text); }}>Check eligibility</Button>}
      {id === 'PA-1001' && !k.attached && <Button primary disabled={!may} onClick={() => { change({ attached: true }); log(id, 'attach_document', 'DOC-1001-B'); }}>Attach Synthetic PT note</Button>}
      {id === 'PA-1009' && <Button disabled={!!busy} onClick={() => run('')}>{busy === 'note' ? 'Analyzing' : 'Analyze note'}</Button>}
      {c.diagnosis_code === 'M54.5' && !k.code && <Button onClick={() => setCodes(true)}>Check codes</Button>}
      {!all && <Button disabled={!may && !can(s.role, 'confirm_clinical')} onClick={() => { patch(id, { accepted: acceptable }); log(id, 'accept_evidence', acceptable.join(' ')); }}>Accept all met evidence</Button>}
      {denied ? <Button primary disabled={!!busy || !may} onClick={() => run('appeal')}>{busy ? 'Drafting' : 'Build appeal'}</Button> : v.rules.length > 0 && <Button primary={all && k.eligible} disabled={!!busy || !may} onClick={() => run('packet')}>{busy === 'packet' ? 'Drafting' : 'Draft packet'}</Button>}
      {!denied && v.rules.length > 0 && <Button href={`/app/case/${id}/rehearsal`}>Rehearse denial</Button>}
      <Badge mode={k.mode} />
    </div>
    {!may && <p className="small">The {ROLE[s.role]} role cannot draft or attach. Change the demo role in the header.</p>}
    {err && <p role="alert" className="gap">{err}</p>}
    {k.eligible && <p role="status"><Stat ok={e.active && e.pa_required}>{e.text}</Stat></p>}
    {v.redFlag && <Card title="Possible red flag"><p>“{v.redFlag.quote}” <span className="chip">{v.redFlag.document_id}</span> <span className="chip">R-LMR-RF</span></p><p>Physician review is required. A physician must confirm the waiver of R-LMR-01 and R-LMR-02 and consider expedited status.</p>
      {k.waiver ? <Stat ok>Waiver confirmed by a physician</Stat> : <Button disabled={!can(s.role, 'confirm_clinical')} onClick={() => { change({ waiver: true }); log(id, 'confirm_red_flag', 'R-LMR-RF'); }}>Confirm red flag as physician</Button>}</Card>}
    {codes && !k.code && <Card title="M54.5 is retired. Choose a replacement"><p>The app does not choose for you. Confirm the code with the treating clinician.</p><div className="row">{REPLACEMENTS.map(r => <Button key={r.code} disabled={!may} onClick={() => { change({ code: r.code }); log(id, 'choose_code', `M54.5 to ${r.code}`); }}>{r.code}, {r.text}</Button>)}</div></Card>}
    {note && <Card title="Untrusted instruction ignored">{note.quarantined?.map(q => <p key={q.text}>Quarantined: <s>{q.text}</s> <span className="chip">{q.document_id}</span></p>)}<p>Rule result unchanged: readiness {v.readiness}, status {k.status}. Path: {note.path}.</p>{note.candidates?.filter(f => f.quote).map(f => <p className="small" key={f.rule_id}>Model suggestion for {f.rule_id}: “{f.quote}” {f.reason}</p>)}</Card>}
    {denied && k.appeal && <Card title="Appeal draft"><p>Due <strong>{fmtDate(dl.due)}</strong> under rule <span className="chip">{dl.rule_id}</span></p><DraftView draft={k.appeal} caption={`Written by: ${k.mode}. Checker passed.`} />
      {k.appealBy ? <div className="stamp">Approved by Physician</div> : <><Button disabled={!can(s.role, 'approve_appeal')} onClick={() => { patch(id, { appealBy: s.role, status: 'Appeal approved (Synthetic)' }); log(id, 'approve_appeal', `role ${s.role}`); }}>Approve appeal</Button>{!can(s.role, 'approve_appeal') && <p className="small">A physician must approve appeals.</p>}</>}</Card>}
    {busy && busy !== 'note' && <Skeleton label="Writing draft" />}
    <Thread rules={v.rules} findings={v.findings} docs={v.docs} accepted={k.accepted} onAccept={accept} extra={f => (can(s.role, 'draft') || can(s.role, 'confirm_clinical')) && <details><summary>Correct this finding</summary><label>Reason <input value={why} maxLength={100} onChange={x => setWhy(x.target.value)} /></label><div className="row"><Button onClick={() => correct(f, 'met')}>Mark met</Button><Button onClick={() => correct(f, 'unmet')}>Mark gap</Button></div></details>} />
    {!denied && <div style={{ marginTop: 28 }}>{k.draft ? <Card title="Medical necessity letter"><DraftView draft={k.draft} caption={`Written by: ${k.mode ?? 'Offline extractor'}. Checker passed.`} /></Card> : v.rules.length > 0 && <p className="muted">{k.accepted.length ? 'No draft yet.' : 'Accept evidence to begin'}</p>}
      {stop.length ? <Button disabled aria-describedby="why">Submit</Button> : <Button href={`/app/case/${id}/review`}>Review and submit</Button>}
      {stop.length > 0 && <ul id="why" className="small">{stop.map(x => <li key={x}>{x}</li>)}</ul>}
      <p><a href={`/app/case/${id}/review`}>Payer thread and approval</a>{id === 'PA-1002' && <> · <a href={`/app/case/${id}/patient-update`}>Patient update</a></>}</p></div>}
  </>;
}
export function Rehearsal({ id }: { id: string }) {
  useReset(id);
  const s = useStore(), [r, setR] = useState<Api | null>(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  if (!s) return <Skeleton />;
  const go = async () => { setBusy(true); setErr(''); try { setR(await call('draft', id, s, 'rehearsal')); } catch (x) { setErr((x as Error).message); } setBusy(false); };
  const v = view(id, s.cases[id], s.settings);
  return <><Crumb id={id} page="Rehearsal" /><h1>Denial Rehearsal</h1><p>See the objection a payer reviewer is most likely to raise under the Synthetic policy, before you submit.</p><Meter {...v} threshold={s.settings.threshold} />
    <div className="row"><Button primary disabled={busy} onClick={go}>{busy ? 'Preparing' : 'Argue as payer'}</Button><Badge mode={r?.mode} /></div>{err && <p role="alert" className="gap">{err}</p>}
    {r?.draft && <Card title={r.objection ? 'Strongest objection' : 'Result'}><DraftView draft={{ ...r.draft, missing: [] }} caption={`Path: ${r.path}. Checker ${r.check.passed ? 'passed' : 'failed'}.`} />{r.objection && <Button href={`/app/case/${id}`}>Fix this gap</Button>}</Card>}</>;
}
export function Review({ id }: { id: string }) {
  useReset(id);
  const s = useStore();
  if (!s) return <Skeleton />;
  const k = s.cases[id], v = view(id, k, s.settings), stop = blockers(v.c, { ...v, eligible: k.eligible, draft: !!k.draft, status: k.status, role: s.role }, s.settings), ref = `SYN-${id.slice(3)}`;
  const approve = () => { const time = new Date().toISOString(); patch(id, { approvedBy: s.role, status: 'Submitted (Synthetic)', messages: [{ from: 'Clinic', text: 'Packet sent (Synthetic). No real payer was contacted.', time }, { from: 'Payer (Synthetic)', text: `Received, reference ${ref}`, time }] }); log(id, 'approve_submit', `approver ${s.role}; reference ${ref}`); };
  return <><Crumb id={id} page="Review" /><h1>Review and approve</h1><Meter {...v} threshold={s.settings.threshold} /><p>Status: <strong>{k.status}</strong></p>
    {k.approvedBy ? <div className="stamp">Approved by {ROLE[k.approvedBy]}</div> : <><Button primary disabled={stop.length > 0} onClick={approve}>Approve and submit</Button>{stop.length > 0 && <ul className="small">{stop.map(x => <li key={x}>{x}</li>)}</ul>}</>}
    <Card title="Payer thread">{k.messages.length ? k.messages.map((m, i) => <div className="sent" key={i}><p>{m.text}</p><span className="small muted">{m.from}</span></div>) : <p>No messages yet</p>}</Card>
    {k.draft ? <Card title="Packet"><DraftView draft={k.draft} caption="Checker passed. A person approves before it is sent." /></Card> : <p>Accept evidence to begin</p>}</>;
}
export function PatientUpdate({ id }: { id: string }) {
  useReset(id);
  const s = useStore();
  if (!s) return <Skeleton />;
  const t = T[s.lang], c = getCase(id)!, k = s.cases[id];
  if (id !== 'PA-1002') return <><Crumb id={id} page="Patient update" /><h1>Patient update</h1><p>Not built for this case. The demo letter is available for PA-1002.</p><Button href="/app/case/PA-1002/patient-update">Open PA-1002 letter</Button></>;
  return <div lang={s.lang}><Crumb id={id} page="Patient update" /><h1>{t.title}</h1><article className="paper"><p>{t.hello} {c.patient_alias},</p><p>{t.p1}</p><p>{t.status}: <strong>{k.status.startsWith('Submitted') ? t.sent : t.ready}</strong></p><p>{t.p2}</p><p>{t.p3}</p><p>{t.sign}</p></article>{s.lang === 'es' && <p className="small muted" lang="en">Spanish text has not been reviewed by a qualified translator.</p>}<div className="row"><Button href={`/app/case/${id}`}>{t.back}</Button></div></div>;
}
