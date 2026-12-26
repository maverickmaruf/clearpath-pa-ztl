'use client';
import { useEffect, useState } from 'react';
export type Row = { claim: string; viewport: string; status: string; url: string; expected: string; actual: string; time: string };
export type Results = { generated_at: string; target: string; summary: { check: string; status: string; detail: string }[]; claims: Row[]; routes: Row[]; pending: string[] };
export function useResults() {
  const [r, set] = useState<Results | null | undefined>();
  useEffect(() => { fetch('/test-results.json').then(x => (x.ok ? x.json() : null)).then(set, () => set(null)); }, []);
  return r;
}
