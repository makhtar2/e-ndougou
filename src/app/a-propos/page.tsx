import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { whatsappLink } from '@/data/site';

export const metadata: Metadata = {
  title: 'Qui sommes-nous',
  description:
    'E-Ndougou : le marché en ligne des producteurs de la Vallée du Fleuve Sénégal. Une initiative de jeunes de Saint-Louis pour relier directement les paysans aux marchés.',
};

const ENGAGEMENTS = [
  {
    icon: 'storefront',
    title: 'Zéro intermédiaire inutile',
    text: "Le contact se fait directement entre le cultivateur et l'acheteur. Pas de bana-bana qui prend la moitié du gain du paysan.",
  },
  {
    icon: 'trending_up',
    title: 'Transparence des prix du matin',
    text: "Nous publions chaque matin les vrais prix constatés au Marché Sor et à Dakar pour que personne ne vende ou n'achète à l'aveugle.",
  },
  {
    icon: 'agriculture',
    title: 'Consommer le riz et les légumes locaux',
    text: "Valoriser le riz blanc de la Vallée, les oignons Galmi de Podor et les tomates fraîches de Dagana pour nourrir nos familles.",
  },
  {
    icon: 'phone',
    title: 'Facile et accessible à tous',
    text: "Pas besoin d'être un expert en informatique : un appel téléphonique ou un message WhatsApp suffit pour conclure une vente.",
  },
];

export default function AProposPage() {
  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16 space-y-16">
      {/* Intro */}
      <header className="max-w-3xl space-y-4">
        <span className="eyebrow">Qui sommes-nous</span>
        <h1 className="h-display text-3xl sm:text-4xl md:text-5xl text-ink">
          Connecter directement les paysans du Walo aux marchés de Saint-Louis et Dakar
        </h1>
        <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
          E-Ndougou est né d&apos;un constat simple fait sur le terrain : chaque année à Ross Béthio,
          Diama, Dagana et Podor, des paysans travaillent dur pendant des mois pour récolter du riz,
          de l&apos;oignon et des tomates de grande qualité. Mais au moment de la vente, faute de contact direct
          avec les commerçants de Sor ou de Dakar, ils sont obligés de brader leur récolte ou de la laisser pourrir.
        </p>
      </header>

      {/* L'Equipe */}
      <section className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-8 items-start">
        <div className="card p-7 sm:p-8 space-y-4">
          <span className="w-12 h-12 rounded-2xl bg-lagoon-soft text-ocean flex items-center justify-center">
            <Icon name="groups" className="!text-[1.6rem]" />
          </span>
          <h2 className="h-display text-2xl text-ink">Une initiative de 14 jeunes de Saint-Louis</h2>
          <p className="text-xs font-bold text-dune uppercase tracking-wider">
            Ndar Digital Show 2026 • Projet Terroir
          </p>
          <p className="text-sm text-ink-soft leading-relaxed">
            Notre équipe rassemble des jeunes développeurs, des gestionnaires et des enfants de cultivateurs
            originaires de Saint-Louis et de la Vallée. Nous connaissons le Marché Sor, les casiers rizicoles
            de Ross Béthio et les difficultés quotidiennes des familles paysannes.
          </p>
        </div>

        <div className="card p-7 sm:p-8 space-y-4 bg-lagoon-soft/40 border-lagoon/30">
          <span className="w-12 h-12 rounded-2xl bg-white text-ocean flex items-center justify-center shadow-sm">
            <Icon name="check_circle" className="!text-[1.6rem]" />
          </span>
          <h2 className="h-display text-2xl text-ink">Notre objectif concret</h2>
          <p className="text-sm text-ink-soft leading-relaxed">
            Permettre à n&apos;importe quel paysan, coopérative féminine ou commerçant de la région
            de prendre son téléphone, de publier ses sacs de riz ou ses cagettes d&apos;oignons en 1 minute,
            et de trouver un acheteur sérieux au juste prix.
          </p>
          <div className="pt-2">
            <Link href="/marche" className="btn btn-primary text-xs !py-2.5">
              Voir les annonces en ligne
              <Icon name="arrow_forward" className="!text-[1.1rem]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Nos 4 engagements simples */}
      <section className="space-y-8">
        <div className="space-y-2">
          <span className="eyebrow">Nos engagements</span>
          <h2 className="h-display text-2xl sm:text-3xl text-ink">
            Quatre principes clairs et respectés
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ENGAGEMENTS.map((item) => (
            <div key={item.title} className="card p-6 flex items-start gap-4">
              <span className="w-12 h-12 rounded-xl bg-lagoon-soft text-ocean flex items-center justify-center shrink-0">
                <Icon name={item.icon} className="!text-[1.5rem]" />
              </span>
              <div>
                <h3 className="font-bold text-ink text-base">{item.title}</h3>
                <p className="text-xs sm:text-sm text-ink-soft mt-1 leading-relaxed">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Appel à l'action direct */}
      <section className="rounded-3xl bg-[#144426] text-white p-8 sm:p-10 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 max-w-xl">
          <h2 className="h-display text-2xl sm:text-3xl">Vous cultivez dans la Vallée du Fleuve ?</h2>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            Rejoignez les dizaines de producteurs qui vendent déjà leur riz, oignon et légumes directement sur E-Ndougou. C&apos;est 100% gratuit et ouvert à tous.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/vendre" className="btn btn-primary bg-emerald-400 text-slate-950 hover:bg-emerald-300 font-bold">
            Publier ma récolte
          </Link>
          <a
            href={whatsappLink('Bonjour, je souhaite échanger avec l’équipe de E-Ndougou.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <Icon name="whatsapp" className="!text-[1.2rem]" />
            Nous écrire sur WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
