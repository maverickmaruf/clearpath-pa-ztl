'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from './ui';
export function Deck({ slides }: { slides: { t: string; b: ReactNode }[] }) {
  const [i, set] = useState(0), n = slides.length;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (/INPUT|SELECT/.test((e.target as HTMLElement).tagName)) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') set(x => Math.min(n - 1, x + 1)); if (e.key === 'ArrowLeft' || e.key === 'PageUp') set(x => Math.max(0, x - 1)); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [n]);
  return <><section className="slide" aria-live="polite" aria-label={`Slide ${i + 1} of ${n}`}><h1>{slides[i].t}</h1>{slides[i].b}</section><div className="row"><Button disabled={!i} onClick={() => set(i - 1)}>Previous</Button><Button primary disabled={i === n - 1} onClick={() => set(i + 1)}>Next</Button><span className="num">{i + 1} / {n}</span><span className="small muted">Arrow keys also work</span></div></>;
}
