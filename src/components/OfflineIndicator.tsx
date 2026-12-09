'use client';

import React, { useState, useEffect } from 'react';
import Icon from '@/components/Icon';
import { isNetworkOnline, getOfflineQueue, syncOfflineQueue } from '@/data/offlineSync';

export default function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [justReconnected, setJustReconnected] = useState<boolean>(false);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);

  /* eslint-disable react-hooks/set-state-in-effect -- état initial lu depuis le navigateur au montage */
  useEffect(() => {
    // Vérification initiale
    const online = isNetworkOnline();
    setIsOnline(online);

    const updatePending = () => {
      const queue = getOfflineQueue();
      setPendingCount(queue.filter((i) => i.status === 'PENDING').length);
    };

    updatePending();

    const handleOnline = async () => {
      if (isSimulatedOffline) return;
      setIsOnline(true);
      setJustReconnected(true);
      await syncOfflineQueue();
      updatePending();

      setTimeout(() => {
        setJustReconnected(false);
      }, 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setJustReconnected(false);
    };

    const handleQueueChanged = (e: CustomEvent<{ count: number }>) => {
      setPendingCount(e.detail?.count || 0);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('walo-offline-queue-changed', handleQueueChanged as EventListener);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('walo-offline-queue-changed', handleQueueChanged as EventListener);
    };
  }, [isSimulatedOffline]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const toggleSimulateOffline = () => {
    if (isSimulatedOffline) {
      setIsSimulatedOffline(false);
      setIsOnline(isNetworkOnline());
      setJustReconnected(true);
      syncOfflineQueue();
      setTimeout(() => setJustReconnected(false), 3500);
    } else {
      setIsSimulatedOffline(true);
      setIsOnline(false);
      setJustReconnected(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      const res = await fetch('/manifest.json?t=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        setIsSimulatedOffline(false);
        setIsOnline(true);
        setJustReconnected(true);
        await syncOfflineQueue();
        setTimeout(() => setJustReconnected(false), 3500);
      }
    } catch {
      setIsOnline(false);
    }
  };

  // Si en ligne et pas de reconnexion récente : afficher uniquement un petit badge discret en bas à gauche pour tester en démo hackathon
  if (isOnline && !justReconnected) {
    // Le simulateur de coupure n'est utile qu'en développement
    if (process.env.NODE_ENV === 'production') return null;
    return (
      <div className="fixed bottom-2 left-3 z-40 hidden sm:flex items-center gap-1.5 opacity-40 hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={toggleSimulateOffline}
          className="px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-mono flex items-center gap-1 cursor-pointer"
          title="Simuler une coupure réseau au champ (Démo Hackathon)"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Réseau : En ligne (Tester Hors-Ligne)</span>
        </button>
      </div>
    );
  }

  // ─── 1. BANDEAU DE RECONNEXION RÉUSSIE ───
  if (justReconnected) {
    return (
      <aside
        aria-label="Statut du réseau"
        className="fixed top-0 lg:top-16 inset-x-0 pt-[max(0.5rem,env(safe-area-inset-top))] lg:pt-2 z-50 bg-emerald-700 text-white px-4 py-2 shadow-md flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold animate-fadeIn"
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Icon name="online" className="!text-[1.2rem] text-emerald-200" />
            <span>
              <strong>Réseau revenu.</strong> Vos envois en attente sont partis.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setJustReconnected(false)}
            className="text-white/80 hover:text-white px-2 py-0.5 rounded font-bold"
          >
            ✕
          </button>
        </div>
      </aside>
    );
  }

  // ─── 2. BANDEAU HORS-LIGNE ACTIF ───
  return (
    <aside
      aria-label="Statut hors-ligne"
      className="fixed top-0 lg:top-16 inset-x-0 pt-[max(0.5rem,env(safe-area-inset-top))] lg:pt-2 z-50 bg-amber-600 text-slate-950 px-4 py-2.5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs sm:text-sm animate-fadeIn border-b border-amber-700"
    >
      <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-slate-950 text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="offline" className="!text-[1.1rem]" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <strong className="font-black text-slate-950">Pas de réseau</strong>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-slate-950 text-amber-400 text-[10px] font-black uppercase">
                  ⏳ {pendingCount} en attente de sync
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-900 font-medium leading-tight">
              Le marché, la carte et vos messages restent consultables. Ce que vous envoyez partira dès que le réseau revient.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={handleTestConnection}
            className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <Icon name="sync" className="!text-[0.95rem]" />
            <span>Réessayer</span>
          </button>
          {isSimulatedOffline && (
            <button
              type="button"
              onClick={toggleSimulateOffline}
              className="px-2.5 py-1.5 rounded-xl bg-white/40 hover:bg-white/60 text-slate-950 font-bold text-xs"
              title="Quitter la simulation hors-ligne"
            >
              Rétablir
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
