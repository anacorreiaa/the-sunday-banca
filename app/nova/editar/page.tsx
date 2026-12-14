import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CSS, HTML } from '../design';
import { applyPhotos, isEditor, readPhotos } from '@/lib/sitePhotos';
import { PHOTOS } from '@/lib/photoLibrary';
import { COOKIE, readToken } from '@/lib/session';
import PhotoEditor from '@/components/PhotoEditor';
import EditorLogin from '@/components/EditorLogin';

export const metadata: Metadata = { title: 'Editar fotos', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function EditarNova() {
  const email = readToken((await cookies()).get(COOKIE)?.value);
  if (!isEditor(email)) return <EditorLogin />;
  const map = await readPhotos();
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <PhotoEditor photos={PHOTOS} initial={map} />
      <div className="nova" id="nova-edit" dangerouslySetInnerHTML={{ __html: applyPhotos(HTML, map) }} />
    </>
  );
}
