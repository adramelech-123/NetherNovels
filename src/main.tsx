import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import './styles/index.css'

declare global {
  interface Window {
    __ROUTER_DEVTOOLS__: any
  }
  interface ImportMeta {
    env: {
      DEV: boolean
      PROD: boolean
      MODE: string
      BASE_URL: string
    }
  }
}

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPendingMs: 1000,
  scrollRestoration: false,
})

if (import.meta.env.DEV) {
  import('@tanstack/react-router-devtools').then(({ TanStackRouterDevtools }) => {
    window.__ROUTER_DEVTOOLS__ = TanStackRouterDevtools
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)