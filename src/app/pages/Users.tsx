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
import {
  Plus,
  Pencil,
  Trash2,
  UserCircle,
  Users as UsersIcon,
  ShieldCheck,
  Briefcase,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import type { User } from '../types';

export function Users() {
  const { users, addUser, updateUser, deleteUser, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    role: 'employee',
    status: 'active',
  });

  const isAdmin = currentUser.role === 'admin';

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData(user);
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'employee',
        status: 'active',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent gérer les utilisateurs.',
      });
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, formData);
      toast.success('Utilisateur modifié', {
        description: `${formData.name} a été modifié avec succès.`,
      });
    } else {
      addUser(formData as Omit<User, 'id' | 'createdAt'>);
      toast.success('Utilisateur ajouté', {
        description: `${formData.name} a été ajouté avec succès.`,
      });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (user: User) => {
    if (!isAdmin) {
      toast.error('Accès refusé', {
        description: 'Seuls les administrateurs peuvent supprimer les utilisateurs.',
      });
      return;
    }

    if (user.id === currentUser.id) {
      toast.error('Action impossible', {
        description: 'Vous ne pouvez pas supprimer votre propre compte.',
      });
      return;
    }

    setUserToDelete(user);
  };

  const confirmDelete = () => {
    if (!userToDelete) return;
    deleteUser(userToDelete.id);
    toast.success('Utilisateur supprimé', {
      description: `${userToDelete.name} a été supprimé avec succès.`,
    });
    setUserToDelete(null);
  };

  const getRoleBadge = (role: User['role']) => {
    switch (role) {
      case 'admin':
        return <StatusBadge tone="info">Administrateur</StatusBadge>;
      case 'manager':
        return <StatusBadge tone="warning">Gestionnaire</StatusBadge>;
      case 'employee':
        return <StatusBadge tone="neutral">Employé</StatusBadge>;
    }
  };

  const getStatusBadge = (status: User['status']) => {
    return status === 'active' ? (
      <StatusBadge tone="success">Actif</StatusBadge>
    ) : (
      <StatusBadge tone="neutral">Inactif</StatusBadge>
    );
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Administration"
        title="Utilisateurs"
        subtitle="Gérez les accès, les rôles et les statuts de votre équipe."
        actions={
          isAdmin ? (
            <Button variant="brand" onClick={() => handleOpenDialog()}>
              <Plus className="size-4" />
              Nouvel utilisateur
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total" value={users.length} icon={UsersIcon} />
        <KpiCard
          label="Administrateurs"
          value={users.filter((u) => u.role === 'admin').length}
          icon={ShieldCheck}
        />
        <KpiCard
          label="Gestionnaires"
          value={users.filter((u) => u.role === 'manager').length}
          icon={Briefcase}
        />
        <KpiCard
          label="Actifs"
          value={users.filter((u) => u.status === 'active').length}
          icon={UserCheck}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Membres de l'équipe</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un nom ou un email…"
            count={filteredUsers.length}
            countLabel="utilisateur"
          />
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun utilisateur trouvé.
            </div>
          ) : (
            <>
              <div className="space-y-3 lg:hidden">
                {filteredUsers.map((user) => (
                  <div key={user.id} className="rounded-lg border border-border p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
                        <UserCircle className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">{user.name}</p>
                          {user.id === currentUser.id && (
                            <StatusBadge tone="neutral">Vous</StatusBadge>
                          )}
                        </div>
                        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user.status)}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        Créé le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                      {isAdmin && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Modifier ${user.name}`}
                            onClick={() => handleOpenDialog(user)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          {user.id !== currentUser.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Supprimer ${user.name}`}
                              onClick={() => handleDelete(user)}
                            >
                              <Trash2 className="size-4 text-danger" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date de création</TableHead>
                      {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-full bg-muted text-primary">
                              <UserCircle className="size-4" />
                            </span>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-foreground">{user.name}</p>
                              {user.id === currentUser.id && (
                                <StatusBadge tone="neutral">Vous</StatusBadge>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Modifier ${user.name}`}
                                onClick={() => handleOpenDialog(user)}
                              >
                                <Pencil className="size-4" />
                              </Button>
                              {user.id !== currentUser.id && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Supprimer ${user.name}`}
                                  onClick={() => handleDelete(user)}
                                >
                                  <Trash2 className="size-4 text-danger" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!userToDelete}
        onOpenChange={(open) => !open && setUserToDelete(null)}
        title="Supprimer cet utilisateur ?"
        description={`Le compte de « ${userToDelete?.name ?? ''} » sera définitivement supprimé.`}
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />

      {/* Dialog d'ajout/modification */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="name">Nom complet *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                <Label htmlFor="role">Rôle *</Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value as User['role'] })
                  }
                  className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="admin">Administrateur</option>
                  <option value="manager">Gestionnaire</option>
                  <option value="employee">Employé</option>
                </select>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formData.role === 'admin' && 'Accès complet à toutes les fonctionnalités'}
                  {formData.role === 'manager' && 'Peut gérer les produits et stocks'}
                  {formData.role === 'employee' && 'Accès en lecture seule'}
                </p>
              </div>

              <div>
                <Label htmlFor="status">Statut *</Label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as User['status'] })
                  }
                  className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                >
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">{editingUser ? 'Modifier' : 'Ajouter'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
