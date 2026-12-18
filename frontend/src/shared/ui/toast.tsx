import { Toaster } from 'solid-sonner'

import { cn } from './cn'

export { toast } from 'solid-sonner'

export function ToastHost() {
  return (
    <Toaster
      position="bottom-right"
      visibleToasts={4}
      duration={5000}
      offset={20}
      gap={12}
      style={{ 'font-family': 'inherit' }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            'flex w-full items-center gap-3 rounded-xl border border-l-4 bg-popover p-4 text-sm text-popover-foreground shadow-lg',
            'duration-200! *:duration-200! data-[expanded=false]:data-[front=false]:*:opacity-0',
          ),
          icon: 'relative flex size-4 shrink-0 items-center justify-center [&>svg]:size-4',
          content: 'grid min-w-0 flex-1 gap-1 wrap-anywhere',
          title: 'font-medium',
          description: 'text-muted-foreground',
          success: 'border-l-secondary [&_[data-icon]]:text-secondary',
          error: 'border-l-destructive [&_[data-icon]]:text-destructive',
          info: 'border-l-primary [&_[data-icon]]:text-primary',
          loading: 'border-l-primary',
        },
      }}
    />
  )
}
