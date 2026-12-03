"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DesertVivant } from "@/components/decor/DesertVivant";
import { Bouton, Vitre } from "@/components/ui";
import { AvecMouvement } from "@/components/ui/Mouvement";
import { ROUTES } from "@/lib/constantes";
import { obtenirClient, supabaseConfigure } from "@/lib/supabase";
import { PorteConservateur } from "./components/PorteConservateur";
import { TableauDeBord } from "./components/TableauDeBord";
import { COLONNES_ADMIN, LIMITE_ADMIN, type Signature } from "./lib/donnees";
import "./admin.css";

type Etat = "chargement" | "indisponible" | "porte" | "bureau";

const MESSAGE_VISIBLE = "Le mot est de nouveau visible dans le livre.";
const MESSAGE_MASQUE = "Le mot est masqué du livre public.";
const ACCES_RESERVE = "Accès réservé : ce compte n'est pas celui d'un conservateur.";

/**
 * « Le bureau du conservateur » (/admin). Pas d'inscription : connexion d'un admin existant.
 * - Session Supabase persistée : restaurée au rechargement de /admin.
 * - Après connexion : vérification dans public.admins (l'admin lit sa propre ligne) ; sinon
 *   « Accès réservé » et déconnexion.
 * - « Se déconnecter » efface la session ET toutes les données en mémoire (aucun cache admin).
 * - Variables Supabase absentes : « Bureau indisponible hors ligne » (jamais de plantage).
 * Les droits réels sont vérifiés par la base (RLS, est_admin()) : cette page n'en accorde aucun.
 */
export function Bureau() {
  const [etat, setEtat] = useState<Etat>(supabaseConfigure ? "chargement" : "indisponible");
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [statut, setStatut] = useState("");
  const client = useRef<SupabaseClient | null>(null);

  /** Vérifie le rôle d'admin puis charge les signatures ; renvoie un message d'erreur ou null */
  const entrer = async (c: SupabaseClient, userId: string): Promise<string | null> => {
    const admins = c.from("admins");
    const { data: admin, error } = await admins.select("user_id").eq("user_id", userId).maybeSingle();
    if (error || !admin) {
      await c.auth.signOut();
      setSignatures([]);
      setEtat("porte");
      setMessage(ACCES_RESERVE);
      return ACCES_RESERVE;
    }
    const table = c.from("signatures");
    const lecture = table.select(COLONNES_ADMIN).order("created_at", { ascending: false });
    const { data, error: erreurLecture } = await lecture.limit(LIMITE_ADMIN);
    if (erreurLecture) return "Les signatures n'ont pas pu être chargées. Réessayez.";
    setSignatures(((data ?? []) as Signature[]).map((s) => ({ ...s, id: String(s.id) })));
    setEtat("bureau");
    return null;
  };
  const entrerRef = useRef(entrer);
  useEffect(() => {
    entrerRef.current = entrer;
  });

  // Session restaurée au rechargement
  useEffect(() => {
    if (!supabaseConfigure) return;
    let actif = true;
    void obtenirClient().then(async (c) => {
      if (!actif) return;
      if (!c) {
        setEtat("indisponible");
        return;
      }
      client.current = c;
      const { data } = await c.auth.getSession();
      if (!actif) return;
      if (data.session) await entrerRef.current(c, data.session.user.id);
      else setEtat("porte");
    });
    return () => {
      actif = false;
    };
  }, []);

  const connexion = async (email: string, motDePasse: string): Promise<string | null> => {
    const c = client.current;
    if (!c) return "Bureau indisponible hors ligne.";
    const { data, error } = await c.auth.signInWithPassword({ email, password: motDePasse });
    if (error || !data.user) return "Email ou mot de passe incorrect.";
    return entrer(c, data.user.id);
  };

  const deconnexion = async () => {
    await client.current?.auth.signOut();
    setSignatures([]);
    setMessage(null);
    setStatut("");
    setEtat("porte");
  };

  /** Masquer / afficher : mise à jour optimiste, annulée si la base refuse */
  const changerVisibilite = async (s: Signature, visible: boolean) => {
    const c = client.current;
    if (!c) return;
    setSignatures((liste) => liste.map((x) => (x.id === s.id ? { ...x, visible } : x)));
    const requete = c.from("signatures").update({ visible }).eq("id", s.id);
    const { data, error } = await requete.select("id");
    if (error || !data?.length) {
      setSignatures((liste) => liste.map((x) => (x.id === s.id ? { ...x, visible: s.visible } : x)));
      setStatut("La modification a été refusée : rien n'a changé.");
    } else {
      setStatut(visible ? MESSAGE_VISIBLE : MESSAGE_MASQUE);
    }
  };

  /** Supprimer : retrait optimiste, remis en place si la base refuse */
  const supprimer = async (s: Signature) => {
    const c = client.current;
    if (!c) return;
    const avant = signatures;
    setSignatures((liste) => liste.filter((x) => x.id !== s.id));
    const requete = c.from("signatures").delete().eq("id", s.id);
    const { data, error } = await requete.select("id");
    if (error || !data?.length) {
      setSignatures(avant);
      setStatut("La suppression a été refusée : le mot est toujours là.");
    } else {
      setStatut("Le mot a été supprimé.");
    }
  };

  return (
    <AvecMouvement>
      <main id="contenu" className="bg-sable text-encre relative min-h-svh overflow-x-clip">
        <div className="fixed inset-0">
          <DesertVivant soleilLevant />
        </div>
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-8">
          <Link
            href={ROUTES.accueil}
            className="vitre font-titre inline-flex min-h-11 items-center self-start px-4 py-2 text-lg font-semibold no-underline"
          >
            Khaïma 2046
          </Link>

          {etat === "chargement" ? (
            <p aria-busy="true" className="font-titre text-center text-2xl">
              Ouverture du bureau…
            </p>
          ) : etat === "indisponible" ? (
            <Vitre as="section" className="mx-auto flex max-w-md flex-col gap-3 p-6">
              <h1 className="font-titre text-3xl font-semibold">Bureau indisponible hors ligne</h1>
              <p>Le livre en ligne n&apos;est pas configuré sur cette version du site.</p>
            </Vitre>
          ) : etat === "porte" ? (
            <PorteConservateur onConnexion={connexion} message={message} />
          ) : (
            <TableauDeBord
              signatures={signatures}
              statut={statut}
              onVisibilite={changerVisibilite}
              onSupprimer={supprimer}
              deconnexion={
                <Bouton variante="secondaire" onClick={() => void deconnexion()}>
                  Se déconnecter
                </Bouton>
              }
            />
          )}
        </div>
      </main>
    </AvecMouvement>
  );
}
