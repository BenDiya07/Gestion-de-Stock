import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Package,
  Truck,
  ShoppingCart,
  ShoppingBag,
  Users,
  History,
  TrendingUp,
  Building2,
  LogOut,
  Store,
  Glasses,
  ChevronDown,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '../components/ui/sidebar';
import type { User } from '../types';

type NavigationItem = {
  path: string;
  icon: typeof LayoutDashboard;
  label: string;
};

type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

const navigationGroups: NavigationGroup[] = [
  {
    label: 'Général',
    items: [{ path: '/', icon: LayoutDashboard, label: 'Tableau de bord' }],
  },
  {
    label: 'Catalogue',
    items: [{ path: '/products', icon: Package, label: 'Produits' }],
  },
  {
    label: 'Inventaire',
    items: [
      { path: '/supplies', icon: Truck, label: 'Approvisionnements' },
      { path: '/stores', icon: Store, label: 'Boutiques' },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { path: '/sales', icon: ShoppingCart, label: 'Ventes' },
      { path: '/orders', icon: ShoppingBag, label: 'Commandes' },
      { path: '/clients', icon: Users, label: 'Clients' },
    ],
  },
  {
    label: 'Partenaires',
    items: [{ path: '/suppliers', icon: Building2, label: 'Fournisseurs' }],
  },
  {
    label: 'Intelligence',
    items: [{ path: '/predictions', icon: TrendingUp, label: 'Prévisions' }],
  },
  {
    label: 'Administration',
    items: [
      { path: '/users', icon: Users, label: 'Utilisateurs' },
      { path: '/history', icon: History, label: 'Historique' },
    ],
  },
];

const pageLabels: Record<string, string> = Object.fromEntries(
  navigationGroups.flatMap((group) => group.items.map((item) => [item.path, item.label])),
);

const roleLabels: Record<User['role'], string> = {
  admin: 'Administrateur',
  manager: 'Manager',
  employee: 'Employé',
};

function readSidebarState(): boolean {
  if (typeof document === 'undefined') return true;
  return !document.cookie.split('; ').includes('sidebar_state=false');
}

function Logo() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-primary/50 bg-sidebar-primary/15">
        <Glasses className="size-4 text-sidebar-primary" />
      </div>
      <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <p className="truncate text-base font-semibold tracking-tight text-sidebar-foreground">
          Merkey
        </p>
        <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-sidebar-foreground/45">
          Gestion de stock
        </p>
      </div>
    </div>
  );
}

function SidebarRouteSync() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  return null;
}

function AppSidebar({ pathname }: { pathname: string }) {
  const { products } = useStore();
  const lowStockCount = products.filter((product) => product.stock < product.minStock).length;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-2">
        <Link
          to="/"
          className="flex h-12 items-center rounded-lg px-1.5 transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:px-0"
          aria-label="Merkey - Tableau de bord"
        >
          <Logo />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-1 py-2">
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-1.5">
            <SidebarGroupLabel className="px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.path;
                  const Icon = item.icon;
                  const showLowStock = item.path === '/' && lowStockCount > 0;

                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                        className="relative h-10 gap-3 rounded-lg px-3 text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground"
                      >
                        <Link to={item.path}>
                          {isActive && (
                            <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-sidebar-primary group-data-[collapsible=icon]:hidden" />
                          )}
                          <Icon className="size-[18px] shrink-0" />
                          <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">
                            {item.label}
                          </span>
                          {showLowStock && (
                            <Badge
                              variant="destructive"
                              className="ml-auto h-5 min-w-5 rounded-md px-1.5 text-[10px] group-data-[collapsible=icon]:hidden"
                            >
                              {lowStockCount}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}

function UserMenu({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 gap-2 rounded-full border border-transparent px-1.5 pr-2 text-foreground hover:border-border hover:bg-muted"
          aria-label="Ouvrir le menu utilisateur"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block max-w-32 truncate text-sm font-medium leading-tight">
              {user.name}
            </span>
            <span className="block text-[11px] leading-tight text-muted-foreground">
              {roleLabels[user.role]}
            </span>
          </span>
          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-1 py-2">
          <span className="truncate text-sm font-semibold">{user.name}</span>
          <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-primary">
            {roleLabels[user.role]}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onSignOut}>
          <LogOut />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MainHeader({ pathname, user, onSignOut }: { pathname: string; user: User; onSignOut: () => void }) {
  const currentLabel = pathname === '/' ? 'Tableau de bord' : (pageLabels[pathname] ?? 'Merkey');

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/90 sm:px-6 lg:px-8">
      <SidebarTrigger
        className="-ml-1 size-9 shrink-0 text-muted-foreground hover:text-foreground"
        aria-label="Afficher ou masquer le menu"
      />
      <div className="hidden h-5 w-px bg-border sm:block" />
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="text-[13px] sm:text-sm">
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink asChild>
              <Link to="/" className="font-medium text-muted-foreground">
                Merkey
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium text-foreground">
              {currentLabel}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <UserMenu user={user} onSignOut={onSignOut} />
    </header>
  );
}

export function MainLayout() {
  const location = useLocation();
  const { currentUser } = useStore();
  const { signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(readSidebarState);

  const handleSignOut = () => {
    void signOut();
  };

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <SidebarRouteSync />
      <AppSidebar pathname={location.pathname} />
      <SidebarInset className="min-h-svh bg-background">
        <MainHeader
          pathname={location.pathname}
          user={currentUser}
          onSignOut={handleSignOut}
        />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
