import type { IndexRouteObject, NonIndexRouteObject } from 'react-router'
import EditorPage from '@workspace/tiptap-editor/pages/editor'
import PlaygroundPage from '@workspace/tiptap-editor/pages/playground'
import NotFoundPage from '@workspace/tiptap-editor/pages/not-found'

export type AppRoute = (
  | Omit<IndexRouteObject, 'handle'>
  | (Omit<NonIndexRouteObject, 'handle' | 'children'> & { children?: AppRoute[] })
) & {
  /** 配置 search 的页面才出现在路由搜索中。 */
  handle?: { search?: { label: string; keywords?: string[] } }
}

export const routes: AppRoute[] = [
  { path: '/', Component: EditorPage, handle: { search: { label: '编辑器', keywords: ['home', 'editor', '主页面'] } } },
  { path: '/playground', Component: PlaygroundPage, handle: { search: { label: '组件演示', keywords: ['playground', '示例', '受控', '表单'] } } },
  { path: '*', Component: NotFoundPage },
]

export type SearchRoute = { path: string; label: string; keywords: string[] }

/** 从实际注册的路由提取搜索项，并拼接嵌套路由的父级路径。 */
export function getSearchRoutes(routeConfig: AppRoute[] = routes, parentPath = '/'): SearchRoute[] {
  return routeConfig.flatMap((route) => {
    const path = route.path?.startsWith('/')
      ? route.path
      : `${parentPath.replace(/\/$/, '')}/${route.path ?? ''}`.replace(/\/$/, '') || '/'
    const children = getSearchRoutes(route.children ?? [], path)
    const search = route.handle?.search
    // 动态参数和通配符缺少具体跳转地址，不作为可直接访问的搜索结果。
    if (!search || /[:*]/.test(path)) return children
    return [{ path, label: search.label, keywords: search.keywords ?? [] }, ...children]
  })
}
