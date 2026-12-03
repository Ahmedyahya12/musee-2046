-- Khaïma 2046 : protections du livre d'or et du registre du gardien, CÔTÉ BASE.
-- À exécuter une fois dans Supabase → SQL Editor (après supabase/gardien.sql). Ré-exécutable sans risque.
--
-- Pourquoi ici : le navigateur filtre déjà (src/lib/bienveillance.ts), mais n'importe qui peut appeler
-- l'API REST avec la clé publique « anon ». Seule la base peut vraiment refuser un mot.
-- Ce fichier AJOUTE des déclencheurs (noms khaima_*) : il ne remplace pas l'anti-spam existant.
--
-- Ce qui est refusé (messages en français, affichés tels quels dans le livre) :
--   1. mots grossiers / insultes / injures racistes (table public.mots_interdits, modifiable),
--      même déguisés : accents, majuscules, chiffres (m3rd3), lettres répétées, lettres séparées ;
--   2. liens, adresses e-mail, numéros de téléphone ;
--   3. caractère répété 6 fois ou plus ;
--   4. trop d'envois : 1 mot toutes les 30 s et 5 mots par 10 min par appareil (adresse IP hachée),
--      le même mot deux fois en 10 min, et plus de 60 mots par minute pour tout le site.
-- Et la base impose : date d'écriture = now(), mot visible, champs du jeu bornés, caractères invisibles retirés.

create extension if not exists pgcrypto with schema extensions;

-- ─── Mots interdits (le conservateur peut en ajouter dans le Table Editor) ─────────────────────────
create table if not exists public.mots_interdits (mot text primary key);
alter table public.mots_interdits enable row level security;
drop policy if exists "le conservateur gère les mots interdits" on public.mots_interdits;
create policy "le conservateur gère les mots interdits" on public.mots_interdits
  for all using (public.est_admin()) with check (public.est_admin());

-- Même liste que le navigateur (forme sans accents ; préfixe arabe « ال » retiré à la comparaison)
insert into public.mots_interdits (mot) values
  ('con'), ('conne'), ('connard'), ('connasse'), ('merde'), ('putain'), ('pute'), ('salope'), ('salaud'),
  ('encule'), ('enculer'), ('batard'), ('bordel'), ('nique'), ('niquer'), ('ntm'), ('fdp'), ('tg'),
  ('foutre'), ('chier'), ('abruti'), ('debile'), ('pd'), ('pede'), ('tapette'), ('negre'), ('bougnoule'),
  ('youpin'), ('bicot'), ('raton'), ('nazi'),
  ('fuck'), ('fucking'), ('fucker'), ('motherfucker'), ('shit'), ('bitch'), ('asshole'), ('bastard'),
  ('cunt'), ('dick'), ('whore'), ('slut'), ('nigger'), ('nigga'), ('faggot'), ('retard'),
  ('كس'), ('زب'), ('نيك'), ('منيوك'), ('قحبة'), ('قحبه'), ('شرموط'), ('شرموطة'), ('شرموطه'),
  ('عاهرة'), ('عاهره'), ('خول'), ('متناك'), ('لوطي')
on conflict do nothing;

-- ─── Journal des envois (pour les limites) : jamais lisible depuis le navigateur ─────────────────────
-- Aucune adresse IP n'est stockée : seulement une empreinte SHA-256 salée (sel secret ci-dessous).
create table if not exists public.journal_envois (
  id bigint generated always as identity primary key,
  empreinte text not null,
  cible text not null,
  empreinte_texte text,
  cree_a timestamptz not null default now()
);
create index if not exists journal_envois_recherche on public.journal_envois (cible, empreinte, cree_a);
create index if not exists journal_envois_date on public.journal_envois (cree_a);
alter table public.journal_envois enable row level security; -- aucune règle : personne ne lit ni n'écrit

create table if not exists public.khaima_secret (
  id int primary key default 1 check (id = 1),
  sel text not null default encode(extensions.gen_random_bytes(16), 'hex')
);
insert into public.khaima_secret (id) values (1) on conflict do nothing;
alter table public.khaima_secret enable row level security; -- aucune règle : inaccessible

-- ─── Outils ───────────────────────────────────────────────────────────────────────────────────────
-- Retire les caractères invisibles / de sens d'écriture et les espaces en trop
create or replace function public.khaima_nettoyer(t text) returns text
language sql immutable as $$
  select btrim(regexp_replace(
    regexp_replace(coalesce(t, ''), '[​-‏‪-‮⁠-⁩﻿ـ]', '', 'g'),
    '\s+', ' ', 'g'));
$$;

