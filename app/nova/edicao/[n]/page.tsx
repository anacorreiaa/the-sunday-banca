import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NovaPage from '@/components/NovaPage';

const NAMES: Record<string, string> = { '00': 'Edição Nº 0 · Novembro 2026', '01': 'Edição Nº 01 · Dezembro 2026', '02': 'Edição Nº 02 · Janeiro 2027' };
export const revalidate = 60;
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(NAMES).map((n) => ({ n })); }

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  return { title: NAMES[n] || 'Edição', robots: { index: false, follow: false } };
}

export default async function Edicao({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  if (!NAMES[n]) notFound();
  return <NovaPage page={`edicao-${n}`} />;
}
