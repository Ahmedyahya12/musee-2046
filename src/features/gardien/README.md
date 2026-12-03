# features/gardien — Data Detective : « Le registre du gardien »

Défi Data Detective : prouver qu'un résultat affiché est juste. Le résultat : le compteur du ciel du
livre d'or (« N étoiles · N idées pour 2046 »). Règle et scénario de test : voir le README principal
(section 6, « Data Detective »).

```
index.ts                  API publique : <RegistreGardien />
RegistreGardien.tsx       lien « Pourquoi N étoiles ? » (N en direct), ouverture par /reves/#registre,
                          synchronisation des décisions partagées (Supabase)
components/Panneau.tsx    chargé au clic (next/dynamic) : règle, ciel en direct, scénario de démonstration,
                          historique, messages comptés. Radix Dialog : feuille du bas (mobile),
                          panneau latéral (ordinateur)
components/CarteDoublon   un doublon, sa preuve (id, source, heure) et la décision avec motif obligatoire
lib/format.ts             heures, résumés, identifiant de décision
gardien.css               CSS global de la feature (classes gardien-*)
```

## Règles

- La page `/reves` assemble `<MurDesReves registre={<RegistreGardien />} />` : aucun import entre
  features. Le livre et le registre partagent `src/lib/gardien.ts` (règles pures), `src/lib/useRegistre.ts`
  et le store (`sliceGardien`).
- Le compteur ne compte que les vrais messages. Le scénario de démonstration est compté à part et
  toujours signalé comme données de test.
- Accessibilité : focus sur le titre à l'ouverture, Échap ferme et rend le focus au lien, aria-live
  sur le rejeu et les décisions, doublon signalé par un mot et une icône (jamais par la couleur seule),
  fondu de l'étoile retiré en mouvement réduit.
