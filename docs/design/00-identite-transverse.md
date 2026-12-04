# 00 — Identité visuelle transverse

Statut : **spécification validée en phase d’analyse, à valider avant implémentation**.  
Périmètre : deux applications distinctes, un seul écosystème Supabase.  
Date : 2026-12-04.  
Ce document est une spécification textuelle. Il ne dépend d’aucune capture d’écran, maquette ou image de référence.

---

## 1. Rôle de ce document

Ce fichier est la référence commune pour la refonte visuelle de :

- **Merkey**, boutique e-commerce Angular 19 : `D:\CODING\Essaie Angular\Merkey\merkey`.
- **Gestion de stocks**, back-office React 18 : `D:\CODING\Gestion de stocks magasin (Community)`.

Il définit ce qui doit rester commun aux deux applications et ce qui doit au contraire être différencié. Les deux autres documents (`merkey-pages-cles.md` et `gestion-pages-cles.md`) déclinent ces règles page par page.

---

## 2. Principe directeur

Les deux applications appartiennent au même écosystème commercial, mais elles ne rendent pas le même service.

| Application | Objectif utilisateur | Résultat attendu |
| --- | --- | --- |
| Merkey | Découvrir, comparer et acheter des lunettes | Donner envie d’acheter |
| Gestion de stocks | Piloter, contrôler et traiter des données métier | Donner envie de travailler avec l’outil |

Merkey doit être perçue comme une **marque de lunettes premium**.  
Gestion de stocks doit être perçue comme un **logiciel SaaS professionnel**.

Il ne faut pas transformer le back-office en boutique, ni transformer Merkey en tableau de bord.

---

## 3. Cohérence de marque conservée

### 3.1 Logo

**État réel**

- Merkey possède un logo dans `D:\CODING\Essaie Angular\Merkey\merkey\public\images\logo.webp`.
- Le header Angular l’utilise dans `src/app/layout/header/header.component.html`.
- Le footer Angular l’utilise dans `src/app/layout/footer/footer.component.html`.
- Le back-office React utilise actuellement un emblème `Glasses` + texte dans `src/app/layouts/MainLayout.tsx`, fonction `Logo()`.

**Cible**

- Conserver le même nom de marque « Merkey » dans les deux applications.
- Utiliser une proportion logo/texte équivalente : hauteur visuelle 24 à 32 px, texte à droite ou sous le symbole, jamais étiré.
- Dans Gestion, l’identité doit rester sobre : emblème + « Merkey Inventory » ou « Merkey — Gestion » ; ne pas transformer la sidebar en espace marketing.

**Fichiers existants concernés**

