'use client';

import React from 'react';
import Icon from '@/components/Icon';

interface VoiceTriggerButtonProps {
  className?: string;
  variant?: 'primary' | 'secondary' | 'badge';
  label?: string;
}

export default function VoiceTriggerButton({
  className = '',
  variant = 'primary',
  label = '🎙️ WALIA, parle-moi (Voix)',
}: VoiceTriggerButtonProps) {
  const handleClick = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open-walo-voice'));
    }
  };

  if (variant === 'badge') {
    return (
      <button
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-900 border border-amber-500/30 text-xs font-bold transition-all hover:bg-amber-500/30 cursor-pointer ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
        <Icon name="mic" className="!text-[1rem] text-amber-700" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'secondary') {
    return (
      <button
        onClick={handleClick}
        className={`px-4 py-2.5 rounded-xl border border-amber-500/40 bg-amber-50/80 hover:bg-amber-100/90 text-amber-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm ${className}`}
      >
        <Icon name="mic" className="!text-[1.2rem] text-amber-600 animate-pulse" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer ${className}`}
    >
      <Icon name="mic" className="!text-[1.2rem] text-slate-950" />
      <span>{label}</span>
    </button>
  );
}
