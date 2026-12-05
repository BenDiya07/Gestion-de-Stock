import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { ConfirmDialog } from '../components/ConfirmDialog';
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
import { Plus, Pencil, Trash2, Search, Building2, Mail, Phone } from 'lucide-react';
import { toast } from 'sonner';
import type { Supplier } from '../types';

export function Suppliers() {
  const { suppliers, products, addSupplier, updateSupplier, deleteSupplier, currentUser } =
    useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    contact: '',
    email: '',
    phone: '',
    address: '',
  });

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData(supplier);
    } else {
      setEditingSupplier(null);
      setFormData({
        name: '',
        contact: '',
        email: '',
        phone: '',
        address: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent modifier les fournisseurs.',
      });
      return;
    }

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, formData);
      toast.success('Fournisseur modifié', {
        description: `${formData.name} a été modifié avec succès.`,
      });
    } else {
      addSupplier(formData as Omit<Supplier, 'id' | 'createdAt'>);
      toast.success('Fournisseur ajouté', {
        description: `${formData.name} a été ajouté avec succès.`,
      });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (supplier: Supplier) => {
    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent supprimer les fournisseurs.',
      });
      return;
    }

    const productsCount = products.filter((p) => p.supplierId === supplier.id).length;
    
    if (productsCount > 0) {
      toast.error('Suppression impossible', {
        description: `Ce fournisseur a ${productsCount} produit(s) associé(s).`,
      });
      return;
    }

    setSupplierToDelete(supplier);
  };

  const confirmDelete = () => {
    if (!supplierToDelete) return;
    deleteSupplier(supplierToDelete.id);
    toast.success('Fournisseur supprimé', {
      description: `${supplierToDelete.name} a été supprimé avec succès.`,
    });
    setSupplierToDelete(null);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Partenaires"
        title="Fournisseurs"
        subtitle="Gérez vos partenaires fournisseurs et leurs contacts."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={() => handleOpenDialog()}>
              <Plus className="size-4" />
              Nouveau fournisseur
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Répertoire fournisseurs</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un nom, un contact ou un email…"
            count={filteredSuppliers.length}
            countLabel="fournisseur"
          />
        </CardHeader>
        <CardContent>
          {filteredSuppliers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun fournisseur trouvé.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredSuppliers.map((supplier) => {
                const productsCount = products.filter((p) => p.supplierId === supplier.id).length;

                return (
                  <div key={supplier.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                        <Building2 className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{supplier.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{supplier.contact}</p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate text-foreground">{supplier.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="size-4 shrink-0 text-muted-foreground" />
                        <span className="text-foreground">{supplier.phone}</span>
                      </div>
                      {supplier.address && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">{supplier.address}</p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        {productsCount} produit{productsCount > 1 ? 's' : ''} associé
                        {productsCount > 1 ? 's' : ''}
                      </p>
                      {isAdmin && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Modifier ${supplier.name}`}
                            onClick={() => handleOpenDialog(supplier)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Supprimer ${supplier.name}`}
                            onClick={() => handleDelete(supplier)}
                          >
                            <Trash2 className="size-4 text-danger" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!supplierToDelete}
        onOpenChange={(open) => !open && setSupplierToDelete(null)}
        title="Supprimer ce fournisseur ?"
        description={`Le fournisseur « ${supplierToDelete?.name ?? ''} » sera définitivement supprimé.`}
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />

      {/* Dialog d'ajout/modification */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingSupplier ? 'Modifier le Fournisseur' : 'Ajouter un Fournisseur'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="name">Nom de l'entreprise *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="contact">Nom du contact *</Label>
                <Input
                  id="contact"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">Téléphone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="address">Adresse *</Label>
                <textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  rows={2}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">{editingSupplier ? 'Modifier' : 'Ajouter'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
