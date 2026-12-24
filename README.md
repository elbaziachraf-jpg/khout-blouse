# Khout Blouse

Boutique bilingue React, TypeScript et Vite. La version livrée est une démonstration privée, sans paiement, compte, serveur de commandes ni publication automatique.

## Lancement local

Utiliser Node.js 22.12+ ou 24 LTS et npm. Les commandes sont à lancer à la racine du projet.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Ouvrir [la boutique locale](http://127.0.0.1:5173/). Le français est la langue initiale. Les favoris, la langue et le panier utilisent le stockage local du navigateur, avec des clés distinctes pour la démo et la boutique réelle. Les coordonnées restent dans le formulaire jusqu’à la sortie du panier. Utiliser des valeurs fictives pour les essais.

## Contrôles

Avec le serveur sur le port 5173 et Google Chrome installé, lancer dans un second terminal les commandes suivantes.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Le scénario Playwright cible les données de démonstration. Il bloque les requêtes externes, vérifie les pages à 320, 390, 768 et 1 440 px, enregistre des captures locales dans `checks/` et teste les interactions, les ruptures, la persistance, les deux langues et le message. La compilation vérifie TypeScript et crée `dist/`. Les avertissements de Vite sur les directives « use client » de Lucide concernent le regroupement des icônes dans cette application entièrement cliente.

## Identité et images

Le symbole et le mot KHOUT ont été isolés ensemble sur le recto de la carte fournie. Les fichiers transparents `public/logo.png` et `public/inverse.png` sont des déclinaisons matricielles vert et ivoire. Le favicon reprend le stéthoscope seul. Les fontes DM Sans et Cormorant Garamond sont servies localement.

Les images WebP sous `public/demo/` ont été générées par IA. Les noms, variantes, prix, quantités et mesures dans `src/demo.ts` sont fictifs. Les blouses sont proposées uniquement en blanc. Ne pas copier ces données dans le catalogue réel.

## Préparation avec les fondateurs

Conserver `live: false` dans `src/config.ts` pendant la préparation. Les valeurs ci-dessous nécessitent une validation humaine.

1. Confirmer le logo, le texte éditorial et les photographies autorisées. Placer les images officielles dans `public/photos/`. Renseigner `photos.hero` (panorama 1,75:1, espace à gauche et quart supérieur dégagé pour le menu), `mobile` (portrait 0,94:1, quart supérieur dégagé pour le menu) et `categories` (trois portraits 4:5 dans l’ordre blouses, pyjamas, calots). Utiliser des chemins comme `/photos/accueil.webp`.
2. Remplir `products` selon le type Product. Donner à chaque produit un identifiant stable en minuscules sans espaces, une catégorie numérique 0, 1 ou 2, un nom et une description en français et en anglais, un prix MAD et éventuellement un prix réduit `sale` inférieur au prix normal. Chaque variante contient une couleur bilingue, un code hexadécimal unique par modèle, une liste de photos 4:5 et un stock entier par taille. Zéro désactive la taille. Les quantités sont statiques, sans réservation. Vérifier les disponibilités et recalculer les montants à réception sur WhatsApp.
3. Compléter `measurements` avec les couples taille et tour de poitrine en cm. Laisser `active` à [true, false, false] tant que seules les blouses sont vendues. Activer une catégorie après ajout des références validées.
4. Les contacts 0663186683 et @khout_blouse ont été confirmés par le porteur du projet. Vérifier avec les fondateurs avant publication. Conserver `whatsapp` au format international en chiffres uniquement et `instagram` sans @. Le contrôle de format ne confirme pas le titulaire. Aucun contenu social n’est importé. Ajouter uniquement des avis autorisés dans `reviews`.
5. Confirmer la zone `zone` bilingue et le forfait `fee` en MAD. Laisser null si inconnu. Un tarif validé par ville dans `cityRates` est prioritaire sur le forfait commun. Compléter `returns`, `privacy` et `legal` dans les deux langues. Vérifier les coordonnées et l’information sur le transfert des données vers WhatsApp.
6. Après validation, activer `live` dans une copie de préproduction privée. Le catalogue de démo est écarté et certaines configurations incomplètes sont bloquées. Tester les liens, les stocks et les récapitulatifs sans transmettre de commande. L’utilisateur doit ouvrir WhatsApp puis confirmer lui-même l’envoi.
7. Dans `index.html`, remplacer l’image de partage par son URL HTTPS absolue, définir l’URL canonique et vérifier les métadonnées. Garder noindex jusqu’au feu vert. Le routage par fragment fonctionne sur un hébergement statique. Pour indexer et partager chaque produit séparément, prévoir des URL dédiées avec prérendu des fiches et métadonnées.
8. Après accord de publication, retirer noindex, reconstruire et déployer le contenu de `dist/` à la racine d’un hébergement HTTPS en excluant `dist/demo/`. Vérifier le rendu sur les appareils réels et dans le navigateur Instagram. Ne placer aucun secret dans les sources clientes.

## Organisation

- `src/main.tsx` gère les routes, la navigation et l’état global. `ui.tsx`, `pages.tsx`, `catalog.tsx`, `checkout.tsx` et `style.css` composent l’interface.
- `src/i18n.ts` regroupe les traductions. Les textes produits restent avec les produits.
- `src/cart.ts` associe chaque ligne à son identifiant, sa couleur et sa taille, puis recalcule les montants. `src/whatsapp.ts` produit le message et limite le lien externe au mode réel configuré.
- Pour un futur catalogue dynamique, remplacer la source de produits par un service et contrôler les prix et stocks côté serveur. L’administration devra être authentifiée côté serveur.

## Navigation et interactions V2

Le bandeau reprend la phrase de la carte. L’en-tête reste visible et se compacte au défilement. Sur ordinateur, le chevron de Boutique présente les trois collections. Le lien Boutique ouvre tout le catalogue. Sur téléphone, le choix de langue se trouve dans le menu.

Le composant Dialog dans `src/ui.tsx` utilise une fenêtre native avec fermeture par Échap, clic extérieur ou bouton. Les durées, le flou, le bandeau et les panneaux latéraux sont dans `src/luxury.css`. La préférence système de réduction des mouvements désactive les transitions.

Les contenus de la FAQ, les demandes WhatsApp et la galerie sont dans `src/community.tsx` et `src/i18n.ts`. Pour la galerie en production, renseigner `shop.gallery` avec les chemins autorisés et les descriptions bilingues. Les visuels IA sont réservés à la démonstration. Le carrousel affiche quatre avis fictifs de `src/demo.ts` en démonstration. En production, seuls les témoignages validés de `shop.reviews` sont affichés. Le bouton Instagram ouvre directement @khout_blouse. Les demandes générales WhatsApp utilisent le numéro confirmé +212 663 186 683. Les commandes, les avis et les demandes liées à un article fictif restent bloqués en démo. Partager un avis prépare un message privé et ne publie rien automatiquement.

Les tests vérifient aussi le flou, l’achat rapide, les tiroirs, la FAQ et la galerie. Les captures `checks/top.jpg`, `checks/collections.jpg` et `checks/mobile-top.jpg` illustrent la navigation.

## Animations

Sur une première ouverture de l’accueil, le logo de la carte se révèle sur fond ivoire. Cette animation dure 1,9 seconde. On peut la passer par un clic, une touche ou un geste de défilement. Le navigateur mémorise sa lecture dans sessionStorage pour cet onglet. Une fenêtre privée neuve permet de la revoir. Une arrivée directe sur une fiche produit évite l’introduction.

Les liens vers la boutique, les blouses, la présentation de la marque, le contact, les favoris et la page du panier utilisent le rideau en verre dépoli. L’accueil reste accessible directement. Le bouton du sac ouvre toujours le panneau latéral. Le lien « Voir le panier » déclenche la transition. Le réglage système de réduction des animations désactive l’introduction, les rideaux et les apparitions progressives.

Les durées et les cibles sont définies dans `src/motion.tsx`. Les styles sont dans `src/motion.css` et `src/luxury.css`. Avec le serveur local sur le port 5173, lancer `node tests/motion.mjs` pour contrôler le parcours animé en complément de `npm test`.

## Carte et livraison

La carte Leaflet est chargée à la demande dans le panier et la fenêtre Livraison. Les points géographiques de `src/delivery.ts` ne constituent pas des engagements de livraison. La ville reste saisissable librement. `shop.cityRates` est vide. Les champs `shop.zone` et `shop.fee` sont à null. Tant que rien n’est validé, la commande mentionne des frais à confirmer et affiche uniquement le montant hors livraison.

Pour les futures villes desservies, utiliser le nom canonique de la liste comme clé de `shop.cityRates` dans `src/config.ts`. Chaque entrée a un attribut `fee` en MAD ou null et éventuellement un attribut `eta` bilingue. Zéro signifie gratuité confirmée. Ne renseigner le forfait commun que s’il est valable pour toutes les autres destinations, y compris les villes saisies librement. Le panier et le message WhatsApp utilisent la même fonction `deliveryFor`.

La localisation nécessite une action du visiteur et son autorisation. La carte centre le repère sur les coordonnées reçues et préremplit la ville la plus proche dans un rayon de 35 km. Confirmer le point ajoute son lien Google Maps au récapitulatif WhatsApp. Déplacer ou supprimer le point ou changer de ville annule cette confirmation. L’adresse écrite est facultative et omise du message si elle est vide. Pour les essais mobiles utiliser HTTPS ou localhost.

La vue locale utilise le littoral Natural Earth via world-atlas. Pour regénérer les données locales, exécuter `node scripts/coast.mjs`. Le choix d’une ville de la liste ouvre le plan des rues OpenStreetMap au niveau 16. La vue générale reste locale tant que le visiteur ne sélectionne pas une ville, ne zoome pas jusqu’au niveau 8 ou ne se géolocalise pas. Les tuiles chargées correspondent à la zone affichée. Vérifier la [politique de diffusion des tuiles](https://operations.osmfoundation.org/policies/tiles/) et le fournisseur de `shop.mapTiles` avant la mise en production. Conserver l’attribution et expliquer le chargement de la carte externe dans la politique de confidentialité.

Avec le serveur local actif, `node tests/delivery.mjs` simule la localisation et la perte du réseau. `node tests/tiles.mjs` vérifie le plan des rues à Marrakech, le déplacement et le partage facultatif du point, sans envoi de commande.
