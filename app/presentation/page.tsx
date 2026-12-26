import { Deck } from '@/components/deck';
export default function P() {
  return <Deck slides={[
    { t: 'Know what is missing before the payer does', b: <p>ClearPath PA is a prior authorization copilot for US orthopedic and spine practices. This demo is Synthetic.</p> },
    { t: 'Prior authorization takes about 13 hours per physician each week', b: <p>Physicians report about 39 requests per week in the <a href="https://www.ama-assn.org/practice-management/prior-authorization/fixing-prior-auth-nearly-40-prior-authorizations-week-way">AMA 2024 survey</a>. The proof is often in the chart, but in free text.</p> },
    { t: 'One coordinator, one chart, five criteria', b: <p>The coordinator must match notes to payer rules, find gaps and submit before a legal deadline.</p> },
    { t: 'Demo: follow the thread', b: <p>Open <a href="/app/case/PA-1001?reset=1">PA-1001</a>. Press J to move from each criterion to its exact sentence. Readiness starts at 70.</p> },
    { t: 'Rehearse the denial, then repair it', b: <p><a href="/app/case/PA-1001/rehearsal?reset=1">Argue as payer</a> finds the missing care dates. Attaching the PT note moves readiness to 100.</p> },
    { t: 'AI quotes. Rules decide. People approve.', b: <p>Every clinical sentence cites a document. The Checker rejects a quote that is not in the chart. Physicians approve appeals and expedited requests.</p> },
    { t: 'Safety is visible', b: <p><a href="/app/case/PA-1009?reset=1">PA-1009</a> hides an instruction in a note. The app quarantines it and the rule result does not change. Known limits are at <a href="/security">Security</a>.</p> },
    { t: 'Results you can check', b: <p>Run the ten AI checks and read the recorded test results at <a href="/audit">Audit</a>. Every claim has a link at <a href="/features">Features</a>.</p> },
  ]} />;
}
