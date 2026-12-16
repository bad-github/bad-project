import type { ReactNode } from 'react'
import { useToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import type { EditorToolbarGroup } from '../types'
import './index.css'

type EditorToolbarProps = {
  groups: EditorToolbarGroup[]
  extras?: ReactNode
  actions?: ReactNode
}

export function EditorToolbar({ groups, extras, actions }: EditorToolbarProps) {
  const { uiVariant } = useToolbarConfig()
  if (groups.length === 0 && extras == null && actions == null) return null

  return (
    <div className="editor__toolbar" role="toolbar" aria-label="编辑器工具栏">
      {groups.map(({ Group, controls }) => (
        <Group key={controls[0].name}>
          {controls.map(({ name, ToolbarControl }) => <ToolbarControl key={name} uiVariant={uiVariant} />)}
        </Group>
      ))}
      {extras}
      {actions && <div className="editor__toolbar-actions">{actions}</div>}
    </div>
  )
}
