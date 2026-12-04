# Merkey — Pages clés

Statut : **spécification à valider avant implémentation**.  
Projet : `D:\CODING\Essaie Angular\Merkey\merkey` (ci-après `MERKEY`).  
Référence commune : `docs/design/00-identite-transverse.md`.  
Ce document est entièrement textuel : aucune image de référence n’est nécessaire pour l’implémenter.

---

## 1. Périmètre

Pages couvertes :

1. Accueil
2. Catalogue `/produits`
3. Fiche produit `/produit/:id`
4. Panier `/panier`
5. Suivi de commande `/suivi`

Éléments globaux inclus : header, footer, newsletter, toasts, états génériques.

---

## 2. Architecture réelle à conserver

Stack et contraintes :

- Angular 19, composants standalone, signaux, routing Angular.
- PrimeIcons pour les icônes.
- Supabase via services existants.
- Pas de nouvelle bibliothèque UI lourde.
- Pas de changement de RPC, migration, trigger, RLS, stock ou logique de commande.
- Budgets CSS Angular : warning à 10 kB, erreur à 18 kB par composant.
- `optimization.fonts: false` déjà configuré dans `angular.json`.

Fichiers structurants existants :

| Fichier | Rôle |
| --- | --- |
| `MERKEY/src/styles.css` | Tokens globaux, typographies, resets |
| `MERKEY/src/index.html` | Meta, polices, thème navigateur |
| `MERKEY/angular.json` | Assets, budgets, build |
| `MERKEY/src/app/app.routes.ts` | Routes |
| `MERKEY/src/app/core/config/site.config.ts` | `SITE`, WhatsApp, feature flags |
| `MERKEY/src/app/core/models/product.ts` | `Product`, `CATEGORIES`, `Testimonial` |
| `MERKEY/src/app/core/services/product.service.ts` | Chargement produit |
| `MERKEY/src/app/core/services/cart.service.ts` | Panier, promo, quantités, stock |
| `MERKEY/src/app/core/services/wishlist.service.ts` | Favoris |
| `MERKEY/src/app/core/services/order.service.ts` | Création et suivi de commande |
| `MERKEY/src/app/core/services/toast.service.ts` | Notifications |
| `MERKEY/src/app/shared/components/product-card/product-card.component.*` | Carte produit |
| `MERKEY/src/app/shared/directives/reveal-animation.directive.ts` | Reveal au scroll |
| `MERKEY/src/app/layout/header/header.component.*` | Header |
| `MERKEY/src/app/layout/footer/footer.component.*` | Footer |
| `MERKEY/public/images/`, `MERKEY/public/merkeywebp/` | Assets existants |

---

## 3. Système visuel Merkey cible

### 3.1 Tokens

À centraliser dans `MERKEY/src/styles.css`.

| Token | Valeur | Usage |
| --- | --- | --- |
| `--color-bg` | `#F5F2EC` | Fond ivoire |
| `--color-surface` | `#FFFFFF` | Cartes et panneaux |
| `--color-ink` | `#202020` | Titres, texte fort |
| `--color-accent` | `#C6A77B` | Accent champagne |
| `--color-blue-soft` | `#DCE8F5` | Zones confiance |
| `--color-muted` | `#77736D` | Texte secondaire |
| `--color-border` | `#E7E1D8` | Bordures |
| `--color-success` | `#267A52` | Disponible / succès |
| `--color-error` | `#C74747` | Erreur |
| `--radius-sm` | 8 px | Champs, petits badges |
| `--radius-md` | 10 px | Boutons |
| `--radius-lg` | 14 px | Cartes |
| `--radius-xl` | 18 px | Grandes sections |
| `--shadow-soft` | `0 8px 24px rgba(32, 32, 32, 0.05)` | Cartes flottantes |
| `--container-max` | 1280 px | Largeur contenu |
| `--space-1` | 4 px | Micro espacement |
| `--space-2` | 8 px | Espacement compact |
| `--space-3` | 12 px | Espacement interne |
| `--space-4` | 16 px | Espacement standard |
| `--space-5` | 24 px | Espacement entre blocs |
| `--space-6` | 32 px | Sections courtes |
| `--space-7` | 48 px | Sections |
| `--space-8` | 64 px | Grandes sections |
| `--space-9` | 88 px | Sections héro |

Correction attendue : la valeur de `--color-ink` doit être `#202020`. Elle est écrite ici sous forme de token pour éviter une dispersion de la valeur.

### 3.2 Typographie

| Rôle | Police | Taille desktop | Taille mobile | Graisse | Interligne |
| --- | --- | --- | --- | --- | --- |
| H1 hero | Manrope | 52–60 px | 36–44 px | 700 | 1,05–1,1 |
| H1 page | Manrope | 40–48 px | 32–36 px | 700 | 1,1 |
| H2 section | Manrope | 32–40 px | 26–30 px | 700 | 1,15 |
| H3 carte | Manrope | 18–22 px | 16–18 px | 600 | 1,25 |
| Corps | Inter | 15–16 px | 14–15 px | 400 | 1,6 |
| Petit texte | Inter | 12–13 px | 12 px | 500 | 1,45 |
| Prix | Manrope | 18–22 px | 17–19 px | 700 | 1,1 |

