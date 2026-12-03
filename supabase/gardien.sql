-- Data Detective : « Le registre du gardien » (à exécuter une fois dans Supabase → SQL Editor).
-- Les messages restent dans public.signatures (table existante, voir docs/BACKEND.md).
-- Cette table garde les décisions des visiteurs sur les doublons du compteur du ciel.

create table if not exists public.gardien_decisions (
  id bigint generated always as identity primary key,
  -- identifiant créé dans le navigateur : un renvoi de la même décision est ignoré
  decision_id uuid not null unique,
  result text not null default 'sky-counter' check (result = 'sky-counter'),
  kind text not null check (kind in ('same_id', 'same_text', 'meme_id', 'meme_texte')),
  -- texte (et non uuid) : les messages de la démonstration et les anciens mots ont d'autres formats
  message_id text not null check (char_length(message_id) <= 80),
  duplicate_of text check (char_length(duplicate_of) <= 80),
  before_count int not null check (before_count >= 0),
  after_count int not null check (after_count >= 0),
  choice text not null check (choice in ('accepted', 'to_check')),
  reason text not null check (char_length(btrim(reason)) between 3 and 200),
  decided_at timestamptz not null default now(),
  demo boolean not null default false
);

alter table public.gardien_decisions enable row level security;

-- Tout le monde lit et ajoute ; personne ne modifie ni ne supprime depuis le navigateur
drop policy if exists "lecture des décisions" on public.gardien_decisions;
create policy "lecture des décisions" on public.gardien_decisions
  for select using (true);

drop policy if exists "ajout des décisions" on public.gardien_decisions;
create policy "ajout des décisions" on public.gardien_decisions
  for insert with check (true);

-- Le conservateur peut supprimer une décision abusive
drop policy if exists "modération des décisions" on public.gardien_decisions;
create policy "modération des décisions" on public.gardien_decisions
  for delete using (public.est_admin());
