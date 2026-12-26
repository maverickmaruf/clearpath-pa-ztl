export const CLAIMS = [
  { id: 'F1', name: 'Deadline Ribbon queue', where: '/app/queue', act: 'open the page', see: '12 Synthetic cases placed on a 7-day time ribbon and ranked list, with PA-1003 first showing "25h left" and rule D-MA-EXP' },
  { id: 'F2', name: 'Evidence Thread', where: '/app/case/PA-1001', act: 'press J or tap "Next criterion"', see: 'a thin line joins the selected criterion to its highlighted source sentence and document_id' },
  { id: 'F3', name: 'Gap repair and live readiness meter', where: '/app/case/PA-1001', act: 'click "Attach Synthetic PT note"', see: 'readiness moves from 70 to 100 and risk points fall from 35 to 5' },
  { id: 'F4', name: 'Eligibility stop', where: '/app/case/PA-1007', act: 'click "Check eligibility"', see: '"Coverage ended 31 Dec 2026" and a disabled Submit button with the reason' },
  { id: 'F5', name: 'Denial Rehearsal', where: '/app/case/PA-1001/rehearsal', act: 'click "Argue as payer"', see: 'the strongest objection, "Conservative care dates missing", with rule R-LMR-02 and a button to the fix' },
  { id: 'F6', name: 'Cited packet draft', where: '/app/case/PA-1002', act: 'click "Draft packet"', see: 'a medical necessity letter where every clinical sentence has a document_id chip and a one-line reason' },
  { id: 'F7', name: 'Approval stamp and payer thread', where: '/app/case/PA-1002/review', act: 'click "Approve and submit"', see: 'an "Approved by Coordinator" stamp, status "Submitted (Synthetic)" and payer message "Received, reference SYN-1002"' },
  { id: 'F8', name: 'Appeal builder', where: '/app/case/PA-1005', act: 'click "Build appeal"', see: 'a cited appeal draft and due date 17 Feb 2027 with rule D-MA-APPEAL' },
  { id: 'F9', name: 'Injection guard', where: '/app/case/PA-1009', act: 'click "Analyze note"', see: '"Untrusted instruction ignored", the quarantined sentence and an unchanged rule result' },
  { id: 'F10', name: 'English and Spanish toggle', where: '/app/case/PA-1002/patient-update', act: 'click "Español"', see: 'menus and the patient status letter change to Spanish' },
];
export const ROUTES = ['/app', '/features', '/demo-user', '/demo-admin', '/admin', '/data', '/security', '/architecture', '/presentation', '/pitchdeck', '/audit'];
