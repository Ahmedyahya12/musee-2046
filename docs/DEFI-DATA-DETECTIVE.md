# Défi « Data Detective : peut-on faire confiance à ce résultat ? » (BGH Experts & Conseils)

**Le résultat choisi :** le compteur du livre d'or de 2046, sur `/reves` : « **N voyageurs ont signé le livre de 2046** ».

**L'idée : « Le registre du gardien ».** Sous la khaïma, rien n'est compté deux fois et rien n'est perdu. Les gardiens des manuscrits de Chinguetti vérifiaient chaque copie ; de la même façon, le gardien du musée vérifie chaque signature avant de la compter. Le lien **« Vérifier ce chiffre »**, juste après le compteur, ouvre son registre.

Aucune IA externe et aucun appel réseau nouveau. Le registre **lit** les signatures déjà chargées par la page, sans rien écrire : il ne modifie ni le vrai compteur, ni le vrai livre, ni Supabase. Tous ses textes sont dans `src/data/registre.json`.

## Les 3 exigences du défi

| Exigence                       | Ce que nous avons fait                                                                                                                                                                                                                                                                                                                                                                                                    | Où le voir                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **1. Source et règle**         | Le registre affiche la règle du compteur. **« Le ciel en direct »** l'applique aux vraies données déjà chargées, en lecture seule : copies reçues → signatures uniques, et les doublons détectés (sinon « Aucun doublon »). La mention « Vérifié sur les 60 derniers messages reçus » dit honnêtement la limite.                                                                                                          | `/reves`, « Vérifier ce chiffre »                       |
| **2. Rejouer une anomalie**    | **« Rejouer une anomalie »** charge un scénario étiqueté « Scénario de démonstration : données inventées », séparé du vrai livre. **Affiché : 14** et **Corrigé : 13** sont côte à côte, et chaque doublon vient avec sa preuve : identifiants, heures, raison.                                                                                                                                                           | Dans le registre, section « Rejouer une anomalie »      |
| **3. Décision et traçabilité** | Le doublon probable attend une décision humaine : « Accepter la correction » (13 → 12) ou « Laisser à vérifier », avec un **motif obligatoire** d'au moins 3 caractères. Sans motif, une erreur s'affiche et est annoncée. **« Décisions du gardien »** garde la date et l'heure, le résultat avant → après, la décision, le motif et la mention « Scénario de démonstration ». L'historique reste après un rechargement. | Sous le doublon probable, puis « Décisions du gardien » |
| **Bonus**                      | Un petit ciel montre une étoile par copie reçue. L'étoile en double est éteinte ; celle du doublon probable est en pointillés, et elle s'éteint quand la correction est acceptée.                                                                                                                                                                                                                                         | Dans le scénario, au-dessus des décisions               |

## La règle

> **1 voyageur compté = 1 signature unique (même identifiant = même signature).**
> Même auteur, même texte, moins de 2 minutes d'écart et identifiants différents : **doublon probable, à décider par un humain.**

- **Doublon sûr :** le même identifiant est reçu plusieurs fois, par exemple au chargement du livre puis par le temps réel. Le gardien le corrige automatiquement, car c'est la même signature.
- **Doublon probable :** il n'est jamais corrigé tout seul, car deux voyageurs peuvent vouloir écrire la même chose. Un humain décide, et il doit dire pourquoi.
- **Même auteur** veut dire le même billet, sinon le même prénom.

Le code de la règle est dans `src/features/reves/lib/registre.ts`. Ce sont des fonctions pures, sans effet de bord.

## Le scénario de démonstration

Toutes les données sont inventées : prénoms de test, identifiants `demo-…`, billets `DEMO-…`. Elles sont dans `src/data/registre.json` et ne passent ni par le store, ni par le livre en ligne.

| Ce qui arrive                                    | Preuve affichée                                                                                                                                       | Effet                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| La page reçoit **14 copies**                     | Affiché (copies reçues) : 14                                                                                                                          |                                                   |
| **Aïcha** arrive deux fois                       | `demo-07` reçu à 18:12:00 au chargement du livre, puis à 18:12:01 par le temps réel : même identifiant                                                | Doublon **sûr**, corrigé automatiquement : **13** |
| **Moussa** signe deux fois                       | `demo-12` signé à 18:09:40 et `demo-13` à 18:09:43 : même auteur, même texte, 3 secondes d'écart, identifiants différents (sans doute un double clic) | Doublon **probable** : décision humaine           |
| Le gardien accepte la correction, avec son motif | Ligne ajoutée dans « Décisions du gardien »                                                                                                           | Corrigé : **12**                                  |

