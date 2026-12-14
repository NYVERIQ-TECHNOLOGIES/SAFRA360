import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AuthProvider } from "@/contexts/AuthContext"
import { TenantProvider } from "@/contexts/TenantContext"
import { ProtectedRoute } from "@/components/shared/ProtectedRoute"
import { AppLayout } from "@/components/layout/AppLayout"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { ResetPasswordPage } from "@/pages/ResetPasswordPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { OnboardingOrgPage } from "@/pages/OnboardingOrgPage"
import { ModulePlaceholder } from "@/pages/ModulePlaceholder"
import { ConfigPending } from "@/components/shared/ConfigPending"

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
})

function P({ title, description, phase }: { title: string; description: string; phase: string }) {
  return <ModulePlaceholder title={title} description={description} phase={phase} />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TenantProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/recuperar-senha" element={<ResetPasswordPage />} />
              <Route path="/primeiro-acesso" element={<RegisterPage />} />
              <Route path="/configuracao-pendente" element={<div className="min-h-screen bg-background p-6 flex items-center justify-center"><ConfigPending title="Configuração pendente" message="Defina as variáveis de ambiente do Supabase para habilitar a operação real." /></div>} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/organizacoes" element={<OnboardingOrgPage />} />
                  <Route path="/organizacoes/:id" element={<P title="Detalhe da cooperativa" description="Visualização e edição da organização." phase="Fase 2 — Gestão" />} />
                  <Route path="/agricultores" element={<P title="Agricultores" description="Cadastro e gestão de agricultores familiares." phase="Fase 2 — Gestão" />} />
                  <Route path="/agricultores/:id" element={<P title="Perfil do agricultor" description="Dados, propriedades e produção vinculada." phase="Fase 2 — Gestão" />} />
                  <Route path="/propriedades" element={<P title="Propriedades rurais" description="Cadastro de propriedades e mapa." phase="Fase 2 — Gestão" />} />
                  <Route path="/propriedades/:id" element={<P title="Detalhe da propriedade" description="Informações produtivas e localização." phase="Fase 2 — Gestão" />} />
                  <Route path="/culturas" element={<P title="Culturas" description="Catálogo de culturas e variedades." phase="Fase 2 — Gestão" />} />
                  <Route path="/safras" element={<P title="Safras" description="Planejamento e acompanhamento de safras." phase="Fase 2 — Gestão" />} />
                  <Route path="/producao" element={<P title="Produção agrícola" description="Registros planejados, realizados e perdas." phase="Fase 2 — Gestão" />} />
                  <Route path="/colheitas" element={<P title="Colheitas" description="Registro e histórico de colheitas." phase="Fase 2 — Gestão" />} />
                  <Route path="/estoque" element={<P title="Estoque" description="Controle de produtos armazenados e movimentações." phase="Fase 4 — Comercialização" />} />
                  <Route path="/clima" element={<P title="Inteligência climática" description="Previsão, alertas e histórico por localização." phase="Fase 3 — Inteligência" />} />
                  <Route path="/mercado" element={<P title="Mercado" description="Catálogo B2B de produtos da agricultura familiar." phase="Fase 4 — Comercialização" />} />
                  <Route path="/mercado/produtos/:id" element={<P title="Produto" description="Detalhes do produto e negociação." phase="Fase 4 — Comercialização" />} />
                  <Route path="/compradores" element={<P title="Compradores" description="Cadastro e gestão de compradores." phase="Fase 4 — Comercialização" />} />
                  <Route path="/demandas" element={<P title="Demandas" description="Demandas registradas por compradores." phase="Fase 4 — Comercialização" />} />
                  <Route path="/propostas" element={<P title="Propostas" description="Negociação e aprovação de propostas." phase="Fase 4 — Comercialização" />} />
                  <Route path="/pedidos" element={<P title="Pedidos" description="Gestão de pedidos e status." phase="Fase 4 — Comercialização" />} />
                  <Route path="/pedidos/:id" element={<P title="Detalhe do pedido" description="Itens, histórico e acompanhamento." phase="Fase 4 — Comercialização" />} />
                  <Route path="/logistica" element={<P title="Logística" description="Planejamento de transporte compartilhado." phase="Fase 5 — Operação" />} />
                  <Route path="/entregas" element={<P title="Entregas" description="Acompanhamento e eventos de entrega." phase="Fase 5 — Operação" />} />
                  <Route path="/oportunidades" element={<P title="Oportunidades" description="Banco de excedentes e economia circular." phase="Fase 5 — Operação" />} />
                  <Route path="/ia" element={<P title="SAFRA IA" description="Assistente inteligente com dados autorizados." phase="Fase 3 — Inteligência" />} />
                  <Route path="/impacto" element={<P title="Impacto socioambiental" description="Indicadores econômicos, sociais e ambientais." phase="Fase 6 — Indicadores" />} />
                  <Route path="/relatorios" element={<P title="Relatórios" description="Relatórios e exportações CSV/PDF." phase="Fase 6 — Indicadores" />} />
                  <Route path="/notificacoes" element={<P title="Notificações" description="Central de notificações e preferências." phase="Fase 7 — Aplicativo" />} />
                  <Route path="/usuarios" element={<P title="Usuários" description="Gestão de membros, convites e permissões." phase="Fase 2 — Gestão" />} />
                  <Route path="/configuracoes" element={<P title="Configurações" description="Configurações da conta e da cooperativa." phase="Fase 2 — Gestão" />} />
                  <Route path="/administracao" element={<P title="Administração da plataforma" description="Gestão global de cooperativas e planos (superadmin)." phase="Fase 2/8 — Fundação/Qualidade" />} />
                </Route>
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </TenantProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
