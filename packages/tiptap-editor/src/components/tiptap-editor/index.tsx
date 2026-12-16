import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef, useState, type AriaAttributes, type ComponentProps, type CSSProperties, type Ref } from 'react'
import { ThemeProvider } from '@badnpm/ui'
import type { Editor, JSONContent } from '@tiptap/core'
import { Tiptap, useEditor } from '@tiptap/react'
import { TextSelection } from '@tiptap/pm/state'
import {
  EditorToolbar,
  ThemeControls,
  ToolbarSettings,
  ToolbarUiVariantToggle,
} from '@workspace/tiptap-editor/toolbar'
import { createEditorConfig, type EditorFeatures } from '@workspace/tiptap-editor/lib/editor-config'
import { ToolbarConfigProvider } from '@workspace/tiptap-editor/provider/toolbar-config-provider'
import type { ToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import type { TiptapEditorContentProps } from './content-props'
import { notifyContentChange, parseContent, toEditorContent } from './content'
import './index.css'

export type { EditorContentFormat, EditorContentValueMap, TiptapEditorContentProps } from './content-props'

export type TiptapEditorRef = {
  /** 实际可编辑 DOM，供表单定位字段和滚动到错误位置。 */
  readonly nativeElement: HTMLDivElement | null
  /** 用于验证 ref 接口，固定返回当前包名。 */
  getPackageName: () => string
  /** 获取可用的 Tiptap 实例，未就绪、已销毁或内容校验失败时返回 null。 */
  getEditor: () => Editor | null
  /** 读取 HTML，不受 contentFormat 限制；实例不可用时返回 null。 */
  getHTML: () => string | null
  /** 读取 JSON，不受 contentFormat 限制；实例不可用时返回 null。 */
  getJSON: () => JSONContent | null
  /** 沿用 Tiptap 的内容输入和选项类型，实例不可用时返回 false。受控模式始终触发变更请求。 */
  setContent: Editor['commands']['setContent']
  /** 聚焦编辑区，可指定光标位置和滚动选项；实例不可用时返回 false。 */
  focus: Editor['commands']['focus']
}

// 将内容接口的格式约束与编辑器的界面配置组合成完整 props。
export type TiptapEditorProps = TiptapEditorContentProps & {
  /** 获取编辑器操作接口，可读取实例和内容、替换文档或聚焦。 */
  ref?: Ref<TiptapEditorRef>
  /** 实际编辑区的 DOM id，接收表单自动注入的字段标识。 */
  id?: string
  /** 编辑区失焦时触发，参数为原生 FocusEvent，可用于表单失焦校验。 */
  onBlur?: (event: FocusEvent) => void
  /** 禁止用户输入和修改文档的工具栏操作，默认 false；仍可通过 value 或 ref 更新内容。 */
  disabled?: boolean
  /** 编辑区的无障碍名称，默认“富文本编辑器”。 */
  'aria-label'?: string
  /** 为编辑区提供标签的元素 id，优先于默认无障碍名称。 */
  'aria-labelledby'?: string
  /** 错误提示或说明元素的 id，可由表单自动注入。 */
  'aria-describedby'?: string
  /** 表单内容校验状态，可由表单自动注入。 */
  'aria-invalid'?: AriaAttributes['aria-invalid']
  /** 是否为必填内容的无障碍标识，校验规则由宿主表单管理。 */
  'aria-required'?: AriaAttributes['aria-required']
  /** 追加到编辑器根容器的样式类名。 */
  className?: string
  /** 根容器样式，嵌入表单时可设置 blockSize 调整默认全屏高度。 */
  style?: CSSProperties
  /** 初始化时读取的功能开关。已登记功能默认启用，传 false 可关闭对应功能。 */
  features?: EditorFeatures
  /** 仅在 value 和 defaultValue 均未传入时加载示例内容，默认 false。 */
  showDemoContent?: boolean
  /** 工具栏初始配置，可只传需要覆盖的项。包括 UI 版本、按钮文字、快捷键等。 */
  initialToolbarConfig?: Partial<ToolbarConfig>
  /** 是否显示浅色和深色主题切换按钮，默认 true。 */
  showThemeToggle?: boolean
  /** 是否显示独立的 Tiptap / Badnpm UI 切换按钮，默认 true。 */
  showUiVariantToggle?: boolean
  /** 是否显示打开工具栏设置弹窗的按钮，默认 true。 */
  showToolbarSettings?: boolean
  /** 主题切换按钮使用的 Badnpm 配置。默认跟随系统并存储在 bad-tiptap-editor:theme，传 false 时复用宿主的 ThemeProvider。 */
  themeProvider?: false | Omit<ComponentProps<typeof ThemeProvider>, 'children'>
}

export function TiptapEditor(props: TiptapEditorProps) {
  const {
    ref,
    features,
    showDemoContent,
    initialToolbarConfig,
    showThemeToggle = true,
    showUiVariantToggle = true,
    showToolbarSettings = true,
    themeProvider,
    disabled = false,
  } = props

  // 检查是否传入了 value 属性。value={undefined} 也属于受控模式，表示清空文档。
  const controlled = Object.prototype.hasOwnProperty.call(props, 'value')

  // 每调用一次 reconcileContent，revision 就加 1，促使下方的同步 effect 再执行一次。
  // 即使宿主没有接受 onChange 并更新 value，也能把编辑器恢复到宿主指定的内容。
  const [revision, reconcileContent] = useReducer((revision: number) => revision + 1, 0)
  const mounted = useRef(false)
  const compositionTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Tiptap 会延迟销毁实例；组件卸载后，之前保存的 ref 接口也应立即停止访问它。
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (compositionTimer.current !== null) clearTimeout(compositionTimer.current)
    }
  }, [])

  // useState 的初始化函数只在本次挂载初始化时使用，固定扩展、工具栏和初始文档配置。
  // 后续 defaultValue 的变化不会重新创建编辑器或覆盖用户正在编辑的内容。
  const [config] = useState(() => createEditorConfig(features))
  const [initialValue] = useState(() => {
    const hasDefault = Object.prototype.hasOwnProperty.call(props, 'defaultValue')
    // 只有完全没有传入内容来源时才使用示例，显式传入空值也会覆盖示例。
    if (!controlled && !hasDefault && showDemoContent) return config.demoContent
    // 将所选格式转换为 Tiptap 接受的内容，例如把纯文本的每一行转换为段落节点。
    return toEditorContent(controlled ? props.value : props.defaultValue, props.contentFormat)
  })

  // 记录 Tiptap 在加载内容时上报的 schema 校验错误。
  const [hasContentError, setHasContentError] = useState(false)
  const editor = useEditor({
    // 首次渲染时暂不创建实例，由 React 挂载后的生命周期完成初始化。
    immediatelyRender: false,
    extensions: config.extensions,
    content: initialValue,
    editable: !disabled,
    // HTML 解析时保留连续空格和换行，减少读写内容时的空白丢失。
    parseOptions: { preserveWhitespace: 'full' },
    onUpdate: ({ editor }) => {
      // 文档内容变化时，按 contentFormat 序列化并触发 onChange；空文档输出 null。
      notifyContentChange(props, editor)
      // 宿主回传的新 value 或保留的旧 value，都会在下一次 effect 中与编辑器核对。
      if (controlled) reconcileContent()
    },
    // 检查内容是否符合已注册扩展定义的文档结构，失败时显示下方的错误提示。
    enableContentCheck: true,
    onContentError: () => setHasContentError(true),
    onBlur: ({ event }) => props.onBlur?.(event),
    editorProps: {
      // 这些属性加在实际可编辑元素上，提供多行文本输入框的无障碍语义。
      attributes: () => {
        const attributes: Record<string, string> = {
          role: 'textbox',
          'aria-multiline': 'true',
          'aria-disabled': String(disabled),
          tabindex: disabled ? '-1' : '0',
        }
        const accessibleProps = {
          id: props.id,
          'aria-label': props['aria-label'] ?? (props['aria-labelledby'] ? undefined : '富文本编辑器'),
          'aria-labelledby': props['aria-labelledby'],
          'aria-describedby': props['aria-describedby'],
          'aria-invalid': props['aria-invalid'],
          'aria-required': props['aria-required'],
        }
        for (const [name, value] of Object.entries(accessibleProps)) {
          if (value !== undefined) attributes[name] = String(value)
        }
        return attributes
      },
      handleDOMEvents: {
        compositionend: () => {
          // 等输入法提交当前事务后再同步受控值，避免打断候选输入。
          if (compositionTimer.current !== null) clearTimeout(compositionTimer.current)
          compositionTimer.current = setTimeout(() => {
            compositionTimer.current = null
            if (mounted.current) reconcileContent()
          }, 0)
          // 返回 false，让 ProseMirror 继续执行自身的 compositionend 处理。
          return false
        },
      },
    },
  })

  // useEditor 保留实例当前的 editable，需显式同步宿主的 disabled。
  // 禁用切换只更新编辑能力，不作为一次内容变化上报给表单。
  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    editor.setEditable(!disabled, false)
    editor.view.dispatch(editor.state.tr)
  }, [editor, disabled])

  // 按当前 schema 解析外部 value，得到可用于结构比较的 ProseMirror 文档。
  // 依赖未变化时复用结果；非受控模式的内容由编辑器自行管理，无需解析外部值。
  const incomingContent = useMemo(() => {
    if (!controlled || !editor || editor.isDestroyed) return { doc: null, error: false }
    try {
      return { doc: parseContent(props.value, props.contentFormat, editor), error: false }
    } catch {
      // 将无效的外部文档转为渲染错误提示所需的状态，避免解析异常直接中断组件渲染。
      return { doc: null, error: true }
    }
  }, [controlled, editor, props.value, props.contentFormat])
  // 同时考虑实例初始化时的错误和受控 value 后续回填时的错误。
  const contentError = hasContentError || incomingContent.error

  useEffect(() => {
    // 等实例可用、内容合法且输入法组合结束后，再把宿主的值同步到编辑器。
    if (!editor || editor.isDestroyed || editor.view.composing || contentError || !incomingContent.doc) return
    // eq 比较文档结构。新 JSON 对象或不同但等价的 HTML 都可能解析成相同文档。
    // 内容一致时跳过 setContent，保留当前光标、选区和编辑状态。
    if (!editor.state.doc.eq(incomingContent.doc)) {
      // 外部回填不再触发 onChange，避免“回填 → 回调 → 再回填”的循环。
      const selection = editor.state.selection
      editor.chain().setContent(incomingContent.doc, { emitUpdate: false }).command(({ tr }) => {
        // 宿主可能在 onChange 中转换输入内容，保留聚焦时的文本选区，避免光标跳到文末。
        // 文档变短时将位置限制在新文档内；between 会找到合法的文本选区位置。
        if (editor.isFocused && selection instanceof TextSelection) {
          tr.setSelection(TextSelection.between(
            tr.doc.resolve(Math.min(selection.anchor, tr.doc.content.size)),
            tr.doc.resolve(Math.min(selection.head, tr.doc.content.size)),
          ))
        }
        return true
      }).run()
    }
  }, [editor, contentError, incomingContent, revision])

  // 定义父组件通过 ref.current 能调用的接口。相关依赖变化时更新这个接口对象。
  useImperativeHandle(ref, () => {
    // 每次调用接口时重新检查实例状态，防止对已销毁的编辑器执行命令。
    const getEditor = () => mounted.current && editor && !editor.isDestroyed && !contentError ? editor : null

    return {
      get nativeElement() { return (getEditor()?.view.dom as HTMLDivElement | undefined) ?? null },
      getPackageName: () => '@badnpm/tiptap-editor',
      getEditor,
      getHTML: () => getEditor()?.getHTML() ?? null,
      getJSON: () => getEditor()?.getJSON() ?? null,
      setContent: (content, options) => getEditor()?.commands.setContent(content, {
        ...options,
        // 受控模式必须通知宿主更新 value；非受控模式遵循调用方的 emitUpdate 选项。
        // 若宿主拒绝受控变更，上面的同步 effect 会恢复原 value。
        emitUpdate: controlled || (options?.emitUpdate ?? true),
      }) ?? false,
      focus: (...args) => !disabled && (getEditor()?.commands.focus(...args) ?? false),
    }
  }, [editor, contentError, controlled, disabled])

  if (contentError) {
    return <p role="alert">无法加载文档。请启用该文档所需的编辑功能后重新打开。</p>
  }

  // immediatelyRender 为 false，初始化完成前 editor 可能为 null。
  if (!editor) return null

  // themeProvider={false} 时从宿主读取主题；其他情况下为主题按钮创建 Provider。
  const themeToggle = themeProvider === false ? <ThemeControls /> : (
    <ThemeProvider storageKey="bad-tiptap-editor:theme" {...themeProvider}>
      <ThemeControls />
    </ThemeProvider>
  )
  // 三个按钮按各自的 show 属性渲染；全部隐藏时传 null，工具栏无需预留按钮容器。
  const toolbarActions = showThemeToggle || showUiVariantToggle || showToolbarSettings ? (
    <>
      {showThemeToggle && themeToggle}
      {showUiVariantToggle && <ToolbarUiVariantToggle />}
      {showToolbarSettings && <ToolbarSettings />}
    </>
  ) : null

  return (
    // Tiptap 提供当前实例，使编辑区和各按钮可以通过同一个 Context 获取编辑器。
    <Tiptap editor={editor}>
      {/* 工具栏显示配置在此实例内共享，设置弹窗与 UI 切换按钮读写同一份配置。 */}
      <ToolbarConfigProvider initialConfig={initialToolbarConfig}>
        <div className={['editor', props.className].filter(Boolean).join(' ')} style={props.style}>
          <EditorToolbar groups={config.toolbarGroups} actions={toolbarActions} disabled={disabled} />
          {/* 渲染实际的可编辑区域，由 Tiptap 管理其文档 DOM。 */}
          <Tiptap.Content className="editor__content" />
        </div>
      </ToolbarConfigProvider>
    </Tiptap>
  )
}