### 3.3 Boutons

Fichier : `MERKEY/src/styles.css`.

- Primaire : fond `#202020`, texte `#FFFFFF`, hauteur 48–52 px, rayon 10 px, graisse 600, padding horizontal 20–28 px.
- Secondaire : fond `#FFFFFF`, bordure 1 px `#C6A77B`, texte `#202020`, hover `#C6A77B14`.
- Tertiaire/texte : transparent, texte `#202020`, soulignement au hover.
- Disable : opacité 0,45, curseur `not-allowed`.
- Loading : texte remplacé par « Traitement… » ou spinner PrimeIcons, pas de double clic possible.

### 3.4 Cartes et images

- Ratio image produit : 4:5.
- Image toujours avec `alt` explicite.
- Cartes : fond `#FFFFFF`, bordure 1 px `#E7E1D8`, rayon 14 px.
- Ombre uniquement au hover : `0 8px 24px rgba(32, 32, 32, 0.05)`.
- Contenu texte aligné à gauche.
- Prix aligné à gauche, pas centré.
- Badges en haut à gauche, favori en haut à droite.

### 3.5 Breakpoints

| Mode | Largeur |
| --- | --- |
| Mobile compact | < 360 px |
| Mobile | 360–767 px |
| Tablet | 768–1023 px |
| Desktop | ≥ 1024 px |

Container :

- Mobile : padding horizontal 20 px.
- Tablet : 32 px.
- Desktop : 56 px.
- Largeur max : 1280 px.

---

## 4. Composants globaux

### 4.1 Header

Fichiers existants :

- `MERKEY/src/app/layout/header/header.component.html`
- `MERKEY/src/app/layout/header/header.component.ts`
- `MERKEY/src/app/layout/header/header.component.css`

Structure cible :

1. Barre supérieure de 32 px, fond `#202020`, texte `#FFFFFF`, taille 12 px :
   - message livraison/promo réel issu de `SITE.commerce` ;
   - lien « Suivre ma commande » vers `/suivi` ;
   - pas de promesse non vérifiée.
2. Barre principale de 76 px, fond `#F5F2EC`, bordure basse 1 px `#E7E1D8`, sticky `top: 0`, `z-index: 50` :
   - logo à gauche, hauteur 28–32 px ;
   - navigation centrale : Accueil, Lunettes, Nouveautés, Contact ;
   - à droite : recherche, favoris, panier, menu mobile.
3. Mobile :
   - barre principale 64 px ;
   - logo gauche, recherche et panier droite ;
   - menu hamburger ouvre un panneau vertical complet, fond `#F5F2EC`, liens 16 px, hauteur de ligne 48 px.

États :

- Liens actifs : texte `#202020`, soulignement 2 px `#C6A77B`.
- Hover : texte `#C6A77B`.
- Panier : badge compteur 18–20 px, fond `#202020`, texte blanc, position en haut à droite de l’icône.
- Menu mobile ouvert : `aria-expanded`, focus piégé, Escape ferme.

Comportements à préserver :

- Navigation vers `/`, `/produits`, `/panier`, `/suivi`.
- Recherche existante du header.
- Affichage du compteur panier.
- Liens WhatsApp si présents dans le composant.

### 4.2 Footer

Fichiers existants :

- `MERKEY/src/app/layout/footer/footer.component.html`
- `MERKEY/src/app/layout/footer/footer.component.ts`
- `MERKEY/src/app/layout/footer/footer.component.css`

Structure cible :

- Fond `#202020`, texte `#F5F2EC`.
- Padding vertical desktop 64 px, mobile 40 px.
- Quatre colonnes desktop, deux colonnes tablet, une colonne mobile.
- Colonne 1 : logo + phrase courte de marque.
- Colonne 2 : navigation boutique.
- Colonne 3 : catégories réelles issues de `CATEGORIES`.
- Colonne 4 : contact WhatsApp réel via `SITE` / `whatsappLink()`.

Règles :

- Titre de colonne : 13 px, graisse 600, couleur `#C6A77B`, letter-spacing 0,06em.
- Liens : 14 px, couleur `#F5F2EC`, hover `#C6A77B`.
- Bordure interne des colonnes : aucun séparateur vertical.
- Bas de footer : 12 px, texte `#77736D`, aligné à gauche ; mention année courante et nom Merkey.

Important :

- Les liens CGV, confidentialité, livraison/retour ne sont pas implémentés. **Ne pas les afficher comme fonctionnels**.
- Si ces pages sont ajoutées plus tard, ce sera une évolution fonctionnelle distincte.

### 4.3 Newsletter

