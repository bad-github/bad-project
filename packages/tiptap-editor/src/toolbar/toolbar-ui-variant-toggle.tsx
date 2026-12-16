import { useContext, useEffect } from 'react'
import { Button, Kbd } from '@badnpm/ui'
import { BadnpmIcon } from '@workspace/tiptap-editor/custom-components/icons/badnpm-icon'
import { TiptapIcon } from '@workspace/tiptap-editor/custom-components/icons/tiptap-icon'
import { ToolbarConfigContext } from '@workspace/tiptap-editor/provider/toolbar-config'
import { editorUiVariantLabels } from './types'

export function ToolbarUiVariantToggle() {
  const settings = useContext(ToolbarConfigContext)
  useEffect(() => {
    if (!settings) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey) return
      if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || event.key.toLowerCase() !== 'u') return
      event.preventDefault()
      settings.setUiVariant(settings.config.uiVariant === 'tiptap' ? 'badnpm' : 'tiptap')
    }
    // 在编辑区处理格式快捷键前匹配组合，保证焦点在正文时也能切换 UI。
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [settings])
  if (!settings) return null

  const { config: { uiVariant, showShortcut }, setUiVariant } = settings
  const label = editorUiVariantLabels[uiVariant]
  const nextVariant = uiVariant === 'tiptap' ? 'badnpm' : 'tiptap'
  const title = `切换工具栏 UI 到 ${editorUiVariantLabels[nextVariant]}`
  const Icon = uiVariant === 'badnpm' ? BadnpmIcon : TiptapIcon
  const shortcut = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘⇧U' : 'Ctrl+Shift+U'

  return (
    <Button
      variant="ghost"
      size={showShortcut ? 'sm' : 'icon-sm'}
      aria-label={`切换工具栏 UI（当前 ${label}）`}
      title={title}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => setUiVariant(nextVariant)}
    >
      <Icon aria-hidden="true" />
      {showShortcut && <Kbd>{shortcut}</Kbd>}
    </Button>
  )
}
