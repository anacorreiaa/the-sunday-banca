import type { Metadata } from 'next';
import NovaShell from '@/components/NovaShell';
import GamesRoom from '@/components/GamesRoom';

export const metadata: Metadata = { title: 'Sala de Jogos · The Sunday', robots: { index: false, follow: false } };

export default function Jogos() {
  return (
    <NovaShell className="nv-games">
      <main className="nv-games-main">
        <GamesRoom nova />
      </main>
    </NovaShell>
  );
}
