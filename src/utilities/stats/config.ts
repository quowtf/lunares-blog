import type { StatIconName, StatTone } from '@/components/archive/stats/types'

export const STAT_TYPES = ['bike', 'coffee', 'boulder', 'code'] as const

export type StatType = (typeof STAT_TYPES)[number]

/**
 * Aliases accepted by the ingest endpoint. `km` and `gr` carry the unit, so
 * those two activities need an explicit type. Code and boulder omit type and
 * are inferred from value: integers are commits, decimals are boulder.
 */
const STAT_TYPE_ALIASES: Record<string, StatType> = {
  bi: 'bike',
  bici: 'bike',
  bike: 'bike',
  km: 'bike',
  ca: 'coffee',
  cafe: 'coffee',
  coffee: 'coffee',
  gr: 'coffee',
  bo: 'boulder',
  boulder: 'boulder',
  co: 'code',
  codigo: 'code',
  code: 'code',
}

export type StatDefinition = {
  chartType: 'ridgeline' | 'line' | 'bars' | 'calendar'
  icon: StatIconName
  order: number
  title: string
  tone: StatTone
}

export const STAT_DEFINITIONS: Record<StatType, StatDefinition> = {
  bike: {
    chartType: 'ridgeline',
    icon: 'bike',
    order: 1,
    title: 'Kilómetros rodados',
    tone: 'sage',
  },
  coffee: {
    chartType: 'line',
    icon: 'coffee',
    order: 2,
    title: 'Café molido',
    tone: 'clay',
  },
  boulder: {
    chartType: 'bars',
    icon: 'boulder',
    order: 3,
    title: 'Intentos en boulder',
    tone: 'slate',
  },
  code: {
    chartType: 'calendar',
    icon: 'git',
    order: 4,
    title: 'Código publicado',
    tone: 'mauve',
  },
}

export const STAT_ORDER: StatType[] = [...STAT_TYPES].sort(
  (a, b) => STAT_DEFINITIONS[a].order - STAT_DEFINITIONS[b].order,
)

export function isStatType(value: unknown): value is StatType {
  return typeof value === 'string' && (STAT_TYPES as readonly string[]).includes(value)
}

export function parseStatType(value: unknown): StatType | null {
  if (typeof value !== 'string') return null

  const key = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  return STAT_TYPE_ALIASES[key] ?? null
}
