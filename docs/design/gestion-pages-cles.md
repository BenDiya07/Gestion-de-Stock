# Gestion de stocks — Pages clés

Statut : **spécification à valider avant implémentation**.  
Projet : `D:\CODING\Gestion de stocks magasin (Community)` (ci-après `GESTION`).  
Référence commune : `docs/design/00-identite-transverse.md`.  
Ce document est entièrement textuel : aucune image de référence n’est nécessaire pour l’implémenter.

---

## 1. Périmètre

Pages couvertes :

1. Shell global : sidebar, header, zone de contenu.
2. Tableau de bord `/`.
3. Modèle commun des tableaux, filtres, badges et panneaux de détail.
4. Produits `/products`
5. Commandes `/orders`
6. Ventes `/sales`
7. Approvisionnements `/supplies`
8. Fournisseurs `/suppliers`
9. Boutiques `/stores`
10. Clients `/clients`
11. Utilisateurs `/users`
12. Historique `/history`
13. Prévisions `/predictions`

---

## 2. Architecture réelle à conserver

Stack et contraintes :

- React 18, Vite, TypeScript, React Router.
- Tailwind v4 CSS-first, sans `tailwind.config.js`.
- shadcn/Radix pour UI, Lucide React pour icônes, Recharts pour graphiques.
- Sonner pour toasts.
- Supabase via StoreContext/AuthContext et services.
- Ne pas remplacer Tailwind v4 par une configuration legacy.
- Ne pas modifier RPC, migrations, triggers, RLS, rôles, permissions, stock, transferts, commandes.

Fichiers structurants existants :

| Fichier | Rôle |
| --- | --- |
| `GESTION/src/styles/theme.css` | Tokens Tailwind actuels |
| `GESTION/src/styles/index.css` | Imports globaux |
| `GESTION/src/styles/tailwind.css` | Tailwind v4 CSS-first |
| `GESTION/index.html` | Meta et polices |
| `GESTION/src/app/layouts/MainLayout.tsx` | Shell, sidebar, mobile drawer |
| `GESTION/src/app/components/PageHeader.tsx` | En-tête de page |
| `GESTION/src/app/components/ui/sidebar.tsx` | Primitive shadcn sidebar |
| `GESTION/src/app/components/ui/table.tsx` | Table primitive |
| `GESTION/src/app/components/ui/badge.tsx` | Badge primitive |
| `GESTION/src/app/components/ui/button.tsx` | Bouton primitive |
| `GESTION/src/app/components/ui/dialog.tsx` | Dialog shadcn |
| `GESTION/src/app/components/ui/alert-dialog.tsx` | Confirmation shadcn |
| `GESTION/src/app/components/ui/sheet.tsx` | Panneau latéral |
| `GESTION/src/app/context/StoreContext.tsx` | Données et actions métier |
| `GESTION/src/app/context/AuthContext.tsx` | Authentification |
| `GESTION/src/app/types/index.ts` | Types applicatifs |
| `GESTION/src/app/types/db.ts` | Types Supabase |
| `GESTION/supabase/` | Schéma, migrations, RPC, RLS — hors périmètre visuel |

---

## 3. Système visuel Gestion cible

### 3.1 Tokens

À centraliser dans `GESTION/src/styles/theme.css`.

| Token cible | Valeur | Usage |
| --- | --- | --- |
| `--background` | `#F7F9FC` | Fond application |
| `--card` | `#FFFFFF` | Cartes et panneaux |
| `--primary` | `#315DAD` | Actions et liens |
| `--primary-dark` | `#244987` | Hover, actif |
| `--sidebar` | `#172033` | Navigation |
| `--foreground` | `#172033` | Texte fort |
| `--muted-foreground` | `#667085` | Texte secondaire |
| `--border` | `#E4E9F1` | Bordures |
| `--muted` | `#F0F3F8` | Surfaces secondaires |
| `--success` | `#16845B` | Succès, stock disponible |
| `--warning` | `#B7791F` | Stock faible, attention |
| `--danger` | `#C63C45` | Erreur, rupture, annulation |

Remplacement attendu :

- Ancien navy/or `#0c1220` / `#c0a062` → palette ci-dessus.
- Ancien `font-display: Fraunces` → Inter.
- `font-sans` → Inter.

### 3.2 Typographie

