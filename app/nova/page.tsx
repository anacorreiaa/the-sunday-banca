import type { Metadata } from 'next';
import { CSS, HTML } from './design';

// Preview of the new home (Versão C). Not indexed until it replaces "/".
export const metadata: Metadata = {
  title: { absolute: 'The Sunday Magazine · Uma revista para mulheres curiosas' },
  robots: { index: false, follow: false },
};

export default function NovaHome() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: HTML }} />
    </>
  );
}
