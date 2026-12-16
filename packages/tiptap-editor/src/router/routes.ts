import { lazy } from 'react'
import { type IndexRouteObject, type NonIndexRouteObject } from 'react-router'

export type AppRoute = (
  | Omit<IndexRouteObject, 'handle'>
  | (Omit<NonIndexRouteObject, 'handle' | 'children'> & { children?: AppRoute[] })
) & {
  /** 配置 search 的页面才出现在路由搜索中。 */
  handle?: { search?: { label: string; keywords?: string[] } }
}

export const routes: AppRoute[] = [
  {
    path: '/',
    Component: lazy(() => import('@workspace/tiptap-editor/pages/editor')),
    handle: { search: { label: '编辑器', keywords: ['home', 'editor', '主页面'] } },
  },
  {
    path: '/playground',
    Component: lazy(() => import('@workspace/tiptap-editor/pages/playground')),
    handle: { search: { label: '组件演示', keywords: ['playground', '示例', '受控', '表单'] } },
  },
  {
    path: '*',
    Component: lazy(() => import('@workspace/tiptap-editor/pages/not-found')),
  },
]