| Rôle | Taille | Graisse | Couleur |
| --- | --- | --- | --- |
| Titre page | 24–28 px | 600 | `#172033` |
| Sous-titre page | 14 px | 400 | `#667085` |
| Eyebrow | 11–12 px | 600 | `#315DAD`, capitales |
| Titre carte | 14–16 px | 600 | `#172033` |
| Valeur KPI | 26–30 px | 700 | `#172033` |
| Corps | 14 px | 400 | `#172033` |
| Metadata | 12 px | 400 | `#667085` |
| En-tête tableau | 11–12 px | 600 | `#667085` |

### 3.3 Dimensions

| Élément | Valeur |
| --- | --- |
| Sidebar desktop | 248–264 px |
| Sidebar compact | 72 px |
| Header supérieur | 64 px |
| Contenu padding | 24 px mobile, 32 px desktop |
| Hauteur champ | 36–40 px |
| Hauteur bouton | 36–40 px |
| Hauteur ligne tableau | 48–56 px |
| Rayon carte/champ | 8–12 px |
| Gap grille KPI | 16 px |
| Gap sections | 24 px |

### 3.4 Ombres

- Cartes : aucune ombre par défaut, bordure 1 px `#E4E9F1`.
- Popover/dialog/sheet : `0 12px 32px rgba(23, 32, 51, 0.14)`.
- Sidebar mobile : ombre forte acceptable car surface modale.

---

## 4. Shell global

### 4.1 Sidebar

Fichiers existants :

- `GESTION/src/app/layouts/MainLayout.tsx`
- `GESTION/src/app/components/ui/sidebar.tsx`

État réel :

- Navigation plate de 11 entrées.
- `Prévisions` apparaît une seule fois dans le tableau actuel.
- Logo texte « Merkey » + « Lunetterie · Kinshasa ».
- Badge de stock faible sur le lien Dashboard.
- Profil utilisateur en bas avec initiale, nom, rôle, déconnexion.

Cible :

- Fond `#172033`.
- Logo en haut, hauteur 56–64 px, texte « Merkey » 18–20 px Inter 600, sous-texte 10–11 px `#667085`.
- Groupes :

| Groupe | Entrées |
| --- | --- |
| Général | Tableau de Bord |
| Catalogue | Produits |
| Inventaire | Approvisionnements, Boutiques |
| Commerce | Ventes, Commandes, Clients |
| Partenaires | Fournisseurs |
| Intelligence | Prévisions |
| Administration | Utilisateurs, Historique |

Règle absolue : **une seule entrée « Prévisions »**, dans « Intelligence ». Ne pas la remettre dans « Inventaire ».

- Titre de groupe : 10–11 px, `#667085`, capitales, letter-spacing 0,08em.
- Lien : hauteur 40–44 px, rayon 8 px, icône 18 px, texte 13–14 px.
- Lien actif : fond `#FFFFFF14`, texte `#FFFFFF`, barre latérale 3 px `#315DAD`.
- Hover : fond `#FFFFFF0A`.
- Mode compact : 72 px, icônes centrées, tooltips au survol.
- Badge stock faible : conservé sur Tableau de Bord, fond `#C63C45`, texte blanc.

Comportements à préserver :

- Routes existantes.
- Fermeture du drawer mobile au clic sur un lien.
- Escape ferme le drawer.
- `body.overflow = hidden` pendant ouverture mobile.
- Déconnexion via `signOut()`.
- Nom et rôle de `currentUser`.

Nouveaux composants proposés :

- `NavGroup.tsx` : groupe de liens avec titre.
- `SidebarUserCard.tsx` : extraction du bloc profil.

### 4.2 Header supérieur

État réel :

- Pas de header supérieur sur desktop.
- Mobile : header avec logo et bouton menu.

Cible :

- Desktop : hauteur 64 px, fond `#FFFFFF`, bordure basse `#E4E9F1`.
- Gauche : bouton collapse/expand sidebar 36 × 36 px + breadcrumb texte.
- Centre : **aucun contrôle fictif**.
- Droite : profil utilisateur existant ou initiale, déconnexion accessible dans menu.
- Breadcrumb : 12–13 px `#667085`, élément courant `#172033`.

Fonctionnalités absentes à ne pas afficher :

- Recherche globale : ne pas afficher de champ global.
- Notifications : ne pas afficher de cloche.
- Sélecteur de boutique : ne pas afficher de menu de boutique global.

Si ces fonctions sont ajoutées plus tard, ce sera une évolution fonctionnelle distincte.