Fichiers existants :

- `MERKEY/src/app/layout/footer/footer.component.html`
- `MERKEY/src/app/layout/footer/footer.component.css`
- `MERKEY/src/app/features/home/home.component.html` si le bloc est dupliqué dans l’accueil.

Cible :

- Bloc large 100 %, fond `#DCE8F5`, rayon 18 px, padding 32–48 px.
- Titre 26–32 px, texte secondaire 14–15 px.
- Champ large 320–420 px, hauteur 48 px, bouton primaire aligné à droite.
- Desktop : texte à gauche, formulaire à droite.
- Mobile : texte puis formulaire, espacement 24 px.
- Erreur/succès via `ToastService`.

Contrainte :

- Ne pas promettre « 10 % immédiatement » sauf si le code de promo réel `SITE.commerce.promo.code` est lié explicitement. Le message doit dire « Recevez nos nouveautés », pas « code promo envoyé ».

### 4.4 Toasts

Fichiers existants :

- `MERKEY/src/app/core/services/toast.service.ts`
- `MERKEY/src/app/shared/components/toast/toast.component.*`

Cible :

- Position desktop : bas droite, 24 px du bord.
- Position mobile : bas centré, 16 px du bord.
- Fond `#202020`, texte `#FFFFFF`, rayon 10 px, padding 12–16 px.
- Icône PrimeIcons à gauche.
- Durée : 3–4 s.
- Un seul toast visible à la fois ou pile verticale espacée de 8 px.

---

## 5. Page — Accueil

### 5.1 Objectif

Donner une première impression premium, expliquer la proposition de valeur, diriger vers le catalogue et la commande, sans inventer de preuve sociale.

### 5.2 Fichiers existants

- `MERKEY/src/app/features/home/home.component.html`
- `MERKEY/src/app/features/home/home.component.ts`
- `MERKEY/src/app/features/home/home.component.css`
- `MERKEY/src/app/core/config/site.config.ts`
- `MERKEY/src/app/core/models/product.ts`
- `MERKEY/src/app/shared/components/product-card/product-card.component.*`
- `MERKEY/src/app/shared/directives/reveal-animation.directive.ts`

### 5.3 Nouveaux composants proposés

- `HeroSectionComponent` : isole le hero et évite la duplication de styles de page.
- `SectionHeadingComponent` : titre + sous-titre + lien d’action cohérent.
- `PromiseStripComponent` : bandeau de réassurance.

Ces composants sont proposés, pas existants.

### 5.4 Structure et hiérarchie

Ordre cible :

1. Hero
2. Bandeau de réassurance
3. Catégories
4. Offres / deals
5. Best-sellers
6. Nouveautés
7. Bandeau éditorial marque
8. Témoignages conditionnés
9. Newsletter
10. Footer global

### 5.5 Spécification visuelle

**Hero**

- Deux colonnes desktop : 55 % texte / 45 % visuel, avec 48 px de gouttière.
- Hauteur minimale desktop 560 px, mobile 600 px.
- Fond `#F5F2EC`.
- Texte :
  - eyebrow 12 px, `#C6A77B`, lettres majuscules, letter-spacing 0,12em ;
  - H1 52–60 px, `#202020`;
  - paragraphe 16 px, `#77736D`, max-width 520 px ;
  - deux CTA : primaire « Découvrir la collection », secondaire « Suivre ma commande ».
- Visuel :
  - rectangle arrondi 18 px, fond `#DCE8F5` ;
  - image produit ou lifestyle réelle de `public/images/` ou `public/merkeywebp/` ;
  - pas de cadre rotatif, pas de cartes flottantes décoratives, pas d’ombre forte.
- Mobile :
  - visuel après le texte ;
  - H1 36–44 px ;
  - CTA pleine largeur, espacement 12 px.

**Bandeau de réassurance**

- Fond `#FFFFFF`, bordure 1 px `#E7E1D8`, rayon 14 px.
- Quatre éléments desktop, deux tablet, un mobile.
- Chaque élément : icône PrimeIcons 20 px `#C6A77B`, titre 14 px `#202020`, description 12 px `#77736D`.
- Alignement horizontal desktop, vertical mobile.
- Contenu doit rester factuel : livraison, paiement à la livraison, suivi de commande, contact WhatsApp.

**Catégories**

- Titre H2 32–40 px.
- Cartes 4 colonnes desktop, 2 tablet, 2 mobile, 1 mobile compact.
- Ratio 1:1 ou 4:3 ; choisir une seule règle pour toutes les cartes.
- Étiquette centrée sous l’image ou superposée en bas avec fond `#FFFFFFE6`.
- Clic vers `/produits?cat=<value>` via `goToCategory()`.

**Deals / Best-sellers / Nouveautés**

