import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  LayoutDashboard, Users, MapPin, Sprout, Wheat, Package, CloudSun, Store,
  ShoppingCart, Truck, Recycle, Bot, BarChart3, FileText, Bell, UserCog, Settings, Building2, LogOut, Menu, ChevronDown,
} from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useTenant } from "@/contexts/TenantContext"
import { cn } from "@/lib/utils"

const nav = [
  { to: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { to: "/agricultores", label: "Agricultores", icon: Users, roles: ["org_admin","gestor","platform_admin"] },
  { to: "/propriedades", label: "Propriedades", icon: MapPin },
  { to: "/producao", label: "Produção", icon: Wheat },
  { to: "/safras", label: "Safras", icon: Sprout },
  { to: "/estoque", label: "Estoque", icon: Package },
  { to: "/clima", label: "Inteligência climática", icon: CloudSun },
  { to: "/mercado", label: "Mercado", icon: Store },
  { to: "/pedidos", label: "Pedidos", icon: ShoppingCart },
  { to: "/logistica", label: "Logística", icon: Truck },
  { to: "/oportunidades", label: "Oportunidades", icon: Recycle },
  { to: "/ia", label: "SAFRA IA", icon: Bot },
  { to: "/impacto", label: "Impacto socioambiental", icon: BarChart3 },
  { to: "/relatorios", label: "Relatórios", icon: FileText },
  { to: "/notificacoes", label: "Notificações", icon: Bell },
  { to: "/usuarios", label: "Usuários", icon: UserCog, roles: ["org_admin","platform_admin"] },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
]

export function AppLayout() {
  const { user, signOut } = useAuth()
  const { memberships, activeOrg, setActiveOrgId } = useTenant()
  const [open, setOpen] = useState(true)
  const navigate = useNavigate()

  const role = activeOrg?.role
  const visibleNav = nav.filter((item) => !("roles" in item) || !item.roles || (role && (item.roles as string[]).includes(role)))

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className={cn("bg-sidebar text-sidebar-foreground border-r border-white/10 flex flex-col transition-all duration-200", open ? "w-72" : "w-[72px]")}>
        <div className="h-16 px-4 flex items-center gap-3 border-b border-white/10">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center font-bold text-white shrink-0">S</div>
          {open && (
            <div className="min-w-0">
              <div className="font-semibold leading-tight tracking-wide">SAFRA360</div>
              <div className="text-[11px] text-white/65 truncate">Inteligência para o campo</div>
            </div>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon
            return (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                  isActive ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white"
                )}>
                <Icon size={18} className="shrink-0" />
                {open && <span className="truncate">{item.label}</span>}
              </NavLink>
            )
          })}
          {role === "platform_admin" && (
            <NavLink to="/administracao" className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm", isActive ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white")}>
              <Building2 size={18} />{open && <span>Administração</span>}
            </NavLink>
          )}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button onClick={async () => { await signOut(); navigate("/login") }} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white/75 hover:bg-white/8 hover:text-white">
            <LogOut size={18} />{open && <span>Sair</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-border px-4 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setOpen((v) => !v)} className="p-2 rounded-md hover:bg-muted text-muted-foreground" aria-label="Alternar menu">
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">Cooperativa ativa</div>
              <div className="flex items-center gap-2 min-w-0">
                {memberships.length > 1 ? (
                  <div className="relative">
                    <select
                      value={activeOrg?.organization_id ?? ""}
                      onChange={(e) => setActiveOrgId(e.target.value)}
                      className="appearance-none bg-transparent font-medium pr-6 text-sm max-w-[280px] truncate cursor-pointer outline-none"
                    >
                      {memberships.map((m) => (
                        <option key={m.organization_id} value={m.organization_id}>{m.organization_name}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                ) : (
                  <span className="font-medium text-sm truncate">{activeOrg?.organization_name ?? "Nenhuma cooperativa vinculada"}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium truncate max-w-[220px]">{user?.user_metadata?.full_name || user?.email}</div>
              <div className="text-xs text-muted-foreground">{role ? roleLabel(role) : "Sem vínculo"}</div>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              {(user?.user_metadata?.full_name?.[0] || user?.email?.[0] || "U").toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function roleLabel(role: string) {
  const map: Record<string, string> = {
    platform_admin: "Superadministrador",
    org_admin: "Administrador da cooperativa",
    gestor: "Gestor cooperativista",
    agricultor: "Agricultor familiar",
    comprador: "Comprador",
    operador_logistico: "Operador logístico",
  }
  return map[role] ?? role
}
