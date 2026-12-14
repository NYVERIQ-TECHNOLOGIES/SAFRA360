import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase"
import { useAuth } from "./AuthContext"
import type { OrgRole } from "@/types/database"

export type TenantMembership = {
  organization_id: string
  role: OrgRole
  organization_name: string
  organization_status: "ativa" | "suspensa" | "pendente"
}

type TenantState = {
  memberships: TenantMembership[]
  activeOrg: TenantMembership | null
  activeOrgId: string | null
  setActiveOrgId: (id: string) => void
  loading: boolean
  refetch: () => void
}

const TenantContext = createContext<TenantState | undefined>(undefined)
const STORAGE_KEY = "safra360.activeOrgId"

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const { user, configured } = useAuth()
  const [activeOrgId, setActiveOrgIdState] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY))

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["my-organizations", user?.id],
    enabled: configured && isSupabaseConfigured && !!user,
    queryFn: async () => {
      const { data, error } = await getSupabase().rpc("get_my_organizations")
      if (error) throw error
      return (data ?? []) as TenantMembership[]
    },
  })

  const memberships = data ?? []

  useEffect(() => {
    if (!activeOrgId && memberships.length > 0) {
      setActiveOrgIdState(memberships[0].organization_id)
      localStorage.setItem(STORAGE_KEY, memberships[0].organization_id)
    }
    if (activeOrgId && memberships.length > 0 && !memberships.some((m) => m.organization_id === activeOrgId)) {
      setActiveOrgIdState(memberships[0].organization_id)
      localStorage.setItem(STORAGE_KEY, memberships[0].organization_id)
    }
  }, [activeOrgId, memberships])

  const value = useMemo<TenantState>(() => ({
    memberships,
    activeOrg: memberships.find((m) => m.organization_id === activeOrgId) ?? memberships[0] ?? null,
    activeOrgId: (memberships.find((m) => m.organization_id === activeOrgId) ?? memberships[0])?.organization_id ?? null,
    setActiveOrgId: (id: string) => {
      if (!memberships.some((m) => m.organization_id === id)) return
      setActiveOrgIdState(id)
      localStorage.setItem(STORAGE_KEY, id)
    },
    loading: isLoading,
    refetch,
  }), [memberships, activeOrgId, isLoading, refetch])

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}

export function useTenant() {
  const ctx = useContext(TenantContext)
  if (!ctx) throw new Error("useTenant deve ser usado dentro de TenantProvider")
  return ctx
}
