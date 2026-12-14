// Renders one page of the new site with the photos, framing and texts saved in the editor.
import { CSS, PAGES } from '@/app/nova/design';
import { readContent, renderNova } from '@/lib/sitePhotos';
import NovaSlides from '@/components/NovaSlides';

export default async function NovaPage({ page }: { page: string }) {
  const html = renderNova(PAGES[page] || PAGES.home, await readContent(page));
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: html }} />
      <NovaSlides />
    </>
  );
}
