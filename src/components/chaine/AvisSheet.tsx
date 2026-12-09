'use client';

import React, { useState } from 'react';
import Sheet from '@/components/chaine/Sheet';
import { toast } from '@/components/Toaster';
import { Commande, ChaineState, lotDe, nomAffiche, profilDe } from '@/data/chaine';
import { actions } from '@/data/chaineStore';

const LIBELLES = ['', 'Décevant', 'Moyen', 'Correct', 'Bien', 'Excellent'];

export default function AvisSheet({ cmd, state, onClose }: { cmd: Commande; state: ChaineState; onClose: () => void }) {
  const [note, setNote] = useState(0);
  const [texte, setTexte] = useState('');
  const [erreur, setErreur] = useState('');
  const vendeur = profilDe(state, cmd.vendeurId);

  const envoyer = () => {
    if (note < 1) return setErreur('Choisissez une note de 1 à 5 étoiles.');
    const r = actions.noter(cmd.id, note, texte);
    if (!r.ok) return setErreur(r.erreur);
    toast('Merci pour votre avis');
    onClose();
  };

  return (
    <Sheet titre="Votre avis" onClose={onClose}>
      <div className="space-y-5">
        <p className="text-ink-soft">
          Retrait de <strong className="text-ink">{lotDe(state, cmd.lotId)?.produit}</strong> par <strong className="text-ink">{nomAffiche(vendeur)}</strong>. Votre avis aide les autres acheteurs et récompense les bons producteurs.
        </p>
        <div role="radiogroup" aria-label="Note de 1 à 5" className="flex items-center justify-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={note === n} aria-label={`${n} étoile${n > 1 ? 's' : ''} : ${LIBELLES[n]}`} onClick={() => { setNote(n); setErreur(''); }} className="w-12 h-12 flex items-center justify-center cursor-pointer active:scale-90 transition-transform">
              <svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill={n <= note ? '#f2a516' : '#d9dfd2'} />
              </svg>
            </button>
          ))}
        </div>
        <p className="text-center font-semibold text-ink h-6" aria-live="polite">{LIBELLES[note]}</p>
        <label className="block">
          <span className="label">Un commentaire ? (facultatif)</span>
          <textarea className="field !min-h-24" maxLength={200} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Qualité, ponctualité, emballage…" />
          <span className="text-xs text-ink-faint">{texte.length}/200</span>
        </label>
        {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
        <button type="button" onClick={envoyer} className="btn btn-primary w-full cursor-pointer">Publier mon avis</button>
      </div>
    </Sheet>
  );
}
