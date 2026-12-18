import { LoaderCircle, Search } from '@lucide/solid'
import { createMemo, For } from 'solid-js'

import { fileImageUrl, refreshRepositories, useRepositoryOptions } from '@/shared/api/queries'
import type { SearchResult } from '@/shared/api/types'
import { Field } from '@/shared/components/Field'
import { LightboxGallery } from '@/shared/components/LightboxGallery'
import { PathPicker } from '@/shared/components/PathPicker'
import { StatePanel } from '@/shared/components/StatePanel'
import { searchStore } from '@/stores/search'
import { Button } from '@ui/Button'
import { Card } from '@ui/Card'
import { Checkbox } from '@ui/Checkbox'
import { NumberInput } from '@ui/Input'
import { Select } from '@ui/Select'

function SearchResultCard(props: { result: SearchResult; onOpen: () => void }) {
  return (
    <Card class="overflow-hidden">
      <div class="relative">
        <img
          src={fileImageUrl(props.result.path)}
          alt={props.result.label}
          class="aspect-square w-full cursor-zoom-in bg-muted object-cover"
          loading="lazy"
          onClick={() => props.onOpen()}
        />
        <span class="absolute top-3 left-3 rounded-lg bg-foreground/65 px-2 py-1 text-background dark:bg-background/65 dark:text-foreground">
          {'#'}
          {props.result.rank}
        </span>
      </div>
      <div class="space-y-2 p-4">
        <div class="flex items-center justify-between gap-2">
          <p class="truncate text-base font-semibold">{props.result.label}</p>
          <span class="shrink-0 rounded-md bg-muted px-2 py-1 font-medium text-foreground tabular-nums">
            {props.result.similarity.toFixed(4)}
          </span>
        </div>
        <p class="leading-5 break-all text-muted-foreground">{props.result.path}</p>
      </div>
    </Card>
  )
}

function SearchResults(props: { results: SearchResult[] }) {
  const gallery = createMemo(() =>
    props.results.map((item) => ({ src: fileImageUrl(item.path), alt: item.path })),
  )

  return (
    <>
      <h2 class="mb-4 text-base font-semibold">Top {props.results.length} 结果</h2>
      <LightboxGallery items={gallery()}>
        {(open) => (
          <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
            <For each={props.results} keyed={(item) => item.path}>
              {(result, index) => (
                <SearchResultCard result={result()} onOpen={() => open(index())} />
              )}
            </For>
          </div>
        )}
      </LightboxGallery>
    </>
  )
}

export default function SearchPage() {
  const { params, setParams } = searchStore
  const setRepoName = (repoName: string) => setParams({ repoName })
  const options = useRepositoryOptions(() => params.repoName, setRepoName)

  function submit(event: SubmitEvent): void {
    event.preventDefault()
    searchStore.search()
  }

  return (
    <>
      <Card class="mb-6 p-5 sm:p-6">
        <form class="space-y-5" onSubmit={submit}>
          <StatePanel
            empty={options().length === 0}
            emptyText="暂无可搜索的仓库，请先创建仓库并提取 DreamSim 特征。"
            onRetry={refreshRepositories}
          >
            <div class="grid gap-5 md:grid-cols-2">
              <Field label="搜索仓库">
                <Select value={params.repoName} onValueChange={setRepoName} options={options()} />
              </Field>
              <Field label="结果数量">
                <NumberInput
                  value={params.topK}
                  onValueChange={(topK) => setParams({ topK })}
                  min={1}
                  max={50}
                />
              </Field>
            </div>
          </StatePanel>
          <PathPicker
            value={params.path}
            onValueChange={(path) => setParams({ path })}
            label="查询图片"
            mode="file"
          />
          <div class="flex flex-wrap items-center justify-between gap-4">
            <Checkbox
              checked={params.skipUpdate}
              onChange={(skipUpdate) => setParams({ skipUpdate })}
            >
              跳过自动更新索引
            </Checkbox>
            <Button
              type="submit"
              disabled={searchStore.loading() || !params.repoName || !params.path}
            >
              {searchStore.loading() ? (
                <LoaderCircle class="animate-spin" size={16} />
              ) : (
                <Search size={16} />
              )}
              {searchStore.loading() ? '搜索中…' : '搜索'}
            </Button>
          </div>
        </form>
      </Card>
      {searchStore.loading() && (
        <p class="mb-5 text-muted-foreground">
          搜索已加入任务队列，正在等待或执行。切换页面后仍会保留结果。
        </p>
      )}
      {searchStore.error() && (
        <p class="mb-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-destructive">
          {searchStore.error()}
        </p>
      )}
      {searchStore.results().length > 0 && <SearchResults results={searchStore.results()} />}
      {!searchStore.loading() && !searchStore.error() && searchStore.results().length === 0 && (
        <div class="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          选择仓库和查询图片，开始寻找相似图片。
        </div>
      )}
    </>
  )
}