### 4.3 Zone de contenu

- Fond `#F7F9FC`.
- Padding 24 px mobile, 32 px desktop.
- Largeur max non imposée : s’étendre dans l’espace disponible.
- PageHeader existant : eyebrow 11 px, titre 24–28 px, sous-titre 14 px.
- Espacement entre PageHeader et contenu : 24 px.

Fichier existant : `GESTION/src/app/components/PageHeader.tsx`.

---

## 5. Modèle commun — tableaux, filtres, badges, sheets

### 5.1 Barre d’outils

Fichier existant à étendre : `GESTION/src/app/components/ui/input.tsx`, `button.tsx`, `badge.tsx`.  
Nouveaux composants proposés : `DataTableToolbar.tsx`.

Structure :

1. Recherche locale à gauche, 240–320 px.
2. Filtres réels au centre.
3. Actions à droite : bouton primaire « Ajouter », export si réellement implémenté.
4. Compteur « X éléments » sous ou à droite de la barre.

Règles :

- Pas de filtre visible sans comportement réel.
- Pas d’export simulé.
- Placeholder du champ : « Rechercher un nom, une référence… » selon la page.
- Boutons secondaires rayon 8 px, hauteur 36–40 px.

### 5.2 Tableau

Fichier existant : `GESTION/src/app/components/ui/table.tsx`.

- En-tête : fond `#F7F9FC`, texte 11–12 px graisse 600.
- Ligne : 48–56 px, bordure basse `#E4E9F1`.
- Hover : `#F0F3F8`.
- Cellules : padding horizontal 12–16 px.
- Colonne d’actions : droite, largeur fixe 96–120 px, menu à trois points.
- Responsive mobile : cartes empilées ou tableau avec défilement horizontal ; choisir par page.

### 5.3 Badges

Fichier existant : `GESTION/src/app/components/ui/badge.tsx`.

Nouveau composant proposé : `StatusBadge.tsx` **ou** extension du badge existant. Préférer l’extension du fichier existant.

Mapping cible :

| Statut | Couleur |
| --- | --- |
| Disponible / complété / livré / actif | `#16845B` sur fond `#16845B14` |
| En attente | `#B7791F` sur fond `#B7791F14` |
| En cours / préparation / expédié | `#315DAD` sur fond `#315DAD14` |
| Annulé / épuisé / erreur | `#C63C45` sur fond `#C63C4514` |
| Neutre / brouillon | `#667085` sur fond `#F0F3F8` |

Toujours avec texte lisible.

### 5.4 Dialogs, sheets et confirmations

Fichiers existants :

- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/alert-dialog.tsx`
- `GESTION/src/app/components/ui/sheet.tsx`

Règles :

- Création/édition courte : Dialog centré 480–640 px.
- Détail riche : Sheet droit 420–520 px.
- Suppression : AlertDialog, jamais `window.confirm()`.
- Focus management complet, Escape ferme, retour de focus.
- Bouton destructif à droite, bouton Annuler à gauche.

---

## 6. Page — Tableau de bord `/`

### 6.1 Objectif

Offrir une vue synthétique des indicateurs et alertes sans modifier leur calcul.

### 6.2 Fichiers existants

- `GESTION/src/app/pages/Dashboard.tsx`
- `GESTION/src/app/components/PageHeader.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/card.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 6.3 Nouveaux composants proposés

- `KpiCard.tsx`
- `ActivityList.tsx`
- `LowStockList.tsx`

### 6.4 Structure cible

1. PageHeader : eyebrow « Vue d’ensemble », titre « Tableau de Bord », sous-titre actuel.
2. Grille de 4 KPI.
3. Deux colonnes desktop :
   - gauche : activité récente ou graphique réel si données historiques disponibles ;
   - droite : alertes stock faible et approvisionnements en attente.
4. Actions rapides : seulement si elles pointent vers des routes existantes.

### 6.5 Spécification visuelle

**KPI**

- Grille 4 colonnes desktop, 2 tablet, 1 mobile.
- Carte : fond `#FFFFFF`, bordure 1 px `#E4E9F1`, rayon 12 px, padding 20 px.
- Icône 20 px dans carré 36 × 36 px, fond `#F0F3F8`, couleur `#315DAD` pour toutes les cartes.
- Valeur 26–30 px Inter 700 `#172033`.
- Libellé 12 px `#667085`.
- Aucune couleur différente par KPI.

