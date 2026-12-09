'use client';

import React, { useState } from 'react';
import Icon from '@/components/Icon';
import { whatsappLink } from '@/data/site';

const SUJETS = [
  'Conseil agricole',
  'Irrigation',
  'Production végétale',
  'Protection des cultures',
  'Étude / business plan',
  'Autre demande',
];

/**
 * Formulaire sans backend : la demande est mise en forme puis
 * envoyée sur WhatsApp, où elle arrive comme un message structuré.
 */
export default function ContactForm() {
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [sujet, setSujet] = useState(SUJETS[0]);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const texte = [
      'Demande envoyée depuis la plateforme E-Ndougou',
      '',
      `Nom : ${nom}`,
      `Téléphone : ${telephone}`,
      `Sujet : ${sujet}`,
      '',
      `Message : ${message}`,
    ].join('\n');
    window.open(whatsappLink(texte), '_blank', 'noopener,noreferrer');
  };

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="nom" className="block text-sm font-semibold text-ink mb-1.5">
            Votre nom
          </label>
          <input
            id="nom"
            type="text"
            required
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Prénom et nom"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="telephone" className="block text-sm font-semibold text-ink mb-1.5">
            Téléphone
          </label>
          <input
            id="telephone"
            type="tel"
            required
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            placeholder="+221 ..."
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="sujet" className="block text-sm font-semibold text-ink mb-1.5">
          Sujet de la demande
        </label>
        <select
          id="sujet"
          value={sujet}
          onChange={(e) => setSujet(e.target.value)}
          className={inputClass}
        >
          {SUJETS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-ink mb-1.5">
          Votre message
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre situation : culture, surface, localisation, source d'eau…"
          className={inputClass}
        />
      </div>

      <button type="submit" className="btn btn-whatsapp w-full sm:w-auto">
        <Icon name="send" className="!text-[1.2rem]" />
        Envoyer la demande via WhatsApp
      </button>
      <p className="text-xs text-ink-faint">
        En cliquant, votre demande s&apos;ouvre dans WhatsApp, prête à être
        envoyée · rien n&apos;est transmis sans votre confirmation.
      </p>
    </form>
  );
}
