import { Construction } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function ModulePlaceholder({ title, description, phase }: { title: string; description: string; phase: string }) {
  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-[#123D2B]">{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-muted p-2 text-muted-foreground"><Construction size={20} /></div>
            <div>
              <CardTitle className="text-base">Módulo em implementação</CardTitle>
              <CardDescription>{phase}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Este módulo está planejado na arquitetura e será entregue na fase indicada, com dados reais, RLS e validações. Nenhuma ação fictícia será exibida aqui.
        </CardContent>
      </Card>
    </div>
  )
}