- Grille 4 colonnes desktop, 3 tablet, 2 mobile.
- Espacement 24 px desktop, 16 px mobile.
- Bouton « Voir tout » tertiaire aligné à droite du titre.
- Empty state : message « Aucun produit disponible pour le moment. » avec lien catalogue.
- Error state : message « Impossible de charger les produits. Réessayez. » avec bouton qui relance le chargement.

**Bandeau éditorial marque**

- Fond `#202020`, texte `#F5F2EC`, rayon 18 px.
- Deux colonnes desktop, une colonne mobile.
- Titre 30–36 px, corps 15–16 px.
- Accent `#C6A77B` sur un seul mot.
- Pas de chiffre, pas de promesse non vérifiable.

**Témoignages**

- Zone conservée dans le code, conditionnée par `SITE.features.showTestimonials`.
- Le contenu fictif actuel doit être neutralisé : ne pas afficher « Client vérifié », notes 5/5 ou citations inventées.
- Si le flag reste `false`, la section ne doit pas être rendue.
- Si le flag est activé plus tard, le contenu doit provenir de données réelles validées, pas de `home.component.ts`.

### 5.6 Assets

- Utiliser uniquement les fichiers existants dans `MERKEY/public/images/` et `MERKEY/public/merkeywebp/`.
- Logo : `MERKEY/public/images/logo.webp`.
- Ne pas ajouter d’image externe sans validation.
- Toutes les images produits doivent garder leur `alt`.

### 5.7 Comportements à préserver

- `getDeals()`, `getBestSellers(4)`, `getNewArrivals()`.
- `popularTags` et navigation vers `/produits?cat=...`.
- `onSearch()` vers `/produits?q=...`.
- `loadError` et ses états.
- Reveal animation, une seule fois par élément.
- Favoris et ajout au panier via `ProductCardComponent`.

### 5.8 Critères d’acceptation

1. Aucun vert/orange dominant n’apparaît sur la page.
2. Le hero est deux colonnes sur desktop et une colonne sur mobile.
3. Les cartes produits utilisent le même ratio et le même composant.
4. Les tags populaires mènent aux bonnes catégories.
5. Les états de chargement, vide et erreur sont compréhensibles.
6. La section témoignages est absente tant que le flag est désactivé.
7. Aucun faux chiffre ni faux avis n’est visible.
8. La navigation clavier permet d’atteindre hero, catégories et produits.
9. Le CSS de la page reste sous le budget Angular.

---

## 6. Page — Catalogue `/produits`

### 6.1 Objectif

Permettre de trouver un produit par recherche ou catégorie avec une grille lisible et des filtres honnêtes.

### 6.2 Fichiers existants

- `MERKEY/src/app/features/products/products.component.html`
- `MERKEY/src/app/features/products/products.component.ts`
- `MERKEY/src/app/features/products/products.component.css`
- `MERKEY/src/app/core/services/product.service.ts`
- `MERKEY/src/app/core/models/product.ts`
- `MERKEY/src/app/shared/components/product-card/product-card.component.*`

### 6.3 Nouveaux composants proposés

- `FilterDrawerComponent` : panneau mobile des catégories.
- `SkeletonCardComponent` : placeholder de carte produit.

### 6.4 Structure

1. En-tête de page :
   - fil d’Ariane texte : Accueil / Produits ;
   - H1 « Lunettes & accessoires » ;
   - sous-titre « Trouvez la paire adaptée à votre usage et à votre style. ».
2. Barre d’outils :
   - recherche textuelle ;
   - filtres catégories ;
   - compteur « X produits ».
3. Grille produits.
4. Empty/loading/error.

### 6.5 Spécification visuelle

- En-tête : fond `#F5F2EC`, padding haut 48 px, bas 32 px.
- H1 40–48 px.
- Barre d’outils : fond `#FFFFFF`, bordure 1 px `#E7E1D8`, rayon 12 px, padding 16 px.
- Desktop : recherche à gauche 360–480 px, catégories à droite.
- Mobile : recherche pleine largeur, bouton « Filtres » dessous.
- Catégories actives : fond `#202020`, texte `#FFFFFF`, rayon 8 px.
- Catégories inactives : fond transparent, bordure `#E7E1D8`, texte `#202020`.
- Grille : 4/3/2 colonnes, espacement 24 px desktop et 16 px mobile.
- Compteur : 13 px, `#77736D`, aligné à droite de la barre d’outils.

### 6.6 États

- Loading : 8 skeletons avec ratio 4:5.
- Empty : texte « Aucun produit ne correspond à votre recherche. », bouton « Effacer les filtres ».
- Error : texte « Impossible de charger les produits. », bouton « Réessayer ».
- Filtre actif : le bouton « Effacer » est visible.
- Recherche : query param `q` conservé.
- Catégorie : query param `cat` conservé.

### 6.7 Responsive

- < 768 px : filtres dans drawer, grille 2 colonnes.
- < 360 px : grille 1 colonne.
- 768–1023 px : filtres horizontaux, grille 3 colonnes.
- ≥ 1024 px : filtres visibles, grille 4 colonnes.

