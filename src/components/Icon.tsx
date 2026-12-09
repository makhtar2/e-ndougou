'use client';

import React from 'react';

/**
 * Composant Icon officiel Material UI (Google Material Symbols / Rounded)
 * Conçu pour un rendu haute fidélité instantané, sans dépendance lourde,
 * parfaitement fluide et 100% résilient hors-ligne.
 */
interface IconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({ name, className = '', style }) => {
  const cleanName = name.trim().toLowerCase();

  switch (cleanName) {
    case 'add':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1" />
        </svg>
      );
    case 'remove':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M18 13H6c-.55 0-1-.45-1-1s.45-1 1-1h12c.55 0 1 .45 1 1s-.45 1-1 1" />
        </svg>
      );
    case 'delete':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1" />
        </svg>
      );
    case 'shopping_cart':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2M1 3c0 .55.45 1 1 1h1l3.6 7.59-1.35 2.44C4.52 15.37 5.48 17 7 17h11c.55 0 1-.45 1-1s-.45-1-1-1H7l1.1-2h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.37-.66-.11-1.48-.87-1.48H5.21l-.67-1.43c-.16-.35-.52-.57-.9-.57H2c-.55 0-1 .45-1 1m16 15c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2" />
        </svg>
      );
    case 'shopping_bag':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2m-8 4c0 .55-.45 1-1 1s-1-.45-1-1V8h2zm2-6c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2m4 6c0 .55-.45 1-1 1s-1-.45-1-1V8h2z" />
        </svg>
      );
    case 'storefront':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m21.9 7.89-1.05-3.37c-.22-.9-1-1.52-1.91-1.52H5.05c-.9 0-1.69.63-1.9 1.52L2.1 7.89c-.46 1.97.85 3.11.9 3.17V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7.94c1.12-1.12 1.09-2.41.9-3.17M13 5h1.96l.54 3.52c.09.71-.39 1.48-1.28 1.48-.67 0-1.22-.59-1.22-1.31zM6.44 8.86c-.08.65-.6 1.14-1.21 1.14-.93 0-1.35-.97-1.19-1.64L5.05 5h1.97zM11 8.69c0 .72-.55 1.31-1.29 1.31-.75 0-1.3-.7-1.22-1.48L9.04 5H11zM18.77 10c-.61 0-1.14-.49-1.21-1.14L16.98 5l1.93-.01 1.05 3.37c.16.67-.25 1.64-1.19 1.64" />
        </svg>
      );
    case 'arrow_forward':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M5 13h11.17l-4.88 4.88c-.39.39-.39 1.03 0 1.42s1.02.39 1.41 0l6.59-6.59c.39-.39.39-1.02 0-1.41l-6.58-6.6a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41L16.17 11H5c-.55 0-1 .45-1 1s.45 1 1 1" />
        </svg>
      );
    case 'arrow_back':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19 11H7.83l4.88-4.88c.39-.39.39-1.03 0-1.42a.996.996 0 0 0-1.41 0l-6.59 6.59c-.39.39-.39 1.02 0 1.41l6.59 6.59c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41L7.83 13H19c.55 0 1-.45 1-1s-.45-1-1-1" />
        </svg>
      );
    case 'check_circle':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2M9.29 16.29 5.7 12.7a.996.996 0 0 1 0-1.41c.39-.39 1.02-.39 1.41 0L10 14.17l6.88-6.88c.39-.39 1.02-.39 1.41 0s.39 1.02 0 1.41l-7.59 7.59c-.38.39-1.02.39-1.41 0" />
        </svg>
      );
    case 'verified':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69zM9.38 16.01 7 13.61a.996.996 0 0 1 0-1.41l.07-.07c.39-.39 1.03-.39 1.42 0l1.61 1.62 5.15-5.16c.39-.39 1.03-.39 1.42 0l.07.07c.39.39.39 1.02 0 1.41l-5.92 5.94c-.41.39-1.04.39-1.44 0" />
        </svg>
      );
    case 'close':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41L10.59 12 5.7 16.89c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0L12 13.41l4.89 4.89c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4" />
        </svg>
      );
    case 'menu':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M4 18h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1s.45 1 1 1m0-5h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1s.45 1 1 1M3 7c0 .55.45 1 1 1h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1" />
        </svg>
      );
    case 'phone':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m19.23 15.26-2.54-.29c-.61-.07-1.21.14-1.64.57l-1.84 1.84c-2.83-1.44-5.15-3.75-6.59-6.59l1.85-1.85c.43-.43.64-1.03.57-1.64l-.29-2.52c-.12-1.01-.97-1.77-1.99-1.77H5.03c-1.13 0-2.07.94-2 2.07.53 8.54 7.36 15.36 15.89 15.89 1.13.07 2.07-.87 2.07-2v-1.73c.01-1.01-.75-1.86-1.76-1.98" />
        </svg>
      );
    case 'email':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m-.4 4.25-7.07 4.42c-.32.2-.74.2-1.06 0L4.4 8.25c-.25-.16-.4-.43-.4-.72 0-.67.73-1.07 1.3-.72L12 11l6.7-4.19c.57-.35 1.3.05 1.3.72 0 .29-.15.56-.4.72" />
        </svg>
      );
    case 'location_on':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M12 2c-4.2 0-8 3.22-8 8.2 0 3.18 2.45 6.92 7.34 11.23.38.33.95.33 1.33 0C17.55 17.12 20 13.38 20 10.2 20 5.22 16.2 2 12 2m0 10c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2" />
        </svg>
      );
    case 'send':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m3.4 20.4 17.45-7.48c.81-.35.81-1.49 0-1.84L3.4 3.6c-.66-.29-1.39.2-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91" />
        </svg>
      );
    case 'groups':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V17c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91M4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58C.48 14.9 0 15.62 0 16.43V17c0 .55.45 1 1 1h3.5v-1.61c0-.83.23-1.61.63-2.29M20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m4 3.43c0-.81-.48-1.53-1.22-1.85-.85-.37-1.79-.58-2.78-.58-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H23c.55 0 1-.45 1-1zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3" />
        </svg>
      );
    case 'handshake':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M16.48 10.41c-.39.39-1.04.39-1.43 0l-4.47-4.46-7.05 7.04-.66-.63c-1.17-1.17-1.17-3.07 0-4.24l4.24-4.24c1.17-1.17 3.07-1.17 4.24 0L16.48 9c.39.39.39 1.02 0 1.41m.7-2.12c.78.78.78 2.05 0 2.83-1.27 1.27-2.61.22-2.83 0l-3.76-3.76-5.57 5.57c-.39.39-.39 1.02 0 1.41s1.02.39 1.42 0l4.62-4.62.71.71-4.62 4.62c-.39.39-.39 1.02 0 1.41s1.02.39 1.42 0l4.62-4.62.71.71-4.62 4.62c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0l4.62-4.62.71.71-4.62 4.62c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0l8.32-8.34c1.17-1.17 1.17-3.07 0-4.24l-4.24-4.24c-1.15-1.15-3.01-1.17-4.18-.06z" />
        </svg>
      );
    case 'home':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M10 19v-5h4v5c0 .55.45 1 1 1h3c.55 0 1-.45 1-1v-7h1.7c.46 0 .68-.57.33-.87L12.67 3.6c-.38-.34-.96-.34-1.34 0l-8.36 7.53c-.34.3-.13.87.33.87H5v7c0 .55.45 1 1 1h3c.55 0 1-.45 1-1" />
        </svg>
      );
    case 'trending_up':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m16.85 6.85 1.44 1.44-4.88 4.88-3.29-3.29a.996.996 0 0 0-1.41 0l-6 6.01c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0L9.41 12l3.29 3.29c.39.39 1.02.39 1.41 0l5.59-5.58 1.44 1.44c.31.31.85.09.85-.35V6.5c.01-.28-.21-.5-.49-.5h-4.29c-.45 0-.67.54-.36.85" />
        </svg>
      );
    case 'insights':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M21 8c-1.45 0-2.26 1.44-1.93 2.51l-3.55 3.56c-.3-.09-.74-.09-1.04 0l-2.55-2.55C12.27 10.45 11.46 9 10 9c-1.45 0-2.27 1.44-1.93 2.52l-4.56 4.55C2.44 15.74 1 16.55 1 18c0 1.1.9 2 2 2 1.45 0 2.26-1.44 1.93-2.51l4.55-4.56c.3.09.74.09 1.04 0l2.55 2.55C12.73 16.55 13.54 18 15 18c1.45 0 2.27-1.44 1.93-2.52l3.56-3.55c1.07.33 2.51-.48 2.51-1.93 0-1.1-.9-2-2-2" />
        <path d="m15 9 .94-2.07L18 6l-2.06-.93L15 3l-.92 2.07L12 6l2.08.93zM3.5 11 4 9l2-.5L4 8l-.5-2L3 8l-2 .5L3 9z" />
        </svg>
      );
    case 'science':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M20.54 17.73 15 11V5h1c.55 0 1-.45 1-1s-.45-1-1-1H8c-.55 0-1 .45-1 1s.45 1 1 1h1v6l-5.54 6.73c-.32.39-.46.83-.46 1.27.01 1.03.82 2 2 2h14c1.19 0 2-.97 2-2 0-.44-.14-.88-.46-1.27" />
        </svg>
      );
    case 'agriculture':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19.5 11.97c.93 0 1.78.28 2.5.76V7.97c0-1.1-.9-2-2-2h-6.29l-1.06-1.06 1.06-1.06c.2-.2.2-.51 0-.71s-.51-.2-.71 0l-2.83 2.83c-.2.2-.2.51 0 .71s.51.2.71 0l1.06-1.06L13 6.68v2.29c0 1.1-.9 2-2 2h-.54c.95 1.06 1.54 2.46 1.54 4 0 .34-.04.67-.09 1h3.14c.25-2.24 2.14-4 4.45-4" />
        <path d="M19.5 12.97c-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5 3.5-1.57 3.5-3.5-1.57-3.5-3.5-3.5m0 5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5M4 8.97h5c0-1.1-.9-2-2-2H4c-.55 0-1 .45-1 1 0 .56.45 1 1 1m5.83 4.82-.18-.47.93-.35c-.46-1.06-1.28-1.91-2.31-2.43l-.4.89-.46-.21.4-.9c-.55-.21-1.17-.35-1.81-.35-.53 0-1.04.11-1.52.26l.34.91-.47.18L4 10.4c-1.06.46-1.91 1.28-2.43 2.31l.89.4-.21.46-.9-.4c-.22.55-.35 1.16-.35 1.8 0 .53.11 1.04.26 1.52l.91-.34.18.47-.93.35c.46 1.06 1.28 1.91 2.31 2.43l.4-.89.46.21-.4.9c.57.22 1.18.35 1.82.35.53 0 1.04-.11 1.52-.26l-.35-.91.47-.18.35.93c1.06-.46 1.91-1.28 2.43-2.31l-.89-.4.21-.46.9.4c.22-.57.35-1.18.35-1.82 0-.53-.11-1.04-.26-1.52zm-2.68 3.96c-1.53.63-3.29-.09-3.92-1.62s.09-3.29 1.62-3.92 3.29.09 3.92 1.62c.64 1.53-.09 3.28-1.62 3.92" />
        </svg>
      );
    case 'water_drop':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M12.66 2.58c-.38-.33-.95-.33-1.33 0C6.45 6.88 4 10.62 4 13.8c0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.18-2.45-6.92-7.34-11.22M7.83 14c.37 0 .67.26.74.62.41 2.22 2.28 2.98 3.64 2.87.43-.02.79.32.79.75 0 .4-.32.73-.72.75-2.13.13-4.62-1.09-5.19-4.12-.08-.45.28-.87.74-.87" />
        </svg>
      );
    case 'spa':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M15.49 9.63c-.16-2.42-1.03-4.79-2.64-6.76-.41-.5-1.16-.5-1.57 0-1.65 1.98-2.57 4.35-2.77 6.76 1.28.68 2.46 1.56 3.49 2.63 1.03-1.06 2.21-1.94 3.49-2.63m-6.5 2.65c-.14-.1-.3-.19-.45-.29.15.11.31.19.45.29m6.42-.25c-.13.09-.27.16-.4.26.13-.1.27-.17.4-.26M12 15.45c-1.95-2.97-5.14-5.03-8.83-5.39-.64-.06-1.17.47-1.11 1.11.45 4.8 3.65 8.78 7.98 10.33.63.23 1.29.4 1.97.51.68-.12 1.33-.29 1.97-.51 4.33-1.55 7.53-5.52 7.98-10.33.06-.64-.48-1.17-1.11-1.11-3.71.36-6.9 2.42-8.85 5.39" />
        </svg>
      );
    case 'grass':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M15.64 11.02c.55-1.47 1.43-2.78 2.56-3.83.38-.36.04-1-.46-.85-3.32.98-5.75 4.05-5.74 7.69.95-1.28 2.2-2.31 3.64-3.01m-4.22-2.17c-.6-1.56-1.63-2.91-2.96-3.87-.42-.3-.96.19-.72.65C8.54 7.15 9 8.88 9 10.71c0 .21-.03.41-.04.61.43.24.83.52 1.22.82.21-1.18.65-2.29 1.24-3.29M12 20H3c-.55 0-1-.45-1-1s.45-1 1-1h4.75c-.57-2.19-2.04-4.02-4-5.06-.16-.08-.26-.25-.26-.44 0-.27.22-.49.49-.5H4c4.42 0 8 3.58 8 8m8.26-7.06c-1.96 1.04-3.44 2.87-4 5.06H21c.55 0 1 .45 1 1s-.45 1-1 1h-7c0-.68-.07-1.35-.2-2-.15-.72-.38-1.42-.67-2.07C14.52 13.58 17.07 12 20 12h.02c.27 0 .49.23.49.5.01.19-.1.35-.25.44" />
        </svg>
      );
    case 'yard':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2M8 8.22c0-.86.7-1.56 1.56-1.56.33 0 .64.1.89.28l-.01-.12c0-.86.7-1.56 1.56-1.56s1.56.7 1.56 1.56l-.01.12c.26-.18.56-.28.89-.28.86 0 1.56.7 1.56 1.56 0 .62-.37 1.16-.89 1.4.52.25.89.79.89 1.41 0 .86-.7 1.56-1.56 1.56-.33 0-.64-.11-.89-.28l.01.12c0 .86-.7 1.56-1.56 1.56s-1.56-.7-1.56-1.56l.01-.12c-.26.18-.56.28-.89.28-.86 0-1.56-.7-1.56-1.56 0-.62.37-1.16.89-1.4C8.37 9.38 8 8.84 8 8.22M12 19c-2.83 0-5.21-1.97-5.84-4.61-.18-.74.49-1.4 1.23-1.23C10.03 13.79 12 16.17 12 19c0-2.83 1.97-5.21 4.61-5.84.74-.18 1.4.49 1.23 1.23C17.21 17.03 14.83 19 12 19" />
        <circle cx="12" cy="9.62" r="1.56" />
        </svg>
      );
    case 'pest_control':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M21 14c0-.55-.45-1-1-1h-2.07c-.05-.39-.12-.77-.22-1.14l1.72-.99c.48-.28.64-.89.37-1.37-.28-.48-.89-.64-1.37-.37l-1.51.87c-.28-.48-.62-.91-.99-1.29.04-.23.07-.46.07-.71 0-.8-.24-1.55-.65-2.18l.94-.94c.39-.39.39-1.02 0-1.41a.996.996 0 0 0-1.41 0l-1.02 1.02c-1.68-.89-3.1-.33-3.73 0L9.12 3.46a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41l.94.94C8.24 6.45 8 7.2 8 8c0 .25.03.48.07.72-.37.38-.71.81-.99 1.28l-1.51-.87c-.48-.27-1.09-.11-1.36.37-.28.48-.11 1.09.37 1.37l1.72.99c-.1.37-.17.75-.22 1.14H4c-.55 0-1 .45-1 1s.45 1 1 1h2.07c.05.39.12.77.22 1.14l-1.72.99c-.48.28-.64.89-.37 1.37.28.48.89.64 1.37.37L7.08 18c1.08 1.81 2.88 3 4.92 3s3.84-1.19 4.92-3l1.51.87c.48.28 1.09.11 1.37-.37s.11-1.09-.37-1.37l-1.72-.99c.1-.37.17-.75.22-1.14H20c.55 0 1-.45 1-1m-9 3c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1" />
        </svg>
      );
    case 'article':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m-6 14H8c-.55 0-1-.45-1-1s.45-1 1-1h5c.55 0 1 .45 1 1s-.45 1-1 1m3-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1m0-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1" />
        </svg>
      );
    case 'assignment':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1m1 14H8c-.55 0-1-.45-1-1s.45-1 1-1h5c.55 0 1 .45 1 1s-.45 1-1 1m3-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1m0-4H8c-.55 0-1-.45-1-1s.45-1 1-1h8c.55 0 1 .45 1 1s-.45 1-1 1" />
        </svg>
      );
    case 'compost':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M11.73 21.5c-4.95-.14-9.08-4.27-9.22-9.22C2.35 6.91 6.67 2.5 12 2.5V1.21c0-.45.54-.67.85-.35l2.79 2.79c.2.2.2.51 0 .71l-2.79 2.79c-.31.31-.85.09-.85-.36V5.5c-3.58 0-6.5 2.92-6.5 6.5 0 2.21 1.11 4.17 2.81 5.35.51-.92 1.63-1.62 2.98-1.8-.09-.69-.26-1.42-.49-2.03-.33.28-.75.46-1.22.48-1.14.05-2.08-.99-2.08-2.13v-.86c0-.29-.05-.57-.14-.83-.12-.34.14-.69.5-.66 1.3.09 3.6.52 3.64 2.48 0 .29-.06.56-.17.8-.42-.32-.86-.6-1.33-.8.58.43 1.37 1.37 2 2.6.67-1.62 1.68-3.27 3-4.6-.76.52-1.47 1.12-2.13 1.81-.26-.42-.4-.93-.36-1.47C12.59 9 13.79 8 15.13 8H16c.56 0 .97-.14 1.28-.31.34-.19.76.05.75.44C17.99 9.87 17.56 13 15 13c-.49 0-.94-.14-1.32-.38-.24.64-.59 1.76-.76 2.96 1.26.22 2.28.89 2.77 1.77 1.57-1.09 2.64-2.85 2.79-4.87.02-.26.23-.48.5-.48h1.82c.47 0 .71.24.69.52-.28 5.09-4.58 9.12-9.76 8.98" />
        </svg>
      );
    case 'recycling':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M6.2 7.41c-.23-.14-.31-.45-.17-.68L7.2 4.78l1.03-1.71c.39-.65 1.33-.65 1.72 0l1.48 2.46-1.23 2.06-.72 1.2c-.16.23-.47.31-.71.17zm15.52 5.56-1.34-2.24c-.14-.23-.44-.31-.68-.18l-2.6 1.5c-.24.14-.32.45-.18.69L18.87 16h1.09c.61 0 1.2-.26 1.59-.73.3-.37.45-.82.45-1.27 0-.36-.1-.71-.28-1.03M16 21h1.5c.76 0 1.45-.43 1.79-1.11L20.74 17H16v-.79c0-.45-.54-.67-.85-.35l-2.79 2.79c-.2.2-.2.51 0 .71l2.79 2.79c.31.31.85.09.85-.35zm-6.5-4H5.7l-.84 1.41c-.3.5-.32 1.12-.06 1.65.28.57.87.94 1.52.94H9.5c.28 0 .5-.22.5-.5v-3c0-.28-.22-.5-.5-.5m-3.38-2.65.7.42c.38.23.85-.12.74-.55l-.96-3.84c-.06-.26-.33-.43-.6-.36l-3.83.96c-.43.11-.52.68-.14.91l.66.4-.41.69c-.35.59-.38 1.31-.07 1.92l1.63 3.26zm10.9-9.21-1.3-2.17C15.35 2.37 14.7 2 14 2h-3.53l3.12 5.2-.69.41c-.38.23-.3.81.14.91l3.83.96c.27.07.54-.1.61-.36l.96-3.83c.11-.43-.36-.78-.74-.55z" />
        </svg>
      );
    case 'wb_sunny':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m6.05 4.14-.39-.39c-.39-.39-1.02-.38-1.4 0l-.01.01c-.39.39-.39 1.02 0 1.4l.39.39c.39.39 1.01.39 1.4 0l.01-.01c.39-.38.39-1.02 0-1.4M3.01 10.5H1.99c-.55 0-.99.44-.99.99v.01c0 .55.44.99.99.99H3c.56.01 1-.43 1-.98v-.01c0-.56-.44-1-.99-1m9-9.95H12c-.56 0-1 .44-1 .99v.96c0 .55.44.99.99.99H12c.56.01 1-.43 1-.98v-.97c0-.55-.44-.99-.99-.99m7.74 3.21c-.39-.39-1.02-.39-1.41-.01l-.39.39c-.39.39-.39 1.02 0 1.4l.01.01c.39.39 1.02.39 1.4 0l.39-.39c.39-.39.39-1.01 0-1.4m-1.81 15.1.39.39c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-.39-.39c-.39-.39-1.02-.38-1.4 0-.4.4-.4 1.02-.01 1.41M20 11.49v.01c0 .55.44.99.99.99H22c.55 0 .99-.44.99-.99v-.01c0-.55-.44-.99-.99-.99h-1.01c-.55 0-.99.44-.99.99M12 5.5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6m-.01 16.95H12c.55 0 .99-.44.99-.99v-.96c0-.55-.44-.99-.99-.99h-.01c-.55 0-.99.44-.99.99v.96c0 .55.44.99.99.99m-7.74-3.21c.39.39 1.02.39 1.41 0l.39-.39c.39-.39.38-1.02 0-1.4l-.01-.01a.996.996 0 0 0-1.41 0l-.39.39c-.38.4-.38 1.02.01 1.41" />
        </svg>
      );
    case 'solar_power':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M3.33 16H11v-3H5.6c-.94 0-1.75.65-1.95 1.57zM13 16h7.67l-.32-1.43c-.21-.92-1.02-1.57-1.95-1.57H13zm8.11 2H13v4h6.51c1.28 0 2.23-1.18 1.95-2.43zM4.49 22H11v-4H2.89l-.35 1.57C2.26 20.82 3.21 22 4.49 22M12 8c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1s1-.45 1-1V9c0-.55-.45-1-1-1m6.59.62c.39-.39.39-1.02 0-1.41l-.71-.71a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41l.71.71c.39.39 1.02.39 1.41 0m-11.77 0 .71-.71c.39-.39.39-1.02 0-1.41a.996.996 0 0 0-1.41 0l-.71.7c-.39.39-.39 1.02 0 1.41.39.4 1.02.4 1.41.01M5 2H4c-.55 0-1 .45-1 1s.45 1 1 1h1c.55 0 1-.45 1-1s-.45-1-1-1m15 0h-1c-.55 0-1 .45-1 1s.45 1 1 1h1c.55 0 1-.45 1-1s-.45-1-1-1m-8 5c2.76 0 5-2.24 5-5H7c0 2.76 2.24 5 5 5" />
        </svg>
      );
    case 'ac_unit':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M21 11h-3.17l2.54-2.54c.39-.39.39-1.02 0-1.41s-1.03-.39-1.42 0L15 11h-2V9l3.95-3.95c.39-.39.39-1.03 0-1.42a.996.996 0 0 0-1.41 0L13 6.17V3c0-.55-.45-1-1-1s-1 .45-1 1v3.17L8.46 3.63a.996.996 0 0 0-1.41 0c-.39.39-.39 1.03 0 1.42L11 9v2H9L5.05 7.05c-.39-.39-1.03-.39-1.42 0s-.39 1.02 0 1.41L6.17 11H3c-.55 0-1 .45-1 1s.45 1 1 1h3.17l-2.54 2.54c-.39.39-.39 1.02 0 1.41s1.03.39 1.42 0L9 13h2v2l-3.95 3.95c-.39.39-.39 1.03 0 1.42s1.02.39 1.41 0L11 17.83V21c0 .55.45 1 1 1s1-.45 1-1v-3.17l2.54 2.54c.39.39 1.02.39 1.41 0s.39-1.03 0-1.42L13 15v-2h2l3.95 3.95c.39.39 1.03.39 1.42 0s.39-1.02 0-1.41L17.83 13H21c.55 0 1-.45 1-1s-.45-1-1-1" />
        </svg>
      );
    case 'qr_code':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M9.5 6.5v3h-3v-3zM11 5H5v6h6zm-1.5 9.5v3h-3v-3zM11 13H5v6h6zm6.5-6.5v3h-3v-3zM19 5h-6v6h6zm-6 8h1.5v1.5H13zm1.5 1.5H16V16h-1.5zM16 13h1.5v1.5H16zm-3 3h1.5v1.5H13zm1.5 1.5H16V19h-1.5zM16 16h1.5v1.5H16zm1.5-1.5H19V16h-1.5zm0 3H19V19h-1.5zM21 7c-.55 0-1-.45-1-1V4h-2c-.55 0-1-.45-1-1s.45-1 1-1h3c.55 0 1 .45 1 1v3c0 .55-.45 1-1 1m1 14v-3c0-.55-.45-1-1-1s-1 .45-1 1v2h-2c-.55 0-1 .45-1 1s.45 1 1 1h3c.55 0 1-.45 1-1M3 22h3c.55 0 1-.45 1-1s-.45-1-1-1H4v-2c0-.55-.45-1-1-1s-1 .45-1 1v3c0 .55.45 1 1 1M2 3v3c0 .55.45 1 1 1s1-.45 1-1V4h2c.55 0 1-.45 1-1s-.45-1-1-1H3c-.55 0-1 .45-1 1" />
        </svg>
      );
    case 'qr_code_scanner':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M9.5 6.5v3h-3v-3zM11 5H5v6h6zm-1.5 9.5v3h-3v-3zM11 13H5v6h6zm6.5-6.5v3h-3v-3zM19 5h-6v6h6zm-6 8h1.5v1.5H13zm1.5 1.5H16V16h-1.5zM16 13h1.5v1.5H16zm-3 3h1.5v1.5H13zm1.5 1.5H16V19h-1.5zM16 16h1.5v1.5H16zm1.5-1.5H19V16h-1.5zm0 3H19V19h-1.5zM21 7c-.55 0-1-.45-1-1V4h-2c-.55 0-1-.45-1-1s.45-1 1-1h3c.55 0 1 .45 1 1v3c0 .55-.45 1-1 1m1 14v-3c0-.55-.45-1-1-1s-1 .45-1 1v2h-2c-.55 0-1 .45-1 1s.45 1 1 1h3c.55 0 1-.45 1-1M3 22h3c.55 0 1-.45 1-1s-.45-1-1-1H4v-2c0-.55-.45-1-1-1s-1 .45-1 1v3c0 .55.45 1 1 1M2 3v3c0 .55.45 1 1 1s1-.45 1-1V4h2c.55 0 1-.45 1-1s-.45-1-1-1H3c-.55 0-1 .45-1 1" />
        </svg>
      );
    case 'qr_code_2':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M15 21h-2v-2h2zm-2-7h-2v5h2zm8-2h-2v4h2zm-2-2h-2v2h2zM7 12H5v2h2zm-2-2H3v2h2zm7-5h2V3h-2zm-7.5-.5v3h3v-3zM8 9H4c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1h4c.55 0 1 .45 1 1v4c0 .55-.45 1-1 1m-3.5 7.5v3h3v-3zM8 21H4c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h4c.55 0 1 .45 1 1v4c0 .55-.45 1-1 1m8.5-16.5v3h3v-3zM20 9h-4c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1h4c.55 0 1 .45 1 1v4c0 .55-.45 1-1 1m-1 10v-3h-4v2h2v3h4v-2zm-2-7h-4v2h4zm-4-2H7v2h2v2h2v-2h2zm1-1V7h-2V5h-2v4zM6.75 5.25h-1.5v1.5h1.5zm0 12h-1.5v1.5h1.5zm12-12h-1.5v1.5h1.5z" />
        </svg>
      );
    case 'local_shipping':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19.5 8H17V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2 0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h1c.55 0 1-.45 1-1v-3.33c0-.43-.14-.85-.4-1.2L20.3 8.4c-.19-.25-.49-.4-.8-.4M6 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m13.5-8.5 1.96 2.5H17V9.5zM18 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1" />
        </svg>
      );
    case 'warehouse':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M22 19V8.35c0-.82-.5-1.55-1.26-1.86l-8-3.2c-.48-.19-1.01-.19-1.49 0l-8 3.2C2.5 6.8 2 7.54 2 8.35V19c0 1.1.9 2 2 2h3v-9h10v9h3c1.1 0 2-.9 2-2m-11 0H9v2h2zm2-3h-2v2h2zm2 3h-2v2h2z" />
        </svg>
      );
    case 'inventory_2':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2m-6 12h-4c-.55 0-1-.45-1-1s.45-1 1-1h4c.55 0 1 .45 1 1s-.45 1-1 1m6-7H4V4h16z" />
        </svg>
      );
    case 'inventory':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2m-6 12h-4c-.55 0-1-.45-1-1s.45-1 1-1h4c.55 0 1 .45 1 1s-.45 1-1 1m6-7H4V4h16z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M16.75 13.96c.25.13.41.2.46.3.06.11.04.61-.21 1.18-.2.56-1.24 1.1-1.7 1.12-.46.02-.47.36-2.96-.73-2.49-1.09-3.99-3.75-4.11-3.92-.12-.17-.96-1.38-.92-2.61.05-1.22.69-1.8.95-2.04.24-.26.51-.29.68-.26h.47c.15 0 .36-.06.55.45l.69 1.87c.06.13.1.28.01.44l-.27.41-.39.42c-.12.12-.26.25-.12.5.12.26.62 1.09 1.32 1.78.91.88 1.71 1.17 1.95 1.3.24.14.39.12.54-.04l.81-.94c.19-.25.35-.19.58-.11l1.67.88M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-1.97 0-3.8-.57-5.35-1.55L2 22l1.55-4.65A9.969 9.969 0 0 1 2 12 10 10 0 0 1 12 2m0 2a8 8 0 0 0-8 8c0 1.72.54 3.31 1.46 4.61L4.5 19.5l2.89-.96A7.95 7.95 0 0 0 12 20a8 8 0 0 0 8-8 8 8 0 0 0-8-8z" />
        </svg>
      );
    case 'shield':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m11.3 2.26-6 2.25C4.52 4.81 4 5.55 4 6.39v4.7c0 4.83 3.13 9.37 7.43 10.75.37.12.77.12 1.14 0 4.3-1.38 7.43-5.91 7.43-10.75v-4.7c0-.83-.52-1.58-1.3-1.87l-6-2.25c-.45-.18-.95-.18-1.4-.01" />
        </svg>
      );
    case 'speed':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M19.46 10a1 1 0 0 0-.07 1 7.55 7.55 0 0 1 .52 1.81 8 8 0 0 1-.69 4.73 1 1 0 0 1-.89.53H5.68a1 1 0 0 1-.89-.54A8 8 0 0 1 13 6.06a7.69 7.69 0 0 1 2.11.56 1 1 0 0 0 1-.07 1 1 0 0 0-.17-1.76A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0 .55-8.89 1 1 0 0 0-1.75-.11" />
        <path d="M10.59 12.59a2 2 0 0 0 2.83 2.83l5.66-8.49z" />
        </svg>
      );
    case 'show_chart':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="m4.2 17.78 5.3-5.3 3.25 3.25c.41.41 1.07.39 1.45-.04l7.17-8.07c.35-.39.33-.99-.04-1.37-.4-.4-1.07-.39-1.45.04l-6.39 7.18-3.29-3.29a.996.996 0 0 0-1.41 0l-6.09 6.1c-.39.39-.39 1.02 0 1.41l.09.09c.39.39 1.03.39 1.41 0" />
        </svg>
      );
    case 'support_agent':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M21 12.22C21 6.73 16.74 3 12 3c-4.69 0-9 3.65-9 9.28-.6.34-1 .98-1 1.72v2c0 1.1.9 2 2 2 .55 0 1-.45 1-1v-4.81c0-3.83 2.95-7.18 6.78-7.29 3.96-.12 7.22 3.06 7.22 7V19h-7c-.55 0-1 .45-1 1s.45 1 1 1h7c1.1 0 2-.9 2-2v-1.22c.59-.31 1-.92 1-1.64v-2.3c0-.7-.41-1.31-1-1.62" />
        <path d="M18 11.03C17.52 8.18 15.04 6 12.05 6c-3.03 0-6.29 2.51-6.03 6.45 2.47-1.01 4.33-3.21 4.86-5.89 1.31 2.63 4 4.44 7.12 4.47" />
        <circle cx="9" cy="13" r="1" />
        <circle cx="15" cy="13" r="1" />
        </svg>
      );
    case 'info':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 15c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1m1-8h-2V7h2z" />
        </svg>
      );
    case 'filter_list':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M11 18h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1M3 7c0 .55.45 1 1 1h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1m4 6h10c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1" />
        </svg>
      );
    case 'search':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M15.5 14h-.79l-.28-.27c1.2-1.4 1.82-3.31 1.48-5.34-.47-2.78-2.79-5-5.59-5.34-4.23-.52-7.79 3.04-7.27 7.27.34 2.8 2.56 5.12 5.34 5.59 2.03.34 3.94-.28 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0s.41-1.08 0-1.49zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14" />
        </svg>
      );
    case 'sync':
    case 'refresh':
    case 'autorenew':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
        </svg>
      );
    case 'check':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
        </svg>
      );
    case 'arrowright':
    case 'arrow_right':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
        </svg>
      );
    // ─── ICÔNES ADAPTÉES TERROIR & AGRICULTURE DU WALO ───
    case 'mic':
    case 'vocal':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
        </svg>
      );
    case 'chat':
    case 'message':
    case 'discussions':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
        </svg>
      );
    case 'map':
    case 'carte':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z" />
        </svg>
      );
    case 'photo_camera':
    case 'camera':
    case 'photo':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 12c1.65 0 3 1.35 3 3s-1.35 3-3 3-3-1.35-3-3 1.35-3 3-3m0-2c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm7.84-3H16.8l-.88-1H8.08l-.88 1H4.16C3.52 7 3 7.52 3 8.16v11.68C3 20.48 3.52 21 4.16 21h15.68c.64 0 1.16-.52 1.16-1.16V8.16C21 7.52 20.48 7 19.84 7z" />
        </svg>
      );
    case 'wheat':
    case 'recolte':
    case 'riz':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M8.5 4a2.5 2.5 0 0 1 2.5 2.5c0 .35-.07.68-.2.98l.7.7c.3-.13.63-.2.98-.2a2.5 2.5 0 0 1 2.5 2.5c0 .35-.07.68-.2.98l.7.7c.3-.13.63-.2.98-.2a2.5 2.5 0 0 1 2.5 2.5c0 1.38-1.12 2.5-2.5 2.5-.35 0-.68-.07-.98-.2l-.72.72v4.62h-2v-4.62l-.72-.72c-.13.3-.2.63-.2.98a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1-2.5-2.5c0-.35.07-.68.2-.98l-.7-.7c-.3.13-.63.2-.98.2A2.5 2.5 0 0 1 3 11.5c0-.35.07-.68.2-.98l-.7-.7c-.3.13-.63.2-.98.2A2.5 2.5 0 0 1 1 7.5 2.5 2.5 0 0 1 3.5 5c.35 0 .68.07.98.2l.72-.72c.13-.3.2-.63.2-.98A2.5 2.5 0 0 1 8.5 4zm4 4.5l-1.5 1.5 1.5 1.5 1.5-1.5-1.5-1.5zm-5 5l-1.5 1.5 1.5 1.5 1.5-1.5-1.5-1.5z" />
        </svg>
      );
    case 'onion':
    case 'oignon':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 2c.55 0 1 .45 1 1v1.17C16.89 4.8 20 8.04 20 12c0 4.41-3.59 8-8 8s-8-3.59-8-8c0-3.96 3.11-7.2 7-7.83V3c0-.55.45-1 1-1zm0 4.1C8.69 6.1 6 8.79 6 12.1s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 2.5c1.93 0 3.5 1.57 3.5 3.5S13.93 15.6 12 15.6s-3.5-1.57-3.5-3.5 1.57-3.5 3.5-3.5zm0 1.5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      );
    case 'tomato':
    case 'tomate':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 2.5c.4 0 .7.3.7.7v1.1c2.1-.3 4 .3 5.3 1.6 1.3 1.3 2 3.2 2 5.6 0 5.8-3.6 9-8 9s-8-3.2-8-9c0-2.4.7-4.3 2-5.6 1.3-1.3 3.2-1.9 5.3-1.6V3.2c0-.4.3-.7.7-.7zm-1.5 3.8c-1.3.3-2.4 1-3.2 2-1 1.2-1.3 2.7-1.3 4.2 0 4.6 2.7 7 6 7s6-2.4 6-7c0-1.5-.3-3-1.3-4.2-.8-1-1.9-1.7-3.2-2l-1.5 1.5-1.5-1.5z" />
        </svg>
      );
    case 'sack':
    case 'sac':
    case 'sac_jute':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M16 4h-2.1c-.2-1.1-1.2-2-2.4-2s-2.2.9-2.4 2H7c-1.1 0-2 .9-2 2v1.5c0 .8.5 1.5 1.2 1.8L5 20c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2l-1.2-8.7c.7-.3 1.2-1 1.2-1.8V6c0-1.1-.9-2-2-2zm-4.5-1c.6 0 1 .4 1 1h-2c0-.6.4-1 1-1zm3.5 17H9l1-8h4l1 8zm-8-9V6h10v2H7z" />
        </svg>
      );
    case 'scale':
    case 'pesee':
    case 'balance':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 2c-.55 0-1 .45-1 1v1.07C6.61 4.54 3 8.35 3 13c0 2.21.89 4.21 2.34 5.66l-1.41 1.41c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.41-1.41C8.21 21.11 10.21 22 12 22s3.79-.89 5.25-1.93l1.41 1.41c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41l-1.41-1.41C20.11 17.21 21 15.21 21 13c0-4.65-3.61-8.46-8-8.93V3c0-.55-.45-1-1-1zm0 4c3.87 0 7 3.13 7 7s-3.13 7-7 7-7-3.13-7-7 3.13-7 7-7zm-1 3v4.59l3.29 1.95c.47.28.62.89.34 1.36-.28.47-.89.62-1.36.34l-3.77-2.25c-.31-.18-.5-.52-.5-.88V9c0-.55.45-1 1-1s1 .45 1 1z" />
        </svg>
      );
    case 'truck':
    case 'transport':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-2 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
        </svg>
      );
    case 'offline':
    case 'wifi_off':
    case 'cloud_off':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M23.64 7c-.45-.34-4.93-3.66-11.64-3.66-1.54 0-3.01.18-4.38.51L18.15 14.4c.05-.04.1-.08.15-.12L23.64 7zM3.41 1.86L2 3.27l2.87 2.87C2.46 7.21.36 8.78.36 8.78L12 23.26l4.29-5.32 4.44 4.44 1.41-1.41L3.41 1.86zM6.54 7.54l6.09 6.09-3.2 3.97L4.69 9.88c.55-.72 1.19-1.55 1.85-2.34z" />
        </svg>
      );
    case 'online':
    case 'wifi':
    case 'cloud_done':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M12 4C7.31 4 3.07 5.9 0 8.98L12 24 24 8.98A16.88 16.88 0 0 0 12 4zm0 6c3.08 0 5.93 1.12 8.16 3L12 21.5 3.84 13A12.72 12.72 0 0 1 12 10z" />
        </svg>
      );
    case 'pending':
    case 'hourglass':
    case 'sync_pending':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zM12 11.5l-4-4V4h8v3.5l-4 4z" />
        </svg>
      );
    case 'upload':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z" />
        </svg>
      );
    case 'pause':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
        </svg>
      );
    case 'play_arrow':
    case 'play':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M8 5v14l11-7z" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" />
        </svg>
      );
    case 'favorite':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'favorite_border':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
        </svg>
      );
    case 'my_location':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
        </svg>
      );
    case 'directions':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M21.71 11.29l-9-9a.996.996 0 0 0-1.41 0l-9 9a.996.996 0 0 0 0 1.41l9 9c.39.39 1.02.39 1.41 0l9-9a.996.996 0 0 0 0-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z" />
        </svg>
      );
    case 'done_all':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z" />
        </svg>
      );
    case 'more_vert':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      );
    case 'attach_file':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z" />
        </svg>
      );
    case 'lock':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
        </svg>
      );
    case 'download':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
        </svg>
      );
    case 'auto_awesome':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
        </svg>
      );
    case 'volume_up':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
      );
    case 'volume_off':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
        </svg>
      );
    case 'notifications':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
        </svg>
      );
    case 'add_a_photo':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M3 4V1h2v3h3v2H5v3H3V6H0V4h3zm3 6V7h3V4h7l1.83 2H21c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V10h3zm7 9c3.31 0 6-2.69 6-6s-2.69-6-6-6-6 2.69-6 6 2.69 6 6 6zm-3.2-6c0 1.77 1.43 3.2 3.2 3.2s3.2-1.43 3.2-3.2-1.43-3.2-3.2-3.2-3.2 1.43-3.2 3.2z" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z" />
        </svg>
      );
    case 'text_fields':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M2.5 4v3h5v12h3V7h5V4h-13zm19 5h-9v3h3v7h3v-7h3V9z" />
        </svg>
      );
    case 'schedule':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
        </svg>
      );
    case 'more_horiz':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      );
    case 'stop':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M6 6h12v12H6z" />
        </svg>
      );
    case 'savings':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
          <path d="M15 10c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1zM8 9h5V7H8v2zm14-.5v5.99l-2.54.85L18 20h-5v-2h-2v2H6c0 0-1.99-6.99-2-7-1.1 0-2-.9-2-2s.9-2 2-2c.1 0 .5.01.5.03C4.84 6.34 7.28 4 10.5 4c.6 0 1.18.1 1.72.25L14 3h2v2.26c.72.37 1.34.9 1.83 1.5l2.17.04V8.5z" />
        </svg>
      );
    case 'trending_down':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z" />
        </svg>
      );
    case 'navigation':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M21 3L3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z" />
        </svg>
      );
    case 'public':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </svg>
      );
    case 'error':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
        </svg>
      );
    case 'set_meal':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path fillRule="evenodd" d="M1.5 12c2.6-4 6.6-6 10.6-6 3.4 0 6 1.7 7.4 3.6L22.5 7v10l-3-2.6C18.1 16.3 15.5 18 12.1 18c-4 0-8-2-10.6-6zm6.5-1.3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" />
        </svg>
      );
    case 'sailing':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`} style={style} aria-hidden="true">
          <path d="M11 2v12H4.5L11 2zm2 3.5 6 8.5h-6V5.5zM2.5 16h19l-2.3 4.2c-.2.5-.7.8-1.2.8H6c-.5 0-1-.3-1.2-.8L2.5 16z" />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`inline-block w-[1.25em] h-[1.25em] shrink-0 align-middle transition-transform ${className}`}
          style={style}
          aria-hidden="true"
        >
        <path d="M15.49 9.63c-.16-2.42-1.03-4.79-2.64-6.76-.41-.5-1.16-.5-1.57 0-1.65 1.98-2.57 4.35-2.77 6.76 1.28.68 2.46 1.56 3.49 2.63 1.03-1.06 2.21-1.94 3.49-2.63m-6.5 2.65c-.14-.1-.3-.19-.45-.29.15.11.31.19.45.29m6.42-.25c-.13.09-.27.16-.4.26.13-.1.27-.17.4-.26M12 15.45c-1.95-2.97-5.14-5.03-8.83-5.39-.64-.06-1.17.47-1.11 1.11.45 4.8 3.65 8.78 7.98 10.33.63.23 1.29.4 1.97.51.68-.12 1.33-.29 1.97-.51 4.33-1.55 7.53-5.52 7.98-10.33.06-.64-.48-1.17-1.11-1.11-3.71.36-6.9 2.42-8.85 5.39" />
        </svg>
      );
  }
};

export default Icon;
