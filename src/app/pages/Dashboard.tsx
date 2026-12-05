import { useState } from 'react';
import { Link } from 'react-router';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { endOfDay, format, isSameDay, startOfDay, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  AlertTriangle,
  ArrowUpRight,
  DollarSign,
  Package,
  ShoppingCart,
  Store as StoreIcon,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { KpiCard, type KpiTrend } from '../components/KpiCard';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../context/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import type { Sale } from '../types';

type PeriodDays = 7 | 30 | 90;

const PERIOD_OPTIONS: { value: PeriodDays; label: string }[] = [
  { value: 7, label: '7 j' },
  { value: 30, label: '30 j' },
  { value: 90, label: '90 j' },
];

const CURRENCY_FORMAT = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COMPACT_FORMAT = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const PERCENT_FORMAT = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const INTEGER_FORMAT = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  '#7C93C9',
  '#4FA88A',
  '#8E7CC3',
];

const formatMoney = (value: number) => `${CURRENCY_FORMAT.format(value)} $`;
const formatCompactMoney = (value: number) => `${COMPACT_FORMAT.format(value)} $`;
const formatInteger = (value: number) => INTEGER_FORMAT.format(value);

function getTrend(current: number, previous: number): KpiTrend {
  if (previous === 0) {
    if (current === 0) return { direction: 'flat', label: '0 %' };
    return {
      direction: current > 0 ? 'up' : 'down',
      label: current > 0 ? 'Nouveau' : 'Négatif',
    };
  }

  const change = ((current - previous) / Math.abs(previous)) * 100;
  if (Math.abs(change) < 0.1) return { direction: 'flat', label: '0 %' };

  return {
    direction: change > 0 ? 'up' : 'down',
    label: `${PERCENT_FORMAT.format(change)} %`,
  };
}

function isWithin(dateValue: Date | string, from: Date, to: Date) {
  const date = new Date(dateValue);
  return date >= from && date <= to;
}

