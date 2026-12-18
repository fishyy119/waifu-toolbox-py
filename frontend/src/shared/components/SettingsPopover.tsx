import { Settings } from '@lucide/solid'
import type { JSX } from '@solidjs/web'

import { Popover, PopoverContent, PopoverTrigger } from '@ui/Popover'

interface SettingsPopoverProps {
  title: string
  children: JSX.Element
}

export function SettingsPopover(props: SettingsPopoverProps) {
  function focusPanel(event: Event): void {
    // 先聚焦面板，避免打开设置时直接唤起手机键盘。
    event.preventDefault()
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.focus({ preventScroll: true })
    }
  }

  return (
    <Popover placement="bottom-end">
      <PopoverTrigger variant="secondary" size="icon" title={props.title}>
        <Settings size={18} />
      </PopoverTrigger>
      <PopoverContent title={props.title} onOpenAutoFocus={focusPanel}>
        {props.children}
      </PopoverContent>
    </Popover>
  )
}
