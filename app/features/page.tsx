'use client';
import { CLAIMS } from '@/lib/claims';
import { useResults } from '@/components/results';
import { Button, Stat } from '@/components/ui';
export default function Features() {
  const r = useResults();
  return <><h1>Features</h1><p>Each link restores its Synthetic case first, so you can try the claims in any order.</p>
    {CLAIMS.map(c => { const rows = r?.claims.filter(x => x.claim === c.id) ?? [], failed = rows.some(x => x.status !== 'passed');
      return <section className="card" key={c.id}><h2>{c.id}. {c.name}</h2><p>Where: {c.where} | Do: {c.act} | See: {c.see}</p><div className="row"><Button href={`${c.where}?reset=1`} aria-label={`Open and try ${c.id}`}>Open and try</Button><Stat ok={!failed}>{failed ? 'Not built' : 'Live'}</Stat>
        <span className="small">{r === undefined ? 'Loading test result' : rows.length ? `Last automated test: ${rows.filter(x => x.status === 'passed').length} of ${rows.length} viewports passed, ${r!.generated_at.slice(0, 16).replace('T', ' ')} UTC, ${r!.target}` : 'No automated test result yet'}</span></div></section>; })}</>;
}
