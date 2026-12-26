'use client';
import { useState } from 'react';
import { wipe } from '@/lib/store';
import { Button } from './ui';
export function Wipe() { const [d, set] = useState(false); return <div className="row"><Button onClick={() => { wipe(); set(true); }}>Delete my demo data</Button><span role="status">{d && 'Demo data deleted from this browser'}</span></div>; }
