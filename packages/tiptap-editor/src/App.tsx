import { TiptapEditor } from '@workspace/tiptap-editor/components/tiptap-editor'

export default function App() {
  return (
    <main>
      <TiptapEditor showDemoContent initialToolbarConfig={{ uiVariant: 'badnpm' }} />
    </main>
  )
}
