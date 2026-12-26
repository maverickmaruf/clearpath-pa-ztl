import { notFound } from 'next/navigation';
import { CASES, getCase } from '@/lib/engine';
import { Review } from '@/components/case';
export const generateStaticParams = () => CASES.map(c => ({ id: c.case_id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getCase(id)) notFound();
  return <Review id={id} />;
}