**Libellés et calculs existants à documenter sans corriger**

| Libellé actuel | Comportement réel |
| --- | --- |
| `Produits en Stock` | Somme des `product.stock`, pas nombre de références produits |
| `Ventes du Mois` | Toutes les ventes `completed`, sans filtre mensuel |
| `Alertes Stock Bas` | Nombre de produits avec `stock < minStock` |
| `Utilisateurs Actifs` | Nombre d’utilisateurs `active` |

Ces libellés doivent rester tels quels pendant la refonte. Toute correction métier doit être proposée séparément.

**Graphique**

- Recharts est disponible dans `package.json`.
- N’afficher un graphique que si des données temporelles réelles existent.
- Si aucune série fiable n’est disponible, ne pas afficher de graphique décoratif.
- Si graphique : hauteur 260–320 px, ligne primaire `#315DAD`, grille `#E4E9F1`, axes `#667085`.

**Alertes**

- Liste verticale.
- Chaque ligne : icône alerte, texte 13 px, badge statut.
- Ligne cliquable seulement si une route réelle existe.
- Empty state : « Aucune alerte stock pour le moment. »

### 6.6 Responsive

- ≥ 1024 px : deux colonnes 60/40.
- < 1024 px : une colonne.
- KPI : 4 / 2 / 1 colonnes.

### 6.7 Accessibilité

- KPI avec texte lisible, pas seulement couleur/icône.
- Graphique avec `aria-label` ou tableau de données équivalent.
- Alertes annoncées via liste sémantique.

### 6.8 Comportements à préserver

- Tous les calculs de `Dashboard.tsx`.
- `lowStockProducts`, `totalProducts`, `totalSalesValue`, `recentSales`, `pendingSupplies`.
- Navigation existante si présente.

### 6.9 Critères d’acceptation

1. Les quatre KPI gardent leurs libellés et leurs valeurs calculées actuelles.
2. Aucune couleur différente n’est utilisée par KPI.
3. Aucun graphique fictif n’apparaît.
4. Les alertes stock affichent un empty state honnête.
5. Le dashboard reste lisible à 360 px.
6. `npm run typecheck` et `npm run test` restent verts.

---

## 7. Page — Produits `/products`

### 7.1 Objectif

Gérer le catalogue et la vitrine sans casser les uploads, catégories, galeries niPermissions.

### 7.2 Fichiers existants

- `GESTION/src/app/pages/Products.tsx`
- `GESTION/src/services/products.service.ts`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 7.3 Nouveaux composants proposés

- `ProductFormDialog.tsx`
- `ProductGalleryEditor.tsx`
- `StatusBadge.tsx` ou extension de `badge.tsx`.

### 7.4 Structure cible

1. PageHeader : eyebrow « Catalogue », titre « Produits », sous-titre actuel.
2. Barre d’outils : recherche locale, catégorie si réelle, bouton « Nouveau produit ».
3. Tableau.
4. Dialog création/édition.

### 7.5 Spécification visuelle

- Colonnes : Produit, SKU, Catégorie, Prix, Stock, Statut, Actions.
- Produit : miniature 40 × 50 px, nom 13 px, sous-texte 11 px si nécessaire.
- Stock : texte + badge ; seuil bas `#B7791F`, rupture `#C63C45`, normal `#16845B`.
- Statut vitrine : actif/inactif/featured/new avec badges textuels.
- Dialog : largeur 640–720 px, scroll interne, pied fixe avec Annuler/Enregistrer.
- Champs : nom, SKU, catégorie, prix, coût, stock, stock minimal, fournisseur, description, image, galerie, caractéristiques, `isFeatured`, `isNew`, `isActive`.
- Catégories réelles : `Anti-lumière bleue`, `Photogrey`, `Lunettes de soleil`, `Accessoires`.
- Galerie : vignettes 72 × 88 px, bouton supprimer, champ URL manuelle, upload multiple.
- Taille max image : 5 Mo, message d’erreur actuel conservé.

### 7.6 Responsive

- Desktop : tableau.
- Mobile : cartes produit avec nom, SKU, stock, badge et menu actions.
- Dialog mobile : sheet plein écran ou dialog 100 % largeur avec padding 16 px.

### 7.7 États

