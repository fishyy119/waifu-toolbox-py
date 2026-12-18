import { useTaskMutation } from '@/stores/tasks'
import { Button } from '@ui/Button'
import { Card } from '@ui/Card'

export default function SettingsPage() {
  const { busy, error, submitTask } = useTaskMutation()

  function clear(ccip = false, dreamsim = false) {
    return submitTask({ kind: 'cache.clear', ccip, dreamsim })
  }

  return (
    <Card class="space-y-5 p-5 sm:p-6">
      <div>
        <h2 class="text-base font-semibold">特征缓存</h2>
        <p class="mt-2 leading-6 text-muted-foreground">
          清空缓存后，下次提取图片特征时会重新计算。仓库中已保存的索引和特征会保留。
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy()} onClick={() => clear(true, false)}>
          清空 CCIP 缓存
        </Button>
        <Button variant="secondary" disabled={busy()} onClick={() => clear(false, true)}>
          清空 DreamSim 缓存
        </Button>
        <Button variant="danger" disabled={busy()} onClick={() => clear()}>
          清空全部缓存
        </Button>
      </div>
      {error() && <p class="text-destructive">{error()}</p>}
    </Card>
  )
}
