import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDateBR(value?: string | null) {
  if (!value) return "-"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Maceio" })
}

export function formatDateTimeBR(value?: string | null) {
  if (!value) return "-"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleString("pt-BR", { timeZone: "America/Maceio" })
}

export function formatBRL(value?: number | null) {
  if (value === null || value === undefined || Number.isNaN(value)) return "R$ 0,00"
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}
