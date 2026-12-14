import { useState } from "react"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const schema = z.object({ email: z.string().email("Informe um e-mail válido.") })

export function ResetPasswordPage() {
  const { resetPassword, configured } = useAuth()
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(schema) })

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Recuperar senha</CardTitle>
          <CardDescription>Informe seu e-mail para receber o link de redefinição.</CardDescription>
        </CardHeader>
        <CardContent>
          {!configured ? (
            <p className="text-sm text-muted-foreground">Configure o Supabase para habilitar a recuperação de senha.</p>
          ) : msg ? (
            <p className="text-sm text-primary bg-primary/5 border border-primary/20 rounded-md p-3">{msg}</p>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit(async ({ email }) => {
              setError(null)
              const res = await resetPassword(email)
              if (res.error) { setError(res.error); return }
              setMsg("Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.")
            })}>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" autoComplete="email" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Enviando..." : "Enviar link"}</Button>
            </form>
          )}
          <div className="mt-5 text-sm"><Link to="/login" className="text-primary hover:underline">Voltar ao login</Link></div>
        </CardContent>
      </Card>
    </div>
  )
}
