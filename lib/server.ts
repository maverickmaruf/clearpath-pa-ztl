import { CASES, DOCS, REPLACEMENTS, type Correction, type Doc, type Status } from './engine';
import { docsFor } from './docs';
const hits = new Map<string, number[]>();
/** Best effort: memory is per server instance. */
export function limited(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local', now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 60_000);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
  return recent.length >= 10;
}
export type Body = { case_id: string; attached: boolean; code?: string; ai: boolean; accepted: string[]; disabled: string[]; waiver: boolean; draft_type: string; corrections: Record<string, Correction> };
const list = (x: unknown): x is string[] => Array.isArray(x) && x.length <= 30 && x.every(k => typeof k === 'string' && /^R-[A-Z]+-\w+$/.test(k));
export async function parse(req: Request): Promise<{ body: Body; docs: Doc[] } | null> {
  const raw = await req.text();
  if (raw.length > 4000) return null;
  let b: Partial<Body>;
  try { b = JSON.parse(raw); } catch { return null; }
  const kase = CASES.find(c => c.case_id === b?.case_id);
  if (!kase || (b.code !== undefined && !REPLACEMENTS.some(r => r.code === b.code))) return null;
  if (!list(b.accepted ?? []) || !list(b.disabled ?? [])) return null;
  const corrections: Record<string, Correction> = {};
  for (const [k, v] of Object.entries(b.corrections ?? {})) {
    if (!list([k]) || !['met', 'unmet'].includes(v?.status) || !['coordinator', 'physician'].includes(v?.role)) return null;
    corrections[k] = { status: v.status as Status, role: v.role, reason: 'see audit trail' };
  }
  const body: Body = { case_id: kase.case_id, attached: b.attached === true, code: b.code, ai: b.ai !== false, accepted: b.accepted ?? [], disabled: b.disabled ?? [], waiver: b.waiver === true, draft_type: String(b.draft_type ?? ''), corrections };
  return { body, docs: docsFor(kase.case_id, body.attached, body.code) };
}
export const live = (b: Body) => b.ai && !!process.env.ANTHROPIC_API_KEY;
export async function ask(system: string, input: unknown, max_tokens: number, timeout: number): Promise<unknown> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: AbortSignal.timeout(timeout),
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-6', max_tokens, system, messages: [{ role: 'user', content: JSON.stringify(input) }] }),
  });
  if (!res.ok) throw new Error(`Model returned ${res.status}`);
  const j = await res.json() as { content?: { type: string; text?: string }[] };
  const text = j.content?.filter(c => c.type === 'text').map(c => c.text).join('') ?? '';
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
}
export const json = (x: unknown, status = 200) => Response.json(x, { status, headers: { 'cache-control': 'no-store' } });
export { DOCS };
