# ClearPath PA

A prior authorization copilot for US orthopedic and spine clinics. It shows which payer criteria a chart proves, helps repair gaps, rehearses the likely denial and drafts a cited packet that a person approves. All data is Synthetic.

Live URL: not deployed yet.

## Setup

    npm install
    npm run build
    npm start

Without `ANTHROPIC_API_KEY` the app uses its offline extractor. To use a live model, copy `.env.example` to `.env.local` and set the key and `ANTHROPIC_MODEL`.

## Tests

    npm run typecheck
    npm test
    npm run e2e

Set `BASE_URL` to run the browser tests against a deployed site. Recorded results are in `public/test-results.json` and at `/audit`.

## Deploy

    npx vercel login
    npx vercel --prod

Leave deployment protection off for a public demo.

## Limits

- Payer policies are Synthetic. There is no payer or EHR connection and no trained denial model.
- Demo roles have no identity proof. Do not enter real patient information.
- The app makes no care or coverage decisions. Notes are English only. The Spanish text is unreviewed.
- Not built: single sign-on, multi-factor authentication, tenant isolation, business associate agreement.

CPT is a registered trademark of the American Medical Association. Service descriptions are our own.
