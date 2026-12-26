'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { CASES, DEFAULTS, evidence, getCase, RULES, seedDocs, template, type Correction, type Draft, type Role, type Settings } from './engine';
export type Msg = { from: string; text: string; time: string };
export type CS = { attached: boolean; code?: string; accepted: string[]; corrections: Record<string, Correction>; waiver: boolean; eligible: boolean; draft?: Draft; appeal?: Draft; mode?: string; status: string; approvedBy?: Role; appealBy?: Role; messages: Msg[] };
export type Ev = { time: string; case_id: string; role: Role; action: string; detail: string; prev: string; hash: string };
export type State = { role: Role; lang: 'en' | 'es'; settings: Settings; cases: Record<string, CS>; audit: Ev[]; tour: boolean };
const KEY = 'clearpath:v1';
export function seedCase(id: string): CS {
  const c = getCase(id)!, f = evidence(c, seedDocs(id)), ready = id === 'PA-1002' || id === 'PA-1005';
  return { attached: false, accepted: ready ? f.filter(x => x.status === 'met').map(x => x.rule_id) : [], corrections: {}, waiver: false, eligible: ready, draft: id === 'PA-1002' ? template(c, f, f, 'packet') : undefined, status: c.status, messages: [] };
}
const seed = (): State => ({ role: 'coordinator', lang: 'en', settings: { ...DEFAULTS }, cases: Object.fromEntries(CASES.map(c => [c.case_id, seedCase(c.case_id)])), audit: [], tour: true });
let mem: State | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
function get(): State {
  if (!mem) {
    try { const x = JSON.parse(localStorage.getItem(KEY) ?? 'null'); mem = x?.cases && x?.settings && Array.isArray(x.audit) ? { ...seed(), ...x } : seed(); } catch { mem = seed(); }
  }
  return mem!;
}
export function update(fn: (s: State) => State) {
  mem = fn(get());
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* storage full or blocked: keep working in memory */ }
  emit();
}
const subscribe = (f: () => void) => {
  const sync = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { mem = null; f(); } };
  subs.add(f); addEventListener('storage', sync);
  return () => { subs.delete(f); removeEventListener('storage', sync); };
};
/** Null on the server and during hydration, so localStorage is only read after mount. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, get, () => null);
export const patch = (id: string, p: Partial<CS>) => update(s => ({ ...s, cases: { ...s.cases, [id]: { ...s.cases[id], ...p } } }));

const digest = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const body = (e: Omit<Ev, 'hash'>) => [e.time, e.case_id, e.role, e.action, e.detail, e.prev].join('|');
let queue: Promise<unknown> = Promise.resolve();
export function log(case_id: string, action: string, detail: string) {
  const time = new Date().toISOString(), role = get().role;
  queue = queue.then(async () => {
    const e = { time, case_id, role, action, detail, prev: get().audit.at(-1)?.hash ?? 'start' };
    const hash = await digest(body(e));
    update(s => ({ ...s, audit: [...s.audit, { ...e, hash }] }));
  });
}
export async function verify(list: Ev[]) {
  let prev = 'start';
  for (const [i, e] of list.entries()) { if (e.prev !== prev || e.hash !== await digest(body(e))) return `Trail broken at event ${i + 1}`; prev = e.hash; }
  return `Trail verified: ${list.length} events`;
}
export const ruleVersions = (code: string) => RULES.filter(r => r.service_code === code).map(r => `${r.rule_id}@${r.version}`).join(' ') || 'none';
export function resetAll() { update(s => ({ ...seed(), audit: s.audit, tour: s.tour })); log('-', 'reset_demo', 'All cases and settings restored'); }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* blocked */ } mem = seed(); emit(); }
export function setRole(role: Role) { update(s => ({ ...s, role })); log('-', 'role_change', role); }
/** ?reset=1 restores the case, and the role, language and settings that the claim depends on. */
export function useReset(id?: string) {
  useEffect(() => {
    if (new URLSearchParams(location.search).get('reset') !== '1') return;
    history.replaceState(null, '', location.pathname + location.hash);
    update(s => { const n = seed(); return { ...n, audit: s.audit, tour: s.tour, cases: id ? { ...s.cases, [id]: n.cases[id] } : n.cases }; });
    log(id ?? '-', 'reset_case', 'Restored by link');
  }, [id]);
}
