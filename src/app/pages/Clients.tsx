import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard } from '../components/KpiCard';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { StatusBadge } from '../components/StatusBadge';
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
import { Badge } from '../components/ui/badge';
import { Plus, Pencil, Trash2, Search, UserCircle, Mail, Phone, MapPin, Building } from 'lucide-react';
import { toast } from 'sonner';
import type { Client } from '../types';

export function Clients() {
  const { clients, sales, addClient, updateClient, deleteClient, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    company: '',
    notes: '',
    type: 'individual',
    status: 'active',
  });

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenDialog = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData(client);
    } else {
      setEditingClient(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        company: '',
        notes: '',
        type: 'individual',
        status: 'active',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent modifier les clients.',
      });
      return;
    }

    if (editingClient) {
      updateClient(editingClient.id, formData);
      toast.success('Client modifié', {
        description: `${formData.name} a été modifié avec succès.`,
      });
    } else {
      addClient(formData as Omit<Client, 'id' | 'createdAt' | 'totalPurchases'>);
      toast.success('Client ajouté', {
        description: `${formData.name} a été ajouté avec succès.`,
      });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (client: Client) => {
    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent supprimer les clients.',
      });
      return;
    }

    const clientSales = sales.filter((s) => s.customerId === client.id);
    
    if (clientSales.length > 0) {
      toast.error('Suppression impossible', {
        description: `Ce client a ${clientSales.length} vente(s) associée(s).`,
      });
      return;
    }

    setClientToDelete(client);
  };

  const confirmDelete = () => {
    if (!clientToDelete) return;
    deleteClient(clientToDelete.id);
    toast.success('Client supprimé', {
      description: `${clientToDelete.name} a été supprimé avec succès.`,
    });
    setClientToDelete(null);
  };

  const getClientSalesCount = (clientId: string) => {
    return sales.filter((s) => s.customerId === clientId).length;
  };

  const getTypeBadge = (type: Client['type']) => {
    return type === 'business' ? (
      <StatusBadge tone="info">Entreprise</StatusBadge>
    ) : (
      <StatusBadge tone="neutral">Particulier</StatusBadge>
    );
  };

  const getStatusBadge = (status: Client['status']) => {
    return status === 'active' ? (
      <StatusBadge tone="success">Actif</StatusBadge>
    ) : (
      <StatusBadge tone="neutral">Inactif</StatusBadge>
    );
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Commerce"
        title="Clients"
        subtitle="Gérez votre base de clients et retrouvez leurs achats."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={() => handleOpenDialog()}>
              <Plus className="size-4" />
              Nouveau client
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Clients" value={clients.length} icon={UserCircle} />
        <KpiCard
          label="Entreprises"
          value={clients.filter((c) => c.type === 'business').length}
          icon={Building}
        />
        <KpiCard
          label="Clients Actifs"
          value={clients.filter((c) => c.status === 'active').length}
          icon={UserCircle}
        />
        <KpiCard
          label="Total Achats"
          value={`${clients.reduce((sum, c) => sum + c.totalPurchases, 0).toFixed(2)} $`}
          icon={UserCircle}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Répertoire clients</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un nom, un email, un téléphone ou une entreprise…"
            count={filteredClients.length}
            countLabel="client"
            filters={
              <div className="flex gap-1 rounded-lg border border-border p-1">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  Grille
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                >
                  Tableau
                </Button>
              </div>
            }
          />
        </CardHeader>
        <CardContent>
          {filteredClients.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun client trouvé.
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredClients.map((client) => (
                <div key={client.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                      {client.type === 'business' ? (
                        <Building className="size-5" />
                      ) : (
                        <UserCircle className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">{client.name}</p>
                      {client.company && (
                        <p className="truncate text-xs text-muted-foreground">{client.company}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {getTypeBadge(client.type)}
                    {getStatusBadge(client.status)}
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate text-foreground">{client.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="size-4 shrink-0 text-muted-foreground" />
                      <span className="text-foreground">{client.phone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {client.address}, {client.postalCode} {client.city}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Total achats</p>
                      <p className="font-semibold text-success">{client.totalPurchases.toFixed(2)} $</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Ventes</p>
                      <p className="font-semibold text-foreground">{getClientSalesCount(client.id)}</p>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="mt-3 flex justify-end gap-1 border-t border-border pt-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Modifier ${client.name}`}
                        onClick={() => handleOpenDialog(client)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Supprimer ${client.name}`}
                        onClick={() => handleDelete(client)}
                      >
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Ville</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Total achats</TableHead>
                  <TableHead>Statut</TableHead>
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-primary">
                          {client.type === 'business' ? (
                            <Building className="size-4" />
                          ) : (
                            <UserCircle className="size-4" />
                          )}
                        </span>
                        <div>
                          <p className="font-medium text-foreground">{client.name}</p>
                          {client.company && (
                            <p className="text-xs text-muted-foreground">{client.company}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{client.email}</TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell>{client.city}</TableCell>
                    <TableCell>{getTypeBadge(client.type)}</TableCell>
                    <TableCell className="font-semibold text-success">
                      {client.totalPurchases.toFixed(2)} $
                    </TableCell>
                    <TableCell>{getStatusBadge(client.status)}</TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Modifier ${client.name}`}
                            onClick={() => handleOpenDialog(client)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Supprimer ${client.name}`}
                            onClick={() => handleDelete(client)}
                          >
                            <Trash2 className="size-4 text-danger" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!clientToDelete}
        onOpenChange={(open) => !open && setClientToDelete(null)}
        title="Supprimer ce client ?"
        description={`Le client « ${clientToDelete?.name ?? ''} » sera définitivement supprimé.`}
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />

      {/* Dialog d'ajout/modification */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingClient ? 'Modifier le Client' : 'Ajouter un Client'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
              <div className="col-span-full">
                <Label htmlFor="type">Type de client *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as Client['type'] })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="individual">Particulier</option>
                  <option value="business">Entreprise</option>
                </select>
              </div>

              <div>
                <Label htmlFor="name">Nom complet *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              {formData.type === 'business' && (
                <div>
                  <Label htmlFor="company">Nom de l'entreprise</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>
              )}

              <div className={formData.type === 'individual' ? 'col-span-full' : ''}>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="col-span-full">
                <Label htmlFor="phone">Téléphone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="col-span-full">
                <Label htmlFor="address">Adresse *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="postalCode">Code postal *</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>

              <div className="col-span-full">
                <Label htmlFor="status">Statut *</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as Client['status'] })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
              </div>

              <div className="col-span-full">
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">{editingClient ? 'Modifier' : 'Ajouter'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
