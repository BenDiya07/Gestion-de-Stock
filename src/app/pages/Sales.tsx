import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard } from '../components/KpiCard';
import { DataTableToolbar } from '../components/DataTableToolbar';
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
import { Plus, Search, TrendingUp, DollarSign, Package } from 'lucide-react';
import { toast } from 'sonner';
import type { Sale } from '../types';

export function Sales() {
  const { sales, products, addSale, currentUser, stores, stockByStore } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Sale['status']>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Sale>>({
    productId: '',
    quantity: 0,
    unitPrice: 0,
    totalPrice: 0,
    customerName: '',
    status: 'completed',
  });

  const storeName = (storeId?: string) =>
    stores.find((s) => s.id === storeId)?.name ?? '—';

  const storeStock = (storeId: string, productId: string) =>
    stockByStore.find((s) => s.storeId === storeId && s.productId === productId)?.quantity ?? 0;

  const selectedStoreId = formData.storeId ?? '';

  const handleStoreChange = (storeId: string) => {
    setFormData((prev) => {
      const product = products.find((p) => p.id === (prev.productId ?? ''));
      const available = storeStock(storeId, prev.productId ?? '');
      if (product && (prev.quantity ?? 0) > available) {
        toast.error('Stock insuffisant', {
          description: `Seulement ${available} unité(s) dans cette boutique.`,
        });
      }
      return { ...prev, storeId };
    });
  };

  const currentAvailable = selectedStoreId
    ? storeStock(selectedStoreId, formData.productId ?? '')
    : 0;

  const filteredSales = sales.filter((sale) => {
    if (statusFilter !== 'all' && sale.status !== statusFilter) return false;
    const product = products.find((p) => p.id === sale.productId);
    const searchLower = searchTerm.toLowerCase();

    return (
      product?.name.toLowerCase().includes(searchLower) ||
      sale.customerName?.toLowerCase().includes(searchLower) ||
      storeName(sale.storeId).toLowerCase().includes(searchLower)
    );
  });

  const handleOpenDialog = () => {
    const defaultStore =
      stores.find((s) => s.isDispatchCenter) ?? stores[0];
    setFormData({
      productId: products[0]?.id || '',
      quantity: 1,
      unitPrice: products[0]?.price || 0,
      totalPrice: products[0]?.price || 0,
      customerName: '',
      status: 'completed',
      storeId: defaultStore?.id,
    });
    setIsDialogOpen(true);
  };

  const handleProductChange = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setFormData((prev) => {
      const available = storeStock(prev.storeId ?? '', productId);
      const prevQuantity = prev.quantity ?? 0;
      if (prev.storeId && prevQuantity > available) {
        toast.error('Stock insuffisant', {
          description: `Seulement ${available} unité(s) dans cette boutique.`,
        });
      }
      const quantity = prev.storeId && prevQuantity > available ? 0 : prevQuantity;
      return {
        ...prev,
        productId,
        unitPrice: product?.price || 0,
        quantity,
        totalPrice: (product?.price || 0) * quantity,
      };
    });
  };

  const handleQuantityChange = (quantity: number) => {
    const product = products.find((p) => p.id === (formData.productId ?? ''));
    const max = selectedStoreId
      ? storeStock(selectedStoreId, formData.productId ?? '')
      : product?.stock ?? 0;

    if (quantity > max) {
      toast.error('Stock insuffisant', {
        description: `Seulement ${max} unité(s) disponible(s).`,
      });
      return;
    }

    setFormData({
      ...formData,
      quantity,
      totalPrice: quantity * (formData.unitPrice || 0),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const product = products.find((p) => p.id === formData.productId);
    
    if (!product) {
      toast.error('Produit invalide');
      return;
    }

    const max = selectedStoreId
      ? storeStock(selectedStoreId, formData.productId ?? '')
      : product.stock;

    if ((formData.quantity || 0) > max) {
      toast.error('Stock insuffisant', {
        description: `Seulement ${max} unité(s) disponible(s).`,
      });
      return;
    }

    addSale(formData as Omit<Sale, 'id' | 'date'>);
    toast.success('Vente enregistrée', {
      description: 'La vente a été enregistrée avec succès.',
    });
    setIsDialogOpen(false);
  };

  const totalSales = sales
    .filter((s) => s.status === 'completed')
    .reduce((sum, s) => sum + s.totalPrice, 0);
  
  const totalQuantity = sales
    .filter((s) => s.status === 'completed')
    .reduce((sum, s) => sum + s.quantity, 0);

  const getStatusBadge = (status: Sale['status']) => {
    switch (status) {
      case 'completed':
        return <StatusBadge tone="success">Complété</StatusBadge>;
      case 'pending':
        return <StatusBadge tone="warning">En attente</StatusBadge>;
      case 'cancelled':
        return <StatusBadge tone="danger">Annulé</StatusBadge>;
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Ventes"
        title="Ventes"
        subtitle="Enregistrez et suivez vos ventes par boutique."
        actions={
          <Button variant="brand" onClick={handleOpenDialog}>
            <Plus className="size-4" />
            Nouvelle vente
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total des Ventes" value={`${totalSales.toFixed(2)} $`} icon={DollarSign} />
        <KpiCard label="Articles Vendus" value={totalQuantity} icon={Package} />
        <KpiCard
          label="Nombre de Ventes"
          value={sales.filter((s) => s.status === 'completed').length}
          icon={TrendingUp}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Historique des ventes</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un produit, un client ou une boutique…"
            count={filteredSales.length}
            countLabel="vente"
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | Sale['status'])}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Filtrer par statut"
              >
                <option value="all">Tous les statuts</option>
                <option value="completed">Complété</option>
                <option value="pending">En attente</option>
                <option value="cancelled">Annulé</option>
              </select>
            }
          />
        </CardHeader>
        <CardContent>
          {filteredSales.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucune vente trouvée.
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Produit</TableHead>
                      <TableHead>Boutique</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Quantité</TableHead>
                      <TableHead>Prix unit.</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSales
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((sale) => {
                        const product = products.find((p) => p.id === sale.productId);

                        return (
                          <TableRow key={sale.id}>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(sale.date).toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">{product?.name}</p>
                                <p className="text-xs text-muted-foreground">{product?.sku}</p>
                              </div>
                            </TableCell>
                            <TableCell>{storeName(sale.storeId)}</TableCell>
                            <TableCell>{sale.customerName || 'N/A'}</TableCell>
                            <TableCell>{sale.quantity}</TableCell>
                            <TableCell>{sale.unitPrice.toFixed(2)} $</TableCell>
                            <TableCell className="font-semibold text-success">
                              {sale.totalPrice.toFixed(2)} $
                            </TableCell>
                            <TableCell>{getStatusBadge(sale.status)}</TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {filteredSales
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((sale) => {
                    const product = products.find((p) => p.id === sale.productId);
                    return (
                      <div key={sale.id} className="rounded-xl border border-border bg-card p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{product?.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {product?.sku} · {storeName(sale.storeId)}
                            </p>
                          </div>
                          {getStatusBadge(sale.status)}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Client</p>
                            <p className="truncate">{sale.customerName || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Quantité</p>
                            <p>{sale.quantity}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Prix unitaire</p>
                            <p>{sale.unitPrice.toFixed(2)} $</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Total</p>
                            <p className="font-semibold text-success">{sale.totalPrice.toFixed(2)} $</p>
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {new Date(sale.date).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog d'ajout */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle Vente</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="storeId">Boutique *</Label>
                <select
                  id="storeId"
                  value={formData.storeId ?? ''}
                  onChange={(e) => handleStoreChange(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="">Sélectionner une boutique</option>
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                      {store.isDispatchCenter ? ' (Dépôt)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="productId">Produit *</Label>
                <select
                  id="productId"
                  value={formData.productId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="">Sélectionner un produit</option>
                  {products
                    .filter((p) =>
                      selectedStoreId ? storeStock(selectedStoreId, p.id) > 0 : p.stock > 0
                    )
                    .map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - Stock:{' '}
                        {selectedStoreId
                          ? storeStock(selectedStoreId, product.id)
                          : product.stock}{' '}
                        - {product.price.toFixed(2)} $
                      </option>
                    ))}
                </select>
              </div>

              {formData.productId && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">
                    Stock disponible:{' '}
                    <span className="font-semibold">
                      {selectedStoreId
                        ? currentAvailable
                        : products.find((p) => p.id === formData.productId)?.stock || 0}{' '}
                      unité(s)
                    </span>
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="quantity">Quantité *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="unitPrice">Prix unitaire ($) *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  step="0.01"
                  value={formData.unitPrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      unitPrice: parseFloat(e.target.value),
                      totalPrice: parseFloat(e.target.value) * (formData.quantity || 0),
                    })
                  }
                  required
                />
              </div>

              <div>
                <Label>Prix total</Label>
                <div className="text-2xl font-bold text-green-600">
                  {formData.totalPrice?.toFixed(2) || '0.00'} $
                </div>
              </div>

              <div>
                <Label htmlFor="customerName">Nom du client</Label>
                <Input
                  id="customerName"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="Client particulier"
                />
              </div>

              <div>
                <Label htmlFor="status">Statut *</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as Sale['status'] })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="completed">Complété</option>
                  <option value="pending">En attente</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">Enregistrer la vente</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
