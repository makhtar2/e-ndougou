/* eslint-disable @typescript-eslint/no-require-imports */
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.POSTGRES_URL;

const pool = new Pool({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false }
});

const convId = (x, y) => [x, y].sort().join('__');

const msgs = [
  { id: 'msg-1', de: 'a-fall', a: 'c-mame-diarra', texte: 'Bonjour Mame Diarra, j\'ai vu vos tomates fraîches sur le marché. Sont-elles encore disponibles ?' },
  { id: 'msg-2', de: 'c-mame-diarra', a: 'a-fall', texte: 'Bonjour Cheikh ! Oui, il me reste 200kg prêts à être expédiés ce matin.' },
  { id: 'msg-3', de: 'a-fall', a: 'c-mame-diarra', texte: 'Excellent, je passe la commande via la plateforme.' },
  { id: 'msg-4', de: 'a-djoloff', a: 'c-keur-ndar', texte: 'Salut Pape, tu pourras me garder 50kg de mangues pour le restaurant ?' },
  { id: 'msg-5', de: 'c-keur-ndar', a: 'a-djoloff', texte: 'Salut Marième. Oui, c\'est mis de côté. Tu passes quand ?' }
];

async function seed() {
  try {
    await pool.query(`create table if not exists walo_messages (
      id text primary key, conv_id text not null, de text not null, a text not null, texte text not null,
      lot jsonb, created_at timestamptz not null default now(), lu_a timestamptz)`);
      
    for (const m of msgs) {
      await pool.query(
        `insert into walo_messages (id, conv_id, de, a, texte) values ($1, $2, $3, $4, $5) on conflict (id) do nothing`,
        [m.id, convId(m.de, m.a), m.de, m.a, m.texte]
      );
    }
    console.log('Messages seed OK!');
  } catch(e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
seed();
