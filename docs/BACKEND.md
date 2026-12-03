# Le musée vivant : livre d'or partagé et bureau du conservateur

Le site reste **100 % statique** (`output: "export"`, aucun serveur Next.js). Le navigateur parle
directement à **Supabase** (Postgres + Auth + Realtime) avec la **clé publique `anon`** ; la sécurité
repose entièrement sur les **règles RLS** de la base. **Jamais de clé `service_role` dans le code.**

## Architecture

```
src/lib/supabase.ts         client créé À LA DEMANDE (import dynamique) ; null si variables absentes
src/lib/livreStockage.ts    interface unique du livre : lire() · compter() · ajouter() · ecouter()
                            2 implémentations : « enLigne » (Supabase) et « locale » (store)
src/lib/bienveillance.ts    filtre simple de mots grossiers (français), côté client
src/lib/mission.ts          règles de la mission (badge « Mission accomplie ✓ » du mot signé)
src/features/reves/lib/useLivre.ts   livre partagé : lecture, temps réel, partage, repli local
src/features/admin/         « Le bureau du conservateur » (/admin)
```

- La bibliothèque `@supabase/supabase-js` n'est chargée que par **/reves** et **/admin**
  (vérifié dans le build : aucune page ne la référence dans son HTML ; elle arrive par `import()`).
- `/`, `/musee` et `/simple` ne la chargent jamais.

## Variables d'environnement

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique `anon` (sûre côté navigateur grâce au RLS).

En développement : `.env.local`. En ligne : Vercel → Settings → Environment Variables.

Les variables `NEXT_PUBLIC_*` sont **figées au moment du build** : après les avoir ajoutées sur Vercel,
**redéployer**. Sans elles, le site fonctionne en **mode local** (voir plus bas), sans erreur.
`.env.local` est ignoré par git : ne jamais le commiter.

## Tables

### `public.signatures`

- `id` : clé (uuid ou identité).
- `created_at` : date de signature (`now()`).
- `texte` : 5 à 120 caractères.
- `prenom` : 30 caractères au plus (facultatif).
- `billet` : `2046-XXXX`.
- `guide` : `mariem`, `cheikh` ou `nour` (facultatif).
- `mission_accomplie`, `score`, `rang` : déclarés par le navigateur.
- `visible` : `true` par défaut ; `false` = masqué par le conservateur.

- **Anti-spam** : trigger côté base (messages d'erreur en **français**, affichés tels quels dans le
  `role="status"` du livre).
- **Compteur** : `rpc compter_signatures()`.
- **Temps réel** : la table est dans la publication `supabase_realtime` ; les nouveaux mots arrivent en
  direct (les mots masqués ne sont pas diffusés : Realtime respecte le RLS).

### `public.admins`

