'use client';

import React, { useEffect, useState } from 'react';
import Icon from '@/components/Icon';

type Genre = 'ok' | 'err';
interface Message {
  id: number;
  texte: string;
  genre: Genre;
}

const EVENT = 'walo-toast';

/** Affiche une confirmation brève, n'importe où dans l'app : `toast('Commande confirmée')`. */
export function toast(texte: string, genre: Genre = 'ok') {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENT, { detail: { texte, genre } }));
}

export default function Toaster() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    let n = 0;
    const surToast = (e: Event) => {
      const { texte, genre } = (e as CustomEvent<{ texte: string; genre: Genre }>).detail;
      const id = ++n;
      if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(genre === 'err' ? [30, 40, 30] : 8);
      setMessages((m) => [...m.slice(-2), { id, texte, genre }]);
      window.setTimeout(() => setMessages((m) => m.filter((x) => x.id !== id)), genre === 'err' ? 5000 : 3200);
    };
    window.addEventListener(EVENT, surToast);
    return () => window.removeEventListener(EVENT, surToast);
  }, []);

  return (
    <div className="fixed z-[110] top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
      {messages.map((m) => (
        <div key={m.id} role={m.genre === 'err' ? 'alert' : 'status'} className={`pointer-events-auto w-full max-w-sm rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 animate-rise ${m.genre === 'err' ? 'bg-rose-700 text-white' : 'bg-ink text-white'}`}>
          <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${m.genre === 'err' ? 'bg-white/20' : 'bg-lagoon text-white'}`}>
            <Icon name={m.genre === 'err' ? 'info' : 'check'} className="!text-[1rem]" />
          </span>
          <p className="text-sm font-medium leading-snug">{m.texte}</p>
        </div>
      ))}
    </div>
  );
}
