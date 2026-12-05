import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../context/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Plus, Pencil, Trash2, Search, AlertTriangle, Upload, Loader2, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '../types';
import { uploadProductImage } from '../services/products.service';

const PRODUCT_CATEGORIES = [
  'Anti-lumière bleue',
  'Photogray',
  'Lunettes de soleil',
  'Accessoires',
] as const;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function validateImage(file: File): void {
  if (!file.type.startsWith('image/')) {
    throw new Error(`${file.name} n’est pas une image.`);
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`${file.name} dépasse 5 Mo.`);
  }
}

const emptyProductForm: Partial<Product> = {
  name: '',
  sku: '',
  category: PRODUCT_CATEGORIES[0],
  price: 0,
  cost: 0,
  stock: 0,
  minStock: 0,
  supplierId: '',
  description: '',
  imageUrl: '',
  gallery: [],
  compareAtPrice: undefined,
  features: [],
  isFeatured: false,
  isNew: false,
  isActive: true,
};

export function Products() {
  const {
    products,
    suppliers,
    addProduct,
    updateProduct,
    deleteProduct,
    currentUser,
    isDemoMode,
  } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>({ ...emptyProductForm });
  const [featuresText, setFeaturesText] = useState('');
  const [galleryInput, setGalleryInput] = useState('');

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categoryOptions = Array.from(
    new Set<string>([...PRODUCT_CATEGORIES, ...(formData.category ? [formData.category] : [])])
  );

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product, gallery: product.gallery ?? [] });
      setFeaturesText((product.features ?? []).join('\n'));
      setGalleryInput('');
    } else {
      setEditingProduct(null);
      setFormData({ ...emptyProductForm, supplierId: suppliers[0]?.id || '' });
      setFeaturesText('');
      setGalleryInput('');
    }
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (isDemoMode) {
      toast.error('Mode démo', {
        description: 'Connectez Supabase pour téléverser des images.',
      });
      return;
    }
    setUploading(true);
    try {
      validateImage(file);
      const url = await uploadProductImage(file);
      setFormData((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Image téléversée');
    } catch (error) {
      toast.error('Échec du téléversement', { description: (error as Error).message });
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    if (isDemoMode) {
      toast.error('Mode démo', {
        description: 'Connectez Supabase pour téléverser des images.',
      });
      return;
    }
    setUploadingGallery(true);
    try {
      const selected = Array.from(files);
      selected.forEach(validateImage);
      const urls: string[] = [];
      for (const file of selected) {
        urls.push(await uploadProductImage(file));
      }
      setFormData((prev) => ({
        ...prev,
        gallery: [...(prev.gallery ?? []), ...urls.filter((url) => !(prev.gallery ?? []).includes(url))],
      }));
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} ajoutée${urls.length > 1 ? 's' : ''} à la galerie`);
    } catch (error) {
      toast.error('Échec du téléversement', { description: (error as Error).message });
    } finally {
      setUploadingGallery(false);
    }
  };

  const addGalleryUrl = () => {
    const url = galleryInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !url.startsWith('/')) {
      toast.error('URL invalide', { description: 'Utilisez une URL http(s) ou un chemin /assets.' });
      return;
    }
    setFormData((prev) => ({
      ...prev,
      gallery: [...(prev.gallery ?? []), url],
    }));
    setGalleryInput('');
  };

  const removeGalleryImage = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      gallery: (prev.gallery ?? []).filter((image) => image !== url),
    }));
  };

  const setCoverImage = (url: string) => {
    setFormData((prev) => {
      const previousCover = prev.imageUrl;
      const gallery = (prev.gallery ?? []).filter((image) => image !== url);
      if (previousCover && previousCover !== url && !gallery.includes(previousCover)) {
        gallery.unshift(previousCover);
      }
      return { ...prev, imageUrl: url, gallery };
    });
  };

  const textToList = (value: string) =>
    value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent modifier les produits.',
      });
      return;
    }

    const payload: Partial<Product> = {
      ...formData,
      features: textToList(featuresText),
      gallery: formData.gallery ?? [],
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
      toast.success('Produit modifié', {
        description: `${payload.name} a été modifié avec succès.`,
      });
    } else {
      addProduct(payload as Omit<Product, 'id' | 'createdAt' | 'updatedAt'>);
      toast.success('Produit ajouté', {
        description: `${payload.name} a été ajouté avec succès.`,
      });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (product: Product) => {
    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent supprimer les produits.',
      });
      return;
    }

    setProductToDelete(product);
  };

  const confirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct(productToDelete.id);
    toast.success('Produit supprimé', {
      description: `${productToDelete.name} a été supprimé avec succès.`,
    });
    setProductToDelete(null);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Catalogue"
        title="Produits"
        subtitle="Gérez votre catalogue de lunettes et la visibilité vitrine."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={() => handleOpenDialog()}>
              <Plus className="size-4" />
              Nouveau produit
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Catalogue produits</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un nom, un SKU ou une catégorie…"
            count={filteredProducts.length}
            countLabel="produit"
          />
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun produit trouvé.
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Prix</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Statut</TableHead>
                      {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => {
                      const supplier = suppliers.find((s) => s.id === product.supplierId);
                      const isLowStock = product.stock < product.minStock;
                      const stockTone = product.stock === 0 ? 'danger' : isLowStock ? 'warning' : 'success';

                      return (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="h-[50px] w-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-[50px] w-10 items-center justify-center rounded-lg bg-muted">
                                  <ImageIcon className="size-4 text-muted-foreground" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-medium text-foreground">{product.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {supplier?.name ?? 'Sans fournisseur'}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {product.sku}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{product.category}</Badge>
                          </TableCell>
                          <TableCell className="font-medium">{product.price.toFixed(2)} $</TableCell>
                          <TableCell>
                            <div className="flex flex-col items-start gap-1">
                              <span className="font-semibold text-foreground">{product.stock}</span>
                              <span className="text-xs text-muted-foreground">min. {product.minStock}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1.5">
                              <StatusBadge tone={stockTone}>
                                {product.stock === 0 ? 'Rupture' : isLowStock ? 'Stock bas' : 'Disponible'}
                              </StatusBadge>
                              <StatusBadge tone={product.isActive === false ? 'neutral' : 'success'}>
                                {product.isActive === false ? 'Inactif' : 'Actif'}
                              </StatusBadge>
                              {product.isNew && <StatusBadge tone="info">Nouveau</StatusBadge>}
                              {product.isFeatured && <StatusBadge tone="warning">Mis en avant</StatusBadge>}
                            </div>
                          </TableCell>
                          {isAdmin && (
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Modifier ${product.name}`}
                                  onClick={() => handleOpenDialog(product)}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Supprimer ${product.name}`}
                                  onClick={() => handleDelete(product)}
                                >
                                  <Trash2 className="size-4 text-danger" />
                                </Button>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {filteredProducts.map((product) => {
                  const supplier = suppliers.find((s) => s.id === product.supplierId);
                  const isLowStock = product.stock < product.minStock;
                  const stockTone = product.stock === 0 ? 'danger' : isLowStock ? 'warning' : 'success';

                  return (
                    <div key={product.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-[50px] w-10 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-[50px] w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <ImageIcon className="size-4 text-muted-foreground" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-foreground">{product.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {product.sku} · {supplier?.name ?? 'Sans fournisseur'}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold">{product.price.toFixed(2)} $</span>
                            <StatusBadge tone={stockTone}>
                              {product.stock === 0 ? 'Rupture' : isLowStock ? `Stock ${product.stock}` : `${product.stock} en stock`}
                            </StatusBadge>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <Badge variant="outline">{product.category}</Badge>
                        <StatusBadge tone={product.isActive === false ? 'neutral' : 'success'}>
                          {product.isActive === false ? 'Inactif' : 'Actif'}
                        </StatusBadge>
                        {product.isNew && <StatusBadge tone="info">Nouveau</StatusBadge>}
                        {product.isFeatured && <StatusBadge tone="warning">Mis en avant</StatusBadge>}
                      </div>
                      {isAdmin && (
                        <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                          <Button variant="outline" size="sm" onClick={() => handleOpenDialog(product)}>
                            <Pencil className="size-4" />
                            Modifier
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`Supprimer ${product.name}`}
                            onClick={() => handleDelete(product)}
                          >
                            <Trash2 className="size-4 text-danger" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!productToDelete}
        onOpenChange={(open) => !open && setProductToDelete(null)}
        title="Supprimer ce produit ?"
        description={`Le produit « ${productToDelete?.name ?? ''} » sera définitivement supprimé du catalogue.`}
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />

      {/* Dialog d'ajout/modification */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Modifier le Produit' : 'Ajouter un Produit'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <div className="col-span-full">
                <Label htmlFor="name">Nom du produit *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="category">Catégorie vitrine *</Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Le slug Merkey est déduit automatiquement de la catégorie.
                </p>
              </div>

              <div>
                <Label htmlFor="price">Prix de vente ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: parseFloat(e.target.value) })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="cost">Coût d'achat ($) *</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  value={formData.cost}
                  onChange={(e) =>
                    setFormData({ ...formData, cost: parseFloat(e.target.value) })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="stock">Stock actuel *</Label>
                <Input
                  id="stock"
                  type="number"
                  value={formData.stock}
                  onChange={(e) =>
                    setFormData({ ...formData, stock: parseInt(e.target.value) })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="minStock">Stock minimum *</Label>
                <Input
                  id="minStock"
                  type="number"
                  value={formData.minStock}
                  onChange={(e) =>
                    setFormData({ ...formData, minStock: parseInt(e.target.value) })
                  }
                  required
                />
              </div>

              <div className="col-span-full">
                <Label htmlFor="supplierId">Fournisseur *</Label>
                <select
                  id="supplierId"
                  value={formData.supplierId}
                  onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="">Sélectionner un fournisseur</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-full">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  rows={3}
                />
              </div>

              <div className="col-span-full rounded-lg border border-dashed p-3">
                <Label htmlFor="imageFile">Image du produit (vitrine)</Label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {formData.imageUrl ? (
                    <img
                      src={formData.imageUrl}
                      alt="Aperçu"
                      className="h-16 w-16 rounded-md object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-md bg-gray-100">
                      <ImageIcon className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <Input
                      id="imageUrl"
                      placeholder="https://... (URL de l'image)"
                      value={formData.imageUrl ?? ''}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-brand">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>{uploading ? 'Téléversement...' : 'Téléverser une image'}</span>
                      <input
                        id="imageFile"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading || isDemoMode}
                        onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="compareAtPrice">Prix barré ($)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  step="0.01"
                  value={formData.compareAtPrice ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      compareAtPrice:
                        e.target.value === '' ? undefined : parseFloat(e.target.value),
                    })
                  }
                />
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isActive ?? true}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  Visible sur la vitrine
                </label>
              </div>

              <div className="col-span-full">
                <Label htmlFor="features">Caractéristiques (une par ligne)</Label>
                <textarea
                  id="features"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="flex min-h-[70px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder={'Protection UV 400\nMonture légère\nÉtui inclus'}
                  rows={3}
                />
              </div>

              <div className="col-span-full rounded-lg border border-dashed p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Label>Galerie vitrine</Label>
                    <p className="text-xs text-gray-500">
                      La première image sert de couverture si aucune image principale n’est définie.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-brand">
                    {uploadingGallery ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>{uploadingGallery ? 'Téléversement...' : 'Ajouter des images'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={uploadingGallery || isDemoMode}
                      onChange={(e) => void handleGalleryUpload(e.target.files)}
                    />
                  </label>
                </div>

                {(formData.gallery ?? []).length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(formData.gallery ?? []).map((url) => (
                      <div key={url} className="group relative overflow-hidden rounded-md border">
                        <img src={url} alt="Galerie" className="h-24 w-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-black/60 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-gray-800"
                            onClick={() => setCoverImage(url)}
                          >
                            Couverture
                          </button>
                          <button
                            type="button"
                            className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-medium text-white"
                            onClick={() => removeGalleryImage(url)}
                          >
                            Retirer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Input
                    placeholder="https://... (ajouter une URL à la galerie)"
                    value={galleryInput}
                    onChange={(e) => setGalleryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addGalleryUrl();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addGalleryUrl}>
                    Ajouter l’URL
                  </Button>
                </div>
              </div>

              <div className="col-span-full flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured ?? false}
                    onChange={(e) =>
                      setFormData({ ...formData, isFeatured: e.target.checked })
                    }
                  />
                  Mise en avant
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isNew ?? false}
                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                  />
                  Nouveauté
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {editingProduct ? 'Modifier' : 'Ajouter'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
