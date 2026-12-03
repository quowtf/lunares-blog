export type StatIconName = 'bike' | 'coffee' | 'boulder' | 'git'

export type StatTone = 'sage' | 'clay' | 'slate' | 'mauve'

export type StatValue = number | null

export type StatLineChart = {
  type: 'line'
  current: StatValue[]
  previous: StatValue[] | null
}

export type StatBarsChart = {
  type: 'bars'
  current: {
    completed: StatValue[]
    failed: StatValue[]
  }
  previous: StatValue[] | null
}

export type StatCalendarChart = {
  type: 'calendar'
  current: StatValue[]
  previous: StatValue[]
}

export type StatRidgelineChart = {
  type: 'ridgeline'
  current: StatValue[]
  previous: StatValue[] | null
}

export type StatChartData = StatLineChart | StatBarsChart | StatCalendarChart | StatRidgelineChart

export type HomeStatCardData = {
  id: string
  title: string
  icon: StatIconName
  tone: StatTone
  chart: StatChartData
}

export type HomeStatsData = {
  cards: HomeStatCardData[]
}
