import { createBrowserRouter } from 'react-router'
import { routes } from './routes'

export const router = createBrowserRouter(routes, {
  // BASE_URL 是 Vite 自动注入的内置变量，无需在 .env 文件中定义。
  // 它取自 vite.config.ts 的 base（当前为 '/editor/'，未配置时默认为 '/'）。
  // 将其作为路由前缀，使路由定义中的 '/'、'/playground' 分别对应
  // '/editor/'、'/editor/playground'，并随 Vite 的 base 配置一起变化。
  basename: import.meta.env.BASE_URL,
})
