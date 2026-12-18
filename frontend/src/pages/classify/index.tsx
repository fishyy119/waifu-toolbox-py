import { createSignal } from 'solid-js'

import { refreshRepositories, useRepositoryOptions } from '@/shared/api/queries'
import { Field } from '@/shared/components/Field'
import { PathPicker } from '@/shared/components/PathPicker'
import { StatePanel } from '@/shared/components/StatePanel'
import { TaskSubmit } from '@/shared/components/TaskSubmit'
import { useTaskMutation } from '@/stores/tasks'
import { Card } from '@ui/Card'
import { Checkbox } from '@ui/Checkbox'
import { NumberInput } from '@ui/Input'
import { Select } from '@ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ui/Tabs'

export default function ClassifyPage() {
  const { busy, error, submitTask } = useTaskMutation()
  const [mode, setMode] = createSignal('reference')
  const isReference = () => mode() === 'reference'
  const [repoName, setRepoName] = createSignal('')
  const [path, setPath] = createSignal('')
  const [numReferences, setNumReferences] = createSignal(20)
  const [inplace, setInplace] = createSignal(false)
  const options = useRepositoryOptions(repoName, setRepoName)

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (!path() || (isReference() && !repoName())) return
    await submitTask(
      isReference()
        ? {
            kind: 'classify.reference',
            repo_name: repoName(),
            path: path(),
            num_references: numReferences(),
          }
        : { kind: 'classify.cluster', path: path(), inplace: inplace() },
    )
  }

  return (
    <Card class="px-5 pt-3 pb-5 sm:px-6 sm:pb-6">
      <form class="space-y-6" onSubmit={submit}>
        <Tabs value={mode()} onValueChange={setMode}>
          <TabsList>
            <TabsTrigger value="reference">参考仓库分类</TabsTrigger>
            <TabsTrigger value="cluster">独立聚类</TabsTrigger>
          </TabsList>
          <TabsContent value="reference" class="space-y-6">
            <p class="leading-6 text-muted-foreground">
              参考仓库中已提取 CCIP 特征的图片，为待整理图片寻找角色标签，结果输出到报告目录。
            </p>
            <StatePanel
              empty={options().length === 0}
              onRetry={refreshRepositories}
              emptyText="暂无参考仓库，请先创建仓库并提取 CCIP 特征，或使用独立聚类。"
            >
              <div class="grid gap-5 sm:grid-cols-2">
                <Field label="参考仓库">
                  <Select value={repoName()} onValueChange={setRepoName} options={options()} />
                </Field>
                <Field label="每类参考数量" hint="数量越多，计算所需时间越长">
                  <NumberInput
                    value={numReferences()}
                    onValueChange={setNumReferences}
                    min={5}
                    max={100}
                    step={5}
                  />
                </Field>
              </div>
            </StatePanel>
          </TabsContent>
          <TabsContent value="cluster" class="space-y-6">
            <p class="leading-6 text-muted-foreground">
              不依赖参考仓库，按角色特征将图片聚集到不同目录。
            </p>
            <Checkbox checked={inplace()} onChange={setInplace}>
              原地分类（移动文件而非复制）
            </Checkbox>
          </TabsContent>
        </Tabs>
        <PathPicker value={path()} onValueChange={setPath} label="待分类图片文件夹" />
        <TaskSubmit
          busy={busy()}
          error={error()}
          disabled={!path() || (isReference() && !repoName())}
        >
          {isReference() ? '开始分类' : '开始聚类'}
        </TaskSubmit>
      </form>
    </Card>
  )
}
