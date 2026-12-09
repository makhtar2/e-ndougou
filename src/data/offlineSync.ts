export interface OfflineQueueItem {
  id: string;
  type: 'NEW_ANNONCE' | 'NEW_MESSAGE' | 'ENROLL_SELLER';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any;
  createdAt: string;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
}

const OFFLINE_QUEUE_KEY = 'walo_offline_queue_v1';

export function isNetworkOnline(): boolean {
  if (typeof window === 'undefined') return true;
  return typeof navigator.onLine === 'boolean' ? navigator.onLine : true;
}

export function getOfflineQueue(): OfflineQueueItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveOfflineQueue(items: OfflineQueueItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Erreur sauvegarde offline queue:', err);
  }
}

export function addToOfflineQueue(
  type: OfflineQueueItem['type'],
  payload: object
): OfflineQueueItem {
  const items = getOfflineQueue();
  const newItem: OfflineQueueItem = {
    id: `offline-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
  };

  const updated = [...items, newItem];
  saveOfflineQueue(updated);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('walo-offline-queue-changed', {
        detail: { count: updated.filter((i) => i.status === 'PENDING').length },
      })
    );
  }

  return newItem;
}

/**
 * Synchronise les éléments en attente dès que la connexion est rétablie
 */
export async function syncOfflineQueue(): Promise<{ syncedCount: number }> {
  if (typeof window === 'undefined') return { syncedCount: 0 };
  const items = getOfflineQueue();
  const pending = items.filter((i) => i.status === 'PENDING');

  if (pending.length === 0) return { syncedCount: 0 };

  let syncedCount = 0;

  for (const item of pending) {
    try {
      if (item.type === 'NEW_ANNONCE') {
        // Enregistrer l'annonce dans la liste principale
        const storedCustom = localStorage.getItem('walo_annonces_custom');
        const list = storedCustom ? JSON.parse(storedCustom) : [];
        // Mettre à jour le statut en ligne
        const annonce = { ...item.payload, isOfflineSynced: true, datePublication: "À l'instant" } as { id?: unknown };
        const exists = list.some((a: { id?: unknown }) => a.id === annonce.id);
        if (!exists) {
          list.unshift(annonce);
          localStorage.setItem('walo_annonces_custom', JSON.stringify(list));
        }
        item.status = 'SYNCED';
        syncedCount++;
      } else if (item.type === 'NEW_MESSAGE') {
        // Le message est affiché localement en attente, on valide son statut à delivered
        if (item.payload && item.payload.convId && item.payload.msg) {
          const convId = item.payload.convId;
          const msgId = item.payload.msg.id;
          const storedKey = `walo_chat_msgs_${convId}`;
          const raw = localStorage.getItem(storedKey);
          if (raw) {
            try {
              const msgs = JSON.parse(raw);
              const updated = msgs.map((m: { id: string; status?: string }) =>
                m.id === msgId ? { ...m, status: 'delivered' } : m
              );
              localStorage.setItem(storedKey, JSON.stringify(updated));
            } catch (e) {
              console.error('Erreur mise à jour message offline:', e);
            }
          }
        }
        item.status = 'SYNCED';
        syncedCount++;
      } else if (item.type === 'ENROLL_SELLER') {
        const storedVendeurs = localStorage.getItem('walo_vendeurs_inscrits');
        const list = storedVendeurs ? JSON.parse(storedVendeurs) : [];
        list.unshift({ ...item.payload, isSynced: true });
        localStorage.setItem('walo_vendeurs_inscrits', JSON.stringify(list));
        item.status = 'SYNCED';
        syncedCount++;
      }
    } catch (err) {
      console.error('Erreur synchronisation élément hors-ligne:', item, err);
      item.status = 'FAILED';
    }
  }

  // Conserver uniquement les 20 derniers éléments synchronisés pour historique
  const remaining = items.filter((i) => i.status === 'PENDING');
  saveOfflineQueue(remaining);

  window.dispatchEvent(new Event('walo-annonce-added'));
  window.dispatchEvent(
    new CustomEvent('walo-offline-synced', {
      detail: { count: syncedCount },
    })
  );

  return { syncedCount };
}
