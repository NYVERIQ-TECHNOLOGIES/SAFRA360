import { useQuery } from "@tanstack/react-query"
import { Users, MapPin, Sprout, ShoppingCart, TrendingUp, CloudSun, AlertTriangle, Truck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTenant } from "@/contexts/TenantContext"
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase"
import { useAuth } from "@/contexts/AuthContext"
import { ConfigPending } from "@/components/shared/ConfigPending"

export function DashboardPage() {
  const { activeOrg, activeOrgId, loading: tenantLoading } = useTenant()
  const { configured } = useAuth()

  const stats = useQuery({
    queryKey: ["dashboard-stats", activeOrgId],
    enabled: configured && isSupabaseConfigured && !!activeOrgId,
    queryFn: async () => {
      const sb = getSupabase()
      const orgId = activeOrgId!
      const [farmers, properties, seasons, listings, orders] = await Promise.all([
        sb.from("farmers").select("id", { count: "exact", head: true }).eq("organization_id", orgId).is("deleted_at", null),
        sb.from("properties").select("id", { count: "exact", head: true }).eq("organization_id", orgId).is("deleted_at", null),
        sb.from("crop_seasons").select("id", { count: "exact", head: true }).eq("organization_id", orgId).is("deleted_at", null),
        sb.from("product_listings").select("id", { count: "exact", head: true }).eq("organization_id", orgId).eq("status", "ativo"),
        sb.from("sales_orders").select("id", { count: "exact", head: true }).eq("organization_id", orgId),
      ])
      return {
        farmers: farmers.count ?? 0,
        properties: properties.count ?? 0,
        seasons: seasons.count ?? 0,
        listings: listings.count ?? 0,
        orders: orders.count ?? 0,
      }
    },
  })

  if (!configured) {
    return <ConfigPending title="Conecte o Supabase" message="O dashboard só exibe indicadores reais após configurar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY e aplicar as migrations." />
  }

  if (tenantLoading) return <div className="text-muted-foreground">Carregando contexto da cooperativa...</div>

  if (!activeOrg) {
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold text-[#123D2B]">Visão geral</h1>
        <Card>
          <CardContent className="p-6 space-y-2">
            <p className="font-medium">Nenhuma cooperativa vinculada à sua conta.</p>
            <p className="text-sm text-muted-foreground">
              Para começar, um administrador deve cadastrar a cooperativa e convidar seu usuário, ou você pode criar a organização inicial (fluxo será habilitado no módulo Organizações).
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const s = stats.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#123D2B]">Visão geral</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {activeOrg.organization_name} • dados reais do banco • fuso America/Maceio
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Agricultores ativos" value={s?.farmers} icon={Users} loading={stats.isLoading} />
        <StatCard title="Propriedades" value={s?.properties} icon={MapPin} loading={stats.isLoading} />
        <StatCard title="Safras registradas" value={s?.seasons} icon={Sprout} loading={stats.isLoading} />
        <StatCard title="Produtos no mercado" value={s?.listings} icon={TrendingUp} loading={stats.isLoading} />
        <StatCard title="Pedidos" value={s?.orders} icon={ShoppingCart} loading={stats.isLoading} />
        <StatCard title="Alertas climáticos" value={null} icon={CloudSun} loading={false} note="Integração climática (Fase 3)" />
        <StatCard title="Entregas pendentes" value={null} icon={Truck} loading={false} note="Módulo logística (Fase 5)" />
        <StatCard title="Risco de perda" value={null} icon={AlertTriangle} loading={false} note="Calculado após registros" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Próximos passos</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>O ambiente está pronto para receber dados reais. Comece pelo cadastro:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Agricultores</li>
              <li>Propriedades rurais</li>
              <li>Safras e planejamento</li>
              <li>Registros de produção</li>
            </ol>
            <p className="pt-2 text-xs">Nenhum indicador é simulado. Valores zerados significam ausência de registros.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Status da implantação (Fase 1)</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            <Status ok label="Arquitetura multi-tenant (migrations + RLS)" />
            <Status ok label="Autenticação Supabase (login/cadastro/recuperação)" />
            <Status ok label="Rotas protegidas e contexto de cooperativa" />
            <Status ok label="PWA base (manifest/ícones)" />
            <Status ok={false} label="Módulos de gestão completos (Fase 2)" />
            <Status ok={false} label="Clima e IA (Fase 3)" />
            <Status ok={false} label="Mercado/Pedidos/Logística (Fases 4-5)" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, loading, note }: { title: string; value?: number | null; icon: React.ElementType; loading: boolean; note?: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <div className="mt-2 text-2xl font-semibold text-[#123D2B]">
              {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded bg-muted" /> : (value ?? "—")}
            </div>
            {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
          </div>
          <div className="rounded-lg bg-primary/10 p-2.5 text-primary"><Icon size={20} /></div>
        </div>
      </CardContent>
    </Card>
  )
}

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={ok ? "h-2 w-2 rounded-full bg-primary" : "h-2 w-2 rounded-full bg-amber-500"} />
      <span className={ok ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </div>
  )
}
