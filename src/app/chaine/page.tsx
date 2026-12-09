import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import PageTop from '@/components/PageTop';
import ImpactBand from '@/components/chaine/ImpactBand';
import EntrerEnTantQue from '@/components/chaine/EntrerEnTantQue';

export const metadata: Metadata = {
  title: 'La chaîne',
  description:
    'Comment fonctionne E-Ndougou : chaque vendeur ouvre sa boutique, les clients commandent, paient en sécurité et viennent retirer.',
};

const ETAPES = [
  { icon: 'storefront', titre: 'Ouvrir sa boutique', acteur: 'Vendeur', texte: 'Un compte, et la boutique est prête : nom, couleur, lien à partager.' },
  { icon: 'add_a_photo', titre: 'Ajouter ses produits', acteur: 'Vendeur', texte: 'On touche l’image, la quantité, le prix conseillé. Ou on le dit à WALIA.' },
  { icon: 'shopping_cart', titre: 'Commander', acteur: 'Acheteur', texte: 'Le client choisit le lieu de retrait et paie par Wave ou Orange Money, en sécurité.' },
  { icon: 'inventory', titre: 'Préparer', acteur: 'Vendeur', texte: 'Le vendeur confirme : la commande est prête au retrait.' },
  { icon: 'verified', titre: 'Retirer & payer', acteur: 'Acheteur', texte: 'Retrait confirmé : le vendeur est payé et le client peut laisser un avis.' },
];

export default function ChainePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      <PageTop
        eyebrow="Marketplace · Saint-Louis & Vallée du Fleuve"
        title="Comment ça marche"
        subtitle="Des boutiques de vendeurs, produits agricoles ou transformés : commande en ligne, paiement sécurisé, retrait sur place."
        actions={<Link href="/espace" className="btn btn-primary"><Icon name="insights" className="!text-[1.2rem]" /> Ouvrir mon espace</Link>}
      />

      <ImpactBand />

      <section aria-labelledby="etapes" className="space-y-5">
        <h2 id="etapes" className="h-display text-2xl sm:text-3xl text-ink">Cinq étapes, zéro intermédiaire</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="card !rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-xl bg-lagoon-soft text-ocean flex items-center justify-center"><Icon name={e.icon} className="!text-[1.4rem]" /></span>
                <span className="font-display text-3xl font-semibold text-ink/15">{i + 1}</span>
              </div>
              <div>
                <h3 className="font-semibold text-ink">{e.titre}</h3>
                <p className="text-xs font-semibold text-ocean">{e.acteur}</p>
              </div>
              <p className="text-sm text-ink-soft leading-relaxed">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="roles" className="space-y-5">
        <div className="space-y-2 max-w-2xl">
          <h2 id="roles" className="h-display text-2xl sm:text-3xl text-ink">Découvrez chaque profil</h2>
          <p className="text-ink-soft">Entrez en mode démonstration pour voir l’espace de chacun, puis suivez une commande de bout en bout.</p>
        </div>
        <EntrerEnTantQue />
      </section>

      <section aria-labelledby="modele" className="rounded-3xl bg-abyss text-white p-6 sm:p-10 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <span className="eyebrow !text-coral">Modèle économique</span>
          <h2 id="modele" className="h-display text-2xl sm:text-3xl">Gratuit pour le paysan</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            ['Commission 3 %', 'prélevée sur le vendeur, uniquement quand le retrait est confirmé.'],
            ['Abonnement pro', '10 000 FCFA/mois pour les acheteurs professionnels (statistiques, devis, priorité).'],
            ['Boutique en vedette', 'mise en avant sur le marché et accompagnement terrain.'],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl bg-white/10 p-4">
              <strong className="block text-coral">{t}</strong>
              <span className="text-sm text-white/80 leading-relaxed">{d}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
