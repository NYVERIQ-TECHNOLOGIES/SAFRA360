import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useTenant } from "@/contexts/TenantContext"
import { getSupabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  razao_social: z.string().min(3, "Informe a razão social."),
  nome_fantasia: z.string().min(2, "Informe o nome fantasia."),
  cnpj: z.string().optional(),
  municipio: z.string().min(2, "Informe o município."),
  estado: z.string().min(2, "UF"),
})
type FormData = z.infer<typeof schema>

export function OnboardingOrgPage() {
  const { configured } = useAuth()
  const { refetch, setActiveOrgId } = useTenant()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { razao_social: "", nome_fantasia: "", cnpj: "", municipio: "Piaçabuçu", estado: "AL" },
  })

  if (!configured) return null

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#123D2B]">Cadastrar cooperativa</h1>
        <p className="text-sm text-muted-foreground mt-1">Cria a organização e vincula você como administrador (bootstrap seguro via RPC).</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da cooperativa</CardTitle>
          <CardDescription>Campos mínimos para iniciar. Dados completos no módulo Organizações (Fase 2).</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(async (data) => {
            setError(null)
            const { data: orgId, error } = await getSupabase().rpc("bootstrap_organization", {
              p_razao_social: data.razao_social,
              p_nome_fantasia: data.nome_fantasia,
              p_cnpj: data.cnpj || null,
              p_municipio: data.municipio,
              p_estado: data.estado || "AL",
            })
            if (error) { setError(error.message); return }
            await refetch()
            if (orgId) setActiveOrgId(orgId as string)
            navigate("/dashboard")
          })}>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="razao_social">Razão social *</Label>
              <Input id="razao_social" {...register("razao_social")} />
              {errors.razao_social && <p className="text-xs text-destructive">{errors.razao_social.message}</p>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="nome_fantasia">Nome fantasia *</Label>
              <Input id="nome_fantasia" {...register("nome_fantasia")} />
              {errors.nome_fantasia && <p className="text-xs text-destructive">{errors.nome_fantasia.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input id="cnpj" {...register("cnpj")} placeholder="00.000.000/0000-00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="municipio">Município *</Label>
              <Input id="municipio" {...register("municipio")} />
              {errors.municipio && <p className="text-xs text-destructive">{errors.municipio.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="estado">UF</Label>
              <Input id="estado" {...register("estado")} maxLength={2} />
            </div>
            {error && <p className="sm:col-span-2 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md px-3 py-2">{error}</p>}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Cadastrando..." : "Cadastrar cooperativa"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
