import { ChevronLeft, ChevronRight } from '@lucide/solid'
import { createMemo, createSignal } from 'solid-js'

import { repoImageUrl, useImages } from '@/shared/api/queries'
import { ImageGallery } from '@/shared/components/ImageGallery'
import { EmptyPanel, StatePanel } from '@/shared/components/StatePanel'
import { preferencesStore } from '@/stores/preferences'
import { Button } from '@ui/Button'

function Pagination(props: { page: number; pages: number; onPageChange: (page: number) => void }) {
  return (
    <div class="flex items-center justify-center gap-4 border-t pt-4">
      <Button
        variant="secondary"
        size="iconSmall"
        disabled={props.page <= 1}
        title="上一页"
        onClick={() => props.onPageChange(props.page - 1)}
      >
        <ChevronLeft size={16} />
      </Button>
      <span class="text-muted-foreground tabular-nums">
        {props.page} / {props.pages}
      </span>
      <Button
        variant="secondary"
        size="iconSmall"
        disabled={props.page >= props.pages}
        title="下一页"
        onClick={() => props.onPageChange(props.page + 1)}
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  )
}

export function ImageBrowser(props: { repoName: string; directory: string }) {
  const repoName = () => props.repoName
  const directory = () => props.directory
  const [columns] = preferencesStore.viewerColumns
  const [pageSize] = preferencesStore.viewerPageSize
  const [viewMode] = preferencesStore.viewerViewMode

  // 切换仓库、目录或每页数量时，从第一页重新浏览。
  const [requestedPage, setPage] = createSignal(() => {
    repoName()
    directory()
    pageSize()
    return 1
  })
  const imageQuery = useImages(repoName, directory, requestedPage, pageSize)
  const images = () => (directory() ? imageQuery.data : undefined)
  const gallery = createMemo(
    () =>
      images()?.items.map((image) => ({
        src: repoImageUrl(repoName(), image.relative_path),
        alt: image.relative_path,
      })) ?? [],
  )
  const page = () => images()?.page ?? 1
  const pages = () => Math.max(1, Math.ceil((images()?.total ?? 0) / pageSize()))

  function reloadImages(): void {
    if (directory()) void imageQuery.refetch()
  }

  return (
    <section class="min-w-0 space-y-4">
      <StatePanel onRetry={reloadImages}>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 class="text-base font-semibold wrap-anywhere">{directory() || '图片浏览'}</h2>
          <span class="text-muted-foreground tabular-nums">
            {(images()?.total ?? 0).toLocaleString()} 张直属图片
          </span>
        </div>
        {gallery().length > 0 ? (
          <ImageGallery items={gallery()} columns={columns()} mode={viewMode()} />
        ) : (
          <EmptyPanel>
            {directory() ? '当前目录无直属图片，请继续选择子目录。' : '当前索引中暂无可浏览目录。'}
          </EmptyPanel>
        )}
        {pages() > 1 && <Pagination page={page()} pages={pages()} onPageChange={setPage} />}
      </StatePanel>
    </section>
  )
}
