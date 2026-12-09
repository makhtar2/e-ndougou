-- ═══════════════════════════════════════════════════════════
-- BishriAgro Services — Schéma Neon (Postgres)
-- Exécuté une fois lors de la mise en place de la base.
-- ═══════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Produits (boutique) ──
create table if not exists produits (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  categorie text not null default 'Semences',
  prix integer not null default 0,
  unite text not null default '',
  description text not null default '',
  image text not null default '/produits/semences.svg',
  disponible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── Réalisations (galerie terrain) ──
create table if not exists realisations (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  culture text not null default '',
  surface text not null default '',
  technique text not null default '',
  resultats text not null default '',
  description text not null default '',
  image text not null default '/realisations/piment.svg',
  icon text not null default 'grass',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── Articles (blog) ──
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titre text not null,
  categorie text not null default 'Fiche technique',
  icon text not null default 'grass',
  resume text not null default '',
  -- Tableau de sections : [{ "heading": "...", "paragraphs": ["..."], "list": ["..."] }]
  contenu jsonb not null default '[]'::jsonb,
  date date not null default current_date,
  publie boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Comptes admin (espace /admin) ──
-- Remplace Supabase Auth : un compte = un email + un mot de passe
-- haché (scrypt, voir src/lib/auth.ts), vérifié côté serveur uniquement.
create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists produits_position_idx on produits (position);
create index if not exists realisations_position_idx on realisations (position);
create index if not exists articles_date_idx on articles (date desc);
