import { neon } from '@neondatabase/serverless';

/**
 * Client de base de données E-Ndougou.
 * Utilise Neon si DATABASE_URL / NEON_DATABASE_URL / POSTGRES_URL est défini,
 * sinon renvoie un tableau vide pour activer les fallbacks locaux.
 */
export async function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<T[]> {
  const url = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return [];
  const query = neon(url);
  const rows = await query(strings, ...values);
  return rows as T[];
}
