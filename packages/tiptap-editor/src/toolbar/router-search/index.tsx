import { useEffect, useState } from 'react'
import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  Kbd,
} from '@badnpm/ui'
import { ArrowDown, ArrowRight, ArrowUp, CornerDownLeft, Search } from 'lucide-react'
import { useHref, useInRouterContext, useNavigate } from 'react-router'
import { routes } from '@workspace/tiptap-editor/router/routes'
import { getSearchRoutes } from '@workspace/tiptap-editor/router/search'
import { useToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import './index.css'

function RouterSearchContent() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const rootHref = useHref('/')
  const { showShortcut } = useToolbarConfig()
  const shortcut = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K'

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 编辑区和搜索输入框聚焦时也可打开或关闭，忽略输入法组合和长按重复。
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setOpen((current) => !current)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      <Button
        variant="ghost"
        size={showShortcut ? 'sm' : 'icon-sm'}
        aria-label="搜索路由"
        title="搜索路由"
        onClick={() => setOpen(true)}
      >
        <Search aria-hidden="true" />
        {showShortcut && <Kbd>{shortcut}</Kbd>}
      </Button>
      <CommandDialog className="router-search__dialog" title="搜索路由" description="按页面名称或路径搜索，选择后跳转。" open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="搜索页面名称或路径" />
          <CommandList className="router-search__results">
            <CommandEmpty>没有匹配的页面</CommandEmpty>
            <CommandGroup heading="页面">
              {getSearchRoutes(routes).map(({ path, label, keywords }) => {
                const href = path === '/' ? rootHref : `${rootHref.replace(/\/$/, '')}${path}`
                return (
                  <CommandItem key={path} value={href} keywords={[label, ...keywords]} onSelect={() => {
                    setOpen(false)
                    navigate(path)
                  }}>
                    <ArrowRight aria-hidden="true" />
                    <span>{label}</span>
                    <CommandShortcut>{href}</CommandShortcut>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
        <div className="router-search__footer">
          <span><Kbd><ArrowUp aria-hidden="true" /></Kbd><Kbd><ArrowDown aria-hidden="true" /></Kbd>上下切换</span>
          <span><Kbd><CornerDownLeft aria-hidden="true" /></Kbd>跳转页面</span>
          <span><Kbd>ESC</Kbd>关闭</span>
        </div>
      </CommandDialog>
    </>
  )
}

export function RouterSearch() {
  // 编辑器也可被独立嵌入业务页面，只有提供 React Router 上下文时才启用路由跳转。
  const inRouter = useInRouterContext()
  return inRouter ? <RouterSearchContent /> : null
}
