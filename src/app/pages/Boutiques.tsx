import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard } from '../components/KpiCard';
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
import {
  Warehouse,
  Store,
  MapPin,
  ArrowRightLeft,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Store as StoreType } from '../types';

export function Boutiques() {
  const {
    stores,
    stockByStore,
    products,
    currentUser,
    addStore,
    updateStore,
    deleteStore,
    transferStock,
  } = useStore();

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';
  const depot = stores.find((s) => s.isDispatchCenter) ?? stores[0];

  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const selectedStore = stores.find((s) => s.id === selectedStoreId) ?? depot;

  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState<StoreType | null>(null);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const [storeForm, setStoreForm] = useState({
    name: '',
    city: '',
    address: '',
    isDispatchCenter: false,
    status: 'active' as 'active' | 'inactive',
  });

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({
    productId: '',
    quantity: 1,
  });

  const stockFor = (storeId: string, productId: string) =>
    stockByStore.find((s) => s.storeId === storeId && s.productId === productId)?.quantity ?? 0;

  const storeQuantity = (storeId: string) =>
    stockByStore
      .filter((s) => s.storeId === storeId)
      .reduce((sum, s) => sum + s.quantity, 0);

  const depotAvailable = (productId: string) => (depot ? stockFor(depot.id, productId) : 0);

  const handleStoreDialogOpen = (store?: StoreType) => {
    if (store) {
      setEditingStore(store);
      setStoreForm({
        name: store.name,
        city: store.city,
        address: store.address,
        isDispatchCenter: store.isDispatchCenter,
        status: store.status,
      });
    } else {
      setEditingStore(null);
      setStoreForm({ name: '', city: '', address: '', isDispatchCenter: false, status: 'active' });
    }
    setIsStoreDialogOpen(true);
  };

  const handleStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent modifier les boutiques.',
      });
      return;
    }
    if (editingStore) {
      updateStore(editingStore.id, storeForm);
      toast.success('Boutique modifiée');
    } else {
      addStore(storeForm);
      toast.success('Boutique ajoutée');
    }
    setIsStoreDialogOpen(false);
  };

  const handleDeleteStore = (store: StoreType) => {
    if (!isAdmin) {
      toast.error('Accès refusé');
      return;
    }
    setStoreToDelete(store);
  };

  const confirmDelete = () => {
    if (!storeToDelete) return;
    deleteStore(storeToDelete.id);
    toast.success('Boutique supprimée');
    setStoreToDelete(null);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depot || !selectedStore) return;
    const localDepot = depot;
    if (localDepot.id === selectedStore.id) {
      toast.error('Action impossible', {
        description: 'La répartition se fait du dépôt vers une boutique.',
      });
      return;
    }
    const qty = transferForm.quantity;
    const available = depotAvailable(transferForm.productId);
    if (qty <= 0 || qty > available) {
      toast.error('Quantité invalide', {
        description: `Stock disponible au dépôt : ${available}.`,
      });
      return;
    }
    transferStock({
      productId: transferForm.productId,
      quantity: qty,
      fromStoreId: localDepot.id,
      toStoreId: selectedStore.id,
    });
    toast.success('Répartition enregistrée', {
      description: `${qty} unité(s) répartie(s) vers ${selectedStore.name}.`,
    });
    setIsTransferOpen(false);
    setTransferForm({ productId: '', quantity: 1 });
  };

  const handleOpenTransfer = () => {
    if (!depot) return;
    const defaultProduct =
      products.find((p) => depotAvailable(p.id) > 0)?.id ?? '';
    setTransferForm({ productId: defaultProduct, quantity: 1 });
    setIsTransferOpen(true);
  };

  const productName = (productId: string) =>
    products.find((p) => p.id === productId)?.name ?? '—';

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Réseau"
        title="Boutiques"
        subtitle="Dépôt central, magasins et répartition des lunettes."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={() => handleStoreDialogOpen()}>
              <Plus className="size-4" />
              Nouvelle boutique
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Boutiques" value={stores.length} icon={Store} />
        <KpiCard
          label="Stock au dépôt"
          value={depot ? storeQuantity(depot.id) : 0}
          icon={Warehouse}
        />
        <KpiCard
          label="Stock en magasins"
          value={stores
            .filter((s) => !s.isDispatchCenter)
            .reduce((sum, s) => sum + storeQuantity(s.id), 0)}
          icon={MapPin}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Liste des boutiques */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Points de vente</CardTitle>
          </CardHeader>
          <CardContent>
            {stores.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                Aucune boutique.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {stores.map((store) => {
                  const isSelected = store.id === selectedStore?.id;
                  return (
                    <div
                      key={store.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isSelected ? 'border-primary/40 bg-primary/5' : 'border-border bg-card'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                          {store.isDispatchCenter ? (
                            <Warehouse className="size-5" />
                          ) : (
                            <Store className="size-5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-foreground">{store.name}</p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3" />
                            {store.city}
                          </p>
                        </div>
                        <StatusBadge tone={store.isDispatchCenter ? 'info' : 'neutral'}>
                          {store.isDispatchCenter ? 'Dépôt' : 'Agence'}
                        </StatusBadge>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <p className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {storeQuantity(store.id)}
                          </span>{' '}
                          article(s)
                        </p>
                        <div className="flex items-center gap-1">
                          <Button
                            variant={isSelected ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedStoreId(store.id)}
                          >
                            Voir le stock
                          </Button>
                          {isAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Modifier ${store.name}`}
                                onClick={() => handleStoreDialogOpen(store)}
                              >
                                <Pencil className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Supprimer ${store.name}`}
                                onClick={() => handleDeleteStore(store)}
                              >
                                <Trash2 className="size-4 text-danger" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock de la boutique sélectionnée */}
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base font-semibold">
                Stock — {selectedStore?.name ?? '—'}
              </CardTitle>
              {selectedStore && depot && selectedStore.id !== depot.id && (
                <Button size="sm" variant="brand" onClick={handleOpenTransfer}>
                  <ArrowRightLeft className="w-4 h-4 mr-1" />
                  Répartir
                </Button>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedStore?.city} · {stockByStore.filter((s) => s.storeId === selectedStore?.id).length}{' '}
              référence(s)
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead className="text-right">Quantité</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!selectedStore ||
                  stockByStore.filter((s) => s.storeId === selectedStore.id).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-gray-500">
                        Aucun stock
                      </TableCell>
                    </TableRow>
                  ) : (
                    stockByStore
                      .filter((s) => s.storeId === selectedStore.id)
                      .sort((a, b) => a.productName.localeCompare(b.productName))
                      .map((line) => (
                        <TableRow key={line.productId}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{line.productName}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-500">
                            {line.productSku}
                          </TableCell>
                          <TableCell
                            className={`text-right font-semibold ${
                              line.quantity === 0 ? 'text-red-500' : 'text-gray-900'
                            }`}
                          >
                            {line.quantity}
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={!!storeToDelete}
        onOpenChange={(open) => !open && setStoreToDelete(null)}
        title="Supprimer cette boutique ?"
        description={`La boutique « ${storeToDelete?.name ?? ''} » sera définitivement supprimée.`}
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />

      {/* Dialog boutique */}
      <Dialog open={isStoreDialogOpen} onOpenChange={setIsStoreDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingStore ? 'Modifier la boutique' : 'Nouvelle boutique'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleStoreSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="storeName">Nom *</Label>
                <Input
                  id="storeName"
                  value={storeForm.name}
                  onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="storeCity">Ville *</Label>
                <Input
                  id="storeCity"
                  value={storeForm.city}
                  onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="storeAddress">Adresse</Label>
                <Input
                  id="storeAddress"
                  value={storeForm.address}
                  onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={storeForm.isDispatchCenter}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, isDispatchCenter: e.target.checked })
                  }
                />
                Dépôt central (reçoit les approvisionnements)
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsStoreDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {editingStore ? 'Enregistrer' : 'Ajouter'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog répartition */}
      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Répartir du dépôt vers {selectedStore?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTransferSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="productId">Produit *</Label>
                <select
                  id="productId"
                  value={transferForm.productId}
                  onChange={(e) => setTransferForm({ ...transferForm, productId: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="">Sélectionner un produit</option>
                  {products
                    .filter((p) => depotAvailable(p.id) > 0)
                    .map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — Dispo dépôt : {depotAvailable(product.id)} ·{' '}
                        {product.price.toFixed(2)} $
                      </option>
                    ))}
                </select>
              </div>

              {transferForm.productId && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">
                    Stock au dépôt :{' '}
                    <span className="font-semibold">
                      {depotAvailable(transferForm.productId)} unité(s)
                    </span>
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="quantity">
                  Quantité * (max {depotAvailable(transferForm.productId)})
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={depotAvailable(transferForm.productId) || 1}
                  value={transferForm.quantity}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      quantity: parseInt(e.target.value) || 0,
                    })
                  }
                  required
                />
              </div>

              {transferForm.productId && (
                <p className="text-sm text-gray-500">
                  Transfert de {transferForm.quantity || 0} × {productName(transferForm.productId)}{' '}
                  vers {selectedStore?.name}.
                </p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsTransferOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">Répartir</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}