- Loading : skeleton ou message sobre.
- Empty : « Aucun produit trouvé. »
- Upload : `Loader2`, bouton désactivé.
- Mode démo : message actuel « Connectez Supabase pour téléverser des images. »
- Erreur upload : toast actuel.

### 7.8 Comportements à préserver

- `handleOpenDialog`, `handleImageUpload`, `handleGalleryUpload`.
- `addGalleryUrl`, `removeGalleryImage`, `validateImage`.
- `PRODUCT_CATEGORIES` et `MAX_IMAGE_SIZE`.
- Autorisations `admin`/`manager`.
- `addProduct`, `updateProduct`, `deleteProduct`.
- Aucune suppression de produit sans confirmation.

### 7.9 Critères d’acceptation

1. Upload image simple et multiple fonctionne comme avant.
2. URL manuelle accepte uniquement http(s) ou chemin `/`.
3. Galerie affiche les images réelles sans duplication.
4. Les rôles non autorisés ne voient pas les actions qu’ils ne peuvent pas faire.
5. Suppression passe par AlertDialog au lieu de `window.confirm()`.
6. Aucun champ catalogue n’est perdu.
7. Les tests et le typecheck passent.

---

## 8. Page — Commandes `/orders`

### 8.1 Objectif

Traiter les commandes Merkey avec filtres, historique, transitions contrôlées et contact WhatsApp.

### 8.2 Fichiers existants

- `GESTION/src/app/pages/Orders.tsx`
- `GESTION/src/app/types/index.ts`
- `GESTION/src/app/types/db.ts`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 8.3 Nouveaux composants proposés

- `OrderTimeline.tsx`
- `OrderStatusActions.tsx`

### 8.4 Structure cible

1. PageHeader : eyebrow « Vitrine », titre « Commandes en ligne », sous-titre actuel.
2. Trois KPI compacts : En attente, Livrées, Chiffre d’affaires.
3. Barre d’outils : recherche locale, filtre statut.
4. Tableau.
5. Dialog détail commande avec timeline et actions.

### 8.5 Spécification visuelle

- KPI : 3 colonnes desktop, 1 colonne mobile, fond `#FFFFFF`, bordure `#E4E9F1`.
- Icônes KPI dans carré `#F0F3F8`, couleur `#315DAD` pour les trois.
- Filtre statut : Select shadcn, largeur 180–220 px.
- Colonnes : Référence, Client, Téléphone, Statut, Total, Date, Actions.
- Référence 13 px, monospace ouInter 600.
- Statut via badge texte.
- Dialog détail : 640–720 px, deux sections :
  - résumé client/livraison/totaux ;
  - timeline des événements.
- Timeline : une ligne par `OrderStatusEvent`, date `format` lisible, texte « De X vers Y ».
- Actions : boutons secondaires pour transitions autorisées ; aucunes pour statut terminal.
- WhatsApp : bouton outline avec icône `MessageCircle`, libellé « Contacter le client ».

### 8.6 Responsive

- Desktop : tableau.
- Mobile : cartes commande avec référence, client, statut, total, bouton « Voir ».
- Dialog mobile : plein écran.

### 8.7 États

- Empty : « Aucune commande trouvée. »
- Transition refusée : toast erreur actuel.
- Transition réussie : toast succès actuel.
- Statut terminal : aucun bouton de transition.

### 8.8 Comportements à préserver

- `STATUS_LABELS`, `STATUS_CLASSES`, `STATUS_OPTIONS`.
- `ALLOWED_TRANSITIONS` exactement.
- `handleStatusChange()` et ses toasts.
- `whatsappOrderLink()` avec `MERKEY_WHATSAPP = '243828498126'`.
- `updateOrderStatus()` via `StoreContext`.
- Ajout local d’un `OrderStatusEvent` dans le dialog ouvert.
- Recherche sur référence, nom, téléphone, ville.

### 8.9 Critères d’acceptation

1. Aucune transition interdite n’est proposée.
2. Le statut annulé reste terminal.
3. La timeline affiche uniquement les événements réels ou locaux cohérents.
4. Le lien WhatsApp contient la référence et le statut.
5. Le filtre statut fonctionne avec la recherche.
6. Aucun appel RPC direct n’est ajouté dans la page.
7. Les tests et le typecheck passent.

---

## 9. Page — Ventes `/sales`

### 9.1 Objectif

Consulter et gérer les ventes en conservant les règles métier existantes.

### 9.2 Fichiers existants