-- Minuscules, sans accents français, sans signes diacritiques arabes, chiffres « leet » remplacés
create or replace function public.khaima_normaliser(t text) returns text
language sql immutable as $$
  select translate(
    regexp_replace(lower(public.khaima_nettoyer(t)), '[ً-ٰٟ]', '', 'g'),
    'àâäáãåçéèêëíìîïñóòôöõúùûüýÿ0134579@$',
    'aaaaaaceeeeiiiinooooouuuuyyoieastgas');
$$;

-- true si le texte contient un mot interdit (mot entier, formes déguisées comprises).
-- Mot composé avec trait d'union : recollé (c-o-n → con) ; ses parties de plus de 3 lettres sont aussi
-- vérifiées (fils-de-pute), mais pas une partie très courte (« con-cours » passe, « sale con » non).
create or replace function public.khaima_contient_mot_interdit(t text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  morceaux text[];
  candidats text[] := '{}';
  simples text[] := '{}';
  formes text[] := '{}';
  m text;
  p text;
  parties text[];
  suite text := '';
begin
  morceaux := regexp_split_to_array(public.khaima_normaliser(t), '[^[:alnum:]\u0600-\u06FF-]+');
  foreach m in array morceaux loop
    parties := array_remove(string_to_array(m, '-'), '');
    if coalesce(array_length(parties, 1), 0) = 0 then continue; end if;
    if array_length(parties, 1) > 1 then
      candidats := candidats || array_to_string(parties, '');
      simples := simples || array_to_string(parties, '');
      foreach p in array parties loop
        if char_length(p) > 3 then candidats := candidats || p; end if;
      end loop;
    else
      candidats := candidats || parties[1];
      simples := simples || parties[1];
    end if;
  end loop;
  -- lettres isolées : m.e.r.d.e → merde
  foreach m in array simples || array['']::text[] loop
    if char_length(m) = 1 then suite := suite || m; continue; end if;
    if char_length(suite) >= 2 then candidats := candidats || suite; end if;
    suite := '';
  end loop;
  foreach m in array candidats loop
    formes := formes || m
      || regexp_replace(m, '(.)\1{2,}', '\1', 'g')
      || regexp_replace(m, '(.)\1{2,}', '\1\1', 'g');
    if m like 'ال%' and char_length(m) > 3 then formes := formes || substr(m, 3); end if;
  end loop;
  return exists (select 1 from public.mots_interdits where mot = any(formes));
end;
$$;

-- Message d'erreur si le texte public est refusé, null sinon
create or replace function public.khaima_refus_texte(t text) returns text
language plpgsql stable security definer set search_path = public as $$
declare
  signes text := regexp_replace(coalesce(t, ''), '\s', '', 'g');
  lettres int := char_length(regexp_replace(signes, '[^[:alpha:]؀-ۿ]', '', 'g'));
begin
  if coalesce(t, '') = '' then return null; end if;
  if public.khaima_contient_mot_interdit(t) then
    return 'Merci de rester bienveillant : ce livre est lu par tous les visiteurs.';
  end if;
  if t ~* '(https?://|www\.|[[:alnum:]-]+\.(com|net|org|fr|mr|io|ly|xyz|info|me|co|tk|ru|app|site|online|link|gg|be|ma|sn)([^[:alnum:]]|$))'
     or t ~ '[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+'
     or t ~ '(\+?[0-9][ .\-/]?){8,}' then
    return 'Pas de lien, d''adresse e-mail ni de numéro de téléphone : ce livre est lu par tous les visiteurs.';
  end if;
  if t ~ '(.)\1{5,}' then return 'Évitez de répéter le même caractère.'; end if;
  if char_length(signes) >= 5 and lettres * 2 < char_length(signes) then
    return 'Écrivez une vraie idée, avec des mots.';
  end if;
  return null;
end;
$$;

-- Empreinte de l'appareil : adresse IP (en-tête transmis par Supabase) hachée avec le sel secret.
-- null hors API (SQL Editor, tâches internes) : pas de limite par appareil dans ce cas.
create or replace function public.khaima_empreinte() returns text
language plpgsql stable security definer set search_path = public as $$
declare
  entetes json := nullif(current_setting('request.headers', true), '')::json;
  ip text := btrim(split_part(coalesce(entetes ->> 'x-forwarded-for', entetes ->> 'x-real-ip', ''), ',', 1));
begin
  if ip = '' then return null; end if;
  return encode(extensions.digest(ip || (select sel from public.khaima_secret where id = 1), 'sha256'), 'hex');
end;
$$;

-- Limites d'envoi ; lève une erreur en français si l'une est dépassée, sinon note l'envoi
create or replace function public.khaima_limiter(
  p_cible text, p_texte text, p_pause interval, p_max int, p_fenetre interval, p_max_site int
) returns void
language plpgsql volatile security definer set search_path = public as $$
declare
  e text := public.khaima_empreinte();
  et text := encode(extensions.digest(public.khaima_normaliser(p_texte), 'sha256'), 'hex');
begin
  -- ménage : rien n'est gardé plus d'un jour
  delete from public.journal_envois where cree_a < now() - interval '1 day';
  if (select count(*) from public.journal_envois where cible = p_cible and cree_a > now() - interval '1 minute') >= p_max_site then
    raise exception 'Le livre reçoit beaucoup de mots en ce moment : réessayez dans une minute.' using errcode = 'P0001';
  end if;
  if e is not null and not public.est_admin() then
    if exists (select 1 from public.journal_envois
               where cible = p_cible and empreinte = e and cree_a > now() - p_pause) then
      raise exception 'Patientez quelques secondes avant d''écrire un autre mot.' using errcode = 'P0001';
    end if;
    if exists (select 1 from public.journal_envois
               where cible = p_cible and empreinte = e and empreinte_texte = et and cree_a > now() - interval '10 minutes') then
      raise exception 'Ce mot est déjà dans le livre.' using errcode = 'P0001';
    end if;
    if (select count(*) from public.journal_envois
        where cible = p_cible and empreinte = e and cree_a > now() - p_fenetre) >= p_max then
      raise exception 'Trop de mots envoyés depuis cet appareil : revenez dans quelques minutes.' using errcode = 'P0001';
    end if;
  end if;
  insert into public.journal_envois (empreinte, cible, empreinte_texte) values (coalesce(e, 'interne'), p_cible, et);
end;
$$;

-- ─── Livre d'or : public.signatures ───────────────────────────────────────────────────────────────
create or replace function public.khaima_garde_signature() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  refus text;
begin
  new.texte := public.khaima_nettoyer(new.texte);
  new.prenom := nullif(public.khaima_nettoyer(new.prenom), '');
  if char_length(new.texte) not between 5 and 120 then
    raise exception 'Votre mot doit faire entre 5 et 120 caractères.' using errcode = 'P0001';
  end if;
  if char_length(coalesce(new.prenom, '')) > 30 then
    raise exception 'Le prénom doit faire 30 caractères au plus.' using errcode = 'P0001';
  end if;
  refus := coalesce(public.khaima_refus_texte(new.texte), public.khaima_refus_texte(new.prenom));
  if refus is not null then raise exception '%', refus using errcode = 'P0001'; end if;

  -- Ce que le navigateur ne peut pas imposer
  new.created_at := now();
  new.visible := true;
  if new.guide is not null and new.guide not in ('mariem', 'cheikh', 'nour') then new.guide := null; end if;
  if new.billet is not null and new.billet !~ '^2046-[A-Z0-9]{4}$' then new.billet := null; end if;
  new.score := least(greatest(coalesce(new.score, 0), 0), 100000);
  new.rang := left(public.khaima_nettoyer(new.rang), 40);

  perform public.khaima_limiter('signatures', new.texte, interval '30 seconds', 5, interval '10 minutes', 60);
  return new;
end;
$$;

drop trigger if exists khaima_garde_signature on public.signatures;
create trigger khaima_garde_signature before insert on public.signatures
  for each row execute function public.khaima_garde_signature();

-- ─── Registre du gardien : public.gardien_decisions (voir supabase/gardien.sql) ──────────────────
create or replace function public.khaima_garde_decision() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  refus text;
begin
  new.reason := public.khaima_nettoyer(new.reason);
  if char_length(new.reason) not between 3 and 200 then
    raise exception 'Écrivez un motif d''au moins 3 caractères pour enregistrer votre décision.' using errcode = 'P0001';
  end if;
  refus := public.khaima_refus_texte(new.reason);
  if refus is not null then raise exception '%', refus using errcode = 'P0001'; end if;
  new.decided_at := now();
  perform public.khaima_limiter('gardien_decisions', new.reason, interval '5 seconds', 10, interval '10 minutes', 60);
  return new;
end;
$$;

drop trigger if exists khaima_garde_decision on public.gardien_decisions;
create trigger khaima_garde_decision before insert on public.gardien_decisions
  for each row execute function public.khaima_garde_decision();

-- Les fonctions internes ne sont pas appelables depuis l'API
revoke all on function public.khaima_limiter(text, text, interval, int, interval, int) from public, anon, authenticated;
revoke all on function public.khaima_empreinte() from public, anon, authenticated;
revoke all on function public.khaima_refus_texte(text) from public, anon, authenticated;
revoke all on function public.khaima_contient_mot_interdit(text) from public, anon, authenticated;
