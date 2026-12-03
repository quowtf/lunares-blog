import type {
  StatBarsChart,
  StatCalendarChart,
  StatChartData,
  StatLineChart,
  StatRidgelineChart,
  StatTone,
  StatValue,
} from './types'

const toneVars: Record<StatTone, string> = {
  sage: 'var(--stat-sage)',
  clay: 'var(--stat-clay)',
  slate: 'var(--stat-slate)',
  mauve: 'var(--stat-mauve)',
}

type Point = { x: number; y: number }

type StatChartProps = {
  chart: StatChartData
  tone: StatTone
}

export function StatChart({ chart, tone }: StatChartProps) {
  if (chart.type === 'bars') {
    return <BarsChart chart={chart} tone={tone} />
  }

  if (chart.type === 'calendar') {
    return <CalendarChart chart={chart} tone={tone} />
  }

  if (chart.type === 'ridgeline') {
    return <RidgelineChart chart={chart} tone={tone} />
  }

  return <LineChart chart={chart} tone={tone} />
}

type LineChartProps = {
  chart: StatLineChart
  tone: StatTone
}

function LineChart({ chart, tone }: LineChartProps) {
  const accent = toneVars[tone]
  const previousValues = chart.previous ?? []
  const allValues = numericValues([...chart.current, ...previousValues])
  const { min, range } = getScale(allValues)
  const domain = Math.max(chart.current.length, previousValues.length, 2)
  const currentPoints = toPoints(chart.current, domain, min, range)
  const previousPoints = chart.previous ? toPoints(previousValues, domain, min, range) : []
  // Huecos = días sin dato, no cero. La línea se une igual entre puntos reales.
  const currentLine = compactPoints(currentPoints)
  const previousLine = compactPoints(previousPoints)
  const currentDots = currentPoints
    .map((point, index) => ({ point, index }))
    .filter((item): item is { point: Point; index: number } => item.point !== null)
  const lastDotIndex = currentDots.at(-1)?.index

  return (
    <div className="relative h-full min-h-16">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        {currentLine.length > 1 ? (
          <polygon fill={accent} opacity="0.07" points={areaPoints(currentLine)} />
        ) : null}

        {previousLine.length > 1 ? (
          <polyline
            fill="none"
            points={polylinePoints(previousLine)}
            stroke={accent}
            strokeDasharray="3 4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.38"
            strokeWidth="1.3"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}

        {currentLine.length > 1 ? (
          <polyline
            fill="none"
            points={polylinePoints(currentLine)}
            stroke={accent}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>

      {previousLine.map((point, index) => (
        <span
          aria-hidden="true"
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          key={`previous-dot-${index}`}
          style={{
            backgroundColor: accent,
            height: '0.28rem',
            left: `${point.x}%`,
            opacity: 0.38,
            top: `${point.y}%`,
            width: '0.28rem',
          }}
        />
      ))}

      {currentDots.map(({ point, index }) => {
        const isLast = index === lastDotIndex

        return (
          <span
            aria-hidden="true"
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            key={`dot-${index}`}
            style={{
              backgroundColor: accent,
              height: isLast ? '0.45rem' : '0.32rem',
              left: `${point.x}%`,
              top: `${point.y}%`,
              width: isLast ? '0.45rem' : '0.32rem',
            }}
          />
        )
      })}
    </div>
  )
}

type BarsChartProps = {
  chart: StatBarsChart
  tone: StatTone
}

function BarsChart({ chart, tone }: BarsChartProps) {
  const accent = toneVars[tone]
  const previousValues = chart.previous ?? []
  const weeks = Math.max(
    previousValues.length,
    chart.current.completed.length,
    chart.current.failed.length,
  )
  const currentTotals = chart.current.completed.map((completed, index) => {
    const failed = chart.current.failed[index]

    return typeof completed === 'number' && typeof failed === 'number' ? completed + failed : null
  })
  const max = Math.max(...numericValues([...previousValues, ...currentTotals]), 1)

  return (
    <div className="flex h-full min-h-16 items-end justify-center gap-1 sm:gap-2">
      {Array.from({ length: weeks }, (_, index) => {
        const previous = previousValues[index]
        const completed = chart.current.completed[index]
        const failed = chart.current.failed[index]
        const hasCurrent = typeof completed === 'number' && typeof failed === 'number'
        const total = hasCurrent ? completed + failed : 0

        return (
          <div className="flex h-full flex-1 items-end justify-center gap-[2px]" key={index}>
            {typeof previous === 'number' ? (
              <span
                className="w-[40%] shrink-0 rounded-t-[2px] border border-dashed"
                style={{
                  borderColor: accent,
                  height: `${Math.max(6, (previous / max) * 100)}%`,
                  opacity: 0.55,
                }}
              />
            ) : null}

            {hasCurrent ? (
              <span
                className="flex w-[46%] shrink-0 flex-col justify-end overflow-hidden rounded-t-[2px]"
                style={{ height: `${Math.max(6, (total / max) * 100)}%` }}
              >
                <span
                  className="w-full"
                  style={{
                    backgroundColor: accent,
                    height: `${(failed / Math.max(total, 1)) * 100}%`,
                    opacity: 0.34,
                  }}
                />
                <span
                  className="w-full"
                  style={{
                    backgroundColor: accent,
                    height: `${(completed / Math.max(total, 1)) * 100}%`,
                  }}
                />
              </span>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

type RidgelineChartProps = {
  chart: StatRidgelineChart
  tone: StatTone
}

function RidgelineChart({ chart, tone }: RidgelineChartProps) {
  const accent = toneVars[tone]
  const previousValues = chart.previous ?? []
  const allValues = numericValues([...chart.current, ...previousValues])
  const { min, range } = getScale(allValues)
  const domain = Math.max(chart.current.length, previousValues.length, 2)
  const currentPoints = compactPoints(toPoints(chart.current, domain, min, range))
  const previousPoints = chart.previous
    ? compactPoints(toPoints(previousValues, domain, min, range))
    : []
  const singlePoints = currentPoints.length === 1 ? currentPoints : []

  return (
    <div className="relative h-full min-h-16">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <path d={ridgeArea(previousPoints)} fill={accent} opacity="0.035" />
        <path d={ridgeArea(currentPoints)} fill={accent} opacity="0.14" />

        <path
          d={smoothPath(previousPoints)}
          fill="none"
          opacity="0.4"
          stroke={accent}
          strokeDasharray="3 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />

        <path
          d={smoothPath(currentPoints)}
          fill="none"
          stroke={accent}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {singlePoints.map((point, index) => (
        <span
          aria-hidden="true"
          className="absolute h-[0.45rem] w-[0.45rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
          key={`single-${index}`}
          style={{
            backgroundColor: accent,
            left: `${point.x}%`,
            top: `${point.y}%`,
          }}
        />
      ))}
    </div>
  )
}

type CalendarChartProps = {
  chart: StatCalendarChart
  tone: StatTone
}

const calendarRingClass = 'aspect-square w-[68%] max-w-[0.95rem] rounded-full'

function CalendarChart({ chart, tone }: CalendarChartProps) {
  const accent = toneVars[tone]
  const currentMax = Math.max(...numericValues(chart.current), 1)
  const days = Math.max(chart.current.length, chart.previous.length)

  return (
    <div className="relative h-full min-h-16">
      <div className="grid h-full w-full grid-cols-7 grid-rows-5 place-items-center gap-1">
        {Array.from({ length: 35 }, (_, index) => {
          if (index >= days) {
            return <span className={calendarRingClass} key={index} />
          }

          return (
            <CalendarDot
              accent={accent}
              currentValue={chart.current[index]}
              key={index}
              max={currentMax}
              previousValue={chart.previous[index]}
            />
          )
        })}
      </div>
    </div>
  )
}

type CalendarDotProps = {
  accent: string
  currentValue: StatValue
  max: number
  previousValue: StatValue
}

function CalendarDot({ accent, currentValue, max, previousValue }: CalendarDotProps) {
  if (typeof currentValue === 'number' && currentValue > 0) {
    const intensity = 0.3 + (currentValue / max) * 0.7

    return (
      <span
        className={`${calendarRingClass} border`}
        style={{
          backgroundColor: accent,
          borderColor: accent,
          opacity: intensity,
        }}
      />
    )
  }

  if (typeof previousValue === 'number' && previousValue > 0) {
    return (
      <span
        className={`${calendarRingClass} border`}
        style={{ borderColor: accent, opacity: 0.42 }}
      />
    )
  }

  return (
    <span
      className="aspect-square w-[0.18rem] rounded-full"
      style={{ backgroundColor: accent, opacity: 0.16 }}
    />
  )
}

function numericValues(values: StatValue[]): number[] {
  return values.filter((value): value is number => typeof value === 'number')
}

function getScale(values: number[]) {
  const max = values.length > 0 ? Math.max(...values) : 1
  const min = values.length > 0 ? Math.min(...values) : 0

  return { min, range: Math.max(max - min, 1) }
}

function toPoints(
  values: StatValue[],
  domain: number,
  min: number,
  range: number,
): (Point | null)[] {
  return values.map((value, index) =>
    typeof value === 'number'
      ? {
          x: (index / (domain - 1)) * 100,
          y: 88 - ((value - min) / range) * 72,
        }
      : null,
  )
}

function compactPoints(points: (Point | null)[]): Point[] {
  return points.filter((point): point is Point => point !== null)
}

function polylinePoints(points: Point[]): string {
  return points.map((point) => `${point.x},${point.y}`).join(' ')
}

function areaPoints(points: Point[]): string {
  if (points.length === 0) return ''

  return `${points[0].x},100 ${polylinePoints(points)} ${points.at(-1)?.x ?? 0},100`
}

function ridgeArea(points: Point[]): string {
  if (points.length < 2) return ''

  return `${smoothPath(points)} L ${points.at(-1)?.x ?? 0},100 L ${points[0].x},100 Z`
}

function smoothPath(points: Point[]): string {
  if (points.length === 0) return ''

  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x},${point.y}`

    const previous = points[index - 1]
    const midX = (previous.x + point.x) / 2

    return `${path} C ${midX},${previous.y} ${midX},${point.y} ${point.x},${point.y}`
  }, '')
}
