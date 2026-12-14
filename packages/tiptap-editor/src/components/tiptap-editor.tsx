import type { ReactNode } from 'react'
import { Tiptap, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

type TiptapEditorProps = {
  toolbar?: ReactNode
}

export function TiptapEditor({ toolbar }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-label': '富文本编辑器',
        'aria-multiline': 'true',
      },
    },
  })

  if (!editor) return null

  return (
    <Tiptap editor={editor}>
      <div className="editor">
        <div className="editor__toolbar" role="toolbar" aria-label="编辑器工具栏">
          {toolbar}
        </div>
        <Tiptap.Content className="editor__content" />
      </div>
    </Tiptap>
  )
}