`user_id` (uuid, référence `auth.users`). Un conservateur = une ligne. L'admin peut lire **sa propre**
ligne (c'est ainsi que /admin vérifie le rôle après la connexion).

## Règles RLS (rappel du SQL en place)

```sql
-- Fonction : l'utilisateur connecté est-il conservateur ?
create or replace function public.est_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.signatures enable row level security;

-- Lecture : tout le monde voit les mots visibles ; le conservateur voit tout (y compris masqués)
create policy "lecture des mots visibles" on public.signatures
  for select using (visible or public.est_admin());

-- Ajout : public (le trigger anti-spam valide le contenu)
create policy "ajout public" on public.signatures
  for insert with check (true);

-- Modification et suppression : conservateur seulement
create policy "modération (update)" on public.signatures
  for update using (public.est_admin()) with check (public.est_admin());
create policy "modération (delete)" on public.signatures
  for delete using (public.est_admin());

alter table public.admins enable row level security;
create policy "l'admin lit sa ligne" on public.admins
  for select using (user_id = auth.uid());
```

Une modification refusée par le RLS ne renvoie pas d'erreur mais **0 ligne** : le bureau demande la
ligne modifiée (`.select("id")`) et annule sa mise à jour optimiste si rien ne revient.

## Créer le conservateur

1. Supabase → **Authentication → Users → Add user** : email + mot de passe (désactiver les inscriptions
   publiques dans **Authentication → Providers → Email** : le site n'a aucun formulaire d'inscription).
2. Copier l'**UUID** de l'utilisateur, puis dans **SQL Editor** :
   ```sql
   insert into public.admins (user_id) values ('UUID-DE-L-UTILISATEUR');
   ```
3. Ouvrir `/admin/` (page non indexée, absente des menus), se connecter.

## Repli local (« Mode hors ligne »)

- Variables absentes, client indisponible, erreur réseau, ou **plus de 4 s** sans réponse :
  le livre passe en **mode local** (les mots de cet appareil, comme avant) et affiche
  « Mode hors ligne : les mots restent sur cet appareil. ». La page ne casse jamais.
- Chaque mot signé est **toujours** gardé localement d'abord (store, localStorage), puis partagé.
- **Pas de doublon** : l'`id` Supabase renvoyé par `insert().select()` est relié à la copie locale ;
  sinon, deux mots sont le même s'ils ont le même billet, le même texte et une date à 1 min près.
- /admin sans variables : « Bureau indisponible hors ligne ».

## Protections contre les abus (à installer : `supabase/securite.sql`)

Le filtre du navigateur (`src/lib/bienveillance.ts`) donne un retour immédiat, mais il se contourne en
appelant l'API directement avec la clé `anon`. **La vraie barrière est dans la base** :
exécuter `supabase/gardien.sql` puis `supabase/securite.sql` dans le SQL Editor (ré-exécutables).

- Refus (messages en français, affichés tels quels) : mots grossiers et injures (français, anglais,
  arabe, même déguisés : `m3rd3`, `merdeee`, `c.o.n`, préfixe `ال`), liens, e-mails, téléphones,
  caractère répété 6 fois, texte sans mots. Même règle pour le prénom et le motif du registre.
- Liste modifiable : table `public.mots_interdits` (le conservateur seulement).
- Limites : 1 mot toutes les 30 s, 5 mots par 10 min par appareil, pas deux fois le même mot en 10 min,
  60 mots par minute pour tout le site. L'appareil est reconnu par son adresse IP **hachée** (SHA-256 +
  sel secret) : aucune adresse IP n'est stockée ; le journal est vidé après un jour et illisible depuis
  le navigateur.
- Champs imposés par la base : `created_at = now()`, `visible = true`, caractères invisibles retirés,
  `guide`, `billet`, `score` et `rang` bornés.
- Le navigateur ajoute : au plus 3 mots en 10 min par appareil, 30 s entre deux mots.
- Testé sur PostgreSQL 15 (version de Supabase) en imitant le rôle `anon` : chaque attaque ci-dessus
  est refusée, les idées normales (français, arabe) passent.

## Sécurité d'affichage

- Aucun `dangerouslySetInnerHTML` : tous les textes sont affichés tels quels (React les échappe).
- Prénoms et textes « nettoyés » (espaces en trop retirés) à la lecture comme à l'écriture.
- Filtre de bienveillance côté client avant l'envoi (« Merci de rester bienveillant »).
- Session du conservateur : persistée par Supabase (`khaima-2046-auth` dans localStorage) et restaurée au
  rechargement de /admin ; « Se déconnecter » l'efface et vide toutes les données du bureau en mémoire.

## Limites connues

- **`score`, `rang` et `mission_accomplie` sont déclarés par le navigateur** : ils ne sont pas vérifiés
  côté serveur (le jeu se déroule entièrement dans le navigateur). C'est acceptable pour un musée : ces
  valeurs n'ont aucun enjeu, et la **modération** du conservateur (masquer, supprimer) permet de retirer
  tout abus.
- Le filtre de mots grossiers est volontairement court : la modération reste humaine.
- Le livre affiche les **60** mots visibles les plus récents ; le bureau charge les **1000** derniers.
