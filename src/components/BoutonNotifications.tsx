'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { toast } from '@/components/Toaster';

type Etat = 'indispo' | 'ios' | 'bloque' | 'inactif' | 'actif';

function cleEnOctets(base64: string) {
  const rembourre = '='.repeat((4 - (base64.length % 4)) % 4);
  const brut = atob((base64 + rembourre).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(brut, (c) => c.charCodeAt(0));
}

/** Active les notifications push pour le profil connecté (commande reçue, mission, paiement libéré). */
export default function BoutonNotifications({ profilId }: { profilId: string }) {
  const [etat, setEtat] = useState<Etat>('inactif');

  const abonner = useCallback(
    async (silencieux: boolean) => {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const res = await fetch('/api/push');
        if (!res.ok) throw new Error('indispo');
        const { cle } = (await res.json()) as { cle: string };
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleEnOctets(cle) });
      }
      const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profilId, subscription: sub.toJSON() }) });
      if (!r.ok) throw new Error('echec');
      setEtat('actif');
      if (!silencieux) toast('Notifications activées sur cet appareil');
    },
    [profilId]
  );

  useEffect(() => {
    let annule = false;
    (async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        const ios = /iphone|ipad/i.test(navigator.userAgent) && !(navigator as Navigator & { standalone?: boolean }).standalone;
        if (!annule) setEtat(ios ? 'ios' : 'indispo');
        return;
      }
      if (Notification.permission === 'denied') return !annule && setEtat('bloque');
      if (Notification.permission === 'granted') {
        // Déjà autorisé : on rattache simplement cet appareil au profil courant
        try {
          await abonner(true);
        } catch {
          if (!annule) setEtat('inactif');
        }
      }
    })();
    return () => {
      annule = true;
    };
  }, [abonner]);

  const activer = async () => {
    if (etat === 'ios') return toast('Sur iPhone : touchez Partager, puis « Sur l’écran d’accueil », et ouvrez l’app installée.', 'err');
    if (etat === 'bloque') return toast('Notifications bloquées : autorisez-les dans les réglages du navigateur.', 'err');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return setEtat(permission === 'denied' ? 'bloque' : 'inactif');
      await abonner(false);
    } catch {
      toast('Notifications indisponibles pour le moment.', 'err');
    }
  };

  if (etat === 'indispo') return null;
  const actif = etat === 'actif';
  return (
    <button
      type="button"
      onClick={actif ? () => toast('Vous recevrez les commandes et paiements en direct') : activer}
      aria-label={actif ? 'Notifications activées' : 'Activer les notifications'}
      aria-pressed={actif}
      className={`relative w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${actif ? 'bg-lagoon-soft border-lagoon/40 text-ocean' : 'bg-white border-ink/15 text-ink-soft hover:bg-foam'}`}
    >
      <Icon name="notifications" className="!text-[1.3rem]" />
      {!actif && <span className="absolute top-2 right-2.5 w-2.5 h-2.5 rounded-full bg-coral ring-2 ring-white" aria-hidden="true" />}
    </button>
  );
}
