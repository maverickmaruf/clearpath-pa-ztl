'use client';
import { useState } from 'react';
import { DEFAULTS, getCase, seedDocs } from '@/lib/engine';
import { seedCase } from '@/lib/store';
import { Meter, Thread, view } from './case';
import { Button } from './ui';
const v = view('PA-1001', seedCase('PA-1001'), DEFAULTS), docs = seedDocs(getCase('PA-1001')!.case_id);
export const LandingThread = () => <><Meter {...v} threshold={85} /><Thread rules={v.rules} findings={v.findings} docs={docs} accepted={[]} /></>;
const MAIL = `Subject: 30-day prior authorization pilot\n\nHello,\n\nWe are building ClearPath PA, a tool that shows prior authorization coordinators which payer criteria a chart proves before they submit. We are looking for Houston orthopedic and spine practices for a 30-day pilot. It starts with a baseline time study, so you can judge the result with your own numbers.\n\nThe current demo uses Synthetic data only. Would a 20-minute walkthrough be useful?\n\nThank you`;
export function CopyMail() {
  const [m, setM] = useState('');
  return <div className="row"><Button onClick={() => navigator.clipboard.writeText(MAIL).then(() => setM('Copied'), () => setM('Copy is blocked by this browser'))}>Copy pilot email</Button><span role="status">{m}</span></div>;
}
export const LaunchPlan = () => <><p><strong>Channels:</strong> Houston practice-manager groups, orthopedic administrator associations, revenue-cycle consultants, and lumbar MRI checklist search pages.</p>
  <p><strong>First 100 customers (Projection):</strong></p><ul><li>Months 1 to 3: 10 design partners from direct outreach (Projection)</li><li>Months 4 to 6: 30 from referrals and Houston events (Projection)</li><li>Months 7 to 12: 60 from 6 billing partners bringing 10 sites each (Projection)</li><li>Total: 10 + 30 + 60 = 100 (Projection)</li></ul>
  <p><strong>Offer (Projection):</strong> a 30-day pilot with a baseline time study and a 40% paid conversion target.</p></>;
