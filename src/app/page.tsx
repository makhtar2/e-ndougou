import Accueil from '@/components/Accueil';
import AnnoncesMarket from '@/components/AnnoncesMarket';

export default function HomePage() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pb-6 sm:pb-10 lg:pt-8 space-y-10">
      <Accueil />
      <section id="marche" aria-labelledby="marche-titre" className="space-y-4 scroll-mt-4 lg:scroll-mt-24">
        <div className="space-y-2">
          <span className="eyebrow">Le marché</span>
          <h2 id="marche-titre" className="h-display text-2xl sm:text-3xl text-ink">Tout le marché</h2>
        </div>
        <AnnoncesMarket />
      </section>
    </main>
  );
}
