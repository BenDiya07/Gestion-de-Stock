import { useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard } from '../components/KpiCard';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../context/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
  Search,
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle2,
  Eye,
  MessageCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Order, OrderStatus, OrderStatusEvent } from '../types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const STATUS_TONES: Record<OrderStatus, 'warning' | 'info' | 'success' | 'danger' | 'neutral'> = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
};

const STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
];

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'shipped', 'cancelled'],
  preparing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const MERKEY_WHATSAPP = '243828498126';

function whatsappOrderLink(order: Order): string {
  const message =
    `Bonjour ${order.customerName}, votre commande Merkey ${order.reference} ` +
    `est au statut « ${STATUS_LABELS[order.status]} ». ` +
    `Total : ${order.total.toFixed(2)} $. ` +
    `Suivi possible sur le site Merkey avec votre référence et votre téléphone.`;
  return `https://wa.me/${MERKEY_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function Orders() {
  const { orders, updateOrderStatus, stores } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const storeName = (storeId?: string) =>
    stores.find((s) => s.id === storeId)?.name ?? 'Dépôt central';

  const filteredOrders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!term) return true;
      return (
        order.reference.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerPhone.toLowerCase().includes(term) ||
        (order.customerCity ?? '').toLowerCase().includes(term)
      );
    });
  }, [orders, searchTerm, statusFilter]);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const handleStatusChange = (order: Order, status: OrderStatus) => {
    if (status !== order.status && !ALLOWED_TRANSITIONS[order.status].includes(status)) {
      toast.error('Transition refusée', {
        description: `${STATUS_LABELS[order.status]} → ${STATUS_LABELS[status]} n’est pas autorisé.`,
      });
      return;
    }
    if (status === order.status) return;

    updateOrderStatus(order.id, status);
    toast.success('Statut mis à jour', {
      description: `${order.reference} → ${STATUS_LABELS[status]}`,
    });
    if (selectedOrder?.id === order.id) {
      const event: OrderStatusEvent = {
        id: `local-${Date.now()}`,
        orderId: order.id,
        fromStatus: selectedOrder.status,
        toStatus: status,
        changedAt: new Date(),
      };
      setSelectedOrder({
        ...selectedOrder,
        status,
        events: [...(selectedOrder.events ?? []), event],
      });
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Vitrine"
        title="Commandes en ligne"
        subtitle="Suivez les commandes passées sur le site Merkey (paiement à la livraison)."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="En attente" value={pendingCount} icon={Clock} />
        <KpiCard label="Livrées" value={deliveredCount} icon={CheckCircle2} />
        <KpiCard label="Chiffre d'affaires" value={`${revenue.toFixed(2)} $`} icon={DollarSign} />
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="text-base font-semibold">Liste des commandes</CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher une référence, un client ou un téléphone…"
            count={filteredOrders.length}
            countLabel="commande"
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Filtrer par statut"
              >
                <option value="all">Tous les statuts</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            }
          />
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              <ShoppingBag className="size-8 text-muted-foreground/50" />
              <span>Aucune commande trouvée.</span>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Référence</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Ville</TableHead>
                      <TableHead>Articles</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => {
                      const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-mono text-xs font-medium">{order.reference}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium text-foreground">{order.customerName}</p>
                              <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                            </div>
                          </TableCell>
                          <TableCell>{order.customerCity ?? '—'}</TableCell>
                          <TableCell>{units}</TableCell>
                          <TableCell className="font-medium">{order.total.toFixed(2)} $</TableCell>
                          <TableCell>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleStatusChange(order, e.target.value as OrderStatus)
                              }
                              className="h-8 rounded-lg border border-border bg-card px-2 text-xs font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                              aria-label={`Statut de ${order.reference}`}
                            >
                              {[order.status, ...ALLOWED_TRANSITIONS[order.status]].map((status) => (
                                <option key={status} value={status}>
                                  {STATUS_LABELS[status]}
                                </option>
                              ))}
                            </select>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {order.createdAt.toLocaleDateString('fr-FR')}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Voir ${order.reference}`}
                              onClick={() => setSelectedOrder(order)}
                            >
                              <Eye className="size-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {filteredOrders.map((order) => {
                  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <div key={order.id} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-medium text-muted-foreground">
                            {order.reference}
                          </p>
                          <p className="mt-1 truncate font-medium text-foreground">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.customerPhone} · {order.customerCity ?? '—'}
                          </p>
                        </div>
                        <StatusBadge tone={STATUS_TONES[order.status]}>
                          {STATUS_LABELS[order.status]}
                        </StatusBadge>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                        <div className="text-sm">
                          <span className="text-muted-foreground">{units} article(s) · </span>
                          <span className="font-semibold">{order.total.toFixed(2)} $</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                          <Eye className="size-4" />
                          Voir
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Commande {selectedOrder?.reference}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Client</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                  <p className="text-sm text-gray-500">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Livraison</p>
                  <p className="font-medium">{selectedOrder.customerCity ?? '—'}</p>
                  <p className="text-sm text-gray-500">
                    {selectedOrder.paymentMethod === 'cod'
                      ? 'Paiement à la livraison'
                      : selectedOrder.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Statut</p>
                  <StatusBadge tone={STATUS_TONES[selectedOrder.status]}>
                    {STATUS_LABELS[selectedOrder.status]}
                  </StatusBadge>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Boutique</p>
                  <p className="font-medium">{storeName(selectedOrder.storeId)}</p>
                </div>
              </div>

              {selectedOrder.note && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <span className="font-medium">Note : </span>
                  {selectedOrder.note}
                </div>
              )}

              {ALLOWED_TRANSITIONS[selectedOrder.status].length > 0 && (
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Mettre à jour le statut
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ALLOWED_TRANSITIONS[selectedOrder.status].map((status) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusChange(selectedOrder, status)}
                      >
                        {STATUS_LABELS[status]}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Historique</p>
                <div className="space-y-2 border-l pl-3">
                  {selectedOrder.events?.length ? (
                    selectedOrder.events.map((event) => (
                      <div key={event.id} className="text-sm">
                        <p className="font-medium">
                          {event.fromStatus ? STATUS_LABELS[event.toStatus] : 'Commande créée'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {event.changedAt.toLocaleString('fr-FR')}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm">
                      <p className="font-medium">Commande créée</p>
                      <p className="text-xs text-gray-500">
                        {selectedOrder.createdAt.toLocaleString('fr-FR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>Qté</TableHead>
                      <TableHead>Prix unitaire</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{item.unitPrice.toFixed(2)} $</TableCell>
                        <TableCell className="text-right">
                          {item.lineTotal.toFixed(2)} $
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="ml-auto max-w-xs space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Sous-total</span>
                  <span>{selectedOrder.subtotal.toFixed(2)} $</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Remise</span>
                    <span>-{selectedOrder.discount.toFixed(2)} $</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Livraison</span>
                  <span>
                    {selectedOrder.shipping > 0
                      ? `${selectedOrder.shipping.toFixed(2)} $`
                      : 'Offerte'}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-1 font-semibold">
                  <span>Total</span>
                  <span>{selectedOrder.total.toFixed(2)} $</span>
                </div>
              </div>

              <a
                href={whatsappOrderLink(selectedOrder)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <MessageCircle className="size-4 text-primary" />
                Contacter le client
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
