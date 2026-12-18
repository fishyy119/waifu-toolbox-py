import type { RepoInfo } from '@/shared/api/types'
import { cn } from '@ui/cn'

function FeatureBadge(props: { label: string; count: number; total: number; plain: boolean }) {
  return (
    <span
      class={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap',
        !props.plain && 'rounded-lg bg-muted/50 px-2 py-1',
      )}
    >
      <span
        class={cn(
          'size-2 rounded-full',
          props.total === 0
            ? 'bg-muted-foreground/50'
            : props.count === props.total
              ? 'bg-secondary'
              : props.count > 0
                ? 'bg-primary'
                : 'bg-destructive/70',
        )}
      />
      {props.label}
      <span class="text-muted-foreground tabular-nums">
        {props.count.toLocaleString()}/{props.total.toLocaleString()}
      </span>
    </span>
  )
}

export function FeatureBadges(props: { info: RepoInfo; plain?: boolean }) {
  return (
    <>
      <FeatureBadge
        label="CCIP"
        count={props.info.ccip_count}
        total={props.info.total_images}
        plain={props.plain ?? false}
      />
      <FeatureBadge
        label="DreamSim"
        count={props.info.dreamsim_count}
        total={props.info.total_images}
        plain={props.plain ?? false}
      />
    </>
  )
}
