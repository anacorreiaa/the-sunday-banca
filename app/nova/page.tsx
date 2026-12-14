import type { Metadata } from 'next';
import { CSS, HTML } from './design';
import { applyPhotos, readPhotos } from '@/lib/sitePhotos';

// Preview of the new home (Versão C). Not indexed until it replaces "/".
export const metadata: Metadata = {
  title: { absolute: 'The Sunday Magazine · Uma revista para mulheres curiosas' },
  robots: { index: false, follow: false },
};
export const revalidate = 60;

export default async function NovaHome() {
  const html = applyPhotos(HTML, await readPhotos());
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
