'use client';

import React, { useState } from 'react';
import Icon from '@/components/Icon';
import PageTop from '@/components/PageTop';
import { SITE, whatsappLink } from '@/data/site';
import { rouvrirIntroduction } from '@/components/onboarding/OnboardingFlow';

const COMMUNES = ['Ross-Béthio', 'Podor', 'Dagana', 'Diama', 'Saint-Louis', 'Rao / Gandiol', 'Guet Ndar'];

const FAQ = [
  { q: 'Comment mon paiement est-il protégé ?', r: 'Quand vous commandez, l’argent (Wave ou Orange Money) est bloqué en sécurité. Il n’est versé au vendeur qu’après votre confirmation du retrait. Si la commande est refusée ou annulée, vous êtes remboursé.' },
  { q: 'Combien coûte E-Ndougou ?', r: 'L’inscription est gratuite. E-Ndougou prélève 3 % sur le vendeur, uniquement quand un retrait est confirmé. Les acheteurs professionnels peuvent prendre un abonnement pour des statistiques et des devis prioritaires.' },
  { q: 'Je ne sais pas utiliser un smartphone, que faire ?', r: 'Demandez à un conseiller d’ouvrir votre boutique avec vous, par téléphone ou sur le terrain. Vous pouvez aussi ajouter vos produits à la voix, en wolof, avec WALIA.' },
  { q: 'Comment je récupère ma commande ?', r: 'E-Ndougou ne livre pas : chaque boutique indique où retirer (au champ, au quai de pêche, au marché Sor, en boutique…). Vous choisissez le lieu en commandant, puis vous confirmez le retrait sur place.' },
  { q: 'Comment ouvrir ma boutique ?', r: 'Créez votre compte vendeur : la boutique s’ouvre toute seule. Ajoutez vos produits, puis envoyez le lien sur WhatsApp ou imprimez l’affiche avec QR code.' },
];

export default function AssistancePage() {
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [commune, setCommune] = useState(COMMUNES[0]);
  const [erreur, setErreur] = useState('');
  const [envoye, setEnvoye] = useState(false);

  const envoyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (nom.trim().length < 2 || tel.replace(/\D/g, '').length < 9) return setErreur('Indiquez votre nom et un numéro de téléphone valide.');
    try {
      const liste = JSON.parse(localStorage.getItem('walo_rappels') || '[]');
      liste.unshift({ id: Date.now(), nom: nom.trim(), tel, commune, date: new Date().toISOString() });
      localStorage.setItem('walo_rappels', JSON.stringify(liste));
    } catch {
      /* stockage indisponible */
    }
    setErreur('');
    setEnvoye(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <PageTop
        eyebrow="Assistance"
        title="Besoin d’aide ?"
        subtitle="Appelez, écrivez sur WhatsApp ou laissez votre numéro : un conseiller vous répond en wolof ou en français."
      />

      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <li>
          <a href={`tel:${SITE.phoneDisplay.replace(/\s/g, '')}`} className="card !rounded-2xl p-5 flex flex-col gap-2 h-full hover:border-ocean/30 transition-colors">
            <span className="w-11 h-11 rounded-xl bg-lagoon-soft text-ocean flex items-center justify-center"><Icon name="phone" className="!text-[1.4rem]" /></span>
            <strong className="text-ink">Appeler</strong>
            <span className="text-sm text-ink-soft">{SITE.phoneDisplay}<br />du lundi au samedi</span>
          </a>
        </li>
        <li>
          <a href={whatsappLink('Bonjour E-Ndougou, j’ai besoin d’aide.')} target="_blank" rel="noopener noreferrer" className="card !rounded-2xl p-5 flex flex-col gap-2 h-full hover:border-ocean/30 transition-colors">
            <span className="w-11 h-11 rounded-xl bg-lagoon-soft text-ocean flex items-center justify-center"><Icon name="whatsapp" className="!text-[1.4rem]" /></span>
            <strong className="text-ink">WhatsApp</strong>
            <span className="text-sm text-ink-soft">Écrivez-nous ou envoyez un vocal.</span>
          </a>
        </li>
        <li>
          <button type="button" onClick={() => window.dispatchEvent(new Event('open-walo-voice'))} className="card !rounded-2xl p-5 flex flex-col gap-2 h-full w-full text-left cursor-pointer hover:border-coral/50 transition-colors">
            <span className="w-11 h-11 rounded-xl bg-coral-soft text-coral-deep flex items-center justify-center"><Icon name="mic" className="!text-[1.4rem]" /></span>
            <strong className="text-ink">WALIA</strong>
            <span className="text-sm text-ink-soft">Posez votre question à la voix.</span>
          </button>
        </li>
      </ul>

      <section aria-labelledby="rappel" className="card !rounded-3xl p-5 sm:p-8 grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h2 id="rappel" className="font-display text-2xl font-semibold text-ink">Se faire inscrire par un conseiller</h2>
          <p className="text-ink-soft leading-relaxed">Laissez votre numéro. Un conseiller vous rappelle, crée votre profil avec vous et publie votre premier lot.</p>
        </div>
        {envoye ? (
          <div role="status" className="rounded-2xl bg-lagoon-soft p-6 text-center space-y-2 self-center">
            <Icon name="check_circle" className="!text-[2.4rem] text-ocean" />
            <p className="font-semibold text-ink">Demande reçue, merci {nom.split(' ')[0]} !</p>
            <p className="text-sm text-ink-soft">Un conseiller de {commune} vous rappelle très vite.</p>
          </div>
        ) : (
          <form onSubmit={envoyer} className="space-y-3">
            <label className="block"><span className="label">Nom et prénom</span><input className="field" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" /></label>
            <label className="block"><span className="label">Téléphone</span><input className="field" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="tel" placeholder="77 612 60 19" /></label>
            <label className="block"><span className="label">Commune</span><select className="field" value={commune} onChange={(e) => setCommune(e.target.value)}>{COMMUNES.map((c) => <option key={c}>{c}</option>)}</select></label>
            {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 rounded-xl px-3 py-2">{erreur}</p>}
            <button type="submit" className="btn btn-primary w-full cursor-pointer"><Icon name="phone" className="!text-[1.2rem]" /> Être rappelé</button>
          </form>
        )}
      </section>

      <section aria-labelledby="faq" className="space-y-3">
        <h2 id="faq" className="font-display text-2xl font-semibold text-ink">Questions fréquentes</h2>
        <div className="space-y-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white border border-ink/10 open:shadow-sm">
              <summary className="flex items-center justify-between gap-3 px-5 min-h-14 cursor-pointer list-none font-semibold text-ink">
                {f.q}
                <Icon name="add" className="!text-[1.3rem] text-ocean transition-transform group-open:rotate-45 shrink-0" />
              </summary>
              <p className="px-5 pb-5 text-ink-soft leading-relaxed">{f.r}</p>
            </details>
          ))}
        </div>
      </section>

      <button type="button" onClick={rouvrirIntroduction} className="min-h-11 text-sm font-semibold text-ocean hover:underline cursor-pointer">
        Revoir l’introduction
      </button>
    </div>
  );
}
