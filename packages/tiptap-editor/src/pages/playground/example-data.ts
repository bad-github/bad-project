import type { EditorContentFormat, EditorContentValueMap } from '@workspace/tiptap-editor/components/tiptap-editor'

export type DemoMode = 'controlled' | 'uncontrolled'

export const formats: { value: EditorContentFormat; label: string }[] = [
  { value: 'html', label: 'HTML' },
  { value: 'json', label: 'JSON' },
  { value: 'text', label: 'Text' },
]

export const modes: { value: DemoMode; label: string }[] = [
  { value: 'controlled', label: '受控' },
  { value: 'uncontrolled', label: '非受控' },
]

// 三种格式使用相同文字，便于观察序列化差异；Text 只保留纯文本。
export const initialValues: EditorContentValueMap = {
  html: '<h2>组件演示</h2><p>试着输入内容，或使用上方的标题按钮。</p>',
  json: {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '组件演示' }] },
      { type: 'paragraph', content: [{ type: 'text', text: '试着输入内容，或使用上方的标题按钮。' }] },
    ],
  },
  text: '组件演示\n试着输入内容，或使用上方的标题按钮。',
}

export const replacementValues: EditorContentValueMap = {
  html: '<h3>外部更新</h3><p>这段内容来自宿主组件。</p>',
  json: {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '外部更新' }] },
      { type: 'paragraph', content: [{ type: 'text', text: '这段内容来自宿主组件。' }] },
    ],
  },
  text: '外部更新\n这段内容来自宿主组件。',
}

export function getExampleCode(format: EditorContentFormat, mode: DemoMode) {
  const sample = JSON.stringify(initialValues[format], null, 2)
  const valueType = format === 'json' ? "EditorContentValueMap['json']" : 'string'
  if (mode === 'controlled') {
    return `const [value, setValue] = useState<${valueType} | null>(${sample})\n\n<TiptapEditor\n  contentFormat="${format}"\n  value={value}\n  onChange={setValue}\n/>`
  }
  return `const editorRef = useRef<TiptapEditorRef>(null)\nconst initialValue: ${valueType} = ${sample}\n\n<TiptapEditor\n  ref={editorRef}\n  contentFormat="${format}"\n  defaultValue={initialValue}\n  onChange={(value) => console.log(value)}\n/>\n\n// 在事件回调中通过 ref 更新内容，defaultValue 仅初始化时读取。\nconst clearContent = () => editorRef.current?.setContent('')`
}
