import { createRouter } from '@solidjs/router'
import { lazy } from 'solid-js'

import { AppLayout } from '@/layouts/AppLayout'

export const Router = createRouter({
  routes: [
    {
      component: AppLayout,
      children: [
        { path: '/', component: lazy(() => import('@/pages/repository-list')) },
        { path: '/repo/:repoName', component: lazy(() => import('@/pages/repository')) },
        { path: '/classify', component: lazy(() => import('@/pages/classify')) },
        { path: '/sort', component: lazy(() => import('@/pages/sort')) },
        { path: '/convert', component: lazy(() => import('@/pages/convert')) },
        { path: '/search', component: lazy(() => import('@/pages/search')) },
        { path: '/tasks', component: lazy(() => import('@/pages/tasks')) },
        { path: '/settings', component: lazy(() => import('@/pages/settings')) },
      ],
    },
    { path: '/*rest', component: lazy(() => import('@/pages/not-found')) },
  ],
})