- `D:\CODING\Essaie Angular\Merkey\merkey\public\images\logo.webp`
- `D:\CODING\Essaie Angular\Merkey\merkey\src\app\layout\header\header.component.html`
- `D:\CODING\Essaie Angular\Merkey\merkey\src\app\layout\footer\footer.component.html`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\layouts\MainLayout.tsx`

**Nouveau composant proposé**

- `src/app/components/MerkeyBrand.tsx` dans le projet React : composant unique pour emblème + nom, afin d’éviter de dupliquer le balisage dans la sidebar, le header et la page de connexion. À créer uniquement si l’implémentation le justifie ; sinon conserver la fonction `Logo()` existante.

### 3.2 Icônes

**État réel**

- Merkey utilise PrimeIcons via `primeicons/primeicons.css`, importé dans `src/styles.css`.
- Gestion utilise Lucide React dans les pages et composants, avec `lucide-react` présent dans `package.json`.

**Cible**

- Ne pas changer de bibliothèque d’icônes.
- Merkey : PrimeIcons, trait fin, taille 16 px pour les actions compactes, 20 px pour les actions principales.
- Gestion : Lucide React, `stroke-width` 1,75 à 2, tailles 16 px et 20 px.
- Aucune icône ne doit être utilisée seule sans `aria-label` ou texte visible lorsqu’elle déclenche une action.
- Pas d’emoji dans les interfaces.

### 3.3 Typographie commune

Les deux applications doivent utiliser **Inter** comme police de lecture commune. Merkey ajoute **Manrope** pour les titres seulement.

| Application | Titres | Texte |
| --- | --- | --- |
| Merkey | Manrope 600/700 | Inter 400/500/600 |
| Gestion | Inter 600/700 | Inter 400/500/600 |

Fichiers concernés :

- `D:\CODING\Essaie Angular\Merkey\merkey\src\styles.css` : remplacer l’import Poppins par Manrope + Inter.
- `D:\CODING\Essaie Angular\Merkey\merkey\src\index.html` : garder/corriger les preconnect Google Fonts.
- `D:\CODING\Gestion de stocks magasin (Community)\index.html` : conserver Inter, retirer Fraunces de l’usage visible.
- `D:\CODING\Gestion de stocks magasin (Community)\src\styles\theme.css` : `--font-sans: Inter`, `--font-display: Inter` ou suppression de `--font-display` si aucune référence restante.

### 3.4 Accessibilité commune

Objectif : WCAG 2.1 AA.

- Contraste texte courant : minimum 4,5:1.
- Contraste grands titres/icônes porteuses de sens : minimum 3:1.
- Focus visible sur tous les éléments interactifs : outline 2 px, offset 2 px, couleur primaire.
- Navigation clavier complète : Tab, Shift+Tab, Entrée, Espace, Escape pour fermetures.
- Labels visibles sur les champs ; `aria-label` si le label visuel n’existe pas.
- Dialogs et drawers avec focus management et retour de focus.
- Cibles tactiles minimum 40 × 40 px, idéalement 44 × 44 px.
- Respect de `prefers-reduced-motion` : réduire les transitions à 0–50 ms.
- Ne jamais transmettre une information重要 uniquement par la couleur : toujours ajouter texte ou icône.

### 3.5 Animations communes

| Interaction | Durée |
| --- | --- |
| Hover bouton/lien | 150–200 ms |
| Transition de menu | 180–220 ms |
| Ouverture dialog | 200 ms |
| Ouverture drawer/sheet | 200–300 ms |
| Toast | 200 ms |
| Reveal au scroll Merkey | 300–450 ms, une seule fois |

Interdictions :

- Pas d’animation permanente.
- Pas de parallaxe agressive.
- Pas d’éléments flottants décoratifs.
- Pas de compte à rebours fictif.
- Pas de mouvement qui gêne la lecture ou l’action.

---

## 4. Distinction des identités

### 4.1 Tableau de différenciation

| Critère | Merkey | Gestion de stocks |
| --- | --- | --- |
| Finalité | Vendre | Gérer |
| Ambiance | Premium, lifestyle, chaleureuse | Enterprise, analytique, efficace |
| Couleurs structurales | Ivoire, charbon, champagne, bleu doux | Blanc, bleu primaire, navy, gris clair |
| Fond général | `#F5F2EC` | `#F7F9FC` |
| Surface | `#FFFFFF` | `#FFFFFF` |
| Texte fort | `#202020` | `#172033` |
| Accent | `#C6A77B` | `#315DAD` |
| Densité | Confortable, aérée | Compacte, structurée |
| Typographie titres | Manrope | Inter |
| Navigation | Simple, peu de profondeur | Dense, groupée, rétractable |
| Images | Très importantes, lifestyle/produit | Fonctionnelles : miniatures et icônes |
| Cartes | Grandes, arrondies 12–18 px | Denses, arrondies 12 px |
| Ombres | Douces et rares | Très légères, surtout pour surfaces flottantes |
| Mobile | Priorité conversion | Priorité efficacité |

### 4.2 Merkey — identité

Mots-clés : élégant, minimaliste, chaleureux, moderne, confiance, lifestyle, fluidité d’achat.

