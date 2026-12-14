import { useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const schema = z.object({
  name: z.string().min(3, "Informe seu nome completo."),
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
})
type FormData = z.infer<typeof schema>

export function RegisterPage() {
  const { signUp, user, configured } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })
  if (user) return <Navigate to="/dashboard" replace />
  if (!configured) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Criar conta</CardTitle>
          <CardDescription>Crie seu acesso. O vínculo com uma cooperativa depende de convite ou cadastro da organização.</CardDescription>
        </CardHeader>
        <CardContent>
          {done ? (
            <div className="space-y-4">
              <p className="text-sm text-primary bg-primary/5 border border-primary/20 rounded-md p-3">{done}</p>
              <Link to="/login" className="text-sm text-primary hover:underline">Ir para o login</Link>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(async (data) => {
              setError(null)
              const res = await signUp(data.name, data.email, data.password)
              if (res.error) { setError(res.error); return }
              setDone(res.needsEmailConfirmation
                ? "Conta criada. Confirme seu e-mail para ativar o acesso."
                : "Conta criada com sucesso. Você já pode entrar.")
            })}>
              <div className="space-y-2">
                <Label htmlFor="name">Nome completo</Label>
                <Input id="name" autoComplete="name" {...register("name")} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" autoComplete="email" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              {error && <p className="text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md px-3 py-2">{error}</p>}
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Criando conta..." : "Criar conta"}</Button>
            </form>
          )}
          <div className="mt-5 text-sm">
            <Link to="/login" className="text-primary hover:underline">Já tenho conta</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
