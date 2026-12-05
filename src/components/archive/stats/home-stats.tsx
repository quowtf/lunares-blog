import { StatChart } from './comparison-chart'
import { StatIcon } from './icons'
import { MinigameTrigger } from './minigames/minigame-trigger'
import { resolveMinigame } from './minigames/stat-minigame-map'
import type { HomeStatCardData, HomeStatsData } from './types'

export function HomeStats({ data }: { data: HomeStatsData }) {
  return (
    <section aria-label="Estadísticas" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {data.cards.map((card) => (
        <StatCard card={card} key={card.id} />
      ))}
    </section>
  )
}

function StatCard({ card }: { card: HomeStatCardData }) {
  const minigame = resolveMinigame(card.id)

  return (
    <article className="relative flex min-h-[14rem] flex-col overflow-hidden rounded-[0.9rem] border border-border bg-background p-4 sm:min-h-[15rem] sm:p-5">
      <div className="relative flex h-full flex-col">
        <div className="flex items-start gap-2 text-foreground">
          <StatIcon className="mt-[0.15rem] h-4 w-4 shrink-0 opacity-70" name={card.icon} />
          <h3 className="font-display text-[1.1rem] leading-[1.15] tracking-tight">{card.title}</h3>
        </div>

        <div className="relative mt-5 flex-1">
          <StatChart chart={card.chart} tone={card.tone} />

          {minigame ? (
            <MinigameTrigger
              minigameId={minigame.id}
              title={minigame.title}
              tone={card.tone}
            />
          ) : null}
        </div>
      </div>
    </article>
  )
}
