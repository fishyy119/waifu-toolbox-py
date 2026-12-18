import { Field } from '@/shared/components/Field'
import { SettingsPopover } from '@/shared/components/SettingsPopover'
import { preferencesStore } from '@/stores/preferences'
import { NumberInput } from '@ui/Input'
import { Select, type SelectOption } from '@ui/Select'

const viewOptions: SelectOption<'grid' | 'masonry'>[] = [
  { value: 'grid', label: '网格' },
  { value: 'masonry', label: '瀑布流' },
]

export function GalleryPreferencesPopover() {
  const [columns, setColumns] = preferencesStore.viewerColumns
  const [pageSize, setPageSize] = preferencesStore.viewerPageSize
  const [viewMode, setViewMode] = preferencesStore.viewerViewMode

  return (
    <SettingsPopover title="图库显示设置">
      <div class="space-y-4">
        <Field label="列数" class="grid-cols-[1fr_7rem] items-center">
          <NumberInput value={columns()} onValueChange={setColumns} min={1} max={20} />
        </Field>
        <Field label="每页数量" class="grid-cols-[1fr_7rem] items-center">
          <NumberInput
            value={pageSize()}
            onValueChange={setPageSize}
            min={10}
            max={500}
            step={10}
          />
        </Field>
        <Field label="视图" class="grid-cols-[1fr_7rem] items-center">
          <Select
            value={viewMode()}
            onValueChange={setViewMode}
            options={viewOptions}
            class="min-w-0 gap-1"
          />
        </Field>
      </div>
    </SettingsPopover>
  )
}
