import { Images } from '@lucide/solid'
import type { JSX } from '@solidjs/web'

import type { RepoInfo } from '@/shared/api/types'
import { FeatureBadges } from '@/shared/components/FeatureBadges'
import { Card } from '@ui/Card'

export function RepositoryOverview(props: { info: RepoInfo; children: JSX.Element }) {
  return (
    <Card class="@container p-3 sm:px-5 sm:py-4">
      <div class="grid gap-x-6 gap-y-3 @xl:grid-cols-[minmax(0,1fr)_auto] @xl:items-center">
        <div class="min-w-0 space-y-1">
          <h1 class="text-2xl font-semibold tracking-tight wrap-anywhere">{props.info.name}</h1>
          <p class="leading-6 wrap-anywhere text-muted-foreground">{props.info.path}</p>
        </div>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground @xl:col-span-2">
          <span class="inline-flex items-center gap-2 whitespace-nowrap tabular-nums">
            <Images size={16} />
            {props.info.total_images.toLocaleString()} 张图片
          </span>
          <div class="flex flex-wrap gap-x-4 gap-y-2">
            <FeatureBadges info={props.info} plain />
          </div>
        </div>
        {props.children}
      </div>
    </Card>
  )
}
