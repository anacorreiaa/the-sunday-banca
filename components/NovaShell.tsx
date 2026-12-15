// The header and footer of the new site around any page, so every link stays inside the new site.
import { CSS, PAGES } from '@/app/nova/design';
import NovaSlides from '@/components/NovaSlides';

const home = PAGES.home;
const fix = (h: string) => h.replace(/href="#/g, 'href="/nova#');
const WRAP = '<div style="background: #F5EDD8; color: #1B2741; font-size: 16px; line-height: 1.6">';
export const NOVA_HEAD = fix(home.slice(0, home.indexOf('</header>') + 9)) + '</div>';
export const NOVA_FOOT = WRAP + fix(home.slice(home.indexOf('<footer')));

export default function NovaShell({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nova" dangerouslySetInnerHTML={{ __html: NOVA_HEAD }} />
      <div className={`nova nv-page ${className}`}>{children}</div>
      <div className="nova" dangerouslySetInnerHTML={{ __html: NOVA_FOOT }} />
      <NovaSlides />
    </>
  );
}