export function Dashboard() {
  const { products, sales, supplies, stores, stockByStore } = useStore();
  const [period, setPeriod] = useState<PeriodDays>(30);
  const [storeFilter, setStoreFilter] = useState<'all' | string>('all');

  const today = startOfDay(new Date());
  const periodStart = startOfDay(subDays(today, period - 1));
  const periodEnd = endOfDay(today);
  const previousStart = startOfDay(subDays(periodStart, period));
  const previousEnd = endOfDay(subDays(periodStart, 1));

  const productById = new Map(products.map((product) => [product.id, product]));
  const scopedSales = sales.filter(
    (sale) => storeFilter === 'all' || sale.storeId === storeFilter
  );
  const completedSales = scopedSales.filter((sale) => sale.status === 'completed');
  const periodSales = completedSales.filter((sale) =>
    isWithin(sale.date, periodStart, periodEnd)
  );
  const previousPeriodSales = completedSales.filter((sale) =>
    isWithin(sale.date, previousStart, previousEnd)
  );

  const revenue = periodSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const previousRevenue = previousPeriodSales.reduce(
    (sum, sale) => sum + sale.totalPrice,
    0
  );
  const margin = periodSales.reduce((sum, sale) => {
    const cost = productById.get(sale.productId)?.cost ?? 0;
    return sum + sale.totalPrice - cost * sale.quantity;
  }, 0);
  const previousMargin = previousPeriodSales.reduce((sum, sale) => {
    const cost = productById.get(sale.productId)?.cost ?? 0;
    return sum + sale.totalPrice - cost * sale.quantity;
  }, 0);
  const averageBasket = periodSales.length > 0 ? revenue / periodSales.length : 0;

  const storeStockByProduct = new Map<string, number>();
  if (storeFilter !== 'all') {
    for (const item of stockByStore) {
      if (item.storeId !== storeFilter) continue;
      storeStockByProduct.set(
        item.productId,
        (storeStockByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }
  }

  const scopedProducts = products.map((product) => ({
    ...product,
    stock:
      storeFilter === 'all' ? product.stock : storeStockByProduct.get(product.id) ?? 0,
  }));
  const totalUnits = scopedProducts.reduce((sum, product) => sum + product.stock, 0);
  const lowStockProducts = scopedProducts.filter(
    (product) => product.stock < product.minStock
  );
  const stockValue = scopedProducts.reduce(
    (sum, product) => sum + product.cost * product.stock,
    0
  );
  const potentialMargin = scopedProducts.reduce(
    (sum, product) => sum + (product.price - product.cost) * product.stock,
    0
  );

  const selectedStore = stores.find((store) => store.id === storeFilter);
  const scopeLabel = selectedStore?.name ?? 'Toutes les boutiques';
  const comparisonLabel = `vs ${period} j précédents`;

  const salesSeries = Array.from({ length: period }, (_, index) => {
    const date = subDays(today, period - 1 - index);
    const previousDate = subDays(date, period);
    const daySales = periodSales.filter((sale) =>
      isSameDay(new Date(sale.date), date)
    );
    const previousDaySales = completedSales.filter((sale) =>
      isSameDay(new Date(sale.date), previousDate)
    );

    return {
      label: format(date, period === 7 ? 'EEE dd' : 'dd MMM', { locale: fr }),
      revenue: daySales.reduce((sum, sale) => sum + sale.totalPrice, 0),
      previousRevenue: previousDaySales.reduce(
        (sum, sale) => sum + sale.totalPrice,
        0
      ),
      count: daySales.length,
    };
  });

  const topProductsMap = new Map<
    string,
    { name: string; quantity: number; revenue: number }
  >();
  for (const sale of periodSales) {
    const product = productById.get(sale.productId);
    const current = topProductsMap.get(sale.productId) ?? {
      name: product?.name ?? 'Produit supprimé',
      quantity: 0,
      revenue: 0,
    };
    current.quantity += sale.quantity;
    current.revenue += sale.totalPrice;
    topProductsMap.set(sale.productId, current);
  }
  const topProducts = Array.from(topProductsMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const categoryMap = new Map<string, number>();
  for (const product of scopedProducts) {
    if (product.stock <= 0) continue;
    categoryMap.set(
      product.category,
      (categoryMap.get(product.category) ?? 0) + product.stock
    );
  }
  const stockCategories = Array.from(categoryMap.entries())
    .map(([name, value], index) => ({
      name,
      value,
      fill: CHART_COLORS[index % CHART_COLORS.length],
    }))
    .sort((a, b) => b.value - a.value);
  const totalCategoryUnits = stockCategories.reduce(
    (sum, category) => sum + category.value,
    0
  );

  const recentSales = [...scopedSales]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  const pendingSupplies = supplies.filter((supply) => supply.status === 'pending');

  const stats: {
    label: string;
    value: string;
    icon: LucideIcon;
    trend?: KpiTrend;
    trendLabel?: string;
    hint: string;
  }[] = [
    {
      label: "Chiffre d'affaires",
      value: formatMoney(revenue),
      icon: DollarSign,
      trend: getTrend(revenue, previousRevenue),
      trendLabel: comparisonLabel,
      hint: `${periodSales.length} vente(s) sur la période`,
    },
    {
      label: 'Ventes',
      value: formatInteger(periodSales.length),
      icon: ShoppingCart,
      trend: getTrend(periodSales.length, previousPeriodSales.length),
      trendLabel: comparisonLabel,
      hint: `Panier moyen ${formatMoney(averageBasket)}`,
    },
    {
      label: 'Marge brute',
      value: formatMoney(margin),
      icon: TrendingUp,
      trend: getTrend(margin, previousMargin),
      trendLabel: comparisonLabel,
      hint: 'Sur les ventes terminées',
    },
    {
      label: 'Unités en stock',
      value: formatInteger(totalUnits),
      icon: Package,
      hint:
        lowStockProducts.length > 0
          ? `${lowStockProducts.length} référence(s) sous le seuil`
          : 'Tous les seuils sont respectés',
    },
  ];

  const handlePeriodChange = (nextPeriod: PeriodDays) => setPeriod(nextPeriod);
  const handleSaleProduct = (sale: Sale) =>
    productById.get(sale.productId)?.name ?? 'Produit supprimé';

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        eyebrow="Vue d'ensemble"
        title="Tableau de Bord"
        subtitle="Pilotez le stock, les ventes et la répartition entre boutiques."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/products">
                <Package className="size-4" />
                Produits
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/supplies">
                <ArrowUpRight className="size-4" />
                Approvisionnements
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-1 text-xs font-medium text-muted-foreground">Période</span>
          <div className="flex gap-1 rounded-lg border border-border p-1">
            {PERIOD_OPTIONS.map((option) => (
              <Button
                key={option.value}
                variant={period === option.value ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handlePeriodChange(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <StoreIcon className="size-4" aria-hidden="true" />
          <span className="sr-only">Filtrer par boutique</span>
          <select
            value={storeFilter}
            onChange={(event) => setStoreFilter(event.target.value)}
            className="h-10 min-w-52 rounded-lg border border-input bg-transparent px-3 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="all">Toutes les boutiques</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <KpiCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            trend={stat.trend}
            trendLabel={stat.trendLabel}
            hint={stat.hint}
          />
        ))}
      </div>

      {lowStockProducts.length > 0 && (
        <Alert className="mb-6 border-warning/30 bg-warning/10">
          <AlertTriangle className="size-4 text-warning" />
          <AlertTitle className="text-warning">Alertes de stock bas</AlertTitle>
          <AlertDescription>
            {lowStockProducts.length} produit(s) ont un stock inférieur au minimum requis
            {selectedStore ? ` pour ${selectedStore.name}` : ''}.
          </AlertDescription>
        </Alert>
      )}

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <TrendingUp className="size-5 text-primary" />
                  Évolution du chiffre d'affaires
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ventes terminées · {scopeLabel}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[var(--chart-1)]" />
                  Période actuelle
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[var(--chart-5)]" />
                  Période précédente
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {periodSales.length === 0 ? (
              <div className="flex h-[300px] flex-col items-center justify-center rounded-lg border border-dashed border-border text-center">
                <TrendingUp className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  Aucune vente sur cette période
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  Changez de période ou de boutique, ou consultez l'historique des ventes.
                </p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <Link to="/sales">Voir les ventes</Link>
                </Button>
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={salesSeries}
                    margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor="var(--chart-1)" stopOpacity={0.24} />
                        <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      interval={period === 90 ? 6 : period === 30 ? 2 : 0}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={56}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      tickFormatter={(value) => formatCompactMoney(Number(value))}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: 'var(--foreground)' }}
                      itemStyle={{ color: 'var(--muted-foreground)' }}
                      formatter={(value, name) => [
                        formatMoney(Number(value)),
                        name === 'revenue' ? 'Période actuelle' : 'Période précédente',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="previousRevenue"
                      name="Période précédente"
                      stroke="var(--chart-5)"
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      fill="transparent"
                      dot={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Période actuelle"
                      stroke="var(--chart-1)"
                      strokeWidth={2.5}
                      fill="url(#salesGradient)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Package className="size-5 text-primary" />
              Répartition du stock
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Par catégorie · {scopeLabel}
            </p>
          </CardHeader>
          <CardContent>
            {stockCategories.length === 0 ? (
              <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
                Aucun stock dans ce périmètre.
              </div>
            ) : (
              <>
                <div className="relative h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stockCategories}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {stockCategories.map((category) => (
                          <Cell key={category.name} fill={category.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: 'var(--foreground)' }}
                        itemStyle={{ color: 'var(--muted-foreground)' }}
                        formatter={(value) => [
                          `${formatInteger(Number(value))} unités`,
                          'Stock',
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-xl font-bold text-foreground">
                      {formatInteger(totalCategoryUnits)}
                    </p>
                    <p className="text-xs text-muted-foreground">unités</p>
                  </div>
                </div>

                <ul className="mt-3 space-y-2">
                  {stockCategories.map((category) => (
                    <li
                      key={category.name}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: category.fill }}
                        />
                        <span className="truncate text-muted-foreground">
                          {category.name}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium text-foreground">
                        {formatInteger(category.value)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div>
                <p className="text-xs text-muted-foreground">Valeur du stock</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatMoney(stockValue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Marge potentielle</p>
                <p className="mt-1 text-sm font-semibold text-success">
                  {formatMoney(potentialMargin)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <TrendingUp className="size-5 text-primary" />
              Produits les plus vendus
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Top 5 en unités · {scopeLabel}
            </p>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
                Aucune vente sur la période.
              </div>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topProducts}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
                    barCategoryGap={12}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={130}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      tickFormatter={(value) => {
                        const text = String(value);
                        return text.length > 18 ? `${text.slice(0, 17)}…` : text;
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: 'var(--foreground)' }}
                      itemStyle={{ color: 'var(--muted-foreground)' }}
                      formatter={(value) => [
                        `${formatInteger(Number(value))} unités`,
                        'Vendues',
                      ]}
                    />
                    <Bar
                      dataKey="quantity"
                      fill="var(--chart-1)"
                      radius={[0, 6, 6, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <ShoppingCart className="size-5 text-primary" />
                Ventes récentes
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link to="/sales">Tout voir</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">Aucune vente récente.</p>
            ) : (
              <ul className="divide-y divide-border">
                {recentSales.map((sale) => (
                  <li
                    key={sale.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                        <ShoppingCart className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {handleSaleProduct(sale)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {sale.customerName || 'Client inconnu'} · Qté {sale.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {formatMoney(sale.totalPrice)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sale.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <AlertTriangle className="size-5 text-warning" />
              Produits à réapprovisionner
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Aucune alerte stock pour le moment.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {lowStockProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {product.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        SKU {product.sku}
                      </p>
                    </div>
                    <StatusBadge tone="danger" className="shrink-0">
                      {product.stock} / {product.minStock}
                    </StatusBadge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Package className="size-5 text-primary" />
              Approvisionnements en attente
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingSupplies.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Aucun approvisionnement en attente.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {pendingSupplies.map((supply) => {
                  const product = productById.get(supply.productId);
                  return (
                    <li
                      key={supply.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {product?.name ?? 'Produit supprimé'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qté {supply.quantity}
                        </p>
                      </div>
                      <StatusBadge tone="warning" className="shrink-0">
                        En attente
                      </StatusBadge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
