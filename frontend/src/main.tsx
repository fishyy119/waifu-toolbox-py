import '@/styles.css'

import { render } from '@solidjs/web'

import { App } from '@/App'

// 每次加载应用时随机选择一个浏览器图标，切换页面时保持不变。
const favicons = ['kano.png', 'katan.png']
const favicon = favicons[Math.floor(Math.random() * favicons.length)]
const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
if (icon && favicon) icon.href = `/favicons/${favicon}`

const root = document.getElementById('app')
if (root) render(() => <App />, root)
