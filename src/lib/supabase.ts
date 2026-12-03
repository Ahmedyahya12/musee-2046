import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase (livre d'or partagé, bureau du conservateur), créé À LA DEMANDE :
 * la bibliothèque n'est téléchargée que par les pages qui appellent obtenirClient() (/reves, /admin),
 * jamais sur /, /musee ou /simple. Seule la clé publique « anon » est utilisée : la sécurité repose
 * sur les règles RLS de la base (voir docs/BACKEND.md). Jamais de clé service_role ici.
 * Variables manquantes (ancien build, développement sans .env.local) : null → mode local.
 */
const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const CLE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigure = Boolean(URL_SUPABASE && CLE_ANON);

let promesse: Promise<SupabaseClient | null> | null = null;

export function obtenirClient(): Promise<SupabaseClient | null> {
  if (!URL_SUPABASE || !CLE_ANON) return Promise.resolve(null);
  promesse ??= import("@supabase/supabase-js")
    .then(({ createClient }) =>
      createClient(URL_SUPABASE, CLE_ANON, {
        // Session persistée (utile au bureau du conservateur) sous une clé propre au site
        auth: { persistSession: true, autoRefreshToken: true, storageKey: "khaima-2046-auth" },
      }),
    )
    .catch(() => null);
  return promesse;
}
