export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type OrgRole =
  | "platform_admin"
  | "org_admin"
  | "gestor"
  | "agricultor"
  | "comprador"
  | "operador_logistico"

export type MemberStatus = "ativo" | "convidado" | "suspenso"

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          razao_social: string
          nome_fantasia: string
          cnpj: string | null
          email: string | null
          telefone: string | null
          endereco: string | null
          municipio: string | null
          estado: string | null
          cep: string | null
          responsavel_nome: string | null
          logo_url: string | null
          data_fundacao: string | null
          status: "ativa" | "suspensa" | "pendente"
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["organizations"]["Row"]> & { nome_fantasia: string; razao_social: string }
        Update: Partial<Database["public"]["Tables"]["organizations"]["Row"]>
        Relationships: []
      }
      organization_members: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: OrgRole
          status: MemberStatus
          invited_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["organization_members"]["Row"]> & { organization_id: string; user_id: string; role: OrgRole }
        Update: Partial<Database["public"]["Tables"]["organization_members"]["Row"]>
        Relationships: []
      }
      user_profiles: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          municipality: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["user_profiles"]["Row"]> & { id: string }
        Update: Partial<Database["public"]["Tables"]["user_profiles"]["Row"]>
        Relationships: []
      }
      farmers: {
        Row: {
          id: string
          organization_id: string
          user_id: string | null
          full_name: string
          cpf_masked: string | null
          phone: string | null
          email: string | null
          municipality: string | null
          community: string | null
          status: "ativo" | "suspenso"
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["farmers"]["Row"]> & { organization_id: string; full_name: string }
        Update: Partial<Database["public"]["Tables"]["farmers"]["Row"]>
        Relationships: []
      }
      properties: {
        Row: {
          id: string
          organization_id: string
          farmer_id: string
          name: string
          municipality: string | null
          area_total_ha: number | null
          area_produtiva_ha: number | null
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["properties"]["Row"]> & { organization_id: string; farmer_id: string; name: string }
        Update: Partial<Database["public"]["Tables"]["properties"]["Row"]>
        Relationships: []
      }
      crop_seasons: {
        Row: {
          id: string
          organization_id: string
          property_id: string
          farmer_id: string
          crop_name: string
          variety: string | null
          area_ha: number | null
          planting_date: string | null
          expected_harvest_date: string | null
          expected_quantity: number | null
          unit: string | null
          status: "planejada" | "em_andamento" | "colhida" | "cancelada"
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["crop_seasons"]["Row"]> & { organization_id: string; property_id: string; farmer_id: string; crop_name: string }
        Update: Partial<Database["public"]["Tables"]["crop_seasons"]["Row"]>
        Relationships: []
      }
      production_records: {
        Row: {
          id: string
          organization_id: string
          crop_season_id: string
          farmer_id: string
          record_type: "planejada" | "realizada" | "perda"
          quantity: number
          unit: string
          record_date: string
          loss_reason: string | null
          notes: string | null
          created_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["production_records"]["Row"]> & { organization_id: string; crop_season_id: string; farmer_id: string; record_type: "planejada" | "realizada" | "perda"; quantity: number; unit: string; record_date: string }
        Update: Partial<Database["public"]["Tables"]["production_records"]["Row"]>
        Relationships: []
      }
      product_listings: {
        Row: {
          id: string
          organization_id: string
          farmer_id: string | null
          title: string
          product_name: string
          quantity_available: number
          unit: string
          price_per_unit: number | null
          available_from: string | null
          municipality: string | null
          status: "ativo" | "pausado" | "encerrado"
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["product_listings"]["Row"]> & { organization_id: string; title: string; product_name: string; quantity_available: number; unit: string }
        Update: Partial<Database["public"]["Tables"]["product_listings"]["Row"]>
        Relationships: []
      }
      sales_orders: {
        Row: {
          id: string
          organization_id: string
          buyer_id: string | null
          status: "rascunho" | "pendente" | "confirmado" | "em_entrega" | "concluido" | "cancelado"
          total_amount: number
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["sales_orders"]["Row"]> & { organization_id: string }
        Update: Partial<Database["public"]["Tables"]["sales_orders"]["Row"]>
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          organization_id: string | null
          user_id: string
          title: string
          body: string | null
          type: string
          read_at: string | null
          created_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["notifications"]["Row"]> & { user_id: string; title: string; type: string }
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          organization_id: string | null
          actor_user_id: string | null
          action: string
          table_name: string
          record_id: string | null
          old_data: Json | null
          new_data: Json | null
          created_at: string
        }
        Insert: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]> & { action: string; table_name: string }
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      is_org_member: { Args: { org_id: string }; Returns: boolean }
      has_org_role: { Args: { org_id: string; allowed_roles: OrgRole[] }; Returns: boolean }
      get_my_organizations: { Args: Record<string, never>; Returns: { organization_id: string; role: OrgRole; organization_name: string; organization_status: "ativa" | "suspensa" | "pendente" }[] }
      bootstrap_organization: { Args: { p_razao_social: string; p_nome_fantasia: string; p_cnpj?: string | null; p_municipio?: string | null; p_estado?: string | null }; Returns: string }
    }
    Enums: { org_role: OrgRole; member_status: MemberStatus }
    CompositeTypes: Record<string, never>
  }
}
