import type { AppRoute } from './routes'

export type SearchRoute = { path: string; label: string; keywords: string[] }

/** 从实际注册的路由提取搜索项，并拼接嵌套路由的父级路径。 */
export function getSearchRoutes(routeConfig: AppRoute[], parentPath = '/'): SearchRoute[] {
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
