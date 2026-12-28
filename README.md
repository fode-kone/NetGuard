# NetGuard · Supervision réseau

![Aperçu de NetGuard](apercu.jpg)

Un incident touche plusieurs services simultanément. Quel nœud examiner en premier ? NetGuard permet à un technicien de rapprocher les premières alertes de la topologie d’un site fictif, puis d’exporter les éléments du diagnostic.

**Démarrage** — ouvrir [index.html](index.html) dans Chrome. Tout fonctionne localement. Le fichier contient l’interface, la logique de calcul et les données de simulation. Aucun service à déployer.

## Exercice en une minute

1. Observer la carte à 09 h 15. Quatre nœuds répondent normalement, trois sont dégradés et deux ne répondent plus.
2. Sélectionner **API**. Deux observations sur seize sont sans réponse. La disponibilité mesurée est de 87,5 %. Le nœud amont **Accès A** répond encore mais perd des paquets.
3. Acquitter l’alerte et exporter le CSV. Le journal enregistre la prise en compte et l’état mesuré reste inchangé.
4. Appuyer sur **Lire**. À 09 h 18, l’API repasse à l’état dégradé. À 09 h 21, les mesures retrouvent leur niveau habituel.
5. Parcourir les événements. La dégradation d’Accès A à 09 h 10 a précédé celle des services à 09 h 12. C’est une piste à vérifier. La chronologie seule ne démontre aucun lien causal.

La carte accepte les touches Tab, Entrée et Espace. Les flèches du curseur permettent de changer de minute. Revenir en arrière retire les acquittements ultérieurs. Fermer la page efface la session.

## Architecture et règles

| Élément | Implémentation |
|---|---|
| Source | Générateur JavaScript déterministe. 9 nœuds et 31 instants, soit 279 observations de 09 h 00 à 09 h 30 incluses. |
| Topologie | Arbre logique de huit dépendances, rendu SVG redimensionnable. Les liens ne décrivent aucun câblage physique réel. |
| Mesures | Temps aller-retour en millisecondes et taux de perte de paquets. Une latence vide dans le CSV signifie une absence de réponse. |
| Règles | Moins de 5 % de pertes, état normal. De 5 % à moins de 100 %, dégradation. À 100 %, équipement hors ligne. |
| Disponibilité | Observations avec au moins une réponse divisées par le nombre d’observations jusqu’au curseur. Un nœud peut répondre à chaque minute tout en subissant de lourdes pertes. |
| Événements | Chaque changement d’état génère une entrée et réinitialise l’acquittement du nœud. Le rejeu complet produit 14 transitions automatiques. |
| Export | CSV UTF-8 avec séparateur point-virgule, une ligne par nœud et par minute jusqu'au curseur. Les événements simultanés sont regroupés. |

Le recalcul intégral de l’historique à chaque déplacement simplifie le retour arrière. Le volume est borné. Sur un flux continu, il faudrait remplacer cette méthode par une agrégation incrémentale et conserver les événements dans une base.

## Vérification

Sur un poste avec Node.js, Playwright et Chrome, lancer `node test.cjs`. Définir `CHROMIUM_PATH` si Chrome se trouve ailleurs que dans le chemin Windows prévu par le test. Playwright est une dépendance de développement, seule l’ouverture de la page suffit pour la démo.

Les tests Chrome aux largeurs 320, 390, 768 et 1 440 px vérifient l’absence de débordement horizontal et de requêtes HTTP, la sélection souris et clavier, le diagnostic de l’API, l’acquittement, l’export des 144 observations à 09 h 15, le retour arrière et la lecture. Ils passent sur les quatre formats émulés. Aucun essai sur téléphone physique.

## Périmètre

Les données sont entièrement synthétiques. Le navigateur ne contacte aucun équipement. Aucun collecteur SNMP, agent Linux, serveur d’alertes ou stockage partagé n’est fourni. Le seuil unique sert à illustrer une règle de supervision. Une utilisation en exploitation demanderait notamment des seuils adaptés aux services et une gestion des pertes de télémétrie.

