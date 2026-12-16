import { Button } from '@badnpm/ui'
import { useRef, useState } from 'react'
import {
  TiptapEditor,
  type EditorContentFormat,
  type EditorContentValueMap,
  type TiptapEditorContentProps,
  type TiptapEditorRef,
} from '@workspace/tiptap-editor/components/tiptap-editor'
import ContentPreview from '../content-preview'
import { getExampleCode, initialValues, replacementValues, type DemoMode } from '../example-data'
import './index.css'

type DemoPanelProps = { format: EditorContentFormat; mode: DemoMode }
type DemoValues = { [Format in EditorContentFormat]: EditorContentValueMap[Format] | null }

export default function DemoPanel({ format, mode }: DemoPanelProps) {
  const editorRef = useRef<TiptapEditorRef>(null)
  const [values, setValues] = useState<DemoValues>(initialValues)
  const [changedValue, setChangedValue] = useState<unknown>('尚未触发 onChange')
  const [refResult, setRefResult] = useState<unknown>('尚未调用 ref')
  const [disabled, setDisabled] = useState(false)
  const controlled = mode === 'controlled'

  function handleChange<Format extends EditorContentFormat>(key: Format, value: DemoValues[Format]) {
    setChangedValue(value)
    // 受控模式必须将变更写回 value；非受控模式只观察回调，由编辑器管理内容。
    if (controlled) setValues((previous) => ({ ...previous, [key]: value }))
  }

  // 分别构造三种格式的属性，保留 contentFormat 与 value/onChange 的类型对应关系。
  const contentProps: TiptapEditorContentProps = format === 'json' ? {
    contentFormat: 'json',
    ...(controlled ? { value: values.json } : { defaultValue: initialValues.json }),
    onChange: (value) => handleChange('json', value),
  } : format === 'text' ? {
    contentFormat: 'text',
    ...(controlled ? { value: values.text } : { defaultValue: initialValues.text }),
    onChange: (value) => handleChange('text', value),
  } : {
    contentFormat: 'html',
    ...(controlled ? { value: values.html } : { defaultValue: initialValues.html }),
    onChange: (value) => handleChange('html', value),
  }

  function replaceContent(clear: boolean) {
    if (controlled) {
      // 外部回填不会触发 onChange，回调预览应保持上次编辑产生的值。
      setValues(clear ? { html: null, json: null, text: null } : replacementValues)
    } else {
      // setContent 接受 Tiptap 的内容类型，Text 示例使用 JSON 避免把纯文本当 HTML 解析。
      const content = clear ? '' : format === 'html' ? replacementValues.html
        : format === 'json' ? replacementValues.json
          : { type: 'doc', content: replacementValues.text.split('\n').map((text) => ({
            type: 'paragraph', content: [{ type: 'text', text }],
          })) }
      editorRef.current?.setContent(content)
    }
  }

  return (
    <div className="demo-panel">
      <p className="demo-panel__description">
        {controlled
          ? '受控：value 由宿主管理，onChange 更新状态。外部回填不触发 onChange。'
          : '非受控：defaultValue 仅初始化时读取，后续由编辑器管理内容，可通过 ref 修改。'}
        {' '}清空文档后，onChange 返回 null。
      </p>
      <div className="demo-panel__actions">
        <Button variant="outline" onClick={() => replaceContent(false)}>{controlled ? '外部回填' : 'ref 写入内容'}</Button>
        <Button variant="outline" onClick={() => replaceContent(true)}>清空内容</Button>
        <Button variant="outline" onClick={() => editorRef.current?.focus()}>聚焦编辑器</Button>
        <Button variant="outline" aria-pressed={disabled} onClick={() => setDisabled((value) => !value)}>
          {disabled ? '启用编辑' : '禁用编辑'}
        </Button>
        <Button variant="outline" onClick={() => setRefResult({
          packageName: editorRef.current?.getPackageName(),
          html: editorRef.current?.getHTML(),
          json: editorRef.current?.getJSON(),
          text: editorRef.current?.getEditor()?.getText(),
        })}>读取 ref</Button>
      </div>
      <TiptapEditor {...contentProps} ref={editorRef} disabled={disabled}
        className="demo-panel__editor" initialToolbarConfig={{ uiVariant: 'badnpm' }} />
      <div className="demo-panel__previews">
        {controlled && <ContentPreview title="宿主 value" value={values[format]} />}
        <ContentPreview title="最近一次 onChange" value={changedValue} />
        <ContentPreview title="ref 读取结果" value={refResult} description="点击“读取 ref”获取当前快照。" />
      </div>
      <ContentPreview title="接入代码" value={getExampleCode(format, mode)}
        description="省略界面配置，仅展示数据绑定方式；onChange 的值也可能为 null，实际使用时请保留对应类型。" />
    </div>
  )
}
