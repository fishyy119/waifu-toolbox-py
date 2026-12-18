import { FolderOpen } from '@lucide/solid'
import { useParams } from '@solidjs/router'
import { Portal } from '@solidjs/web'
import { Show, useContext } from 'solid-js'

import { LayoutContext } from '@/layouts/AppLayout'
import { refreshRepository, useRepositoryDetail } from '@/shared/api/queries'
import { StatePanel } from '@/shared/components/StatePanel'

import { DirectoryTree } from './DirectoryTree'
import { GalleryPreferencesPopover } from './GalleryPreferencesPopover'
import { ImageBrowser } from './ImageBrowser'
import { RepositoryActions } from './RepositoryActions'
import { RepositoryOverview } from './RepositoryOverview'
import { useDirectorySelection } from './useDirectorySelection'

export default function RepositoryPage() {
  const layout = useContext(LayoutContext)
  const params = useParams<{ repoName: string }>()
  const repoName = () => params.repoName
  const detail = useRepositoryDetail(repoName)
  const info = () => detail.data.info
  // 图片查询初始化时会同步读取选中目录，详情就绪前用空列表让查询保持禁用。
  const { tree, selected, selectDirectory } = useDirectorySelection(repoName, () =>
    detail.isSuccess ? detail.data.directories : [],
  )

  function refreshPage(): void {
    refreshRepository(repoName())
  }

  return (
    <StatePanel onRetry={refreshPage}>
      <div class="space-y-5">
        <RepositoryOverview info={info()}>
          <RepositoryActions info={info()} directory={selected()} onRefresh={refreshPage} />
        </RepositoryOverview>
        <ImageBrowser repoName={repoName()} directory={selected()} />
      </div>
      <Show when={layout.topbar()}>
        {(target) => (
          <Portal mount={target()}>
            <GalleryPreferencesPopover />
          </Portal>
        )}
      </Show>
      <Show when={layout.sidebar()}>
        {(target) => (
          <Portal mount={target()}>
            <h2 class="mb-3 flex items-center gap-2 p-2 text-base font-semibold">
              <FolderOpen size={16} />
              目录
            </h2>
            <DirectoryTree
              tree={tree()}
              selected={selected()}
              onSelect={(directory) => {
                selectDirectory(directory)
                layout.closeOnMobile()
              }}
            />
            {tree().size === 0 && (
              <p class="p-2 text-muted-foreground">当前索引中暂无可浏览目录。</p>
            )}
          </Portal>
        )}
      </Show>
    </StatePanel>
  )
}