### 6.8 Accessibilité

- Champ de recherche avec label visible ou `aria-label`.
- Boutons catégories avec `aria-pressed`.
- Drawer avec focus management et `aria-modal`.
- Grille annoncée comme liste de produits.
- Résultats annoncés via `aria-live="polite"`.

### 6.9 Comportements à préserver

- Lecture des query params `q` et `cat`.
- Navigation sans rechargement.
- Tri/filtres existants, s’ils sont réellement présents dans le composant.
- Ajout panier et favoris via `ProductCardComponent`.
- Aucun filtre fictif ne doit être ajouté.

### 6.10 Critères d’acceptation

1. `?q=...` et `?cat=...` fonctionnent après la refonte.
2. Le nombre affiché correspond aux résultats réels.
3. Le drawer mobile ferme avec Escape et bouton de fermeture.
4. Les cartes gardent le ratio 4:5.
5. Les états vides/erreur sont testables sans modifier Supabase.
6. Aucun tri ou filtre non implémenté n’est affiché.

---

## 7. Page — Fiche produit `/produit/:id`

### 7.1 Objectif

Donner envie d’acheter, rassurer sur le produit et rendre l’ajout au panier évident sur desktop comme sur mobile.

### 7.2 Fichiers existants

- `MERKEY/src/app/features/product-detail/product-detail.component.html`
- `MERKEY/src/app/features/product-detail/product-detail.component.ts`
- `MERKEY/src/app/features/product-detail/product-detail.component.css`
- `MERKEY/src/app/core/services/product.service.ts`
- `MERKEY/src/app/core/services/cart.service.ts`
- `MERKEY/src/app/core/services/wishlist.service.ts`
- `MERKEY/src/app/shared/components/product-card/product-card.component.*`

### 7.3 Nouveaux composants proposés

- `ProductGalleryComponent` : image principale, miniatures, zoom, navigation clavier.
- `LightboxComponent` : affichage plein écran de l’image.
- `MobileBuyBarComponent` : barre d’achat fixe en bas sur mobile.

### 7.4 Structure

Desktop :

1. Fil d’Ariane texte.
2. Deux colonnes 52 % galerie / 48 % informations, gouttière 56 px.
3. Sous les colonnes : onglets Description, Caractéristiques, Livraison.
4. Produits associés.

Mobile :

1. Galerie.
2. Informations produit.
3. Barre d’achat fixe.
4. Onglets.
5. Produits associés.

### 7.5 Spécification visuelle

**Galerie**

- Image principale : ratio 4:5, fond `#DCE8F5`, rayon 16 px.
- Miniatures : 4 maximum visibles, 64 × 80 px, rayon 8 px, bordure 1 px `#E7E1D8`.
- Miniature active : bordure 2 px `#202020`.
- Desktop : miniatures verticales à gauche de l’image principale.
- Mobile : miniatures horizontales sous l’image, défilement horizontal.
- Zoom au survol desktop uniquement, 1,5× maximum, sans déformation.
- Lightbox : fond `#202020E6`, image centrée, fermeture au clic extérieur et avec Escape.

**Informations**

- Catégorie : 12 px `#C6A77B`, lettres majuscules.
- H1 : 34–42 px `#202020`.
- Prix : 24–28 px Manrope 700 ; ancien prix barré 14 px `#77736D`.
- Note : ne pas afficher d’étoiles si aucune donnée réelle de note.
- Stock : pastille `#267A52` pour disponible, `#C74747` pour épuisé ; toujours avec texte.
- Quantité : contrôle 40 × 44 px, bordure `#E7E1D8`, rayon 8 px.
- CTA primaire pleine largeur dans la colonne information, hauteur 52 px.
- Favori : icône 44 × 44 px, bordure `#E7E1D8`, rayon 8 px.
- WhatsApp : lien secondaire sous les CTA, texte 13 px.

**Onglets**

- Hauteur 48 px.
- Onglet actif : texte `#202020`, bordure basse 2 px `#C6A77B`.
- Contenu : 15–16 px, ligne 1,6, max-width 760 px.
- Pas d’information de livraison ou de garantie non vérifiable.

**MobileBuyBarComponent**

- Fixe en bas, hauteur 72 px, fond `#FFFFFF`, bordure haute 1 px `#E7E1D8`.
- Contenu : prix à gauche, bouton « Ajouter au panier » à droite.
- Ne pas masquer le dernier élément de contenu : padding-bottom 88 px sur la page.

### 7.6 Variantes

- Ne pas inventer de sélecteur de couleur, taille ou verre si `Product` ne contient pas de données correspondantes.
- Si des variantes sont ajoutées plus tard, ce sera une évolution fonctionnelle distincte.

### 7.7 États

- Loading : skeleton galerie + zones texte.
- Not found : H1 « Produit introuvable », lien retour catalogue.
- Error : message « Impossible de charger ce produit. », bouton réessayer.
- Stock épuisé : bouton désactivé, message clair, lien WhatsApp.
- Quantité : minimum 1, maximum `product.stock`, cohérent avec `increment()`.

