'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { setRole, useStore } from '@/lib/store';
import type { Role } from '@/lib/engine';
import { Button } from './ui';
export function Demo({ role, to, title }: { role: Role; to: string; title: string }) {
  const router = useRouter(), ready = !!useStore();
  useEffect(() => { if (ready) { setRole(role); router.replace(to); } }, [ready, role, router, to]);
  return <><h1>{title}</h1><p>Opening the demo.</p><Button primary href={to}>Continue</Button></>;
}
