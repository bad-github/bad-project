import { useContext } from 'react'
import { Button } from '@badnpm/ui'
import { ArrowLeftRight } from 'lucide-react'
import { ToolbarConfigContext } from '@workspace/tiptap-editor/provider/toolbar-config'
import { editorUiVariantLabels } from './types'

export function ToolbarUiVariantToggle() {
  const settings = useContext(ToolbarConfigContext)
  if (!settings) return null

  const { config: { uiVariant }, setUiVariant } = settings
  const label = editorUiVariantLabels[uiVariant]

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={!setUiVariant}
      aria-label={`切换工具栏 UI（当前 ${label}）`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => setUiVariant?.(uiVariant === 'tiptap' ? 'badnpm' : 'tiptap')}
    >
      <ArrowLeftRight aria-hidden="true" />
      {label}
    </Button>
  )
}