### 7.8 Responsive

- ≥ 1024 px : deux colonnes + miniatures verticales.
- 768–1023 px : deux colonnes plus serrées, miniatures horizontalement.
- < 768 px : une colonne + barre fixe.

### 7.9 Accessibilité

- Galerie navigable au clavier.
- Image principale avec `alt` dynamique incluant le nom produit.
- Lightbox avec focus piégé et retour de focus.
- Onglets avec `role="tablist"`, `role="tab"`, `aria-selected`.
- Contrôle quantité avec labels explicites.

### 7.10 Comportements à préserver

- `loadProduct(id)` via `route.paramMap`.
- `selectedImage`, `images`, `selectImage()`.
- `quantity`, `decrement()`, `increment()`.
- `addToCart()`, `buyNow()`.
- `toggleFavorite()` et toasts associés.
- `related` via `getRelated(product)`.
- `activeTab` et ses trois valeurs.

### 7.11 Critères d’acceptation

1. L’ajout au panier respecte le stock.
2. `buyNow()` mène au panier avec la bonne quantité.
3. La barre mobile ne recouvre pas le contenu.
4. La galerie fonctionne au clavier.
5. Aucune variante fictive n’apparaît.
6. Les produits associés utilisent `ProductCardComponent`.
7. Les états introuvable/erreur sont compréhensibles.
8. Le CSS de la page reste sous le budget Angular.

---

## 8. Page — Panier `/panier`

### 8.1 Objectif

Rendre la commande simple et rassurante, avec un récapitulatif clair, un paiement à la livraison explicite et un fallback WhatsApp.

### 8.2 Fichiers existants

- `MERKEY/src/app/features/cart/cart.component.html`
- `MERKEY/src/app/features/cart/cart.component.ts`
- `MERKEY/src/app/features/cart/cart.component.css`
- `MERKEY/src/app/core/services/cart.service.ts`
- `MERKEY/src/app/core/services/order.service.ts`
- `MERKEY/src/app/core/config/site.config.ts`

### 8.3 Nouveaux composants proposés

- `CheckoutStepperComponent` : indicateur Panier → Informations → Confirmation.
- `OrderSummaryComponent` : récapitulatif pivot.
- `OrderConfirmationPanelComponent` : confirmation avec référence et lien suivi.

### 8.4 Structure

Desktop :

1. H1 « Votre panier ».
2. Stepper horizontal.
3. Deux colonnes 60 % articles + informations / 40 % récapitulatif.
4. Confirmation remplace le formulaire après création.

Mobile :

1. H1.
2. Stepper compact.
3. Articles.
4. Informations.
5. Récapitulatif fixe ou collé en bas de contenu.
6. Confirmation en pleine largeur.

### 8.5 Spécification visuelle

**Stepper**

- Desktop : trois étapes horizontales, texte 13 px, pastilles numérotées 28 px.
- Étape active : pastille `#202020`, texte blanc ; libellé `#202020` graisse 600.
- Étape terminée : pastille `#C6A77B`, texte blanc.
- Étape à venir : pastille bordure `#E7E1D8`, texte `#77736D`.
- Mobile : libellés réduits, connexion entre pastilles 1 px `#E7E1D8`.

**Articles**

- Une ligne par produit, hauteur minimale 96 px.
- Miniature 80 × 100 px, rayon 8 px.
- Nom 15 px `#202020`, variante éventuelle 12 px `#77736D` seulement si réelle.
- Prix unitaire 13 px `#77736D`.
- Quantité contrôle 32 × 36 px.
- Bouton supprimer icône seule avec `aria-label`.
- Séparateur bas 1 px `#E7E1D8`.

**Code promo**

- Champ 240 px + bouton secondaire.
- Erreur 12 px `#C74747`.
- Succès via toast et code appliqué visible dans le récapitulatif.
- Message d’aide : « Essayez MERKEY10 » uniquement si `SITE.commerce.promo.code` est bien ce code.

**Formulaire**

- Champs : nom complet, téléphone, ville, note.
- Deux colonnes desktop pour nom/téléphone, ville pleine largeur.
- Hauteur champ 48 px, rayon 8 px, bordure `#E7E1D8`.
- Label 13 px visible.
- Wire exact : `customerName`, `customerPhone`, `customerCity`, `note`.

**Récapitulatif**

- Fond `#FFFFFF`, bordure `#E7E1D8`, rayon 14 px, padding 24 px.
- Lignes : Sous-total, Réduction si applicable, Livraison, Total.
- Total 22–26 px Manrope 700, séparé par bordure haute 1 px.
- Message « Paiement à la livraison » avec icône PrimeIcons et fond `#DCE8F5`.

**Confirmation**

