import type { ReactNode } from 'react'
import { useCurrentEditor, useEditorState } from '@tiptap/react'
import { useToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import type { EditorToolbarGroup } from '../types'
import './index.css'

type EditorToolbarProps = {
  groups: EditorToolbarGroup[]
  actions?: ReactNode
  disabled?: boolean
}

export function EditorToolbar({ groups, actions, disabled }: EditorToolbarProps) {
  const { uiVariant } = useToolbarConfig()
  const { editor } = useCurrentEditor()
  // editable 是实例上的状态，显式订阅其变化，使禁用切换后各控件重新计算可执行命令。
  useEditorState({ editor, selector: ({ editor }) => editor?.isEditable ?? false })
  if (groups.length === 0 && actions == null) return null

  return (
    <div className="editor__toolbar" role="toolbar" aria-label="编辑器工具栏">
      {groups.length > 0 && <fieldset className="editor__toolbar-controls" disabled={disabled} aria-label="文档编辑操作">
        {groups.map(({ Group, controls }) => (
        <Group key={controls[0].name}>
          {controls.map(({ name, ToolbarControl }) => <ToolbarControl key={name} uiVariant={uiVariant} />)}
        </Group>
        ))}
      </fieldset>}
      {actions && <div className="editor__toolbar-actions">{actions}</div>}
    </div>
  )
}
