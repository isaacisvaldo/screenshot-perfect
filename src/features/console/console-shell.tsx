import { useEffect, useMemo, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Command,
  KeyRound,
  Menu,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { navGroups, type NavPath } from "@/features/console/demo-data";

export function ConsoleShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [organization, setOrganization] = useState("Acme Engineering");

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-PT");
    if (!query) return navGroups;
    return navGroups
      .map((group) => ({ ...group, items: group.items.filter((item) => item.label.toLocaleLowerCase("pt-PT").includes(query)) }))
      .filter((group) => group.items.length > 0);
  }, [search]);

  const activeLabel = navGroups.flatMap((group) => group.items).find((item) => item.path === pathname)?.label ?? "Visão geral";

  const navigation = (compact: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 text-sidebar-foreground" aria-label="Keyora, página inicial">
          <span className="grid size-8 shrink-0 place-items-center rounded-md border border-sidebar-primary/40 bg-sidebar-primary/10 text-sidebar-primary"><KeyRound className="size-4" /></span>
          {!compact && <span className="keyora-wordmark truncate text-lg font-semibold">keyora</span>}
        </Link>
        <Button variant="ghost" size="icon" className="hidden shrink-0 text-sidebar-foreground hover:bg-sidebar-accent md:inline-flex" aria-label={collapsed ? "Expandir navegação" : "Recolher navegação"} onClick={() => setCollapsed((value) => !value)}>
          {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
        </Button>
        {compact && <Button variant="ghost" size="icon" className="text-sidebar-foreground md:hidden" aria-label="Fechar navegação" onClick={() => setMobileOpen(false)}><X /></Button>}
      </div>

      <div className="border-b border-sidebar-border p-3">
        {!compact ? (
          <label className="block">
            <span className="mb-1.5 block px-1 font-mono text-[10px] uppercase text-muted-foreground">Organização activa</span>
            <select aria-label="Organização activa" value={organization} onChange={(event) => setOrganization(event.target.value)} className="h-9 w-full rounded-md border border-sidebar-border bg-sidebar px-2.5 text-sm text-sidebar-foreground outline-none focus:ring-1 focus:ring-sidebar-ring">
              <option>Acme Engineering</option><option>Research Lab</option>
            </select>
          </label>
        ) : (
          <Button variant="ghost" size="icon" className="w-full text-sidebar-foreground" title={organization} aria-label={`Organização activa: ${organization}`}><span className="grid size-6 place-items-center rounded border border-sidebar-border font-mono text-xs">{organization.slice(0, 1)}</span></Button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3" aria-label="Navegação da consola">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!compact && <p className="mb-2 px-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">{group.label}</p>}
            <div className="space-y-1">
              {group.items.map(({ label, path, icon: Icon }) => {
                const active = pathname === path || (path === "/app" && pathname === "/app/");
                return (
                  <Link key={path} to={path as NavPath} onClick={() => setMobileOpen(false)} title={compact ? label : undefined} aria-current={active ? "page" : undefined} className={`flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors ${active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"}`}>
                    <Icon className={`size-4 shrink-0 ${active ? "text-sidebar-primary" : ""}`} />
                    {!compact && <span className="truncate">{label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!compact && <div className="border-t border-sidebar-border p-4"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full border border-sidebar-border bg-sidebar-accent text-xs font-semibold">MS</span><div className="min-w-0"><p className="truncate text-xs font-medium">Miguel Santos</p><p className="truncate text-[11px] text-muted-foreground">Demonstração local</p></div><ChevronDown className="ml-auto size-4 text-muted-foreground" /></div></div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className={`sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border bg-sidebar md:block ${collapsed ? "w-[76px]" : "w-64"}`}>
        {navigation(collapsed)}
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-background/80 md:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[min(84vw,300px)] border-r border-sidebar-border bg-sidebar transition-transform md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {navigation(true)}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur md:px-7">
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir navegação" onClick={() => setMobileOpen(true)}><Menu /></Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{activeLabel}</p>
            <p className="hidden text-[11px] text-muted-foreground sm:block">{organization} <span className="px-1">/</span> Workspace</p>
          </div>
          <Button variant="outline" className="h-9 min-w-0 justify-start gap-2 px-2.5 text-muted-foreground sm:w-56 md:w-64" onClick={() => { setSearch(""); setCommandOpen(true); }} aria-label="Pesquisar na consola">
            <Search className="size-4 shrink-0" /><span className="hidden truncate text-xs sm:inline">Pesquisar</span><kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Notificações" onClick={() => toast.info("Sem notificações novas", { description: "As notificações são demonstrativas nesta versão." })}><Bell /></Button>
        </header>

        <div className="flex min-h-8 items-center gap-2 border-b border-border bg-warning/5 px-4 py-1.5 text-[11px] text-warning md:px-7">
          <span className="size-1.5 rounded-full bg-warning" /> Modo demonstração — dados fictícios; sem API, autenticação ou persistência.
        </div>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-7 md:px-7 md:py-9"><OutletContent /></main>
      </div>

      <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
        <DialogContent className="max-w-lg p-0">
          <DialogHeader className="sr-only"><DialogTitle>Pesquisar na Keyora</DialogTitle><DialogDescription>Encontre uma secção da consola.</DialogDescription></DialogHeader>
          <div className="flex items-center gap-3 border-b border-border px-4"><Search className="size-4 text-muted-foreground" /><Input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar páginas..." aria-label="Pesquisar páginas" className="border-0 px-0 shadow-none focus-visible:ring-0" /><span className="font-mono text-[10px] text-muted-foreground"><Command className="inline size-3" /> K</span></div>
          <div className="max-h-[55vh] overflow-y-auto p-2">
            {filteredGroups.length ? filteredGroups.map((group) => <div key={group.label} className="mb-3 last:mb-0"><p className="px-2 py-1.5 font-mono text-[10px] uppercase text-muted-foreground">{group.label}</p>{group.items.map(({ label, path, icon: Icon }) => <DialogClose asChild key={path}><Link to={path} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-accent"><Icon className="size-4 text-muted-foreground" />{label}<span className="ml-auto text-xs text-muted-foreground">↵</span></Link></DialogClose>)}</div>) : <p className="px-3 py-7 text-center text-sm text-muted-foreground">Nenhuma secção encontrada.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OutletContent() {
  // The route outlet is kept in a tiny child to make the shared shell layout explicit.
  const { Outlet } = requireRouterOutlet();
  return <Outlet />;
}

function requireRouterOutlet() {
  return { Outlet: RouterOutlet };
}

import { Outlet as RouterOutlet } from "@tanstack/react-router";