- Fond `#FFFFFF`, bordure `#E7E1D8`, rayon 16 px.
- Icône de succès 48 px `#267A52`.
- Titre « Commande enregistrée ».
- Référence en monospace 14 px sur fond `#F5F2EC`, padding 8–12 px.
- Bouton primaire « Suivre ma commande » vers `/suivi?ref=...&phone=...`.
- Lien WhatsApp secondaire.

### 8.6 États

- Panier vide : H1 « Votre panier est vide », lien Catalogue.
- Promo invalide : erreur inline.
- Validation : erreurs inline pour nom < 2 caractères et téléphone < 7 chiffres.
- Submitting : bouton désactivé, texte « Traitement… ».
- Erreur serveur : message `orderError`.
- Succès : `lastOrder`, panier vidé, toast.

### 8.7 Responsive

- < 768 px : une colonne, récapitulatif après formulaire, bouton final pleine largeur.
- ≥ 1024 px : deux colonnes, récapitulatif sticky `top: 96 px`.

### 8.8 Accessibilité

- Stepper avec `aria-current="step"`.
- Champs avec labels.
- Erreurs liées via `aria-describedby`.
- Bouton loading avec `aria-busy`.
- Confirmation annoncée via `role="status"` / `aria-live="polite"`.

### 8.9 Comportements à préserver

- `updateQuantity()`, `removeItem()`.
- `applyPromo()`, `removePromo()`.
- `placeOrder()` et validation actuelle.
- `createOrder({ customerName, customerPhone, customerCity, note, promoCode, items })`.
- `cartService.clear()` uniquement après succès.
- `orderViaWhatsApp()` et contenu du message.
- Aucun changement de logique de stock ou de statut.

### 8.10 Critères d’acceptation

1. Le stepper reflète l’étape réelle sans manipuler l’état de commande.
2. Le promo n’est appliqué que par `cartService.applyPromo()`.
3. La commande n’est créée qu’une seule fois par clic.
4. En cas d’erreur serveur, le panier n’est pas vidé.
5. Le lien de suivi utilise la référence retournée.
6. WhatsApp conserve les lignes produit et les totaux réels.
7. Le formulaire est utilisable au clavier.
8. Aucun paiement en ligne fictif n’est ajouté.

---

## 9. Page — Suivi `/suivi`

### 9.1 Objectif

Permettre à un client de suivre sa commande avec la référence et le téléphone utilisés lors de la commande, sans compte.

### 9.2 Fichiers existants

- `MERKEY/src/app/features/order-tracking/order-tracking.component.html`
- `MERKEY/src/app/features/order-tracking/order-tracking.component.ts`
- `MERKEY/src/app/features/order-tracking/order-tracking.component.css`
- `MERKEY/src/app/core/services/order.service.ts`
- `MERKEY/src/app/core/config/site.config.ts`
- `MERKEY/src/app/app.routes.ts`

### 9.3 Nouveaux composants proposés

- `TrackingStepperComponent` : stepper de statut aligné sur `statuses`.
- `StatusTimelineComponent` : timeline issue de `order_status_events`.

### 9.4 Structure

1. En-tête de page.
2. Formulaire référence + téléphone.
3. Résultat :
   - résumé commande ;
   - statut actuel ;
   - stepper ;
   - timeline ;
   - articles ;
   - totaux ;
   - support WhatsApp.
4. États erreur/vide.

### 9.5 Spécification visuelle

**En-tête**

- H1 40–48 px.
- Sous-titre 15–16 px : « Saisissez la référence de commande et le numéro utilisé lors de l’achat. ».

**Formulaire**

- Fond `#FFFFFF`, bordure `#E7E1D8`, rayon 14 px, padding 24–32 px.
- Deux champs côte à côte desktop, stacked mobile.
- Largeur max 720 px.
- Bouton primaire « Suivre ma commande ».

**Résumé commande**

- Carte fond `#FFFFFF`, rayon 14 px.
- Référence en haut à gauche, 18 px Manrope 700.
- Date 13 px `#77736D`.
- Badge statut à droite avec texte.
- Statut annulé : badge `#C74747` sur fond `#C7474714`.

**Stepper**

- Cinq étapes : En attente, Confirmée, En préparation, Expédiée, Livrée.
- Desktop horizontal, mobile vertical compact.
- Étape terminée : `#C6A77B`.
- Étape courante : `#202020` + anneau 2 px `#C6A77B`.
- Étape future : bordure `#E7E1D8`, texte `#77736D`.
- Si statut `cancelled`, aucune étape n’est marquée comme terminée ; badge annulé seul.

**Timeline**

- Liste verticale, une entrée par événement réel.
- Dates formatées via `formatDate()`.
- Pas d’événement inventé côté client.
- Séparateur vertical 1 px `#E7E1D8`, pastille 8 px.

**Articles et totaux**

- Même logique que le panier, en lecture seule.
- Aucun bouton de modification.
- Totaux alignés à droite.

**Support**

