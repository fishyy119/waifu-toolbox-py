import { makePersisted } from '@solid-primitives/storage'
import { createSignal } from 'solid-js'
import { z } from 'zod'

const STORAGE_PREFIX = 'waifu-toolbox.'

function createPreference<T>(key: string, schema: z.ZodType<T>, fallback: NoInfer<T>) {
  const [value, save] = makePersisted(
    createSignal<T>(() => fallback),
    {
      name: `${STORAGE_PREFIX}${key}`,
      deserialize: (stored) => {
        const result = schema.safeParse(JSON.parse(stored))
        return result.success ? result.data : fallback
      },
    },
  )
  return [value, save] as const
}

export const preferencesStore = {
  viewerColumns: createPreference('viewerColumns', z.number().int().min(1).max(20), 5),
  viewerPageSize: createPreference(
    'viewerPageSize',
    z.number().min(10).max(500).multipleOf(10),
    50,
  ),
  viewerViewMode: createPreference('viewerViewMode', z.enum(['grid', 'masonry']), 'grid'),
  selectedDirectories: createPreference(
    'selectedDirectories',
    z.record(z.string(), z.string()),
    {},
  ),
}
