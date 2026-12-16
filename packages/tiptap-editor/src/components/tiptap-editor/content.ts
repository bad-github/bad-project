import { createDocument, type Content, type Editor, type JSONContent } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorContentFormat, EditorContentValueMap, TiptapEditorContentProps } from './content-props'

export function toEditorContent(
  value: EditorContentValueMap[EditorContentFormat] | null | undefined,
  format: EditorContentFormat,
): Content {
  if (format === 'text') {
    return {
      type: 'doc',
      content: String(value ?? '').split(/\r\n|\r|\n/).map((line) => ({
        type: 'paragraph',
        content: line ? [{ type: 'text', text: line }] : [],
      })),
    }
  }
  return value ?? ''
}

export function parseContent(
  value: EditorContentValueMap[EditorContentFormat] | null | undefined,
  format: EditorContentFormat,
  editor: Editor,
): ProseMirrorNode {
  return createDocument(toEditorContent(value, format), editor.schema, { preserveWhitespace: 'full' }, { errorOnInvalidContent: true })
}

export function notifyContentChange(props: TiptapEditorContentProps, editor: Editor) {
  const empty = editor.isEmpty
  switch (props.contentFormat) {
    case 'html':
      props.onChange?.(empty ? null : editor.getHTML())
      break
    case 'json':
      props.onChange?.(empty ? null : editor.getJSON() as JSONContent & { type: 'doc' })
      break
    case 'text':
      props.onChange?.(empty ? null : editor.getText({ blockSeparator: '\n' }))
      break
  }
}
