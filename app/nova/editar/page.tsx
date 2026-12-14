import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CSS, PAGES } from '../design';
import { isEditor, PAGE_KEYS, readContent, renderNova } from '@/lib/sitePhotos';
import { PHOTOS } from '@/lib/photoLibrary';
import { COOKIE, readToken } from '@/lib/session';
import PhotoEditor from '@/components/PhotoEditor';
import EditorLogin from '@/components/EditorLogin';

export const metadata: Metadata = { title: 'Editar o site', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const LABELS: Record<string, string> = { home: 'Página inicial', amostra: 'Amostra', 'edicao-01': 'Edição Nº 01', 'edicao-00': 'Edição Nº 0', 'edicao-02': 'Edição Nº 02', 'assinar-anual': 'Assinar anual', 'assinar-semestral': 'Assinar semestral', 'assinar-mensal': 'Assinar mensal' };

export default async function Editar({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const email = readToken((await cookies()).get(COOKIE)?.value);
  if (!isEditor(email)) return <EditorLogin />;
  const p = String((await searchParams).p || 'home');
  const page = (PAGE_KEYS as readonly string[]).includes(p) ? p : 'home';
  const content = await readContent(page);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <nav style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center', padding: '12px 20px', background: '#1B2741', font: "500 11px 'DM Sans', sans-serif", letterSpacing: '.14em', textTransform: 'uppercase' }}>
        <span style={{ color: '#B7CAD9' }}>Editando:</span>
        {PAGE_KEYS.map((k) => (
          <a key={k} href={`/nova/editar?p=${k}`} style={{ color: '#F5EDD8', textDecoration: 'none', borderBottom: k === page ? '1px solid #F5EDD8' : '1px solid transparent', paddingBottom: 3 }}>{LABELS[k]}</a>
        ))}
      </nav>
      <PhotoEditor key={page} page={page} photos={PHOTOS} initial={content} />
      <div className="nova" id="nova-edit" dangerouslySetInnerHTML={{ __html: renderNova(PAGES[page], content) }} />
    </>
  );
}
