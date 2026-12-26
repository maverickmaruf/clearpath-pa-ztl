import { DOCS, NOW, seedDocs, type Doc } from './engine';
export function docsFor(id: string, attached: boolean, code?: string): Doc[] {
  const docs = [...seedDocs(id), ...(attached ? DOCS.filter(d => d.case_id === id && d.attachable) : [])];
  if (code) docs.push({ document_id: `DOC-${id.slice(3)}-COR`, case_id: id, type: 'Code correction', date: NOW.slice(0, 10), author_role: 'Person', text: `Synthetic. A person chose code ${code}, which replaces the retired code.` });
  return docs;
}
