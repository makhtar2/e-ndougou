/** Réglages de confort, gardés sur l'appareil : texte plus grand pour lire sans lunettes. */
const CLE = 'walo_grand_texte';

export const texteGrand = (): boolean => {
  try {
    return localStorage.getItem(CLE) === '1';
  } catch {
    return false;
  }
};

export function appliquerTexte(grand = texteGrand()) {
  document.documentElement.dataset.texte = grand ? 'grand' : 'normal';
}

export function basculerTexte(): boolean {
  const grand = !texteGrand();
  try {
    localStorage.setItem(CLE, grand ? '1' : '0');
  } catch {
    /* stockage indisponible : le réglage vaut pour cette visite */
  }
  appliquerTexte(grand);
  return grand;
}