Les décisions sont gardées dans `localStorage`, sous la clé dédiée `khaima-registre`, avec un try/catch et des valeurs par défaut. La sauvegarde de la visite (`musee-2046`) n'est pas modifiée. **« Réinitialiser la démonstration »** efface seulement cette clé.

## Où trouver le contrôle

- **Sur le site :** `/reves` (le livre d'or). Sur la page de gauche, « Les mots des voyageurs », le lien **« Vérifier ce chiffre »** suit « N voyageurs ont signé le livre de 2046 ». Sur téléphone, il faut d'abord ouvrir cette page avec « Lire le livre ».
- **Dans le code :**
  - `src/features/reves/lib/registre.ts` : la règle ;
  - `src/features/reves/lib/decisions.ts` : les décisions et l'historique ;
  - `src/features/reves/components/Registre.tsx`, `ScenarioGardien.tsx`, `PreuvesRegistre.tsx` et `CielGardien.tsx` : l'interface ;
  - `src/features/reves/lib/useLivre.ts` : le journal des copies reçues, en lecture seule.

## Rejouer le cas en 1 minute

1. Ouvrir `/reves`. Sur téléphone, toucher **« Lire le livre »**.
2. Cliquer sur **« Vérifier ce chiffre »**, à la suite de « N voyageurs ont signé le livre de 2046 ».
3. Lire la règle et **« Le ciel en direct »** : copies reçues → signatures uniques, sur le vrai livre.
4. Cliquer sur **« Rejouer une anomalie »**. On voit **Affiché : 14** et **Corrigé : 13**, puis les preuves d'Aïcha (doublon sûr) et de Moussa (doublon probable).
5. Cliquer sur **« Accepter la correction »** sans motif : le message « Écrivez un motif d'au moins 3 caractères avant de décider. » s'affiche.
6. Écrire un motif, par exemple « Même billet, 3 s d'écart : double clic. », puis **« Accepter la correction »**. Le corrigé passe à **12**, et la décision apparaît dans **« Décisions du gardien »**.
7. Recharger la page et rouvrir le registre : la décision est toujours là. Le vrai compteur n'a pas bougé.
8. **« Réinitialiser la démonstration »** remet le scénario à zéro.

Tout se fait au clavier : Tab, Entrée, et Échap pour fermer (le focus revient sur « Vérifier ce chiffre »).

## Captures (1280 × 800)

![Le registre du gardien ouvert : la règle et le ciel en direct](defi-data-detective/1-resultat.png)

_Le registre ouvert sur le vrai livre : la règle, puis 6 copies reçues → 6 signatures uniques, aucun doublon._

![Le scénario rejoué : affiché 14, corrigé 13, avec les preuves des deux doublons](defi-data-detective/2-incoherence.png)

_Le scénario de démonstration : 14 copies affichées, 13 signatures uniques, avec la preuve de chaque doublon (identifiants, heures, raison)._

![La décision enregistrée : correction acceptée, 13 → 12, avec son motif](defi-data-detective/3-decision.png)

_La décision du gardien, enregistrée avec son motif : correction acceptée, résultat corrigé 13 → 12, et l'étoile en double s'éteint._

## Accessibilité

- C'est un vrai bouton, avec une zone cliquable de 44 px de haut qui ne déplace pas le texte. Le registre est la fenêtre Radix déjà utilisée sur le site : le focus y est piégé, Échap la ferme et le focus revient sur le lien.
- L'erreur de motif est écrite sous le champ, annoncée par `aria-live` et signalée par `aria-invalid`, et le focus revient au champ. La décision enregistrée est annoncée dans une région `role="status"`.
- Tout reste compréhensible sans la couleur : les icônes ont toujours un texte à côté, et les trois états du ciel se distinguent par leur forme (pleine, vide, pointillés), avec une légende et un résumé écrits. Avec le mouvement réduit, il n'y a aucune transition.
- Les couleurs viennent uniquement des tokens (sable, or, porte, nuit, tampon, encre), avec un contraste AA.
