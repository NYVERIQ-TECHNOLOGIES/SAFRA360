import { useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Sprout } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfigPending } from "@/components/shared/ConfigPending"

const schema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
})
type FormData = z.infer<typeof schema>

export function LoginPage() {
  const { signIn, user, configured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })

  if (user) return <Navigate to="/dashboard" replace />
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/dashboard"

  if (!configured) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-3xl space-y-6">
          <Brand />
          <ConfigPending
            title="Supabase não configurado"
            message="Para autenticação real e banco de dados, defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente. A tela de login só funcionará após essa configuração."
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-sidebar text-sidebar-foreground p-10">
        <Brand light />
        <div className="max-w-md">
          <h2 className="text-3xl font-semibold leading-tight text-white">A inteligência que conecta o campo ao futuro.</h2>
          <p className="mt-4 text-white/75 text-sm leading-relaxed">
            Gestão cooperativista, planejamento agrícola, clima, comercialização e logística em uma plataforma segura para a agricultura familiar.
          </p>
        </div>
        <p className="text-xs text-white/50">SAFRA360 • Piaçabuçu/AL • Multi-cooperativas</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-none lg:border lg:shadow-sm">
          <CardHeader>
            <div className="lg:hidden mb-4"><Brand /></div>
            <CardTitle className="text-2xl">Entrar</CardTitle>
            <CardDescription>Acesse sua conta para continuar.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit(async (data) => {
              setError(null)
              const res = await signIn(data.email, data.password)
              if (res.error) { setError(res.error); return }
              navigate(from, { replace: true })
            })}>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" autoComplete="email" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              {error && <p className="text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md px-3 py-2">{error}</p>}
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Entrando..." : "Entrar"}</Button>
            </form>
            <div className="mt-5 flex items-center justify-between text-sm">
              <Link to="/recuperar-senha" className="text-primary hover:underline">Esqueci minha senha</Link>
              <Link to="/primeiro-acesso" className="text-primary hover:underline">Criar conta</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Brand({ light }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className={cnBrand(light, "h-11 w-11 rounded-xl flex items-center justify-center")}> 
        <Sprout className={light ? "text-[#A3D977]" : "text-primary"} />
      </div>
      <div>
        <div className={light ? "text-white font-semibold text-xl tracking-wide" : "font-semibold text-xl tracking-wide text-[#123D2B]"}>SAFRA360</div>
        <div className={light ? "text-white/65 text-xs" : "text-muted-foreground text-xs"}>Gestão inteligente para a agricultura familiar</div>
      </div>
    </div>
  )
}
function cnBrand(light: boolean | undefined, base: string) {
  return `${base} ${light ? "bg-white/10" : "bg-primary/10"}`
}