Règles :

- Le champagne est un accent, jamais une couleur de fond dominante.
- Le charbon remplace l’ancien vert comme couleur structurante.
- L’ivoire donne la sensation premium.
- Le bleu doux sert uniquement aux zones informatives/de confiance.
- Pas de vert ni d’orange dominants.
- Pas de dégradés voyants.

### 4.3 Gestion — identité

Mots-clés : professionnel, structuré, précis, efficace, lisible, fiable, analytique, productivité.

Règles :

- Le bleu primaire reste discret : actions, liens, état actif.
- La sidebar navy structure l’application sans devenir décorative.
- Les tableaux sont denses mais lisibles.
- Une seule famille typographique.
- Pas de couleur différente par KPI.
- Pas de gradients décoratifs.

---

## 5. Systèmes de couleurs cibles

### 5.1 Merkey

| Rôle | Hex | Usage |
| --- | --- | --- |
| Fond principal | `#F5F2EC` | Fond ivoire général |
| Fond secondaire | `#FFFFFF` | Cartes, panneaux, zones de contenu |
| Charbon | `#202020` | Titres, textes importants, bouton primaire |
| Champagne | `#C6A77B` | Accent premium, bordures de boutons secondaires, détails |
| Bleu doux | `#DCE8F5` | Zones informatives, confiance, livraison |
| Texte secondaire | `#77736D` | Descriptions, métadonnées |
| Bordure | `#E7E1D8` | Séparateurs, contours de cartes |
| Succès | `#267A52` | Disponibilité, commande validée |
| Erreur | `#C74747` | Erreurs, indisponibilité |
| Avertissement | `#A97936` | Informations importantes |

Fichier cible : `D:\CODING\Essaie Angular\Merkey\merkey\src\styles.css`.

### 5.2 Gestion

| Rôle | Hex | Usage |
| --- | --- | --- |
| Fond principal | `#F7F9FC` | Fond application |
| Fond carte | `#FFFFFF` | Cartes, tableaux, panneaux |
| Primaire | `#315DAD` | Boutons, liens, actions principales |
| Primaire foncé | `#244987` | Hover, état actif |
| Sidebar / texte fort | `#172033` | Navigation, titres |
| Texte secondaire | `#667085` | Descriptions, metadata |
| Bordure | `#E4E9F1` | Séparateurs, tableaux |
| Fond secondaire | `#F0F3F8` | Surfaces secondaires |
| Succès | `#16845B` | Stock disponible, opération validée |
| Avertissement | `#B7791F` | Stock faible, attention |
| Danger | `#C63C45` | Rupture, erreur, annulation |
| Information | `#315DAD` | Information générale |

Fichier cible : `D:\CODING\Gestion de stocks magasin (Community)\src\styles\theme.css`.

---

## 6. Composants communs — règles de finition

### 6.1 Boutons

**Merkey**

- Primaire : fond `#202020`, texte `#FFFFFF`, hauteur 48–52 px, rayon 10 px, graisse 600, padding horizontal 20–28 px.
- Secondaire : fond transparent ou `#FFFFFF`, bordure 1 px `#C6A77B`, texte `#202020`, hover fond `#C6A77B14`.
- Tertiaire : sans fond, texte `#202020`, soulignement au hover.
- Destructif : texte et bordure `#C74747`, confirmation requise pour action importante.

**Gestion**

- Primaire : fond `#315DAD`, texte blanc, hauteur 36–40 px, rayon 8 px, graisse 600.
- Secondaire/outline : fond blanc, bordure `#E4E9F1`, texte `#172033`.
- Ghost : transparent, texte `#667085`, hover `#F0F3F8`.
- Destructif : `#C63C45`, confirmation via AlertDialog.

Fichiers existants :

