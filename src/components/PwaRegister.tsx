'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/Icon';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const REPORT_KEY = 'walo_pwa_report';
const DELAI_MS = 20_000; // on laisse d'abord l'utilisateur regarder l'app
const SILENCE_JOURS = 14;

type Mode = 'none' | 'android' | 'ios';

export default function PwaRegister() {
  const [mode, setMode] = useState<Mode>('none');
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [miseAJour, setMiseAJour] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    // 1. Service worker + détection d'une nouvelle version
    if ('serviceWorker' in navigator) {
      const enregistrer = () =>
        navigator.serviceWorker.register('/sw.js').then((reg) => {
          reg.addEventListener('updatefound', () => {
            const sw = reg.installing;
            sw?.addEventListener('statechange', () => {
              if (sw.state === 'installed' && navigator.serviceWorker.controller) setMiseAJour(reg);
            });
          });
        }).catch(() => {});
      if (document.readyState === 'complete') enregistrer();
      else window.addEventListener('load', enregistrer, { once: true });
    }

    // 2. Déjà installée ? On ne propose rien.
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    let reporte = 0;
    try {
      reporte = Number(localStorage.getItem(REPORT_KEY) || 0);
    } catch {
      /* stockage indisponible */
    }
    if (Date.now() < reporte) return;

    let minuteur: number | undefined;
    const ouvrir = (m: Mode) => {
      minuteur = window.setTimeout(() => setMode(m), DELAI_MS);
    };

    // 3. Android / Chrome : événement natif
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
      ouvrir('android');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', () => setMode('none'));

    // 4. iPhone / Safari : pas d'événement, on explique le geste
    const ua = navigator.userAgent;
    const iOS = /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios/i.test(ua);
    if (iOS) ouvrir('ios');

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      if (minuteur) window.clearTimeout(minuteur);
    };
  }, []);

  const reporter = () => {
    setMode('none');
    try {
      localStorage.setItem(REPORT_KEY, String(Date.now() + SILENCE_JOURS * 86_400_000));
    } catch {
      /* stockage indisponible */
    }
  };

  const installer = async () => {
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    setEvent(null);
    setMode('none');
  };

  return (
    <>
      {miseAJour && (
        <div role="status" className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 z-[90] md:left-auto md:right-4 md:max-w-sm bg-ink text-white rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 animate-fadeIn">
          <Icon name="sync" className="!text-[1.3rem] text-coral shrink-0" />
          <p className="flex-1 text-sm">Nouvelle version disponible.</p>
          <button
            type="button"
            onClick={() => {
              miseAJour.waiting?.postMessage('SKIP_WAITING');
              window.location.reload();
            }}
            className="min-h-9 px-4 rounded-full bg-coral text-[#3a1405] text-sm font-bold cursor-pointer"
          >
            Mettre à jour
          </button>
        </div>
      )}

      {mode !== 'none' && (
        <aside
          aria-label="Installer l’application"
          className="fixed z-50 inset-x-3 bottom-[calc(var(--dock-h)-0.25rem+env(safe-area-inset-bottom))] lg:bottom-6 md:left-auto md:right-6 md:w-[24rem] bg-white rounded-3xl border border-ink/10 shadow-[0_20px_50px_-12px_rgba(7,46,64,0.35)] p-4 animate-scaleUp"
        >
          <div className="flex items-start gap-3.5">
            <Image src="/icon-192.png" alt="" width={52} height={52} className="w-13 h-13 rounded-2xl shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-ink leading-tight">E-Ndougou sur votre écran d’accueil</h2>
              {mode === 'android' ? (
                <p className="text-sm text-ink-soft mt-1">Un toucher pour l’ouvrir, et le marché reste consultable sans réseau.</p>
              ) : (
                <p className="text-sm text-ink-soft mt-1">
                  Touchez <Icon name="upload" className="!text-[1rem] align-text-bottom text-ocean" /> <strong className="text-ink">Partager</strong>, puis <strong className="text-ink">Sur l’écran d’accueil</strong>.
                </p>
              )}
            </div>
            <button type="button" onClick={reporter} aria-label="Fermer" className="w-9 h-9 -mr-1 -mt-1 rounded-full hover:bg-foam flex items-center justify-center text-ink-faint cursor-pointer shrink-0">
              <Icon name="close" className="!text-[1.2rem]" />
            </button>
          </div>
          {mode === 'android' && (
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
              <button type="button" onClick={installer} className="btn btn-primary !py-2.5 !text-sm cursor-pointer">Installer</button>
              <button type="button" onClick={reporter} className="btn btn-outline !py-2.5 !px-5 !text-sm cursor-pointer">Plus tard</button>
            </div>
          )}
        </aside>
      )}
    </>
  );
}