- Bloc fond `#DCE8F5`, rayon 12 px.
- Texte 14 px + lien WhatsApp via `whatsappSupport()`.

### 9.6 États

- Initial : formulaire vide.
- Loading : bouton `Traitement…`, `aria-busy`.
- Erreur validation : message sous le champ concerné.
- Erreur serveur : `error` signal.
- Résultat : `tracking` signal.
- Query params `ref` et `phone` : pré-remplissage et soumission automatique conservés.

### 9.7 Responsive

- ≥ 1024 px : formulaire 720 px centré, résultat deux colonnes 60/40.
- < 768 px : tout en une colonne, stepper vertical, CTA WhatsApp pleine largeur.

### 9.8 Accessibilité

- Formulaire avec labels.
- Erreurs annoncées via `aria-live`.
- Stepper avec `aria-current="step"`.
- Timeline sémantique `<ol>` ou équivalent.
- Lien WhatsApp avec texte explicite.

### 9.9 Comportements à préserver

- `submit()` et validation actuelle.
- `trackOrder(reference, phone)`.
- `statuses`, `statusLabels`, `statusIndex()`, `isDone()`, `isCurrent()`.
- Query params `ref`, `phone`.
- `formatDate()`.
- `whatsappSupport()`.
- Aucun accès direct aux événements sans RPC autorisé.

### 9.10 Critères d’acceptation

1. Une commande réelle est retrouvée avec référence + téléphone.
2. Un mauvais téléphone est refusé sans révéler la commande.
3. Le statut affiché correspond au retour serveur.
4. La timeline ne contient que des événements réels.
5. Le statut annulé n’affiche pas de progression verte.
6. Le lien WhatsApp préremplit la référence si disponible.
7. Le formulaire fonctionne au clavier et annonce ses erreurs.
8. Aucune logique RPC, migration ou RLS n’est modifiée.

---

## 10. Matrice finale des fichiers

### 10.1 Fichiers existants à modifier visuellement

| Fichier | Pages impactées |
| --- | --- |
| `MERKEY/src/styles.css` | Global |
| `MERKEY/src/index.html` | Global |
| `MERKEY/src/app/layout/header/header.component.*` | Global |
| `MERKEY/src/app/layout/footer/footer.component.*` | Global, accueil |
| `MERKEY/src/app/features/home/home.component.*` | Accueil |
| `MERKEY/src/app/features/products/products.component.*` | Catalogue |
| `MERKEY/src/app/features/product-detail/product-detail.component.*` | Fiche produit |
| `MERKEY/src/app/features/cart/cart.component.*` | Panier |
| `MERKEY/src/app/features/order-tracking/order-tracking.component.*` | Suivi |
| `MERKEY/src/app/shared/components/product-card/product-card.component.*` | Accueil, catalogue, produits associés |
| `MERKEY/src/app/shared/components/toast/toast.component.*` | Global |
| `MERKEY/angular.json` | Uniquement si budgets à ajuster, sinon inchangé |

### 10.2 Nouveaux composants proposés

| Composant | Page |
| --- | --- |
| `HeroSectionComponent` | Accueil |
| `SectionHeadingComponent` | Accueil, catalogue |
| `PromiseStripComponent` | Accueil |
| `FilterDrawerComponent` | Catalogue |
| `SkeletonCardComponent` | Catalogue, fiche produit |
| `ProductGalleryComponent` | Fiche produit |
| `LightboxComponent` | Fiche produit |
| `MobileBuyBarComponent` | Fiche produit |
| `CheckoutStepperComponent` | Panier |
| `OrderSummaryComponent` | Panier |
| `OrderConfirmationPanelComponent` | Panier |
| `TrackingStepperComponent` | Suivi |
| `StatusTimelineComponent` | Suivi |

### 10.3 Fichiers à ne pas modifier pour la refonte

- `MERKEY/src/app/core/config/site.config.ts`, sauf correction de contenu factuel explicitement validée.
- `MERKEY/src/app/core/services/cart.service.ts`, sauf correction de bug visuel lié à l’affichage.
- `MERKEY/src/app/core/services/order.service.ts`, sauf correction de bug d’affichage.
- Services Supabase, modèles de données, routes, migrations, RPC, triggers, RLS.

---

## 11. Points ambigus à valider avant implémentation

1. Les pages légales (CGV, confidentialité, livraison/retour) n’existent pas : ne pas les afficher dans le footer tant qu’elles ne sont pas créées.
2. Les témoignages sont neutralisés, pas supprimés : leur contenu doit être remplacé par des données réelles ou masqué par `SITE.features.showTestimonials`.
3. Les variantes produit ne sont pas documentées dans le modèle : ne pas créer de sélecteur.
4. Les assets disponibles doivent être inventoriés précisément avant de choisir l’image du hero ; ce document n’impose aucun fichier image précis.
5. Le code promo affiché doit être vérifié contre `SITE.commerce.promo.code` au moment de l’implémentation.