- `D:\CODING\Essaie Angular\Merkey\merkey\src\styles.css`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\button.tsx`

### 6.2 Champs

- Hauteur Merkey : 48–52 px ; rayon 8 px ; bordure `#E7E1D8`.
- Hauteur Gestion : 36–40 px ; rayon 8 px ; bordure `#E4E9F1`.
- Label toujours visible au-dessus du champ, 12–13 px, graisse 500–600.
- Placeholder grammaticalement utile, jamais utilisé comme seul label.
- Focus : bordure primaire + outline 2 px.
- Erreur : bordure rouge, message sous le champ, `aria-describedby`.

Fichiers existants :

- `D:\CODING\Essaie Angular\Merkey\merkey\src\styles.css`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\input.tsx`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\select.tsx`

### 6.3 Cartes

**Merkey**

- Fond `#FFFFFF` ou `#F5F2EC`.
- Bordure 1 px `#E7E1D8`.
- Rayon 12–18 px.
- Ombre : `0 8px 24px rgba(32, 32, 32, 0.05)` uniquement si la carte doit sortir du fond.
- Padding interne : 16–24 px.

**Gestion**

- Fond `#FFFFFF`.
- Bordure 1 px `#E4E9F1`.
- Rayon 12 px.
- Ombre : `0 1px 2px rgba(23, 32, 51, 0.06)` uniquement pour cartes flottantes.
- Padding interne : 16–20 px.

Fichiers existants :

- `D:\CODING\Essaie Angular\Merkey\merkey\src\styles.css`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\card.tsx`

### 6.4 Badges

- Merkey : texte 11–12 px, graisse 600, rayon 6–8 px, fond pastel ou transparent, toujours avec texte.
- Gestion : même principe, rayon 6 px, hauteur 20–24 px.
- Ne jamais utiliser uniquement une couleur pour porter le sens.

Fichiers existants :

- `D:\CODING\Essaie Angular\Merkey\merkey\src\app\shared\components\product-card\product-card.component.css`
- `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\badge.tsx`

### 6.5 Tableaux

- Applicable uniquement à Gestion.
- Hauteur de ligne : 48–56 px.
- En-tête : fond `#F7F9FC`, texte 12 px, graisse 600, tri non requis sauf si réellement implémenté.
- Bordures horizontales `#E4E9F1`.
- Hover ligne : fond `#F0F3F8`.
- Actions dans un menu compact à trois points.
- Fichier existant : `D:\CODING\Gestion de stocks magasin (Community)\src\app\components\ui\table.tsx`.

---

## 7. Écarts réels identifiés avant rédaction

Ces écarts sont documentés ici pour éviter toute improvisation pendant l’implémentation.

### 7.1 Merkey

| Écart | État réel | Cible |
| --- | --- | --- |
| Palette | Vert/orange dominants dans `src/styles.css` et CSS de features | Ivoire/charbon/champagne/bleu doux |
| Typo | Poppins importée dans `src/styles.css` | Manrope titres, Inter texte |
| Boutons | Formes pill dans `src/styles.css` | Rayon 10 px |
| Hero | Cadre rotatif et cartes flottantes | Composition éditoriale sobre, deux colonnes |
| Témoignages | Flag `showTestimonials = false`, mais texte fictif figé dans le HTML | Conserver le code, neutraliser le contenu fictif, garder le flag |
| Fiche produit | Galerie sans zoom ni lightbox, pas de CTA mobile fixe | Galerie accessible + barre d’achat mobile |
| Panier | Confirmation simple, pas de stepper | Stepper Panier → Informations → Confirmation |
| Suivi | Couleurs hors tokens | Alignement tokens Merkey |
| Footer | Pas de liens légaux réels | À documenter comme absents, pas à simuler |

### 7.2 Gestion

