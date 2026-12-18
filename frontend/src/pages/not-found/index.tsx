import { useNavigate } from '@solidjs/router'

import { Button } from '@ui/Button'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main class="grid min-h-dvh place-content-center justify-items-center gap-4 p-6">
      <p class="text-5xl font-semibold text-muted-foreground">404</p>
      <h1 class="text-2xl font-semibold tracking-tight">页面不存在</h1>
      <Button onClick={() => navigate('/')}>返回仓库列表</Button>
    </main>
  )
}
