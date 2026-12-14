import type { Metadata } from 'next';
import { CSS, HTML } from './design';
import { readContent, renderNova } from '@/lib/sitePhotos';

// Preview of the new home (Versão C). Not indexed until it replaces "/".
export const metadata: Metadata = {
  title: { absolute: 'The Sunday Magazine · Uma revista para mulheres curiosas' },
  robots: { index: false, follow: false },
};
export const revalidate = 60;

export default async function NovaHome() {
  const html = renderNova(HTML, await readContent());
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
