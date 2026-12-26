'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { setRole, update, useStore } from '@/lib/store';
import { T } from '@/lib/i18n';
import type { Role } from '@/lib/engine';
export function Button({ primary, href, children, ...p }: { primary?: boolean; href?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = 'btn' + (primary ? ' primary' : '');
  return href ? <Link className={cls} href={href} prefetch={false}>{children}</Link> : <button type="button" className={cls} {...p}>{children}</button>;
}
export function Card({ title, children, id }: { title?: ReactNode; children: ReactNode; id?: string }) {
  return <section className="card" id={id}>{title && <h2>{title}</h2>}{children}</section>;
}
export function Stat({ ok, children }: { ok: boolean; children: ReactNode }) {
  return <span className={'stat' + (ok ? '' : ' gap')}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{ok ? <path d="M2 7.5 5.5 11 12 3" /> : <path d="M7 2v6M7 10.5v1.5" />}</svg>{children}</span>;
}
export const Skeleton = ({ label = 'Loading' }: { label?: string }) => <div role="status"><span className="muted">{label}</span>{[1, 2, 3, 4, 5].map(i => <div key={i} className="skel" />)}</div>;
export const ROLE: Record<Role, string> = { coordinator: 'Coordinator', physician: 'Physician', admin: 'Operations manager' };
export function Header() {
  const s = useStore(), path = usePathname(), t = T[s?.lang ?? 'en'];
  const links: [string, string][] = [['/app', t.work], ['/features', t.features], ['/admin', t.admin], ['/security', t.trust], ['/architecture', t.about]];
  return <header className="head"><div>
    <a className="skip" href="#main">Skip to content</a>
    <Link className="brand" href="/">ClearPath PA</Link>
    <nav aria-label="Main">{links.map(([h, l]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined}>{l}</Link>)}</nav>
    <div className="tools"><span>Demo clock: <time dateTime="2027-01-04T09:00-06:00">Mon 4 Jan 2027, 09:00 Central</time></span>
      <select aria-label="Demo role" value={s?.role ?? 'coordinator'} disabled={!s} onChange={e => setRole(e.target.value as Role)}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <Button disabled={!s} lang={s?.lang === 'es' ? 'en' : 'es'} onClick={() => update(x => ({ ...x, lang: x.lang === 'en' ? 'es' : 'en' }))}>{s?.lang === 'es' ? 'English' : 'Español'}</Button>
    </div>
  </div></header>;
}