- `GESTION/src/app/pages/Sales.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`
- `GESTION/src/app/components/ui/alert-dialog.tsx`

### 9.3 Nouveaux composants proposés

- `SaleFormDialog.tsx`
- `DataTableToolbar.tsx`

### 9.4 Structure cible

1. PageHeader.
2. KPI réels : nombre de ventes, total complété, panier moyen si calculable.
3. Barre d’outils : recherche, filtre statut, bouton « Nouvelle vente ».
4. Tableau : Référence, Client, Boutique, Total, Statut, Date, Actions.
5. Dialog formulaire et AlertDialog suppression.

### 9.5 Règles spécifiques

- Ne pas modifier le calcul du total.
- Ne pas modifier la validation du stock.
- Ne pas modifier le statut `completed`.
- Remplacer les `window.confirm()` par AlertDialog.
- Badges : complété vert, en attente ambre, annulé rouge.

### 9.6 Responsive

- Tableau desktop, cartes mobile.
- Dialog mobile en plein écran.

### 9.7 Critères d’acceptation

1. Les ventes affichées et leurs totaux restent identiques.
2. La création de vente respecte le stock et les boutiques.
3. La suppression demande confirmation via shadcn.
4. Aucun filtre non réellement implémenté n’est visible.
5. Typecheck et tests verts.

---

## 10. Page — Approvisionnements `/supplies`

### 10.1 Objectif

Suivre les entrées de stock et les fournisseurs sans toucher aux mouvements de stock.

### 10.2 Fichiers existants

- `GESTION/src/app/pages/Supplies.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 10.3 Nouveaux composants proposés

- `SupplyFormDialog.tsx`
- `StatusBadge.tsx` ou extension existante.

### 10.4 Structure cible

1. PageHeader.
2. KPI réels : en attente, reçues, valeur totale.
3. Filtres : statut, fournisseur si réel.
4. Tableau : Référence, Fournisseur, Produits, Boutique, Date, Statut, Actions.
5. Dialog création/édition, AlertDialog suppression.

### 10.5 Règles spécifiques

- Ne pas modifier la réception, la quantité ni `stock_movements`.
- Ne pas modifier les règles de transfert.
- Statut en attente ambre, reçu vert, annulé rouge.

### 10.6 Critères d’acceptation

1. Aucun mouvement de stock n’est créé ou modifié par la refonte.
2. Les statuts restent cohérents avec `StoreContext`.
3. La table est lisible à 360 px.
4. Les suppressions passent par AlertDialog.
5. Typecheck et tests verts.

---

## 11. Page — Fournisseurs `/suppliers`

### 11.1 Objectif

Gérer la liste des fournisseurs et leurs informations de contact.

### 11.2 Fichiers existants

- `GESTION/src/app/pages/Suppliers.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 11.3 Nouveaux composants proposés

- `SupplierFormDialog.tsx`
- `EntityDetailsSheet.tsx`

### 11.4 Structure cible

1. PageHeader avec bouton « Nouveau fournisseur ».
2. Recherche locale.
3. Tableau/cartes : Nom, Contact, Téléphone, Email, Produits associés, Actions.
4. Dialog création/édition, AlertDialog suppression.

### 11.5 Critères d’acceptation

1. Les liens et champs réels restent conservés.
2. Aucun fournisseur fictif n’est ajouté.
3. La suppression demande confirmation.
4. Le mode démo reste honnête.
5. Typecheck et tests verts.

---

## 12. Page — Boutiques `/stores`

### 12.1 Objectif

Consulter et gérer les points de vente et dépôts utilisés par les mouvements de stock.

### 12.2 Fichiers existants

- `GESTION/src/app/pages/Stores.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`

### 12.3 Nouveaux composants proposés

- `StoreFormDialog.tsx`
- `StoreStockSummary.tsx`

### 12.4 Structure cible

1. PageHeader.
2. Grille de cartes boutique : nom, localisation, nombre de produits, stock total, statut.
3. Tableau si plus de 6 boutiques.
4. Dialog création/édition.

### 12.5 Règles spécifiques

- Ne pas modifier les boutiques par défaut utilisées par les commandes.
- Ne pas modifier l’allocation de stock.
- Ne pas afficher de sélecteur global de boutique dans le header.

### 12.6 Critères d’acceptation

1. Les stocks affichés proviennent des données réelles.
2. Aucune modification visuelle ne change l’allocation.
3. Les actions restent protégées par les rôles existants.
4. Typecheck et tests verts.

