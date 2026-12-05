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
import { Plus, Search, Package, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Supply } from '../types';

export function Supplies() {
  const { supplies, products, suppliers, addSupply, updateSupply, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Supply['status']>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Supply>>({
    supplierId: '',
    productId: '',
    quantity: 0,
    cost: 0,
    totalCost: 0,
    status: 'pending',
    notes: '',
  });

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';

  const filteredSupplies = supplies.filter((supply) => {
    if (statusFilter !== 'all' && supply.status !== statusFilter) return false;
    const product = products.find((p) => p.id === supply.productId);
    const supplier = suppliers.find((s) => s.id === supply.supplierId);
    const searchLower = searchTerm.toLowerCase();

    return (
      product?.name.toLowerCase().includes(searchLower) ||
      supplier?.name.toLowerCase().includes(searchLower)
    );
  });

  const handleOpenDialog = () => {
    setFormData({
      supplierId: suppliers[0]?.id || '',
      productId: products[0]?.id || '',
      quantity: 0,
      cost: products[0]?.cost || 0,
      totalCost: 0,
      status: 'pending',
      notes: '',
    });
    setIsDialogOpen(true);
  };

  const handleProductChange = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setFormData({
      ...formData,
      productId,
      supplierId: product?.supplierId || formData.supplierId,
      cost: product?.cost || 0,
      totalCost: (product?.cost || 0) * (formData.quantity || 0),
    });
  };

  const handleQuantityChange = (quantity: number) => {
    setFormData({
      ...formData,
      quantity,
      totalCost: quantity * (formData.cost || 0),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent ajouter des approvisionnements.',
      });
      return;
    }

    addSupply(formData as Omit<Supply, 'id' | 'date'>);
    toast.success('Approvisionnement créé', {
      description: 'L\'approvisionnement a été créé avec succès.',
    });
    setIsDialogOpen(false);
  };

  const handleStatusChange = (id: string, status: Supply['status']) => {
    if (!isAdmin) {
      toast.error('Accès refusé');
      return;
    }

    updateSupply(id, { status });
    toast.success('Statut mis à jour', {
      description: status === 'received' 
        ? 'Le stock a été mis à jour automatiquement.'
        : 'Le statut a été modifié.',
    });
  };

  const getStatusBadge = (status: Supply['status']) => {
    switch (status) {
      case 'received':
        return <StatusBadge tone="success">Reçu</StatusBadge>;
      case 'pending':
        return <StatusBadge tone="warning">En attente</StatusBadge>;
      case 'cancelled':
        return <StatusBadge tone="danger">Annulé</StatusBadge>;
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Réception"
        title="Approvisionnements"
        subtitle="Suivez vos commandes fournisseurs et les entrées de stock."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={handleOpenDialog}>
              <Plus className="size-4" />
              Nouvel approvisionnement
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="En attente"
          value={supplies.filter((s) => s.status === 'pending').length}
          icon={Package}
        />
        <KpiCard
          label="Reçus"
          value={supplies.filter((s) => s.status === 'received').length}
          icon={Check}
        />
        <KpiCard
          label="Coût total reçu"
          value={`${supplies
            .filter((s) => s.status === 'received')
            .reduce((sum, s) => sum + s.totalCost, 0)
            .toFixed(2)} $`}
          icon={Package}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Liste des approvisionnements</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un produit ou un fournisseur…"
            count={filteredSupplies.length}
            countLabel="approvisionnement"
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | Supply['status'])}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Filtrer par statut"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="received">Reçu</option>
                <option value="cancelled">Annulé</option>
              </select>
            }
          />
        </CardHeader>
        <CardContent>
          {filteredSupplies.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun approvisionnement trouvé.
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Produit</TableHead>
                      <TableHead>Fournisseur</TableHead>
                      <TableHead>Quantité</TableHead>
                      <TableHead>Coût unitaire</TableHead>
                      <TableHead>Coût total</TableHead>
                      <TableHead>Statut</TableHead>
                      {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSupplies
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((supply) => {
                        const product = products.find((p) => p.id === supply.productId);
                        const supplier = suppliers.find((s) => s.id === supply.supplierId);

                        return (
                          <TableRow key={supply.id}>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(supply.date).toLocaleDateString('fr-FR')}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">{product?.name}</p>
                                <p className="text-xs text-muted-foreground">{product?.sku}</p>
                              </div>
                            </TableCell>
                            <TableCell>{supplier?.name}</TableCell>
                            <TableCell>{supply.quantity}</TableCell>
                            <TableCell>{supply.cost.toFixed(2)} $</TableCell>
                            <TableCell className="font-semibold">
                              {supply.totalCost.toFixed(2)} $
                            </TableCell>
                            <TableCell>{getStatusBadge(supply.status)}</TableCell>
                            {isAdmin && (
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  {supply.status === 'pending' && (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleStatusChange(supply.id, 'received')}
                                        aria-label="Marquer comme reçu"
                                      >
                                        <Check className="size-4 text-success" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleStatusChange(supply.id, 'cancelled')}
                                        aria-label="Annuler l’approvisionnement"
                                      >
                                        <X className="size-4 text-danger" />
                                      </Button>
                                    </>
                                  )}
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
                {filteredSupplies
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((supply) => {
                    const product = products.find((p) => p.id === supply.productId);
                    const supplier = suppliers.find((s) => s.id === supply.supplierId);
                    return (
                      <div key={supply.id} className="rounded-xl border border-border bg-card p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{product?.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {product?.sku} · {supplier?.name}
                            </p>
                          </div>
                          {getStatusBadge(supply.status)}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Quantité</p>
                            <p>{supply.quantity}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Coût total</p>
                            <p className="font-semibold">{supply.totalCost.toFixed(2)} $</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Date</p>
                            <p>{new Date(supply.date).toLocaleDateString('fr-FR')}</p>
                          </div>
                        </div>
                        {isAdmin && supply.status === 'pending' && (
                          <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(supply.id, 'received')}
                            >
                              <Check className="size-4" />
                              Reçu
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(supply.id, 'cancelled')}
                            >
                              <X className="size-4" />
                              Annuler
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

      {/* Dialog d'ajout */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvel Approvisionnement</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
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
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="supplierId">Fournisseur *</Label>
                <select
                  id="supplierId"
                  value={formData.supplierId}
                  onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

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
                <Label htmlFor="cost">Coût unitaire ($) *</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  value={formData.cost}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cost: parseFloat(e.target.value),
                      totalCost: parseFloat(e.target.value) * (formData.quantity || 0),
                    })
                  }
                  required
                />
              </div>

              <div>
                <Label>Coût total</Label>
                <div className="text-2xl font-bold text-blue-600">
                  {formData.totalCost?.toFixed(2) || '0.00'} $
                </div>
              </div>

              <div>
                <Label htmlFor="status">Statut *</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as Supply['status'] })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="pending">En attente</option>
                  <option value="received">Reçu</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">Créer l'approvisionnement</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
