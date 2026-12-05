import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard } from '../components/KpiCard';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../context/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { History as HistoryIcon, Plus, Edit, Trash } from 'lucide-react';

export function History() {
  const { history, products, suppliers, users: allUsers } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredHistory = history.filter((entry) => {
    const matchesSearch =
      entry.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.userName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || entry.type === filterType;

    return matchesSearch && matchesType;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'create':
        return (
          <StatusBadge tone="success" className="w-fit gap-1">
            <Plus className="size-3" />
            Créé
          </StatusBadge>
        );
      case 'update':
        return (
          <StatusBadge tone="info" className="w-fit gap-1">
            <Edit className="size-3" />
            Modifié
          </StatusBadge>
        );
      case 'delete':
        return (
          <StatusBadge tone="danger" className="w-fit gap-1">
            <Trash className="size-3" />
            Supprimé
          </StatusBadge>
        );
      default:
        return <StatusBadge tone="neutral">{action}</StatusBadge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const labels = {
      product: 'Produit',
      supplier: 'Fournisseur',
      supply: 'Approvisionnement',
      sale: 'Vente',
      user: 'Utilisateur',
      client: 'Client',
    };

    return <StatusBadge tone="neutral">{labels[type as keyof typeof labels] || type}</StatusBadge>;
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Administration"
        title="Historique"
        subtitle="Suivez les actions et modifications effectuées dans le système."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Entrées" value={history.length} icon={HistoryIcon} />
        <KpiCard
          label="Créations"
          value={history.filter((h) => h.action === 'create').length}
          icon={Plus}
        />
        <KpiCard
          label="Modifications"
          value={history.filter((h) => h.action === 'update').length}
          icon={Edit}
        />
        <KpiCard
          label="Suppressions"
          value={history.filter((h) => h.action === 'delete').length}
          icon={Trash}
        />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <HistoryIcon className="size-4 text-muted-foreground" />
            Journal d'activité
          </CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher une entité ou un utilisateur…"
            count={filteredHistory.length}
            countLabel="entrée"
            filters={
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
              >
                <option value="all">Tous les types</option>
                <option value="product">Produits</option>
                <option value="supplier">Fournisseurs</option>
                <option value="supply">Approvisionnements</option>
                <option value="sale">Ventes</option>
                <option value="user">Utilisateurs</option>
              </select>
            }
          />
        </CardHeader>
        <CardContent>
          {filteredHistory.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucune entrée d'historique trouvée.
            </div>
          ) : (
            <>
              <div className="space-y-3 lg:hidden">
                {filteredHistory.map((entry) => (
                  <div key={entry.id} className="rounded-lg border border-border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{entry.entityName}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}{' '}
                          à{' '}
                          {new Date(entry.timestamp).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      {getActionBadge(entry.action)}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {getTypeBadge(entry.type)}
                      <span className="text-xs text-muted-foreground">par {entry.userName}</span>
                    </div>
                    {entry.details && (
                      <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
                        {entry.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date & heure</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Élément</TableHead>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Détails</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="whitespace-nowrap">
                          {new Date(entry.timestamp).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}{' '}
                          <span className="text-muted-foreground">
                            {new Date(entry.timestamp).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </TableCell>
                        <TableCell>{getTypeBadge(entry.type)}</TableCell>
                        <TableCell>{getActionBadge(entry.action)}</TableCell>
                        <TableCell>
                          <span className="font-medium text-foreground">{entry.entityName}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-medium text-primary">
                              {entry.userName.charAt(0)}
                            </span>
                            <span className="text-sm">{entry.userName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {entry.details ? (
                            <span className="text-sm text-muted-foreground">{entry.details}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}