---

## 13. Page — Clients `/clients`

### 13.1 Objectif

Consulter la base clients et retrouver un client à partir des ventes et commandes.

### 13.2 Fichiers existants

- `GESTION/src/app/pages/Clients.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/sheet.tsx`

### 13.3 Nouveaux composants proposés

- `ClientDetailsSheet.tsx`

### 13.4 Structure cible

1. PageHeader.
2. Recherche locale.
3. Tableau : Nom, Téléphone, Email, Ville, Commandes, Total achats, Actions.
4. Sheet latéral avec historique réel.

### 13.5 Critères d’acceptation

1. Les données client affichées restent réelles.
2. Aucune segmentation ou note fictive n’est ajoutée.
3. Le sheet affiche uniquement les achats/commandes existants.
4. Typecheck et tests verts.

---

## 14. Page — Utilisateurs `/users`

### 14.1 Objectif

Gérer les comptes internes et leurs rôles sans modifier RLS ni permissions côté serveur.

### 14.2 Fichiers existants

- `GESTION/src/app/pages/Users.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/context/AuthContext.tsx`
- `GESTION/src/app/components/ui/dialog.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 14.3 Nouveaux composants proposés

- `UserFormDialog.tsx`
- `UserRoleBadge.tsx`

### 14.4 Structure cible

1. PageHeader.
2. Tableau : Nom, Email, Rôle, Statut, Dernière connexion si réelle, Actions.
3. Dialog création/édition.
4. AlertDialog désactivation/suppression.

### 14.5 Règles spécifiques

- Ne pas modifier les rôles serveur.
- Ne pas afficher de permissions non réelles.
- Ne pas modifier `AuthContext`.

### 14.6 Critères d’acceptation

1. Les rôles affichés correspondent aux données réelles.
2. Aucune modification de RLS ou permissions.
3. Les actions sensibles sont confirmées.
4. Typecheck et tests verts.

---

## 15. Page — Historique `/history`

### 15.1 Objectif

Consulter les événements et journal d’activité existants.

### 15.2 Fichiers existants

- `GESTION/src/app/pages/History.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/ui/table.tsx`
- `GESTION/src/app/components/ui/badge.tsx`

### 15.3 Nouveaux composants proposés

- `ActivityList.tsx`
- `HistoryFilters.tsx`

### 15.4 Structure cible

1. PageHeader.
2. Filtres réels : type d’action, période, utilisateur si disponibles.
3. Liste verticale ou tableau : Date, Utilisateur, Action, Objet, Détail.
4. Empty state : « Aucune activité enregistrée. »

### 15.5 Critères d’acceptation

1. Aucun événement n’est fabriqué côté client.
2. Les filtres affichés correspondent à des données réelles.
3. La lecture reste possible sur mobile.
4. Typecheck et tests verts.

---

## 16. Page — Prévisions `/predictions`

### 16.1 Objectif

Présenter les prévisions disponibles avec une lecture claire et honnête de leur incertitude.

### 16.2 Fichiers existants

- `GESTION/src/app/pages/Predictions.tsx`
- `GESTION/src/app/context/StoreContext.tsx`
- `GESTION/src/app/components/PageHeader.tsx`
- `recharts` dans `package.json`

### 16.3 Nouveaux composants proposés

- `ForecastChart.tsx`
- `ForecastAssumptionNote.tsx`

### 16.4 Structure cible

1. PageHeader.
2. Note courte : « Estimations basées sur les données disponibles. »
3. Graphique réel si calculable.
4. Liste des produits concernés avec marge/confiance si réelle.
5. Empty state si pas assez de données.

### 16.5 Règles spécifiques

- Ne pas afficher de courbe décorative.
- Ne pas inventer de score de confiance.
- Ne pas modifier l’algorithme de prévision.
- Une seule entrée de navigation « Prévisions », dans le groupe Intelligence.

### 16.6 Critères d’acceptation

1. Le graphique utilise uniquement des données calculées réelles.
2. L’empty state est honnête si l’historique est insuffisant.
3. Aucun chiffre promu n’est fictif.
4. La sidebar ne contient qu’une seule entrée « Prévisions ».
5. Typecheck et tests verts.

---

## 17. Matrice finale des fichiers

### 17.1 Fichiers existants à modifier visuellement

| Fichier | Pages impactées |
| --- | --- |
| `GESTION/src/styles/theme.css` | Global |
| `GESTION/src/styles/index.css` | Global |
| `GESTION/index.html` | Global |
| `GESTION/src/app/layouts/MainLayout.tsx` | Shell |
| `GESTION/src/app/components/PageHeader.tsx` | Global |
| `GESTION/src/app/components/ui/button.tsx` | Global |
| `GESTION/src/app/components/ui/input.tsx` | Global |
| `GESTION/src/app/components/ui/badge.tsx` | Global |
| `GESTION/src/app/components/ui/table.tsx` | Listes |
| `GESTION/src/app/components/ui/dialog.tsx` | Formulaires |
| `GESTION/src/app/components/ui/alert-dialog.tsx` | Confirmations |
| `GESTION/src/app/components/ui/sheet.tsx` | Détails |
| `GESTION/src/app/pages/Dashboard.tsx` | Dashboard |
| `GESTION/src/app/pages/Products.tsx` | Produits |
| `GESTION/src/app/pages/Orders.tsx` | Commandes |
| `GESTION/src/app/pages/Sales.tsx` | Ventes |
| `GESTION/src/app/pages/Supplies.tsx` | Approvisionnements |
| `GESTION/src/app/pages/Suppliers.tsx` | Fournisseurs |
| `GESTION/src/app/pages/Stores.tsx` | Boutiques |
| `GESTION/src/app/pages/Clients.tsx` | Clients |
| `GESTION/src/app/pages/Users.tsx` | Utilisateurs |
| `GESTION/src/app/pages/History.tsx` | Historique |
| `GESTION/src/app/pages/Predictions.tsx` | Prévisions |

### 17.2 Nouveaux composants proposés

| Composant | Usage |
| --- | --- |
| `MerkeyBrand.tsx` | Logo commun dans le shell |
| `NavGroup.tsx` | Groupes sidebar |
| `SidebarUserCard.tsx` | Profil sidebar |
| `DataTableToolbar.tsx` | Recherche/filtres/actions |
| `StatusBadge.tsx` ou extension de `badge.tsx` | Badges métier |
| `EntityDetailsSheet.tsx` | Détail latéral |
| `KpiCard.tsx` | KPI uniformes |
| `ActivityList.tsx` | Activité récente / historique |
| `LowStockList.tsx` | Alertes stock |
| `ProductFormDialog.tsx` | Formulaire produit |
| `ProductGalleryEditor.tsx` | Galerie produit |
| `OrderTimeline.tsx` | Historique commande |
| `OrderStatusActions.tsx` | Transitions commande |
| `SaleFormDialog.tsx` | Formulaire vente |
| `SupplyFormDialog.tsx` | Formulaire approvisionnement |
| `SupplierFormDialog.tsx` | Formulaire fournisseur |
| `StoreFormDialog.tsx` | Formulaire boutique |
| `ClientDetailsSheet.tsx` | Détail client |
| `UserFormDialog.tsx` | Formulaire utilisateur |
| `UserRoleBadge.tsx` | Badge rôle |
| `HistoryFilters.tsx` | Filtres historique |
| `ForecastChart.tsx` | Graphique prévisions |
| `ForecastAssumptionNote.tsx` | Note d’hypothèse |

### 17.3 Fichiers hors périmètre visuel

- `GESTION/src/app/context/StoreContext.tsx`, sauf correction de bug d’affichage.
- `GESTION/src/app/context/AuthContext.tsx`.
- `GESTION/src/services/`.
- `GESTION/src/app/types/`, sauf type purement visuel si nécessaire.
- `GESTION/supabase/`.
- RPC, migrations, triggers, RLS, rôles, permissions, stock, transferts.

---

## 18. Points ambigus à valider avant implémentation

1. Les KPI du dashboard gardent leurs libellés et calculs actuels ; toute correction doit être une ticket métier séparé.
2. Recherche globale, notifications et sélecteur de boutique n’existent pas : ne pas les simuler.
3. « Prévisions » doit apparaître une seule fois, dans le groupe Intelligence.
4. Recharts est disponible, mais l’existence de données historiques fiables doit être vérifiée avant d’afficher un graphique.
5. Certaines pages utilisent encore des `window.confirm()` : la refonte doit les remplacer par AlertDialog sans changer l’action métier.
6. Les rôles et permissions réels doivent être vérifiés avant d’afficher ou masquer des actions.
