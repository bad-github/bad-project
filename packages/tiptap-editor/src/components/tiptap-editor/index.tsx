import { useImperativeHandle, useState, type ComponentProps, type ReactNode, type Ref } from 'react'
import { ThemeProvider } from '@badnpm/ui'
import type { Content, Editor, JSONContent } from '@tiptap/core'
import { Tiptap, useEditor } from '@tiptap/react'
import {
  EditorToolbar,
  ThemeControls,
  ToolbarSettings,
  ToolbarUiVariantToggle,
  type EditorUiVariant,
} from '@workspace/tiptap-editor/toolbar'
import { createEditorConfig, type EditorFeatures } from '@workspace/tiptap-editor/lib/editor-config'
import { ToolbarConfigProvider } from '@workspace/tiptap-editor/provider/toolbar-config-provider'
import type { ToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import './index.css'

export type TiptapEditorRef = {
  getPackageName: () => string
  getEditor: () => Editor | null
  getHTML: () => string | null
  getJSON: () => JSONContent | null
  setContent: Editor['commands']['setContent']
  focus: Editor['commands']['focus']
}

export type TiptapEditorProps = {
  /** 获取编辑器操作接口，可读取实例和内容、替换文档或聚焦。 */
  ref?: Ref<TiptapEditorRef>
  /** 初始化时读取的功能开关。已登记功能默认启用，传 false 可关闭对应功能。 */
  features?: EditorFeatures
  /** 初始文档，支持 HTML、Tiptap JSON 或 null。显式传入时优先于示例内容。 */
  initialContent?: Content
  /** 仅在 initialContent 未传入时加载已启用功能的示例内容，默认 false。 */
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
  /** 自定义工具栏控件，放在内置功能分组之后、右侧按钮之前，可访问当前编辑器 Context。 */
  toolbarExtras?: ReactNode
  /** 受控的工具栏 UI 版本。省略时由内部配置管理，默认使用 tiptap。 */
  uiVariant?: EditorUiVariant
  /** 用户从工具栏按钮或设置弹窗请求切换 UI 时调用。受控模式下由宿主更新 uiVariant。 */
  onUiVariantChange?: (variant: EditorUiVariant) => void
}

export function TiptapEditor({
  ref,
  features,
  initialContent,
  showDemoContent,
  initialToolbarConfig,
  showThemeToggle = true,
  showUiVariantToggle = true,
  showToolbarSettings = true,
  themeProvider,
  toolbarExtras,
  uiVariant,
  onUiVariantChange,
}: TiptapEditorProps) {
  const [config] = useState(() => createEditorConfig(features))
  const [hasContentError, setHasContentError] = useState(false)
  const editor = useEditor({
    immediatelyRender: false,
    extensions: config.extensions,
    content: initialContent === undefined && showDemoContent ? config.demoContent : initialContent,
    enableContentCheck: true,
    onContentError: () => setHasContentError(true),
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-label': '富文本编辑器',
        'aria-multiline': 'true',
      },
    },
  })

  useImperativeHandle(ref, () => {
    const getEditor = () => editor && !editor.isDestroyed && !hasContentError ? editor : null

    return {
      getPackageName: () => '@badnpm/tiptap-editor',
      getEditor,
      getHTML: () => getEditor()?.getHTML() ?? null,
      getJSON: () => getEditor()?.getJSON() ?? null,
      setContent: (...args) => getEditor()?.commands.setContent(...args) ?? false,
      focus: (...args) => getEditor()?.commands.focus(...args) ?? false,
    }
  }, [editor, hasContentError])

  if (hasContentError) {
    return <p role="alert">无法加载文档。请启用该文档所需的编辑功能后重新打开。</p>
  }

  if (!editor) return null

  const themeToggle = themeProvider === false ? <ThemeControls /> : (
    <ThemeProvider storageKey="bad-tiptap-editor:theme" {...themeProvider}>
      <ThemeControls />
    </ThemeProvider>
  )
  const toolbarActions = showThemeToggle || showUiVariantToggle || showToolbarSettings ? (
    <>
      {showThemeToggle && themeToggle}
      {showUiVariantToggle && <ToolbarUiVariantToggle />}
      {showToolbarSettings && <ToolbarSettings />}
    </>
  ) : null

  return (
    <Tiptap editor={editor}>
      <ToolbarConfigProvider initialConfig={initialToolbarConfig} uiVariant={uiVariant} onUiVariantChange={onUiVariantChange}>
        <div className="editor">
          <EditorToolbar groups={config.toolbarGroups} extras={toolbarExtras} actions={toolbarActions} />
          <Tiptap.Content className="editor__content" />
        </div>
      </ToolbarConfigProvider>
    </Tiptap>
  )
}
