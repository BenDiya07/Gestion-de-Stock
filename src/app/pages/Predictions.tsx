import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { KpiCard } from '../components/KpiCard';
import { DataTableToolbar } from '../components/DataTableToolbar';
import { StatusBadge as UiStatusBadge } from '../components/StatusBadge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { PageHeader } from '../components/PageHeader';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { AlertTriangle, Boxes, Flame, TrendingUp } from 'lucide-react';
import {
  DEFAULT_FORECAST_OPTIONS,
  FORECAST_STATUS_LABEL,
  type ForecastOptions,
  type ForecastStatus,
} from '../lib/forecasting';
import { useForecast } from '../hooks/useForecast';

const statusTones: Record<
  ForecastStatus,
  'danger' | 'warning' | 'info' | 'success'
> = {
  rupture: 'danger',
  critique: 'warning',
  a_commander: 'info',
  ok: 'success',
};

function StatusBadge({ status }: { status: ForecastStatus }) {
  return (
    <UiStatusBadge tone={statusTones[status]}>{FORECAST_STATUS_LABEL[status]}</UiStatusBadge>
  );
}

export function Predictions() {
  const [options, setOptions] = useState<ForecastOptions>(DEFAULT_FORECAST_OPTIONS);
  const [searchTerm, setSearchTerm] = useState('');
  const { forecasts, isLoading } = useForecast(options);

  const alerts = forecasts.filter((f) => f.status !== 'ok');
  const filteredForecasts = forecasts.filter(
    (f) =>
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const update = (patch: Partial<ForecastOptions>) =>
    setOptions((prev) => ({ ...prev, ...patch }));

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Intelligence"
        title="Prévisions"
        subtitle="Anticipez les ruptures grâce au point de commande dynamique."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Produits analysés" value={forecasts.length} icon={Boxes} />
        <KpiCard label="Alertes" value={alerts.length} icon={AlertTriangle} />
        <KpiCard
          label="En rupture"
          value={forecasts.filter((f) => f.status === 'rupture').length}
          icon={Flame}
        />
        <KpiCard
          label="À commander"
          value={forecasts.filter((f) => f.status === 'a_commander').length}
          icon={TrendingUp}
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Hypothèses de calcul</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <Label htmlFor="window">Fenêtre d'analyse (jours)</Label>
              <Input
                id="window"
                type="number"
                min="1"
                value={options.windowDays}
                onChange={(e) => update({ windowDays: Math.max(1, parseInt(e.target.value) || 1) })}
              />
            </div>
            <div>
              <Label htmlFor="lead">Délai de réapprovisionnement (jours)</Label>
              <Input
                id="lead"
                type="number"
                min="0"
                value={options.leadTimeDays}
                onChange={(e) =>
                  update({ leadTimeDays: Math.max(0, parseInt(e.target.value) || 0) })
                }
              />
            </div>
            <div>
              <Label htmlFor="service">Niveau de service</Label>
              <select
                id="service"
                value={options.serviceLevel}
                onChange={(e) => update({ serviceLevel: parseFloat(e.target.value) })}
                className="flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value={0.9}>90 %</option>
                <option value={0.95}>95 %</option>
                <option value={0.975}>97,5 %</option>
                <option value={0.99}>99 %</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {alerts.length > 0 && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="size-4" />
          <AlertTitle>{alerts.length} produit(s) nécessitent une action</AlertTitle>
          <AlertDescription>
            Le stock est au niveau ou en dessous du point de commande prédictif.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="gap-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <TrendingUp className="size-4 text-muted-foreground" />
            Prévisions par produit
          </CardTitle>
          <DataTableToolbar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un produit ou une référence…"
            count={filteredForecasts.length}
            countLabel="produit"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Chargement des prévisions…</p>
          ) : filteredForecasts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              Aucun produit ne correspond à la recherche.
            </div>
          ) : (
            <>
              <div className="space-y-3 lg:hidden">
                {filteredForecasts.map((f) => (
                  <div key={f.productId} className="rounded-lg border border-border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.sku}</p>
                      </div>
                      <StatusBadge status={f.status} />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Stock actuel</p>
                        <p className="font-medium text-foreground">{f.stock}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Point de commande</p>
                        <p className="font-semibold text-foreground">{f.reorderPoint}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Jours de stock</p>
                        <p className="font-medium text-foreground">
                          {Number.isFinite(f.daysOfStock) ? f.daysOfStock.toFixed(1) : '∞'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Conso / jour</p>
                        <p className="font-medium text-foreground">{f.avgDailyDemand.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Conso / jour</TableHead>
                      <TableHead>Écart-type</TableHead>
                      <TableHead>Stock sécurité</TableHead>
                      <TableHead>Point de commande</TableHead>
                      <TableHead>Jours de stock</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredForecasts.map((f) => (
                      <TableRow key={f.productId}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{f.name}</p>
                            <p className="text-xs text-muted-foreground">{f.sku}</p>
                          </div>
                        </TableCell>
                        <TableCell>{f.stock}</TableCell>
                        <TableCell>{f.avgDailyDemand.toFixed(2)}</TableCell>
                        <TableCell>{f.demandStdDev.toFixed(2)}</TableCell>
                        <TableCell>{f.safetyStock.toFixed(1)}</TableCell>
                        <TableCell className="font-semibold">{f.reorderPoint}</TableCell>
                        <TableCell>
                          {Number.isFinite(f.daysOfStock) ? f.daysOfStock.toFixed(1) : '∞'}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={f.status} />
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