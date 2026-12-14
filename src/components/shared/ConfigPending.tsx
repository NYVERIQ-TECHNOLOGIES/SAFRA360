import { AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function ConfigPending({ title, message }: { title: string; message: string }) {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-amber-100 p-2 text-amber-700"><AlertTriangle size={20} /></div>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>Configuração necessária para operação real.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground space-y-3">
        <p>{message}</p>
        <p>Nenhum dado fictício é exibido. Configure as credenciais no ambiente/Secrets e recarregue a aplicação.</p>
      </CardContent>
    </Card>
  )
}
