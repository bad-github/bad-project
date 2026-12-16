import { TiptapEditor } from '@workspace/tiptap-editor/components/tiptap-editor'

export default function EditorPage() {
  return (
    <main>
      <TiptapEditor contentFormat="html" showDemoContent initialToolbarConfig={{ uiVariant: 'badnpm' }} />
    </main>
  )
}