| Écart | État réel | Cible |
| --- | --- | --- |
| Palette | Navy/or `#0c1220` / `#c0a062` | Bleu/blanc/navy `#315DAD` / `#F7F9FC` / `#172033` |
| Typo | Fraunces + Inter | Inter uniquement |
| Sidebar | Navigation plate dans `MainLayout.tsx` | Groupes, icônes, mode compact, tooltips |
| Header SaaS | Pas de header supérieur structuré | Header avec collapse, breadcrumb/titre, profil |
| Dashboard | Quatre couleurs de KPI, pas de graphique | KPI uniformes, graphique seulement si données réelles |
| KPI | « Produits en Stock » = somme d’unités ; « Ventes du Mois » = toutes ventes completed | Documenter sans corriger pendant la refonte |
| Badges/actions | Styles dispersés, `window.confirm()` | Centraliser, AlertDialog pour suppressions |
| Recherche globale | Absente | Ne pas afficher de recherche fictive |
| Notifications | Absentes | Ne pas afficher de cloche fictive |
| Sélecteur de boutique | Absent | Ne pas afficher de sélecteur fictif |

---

## 8. Comportements métier à protéger

Interdictions absolues pendant la refonte visuelle :

- Ne pas modifier les RPC Supabase.
- Ne pas modifier les migrations.
- Ne pas modifier les triggers.
- Ne pas modifier RLS.
- Ne pas modifier les rôles ou permissions sans nécessité démontrée.
- Ne pas modifier `stock_movements`.
- Ne pas modifier les règles de transfert de stock.
- Ne pas modifier la déduction ou la restauration de stock.
- Ne pas modifier la création de commande.
- Ne pas modifier le suivi de commande.
- Ne pas remplacer des données réelles par des données de démonstration.
- Ne pas ajouter faux avis, fausses notes, faux chiffres ou fonctionnalités fictives.
- Ne pas supprimer de fonctionnalité existante pour simplifier le design.

Toute évolution fonctionnelle doit être proposée séparément et validée avant implémentation.

---

## 9. Nouveaux composants proposés

Les éléments suivants sont des **propositions** ; ils n’existent pas encore. Ils doivent être signalés comme nouveaux dans les documents de page.

| Application | Composant proposé | Raison |
| --- | --- | --- |
| Merkey | `ProductGalleryComponent` | Galerie, miniatures, zoom, lightbox |
| Merkey | `MobileBuyBarComponent` | CTA mobile fixe |
| Merkey | `FilterDrawerComponent` | Filtres catalogue mobile |
| Merkey | `CheckoutStepperComponent` | Stepper panier |
| Merkey | `TrackingStepperComponent` | Stepper suivi |
| Merkey | `StatusTimelineComponent` | Timeline de suivi |
| Gestion | `MerkeyBrand.tsx` | Logo commun dans le shell |
| Gestion | `DataTableToolbar.tsx` | Recherche/filtres/actions communs |
| Gestion | `StatusBadge.tsx` ou extension de `badge.tsx` | Centralisation badges métier |
| Gestion | `EntityDetailsSheet.tsx` | Panneau latéral de détail |
| Gestion | `KpiCard.tsx` | Cartes KPI uniformes |
| Gestion | `ActivityList.tsx` | Activité récente cohérente |

Aucun de ces composants ne doit être créé pendant la phase 1.

---

## 10. Critères d’acceptation de l’identité transverse

La phase identité sera considérée comme correcte lorsque :

1. Les palettes Merkey et Gestion sont distinctes et appliquées via tokens, pas dispersées en dur.
2. Merkey utilise Manrope pour les titres et Inter pour le texte.
3. Gestion utilise Inter uniquement.
4. Les icônes restent dans les bibliothèques déjà présentes.
5. Les deux applications partagent le même nom et la même qualité de finition, sans partager la même densité.
6. Aucune fonctionnalité absente n’est représentée comme disponible.
7. Aucun comportement métier n’a été modifié.
8. Aucun faux contenu social ou commercial n’a été ajouté.
9. Les règles d’accessibilité et de mouvement sont documentées pour chaque page.
10. Les trois documents Markdown servent de référence officielle avant tout code.
