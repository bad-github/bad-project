import type { AriaAttributes, ComponentProps, CSSProperties, Ref } from 'react'
import type { ThemeProvider } from '@badnpm/ui'
import type { Editor, JSONContent } from '@tiptap/core'
import type { EditorFeatures } from '@workspace/tiptap-editor/lib/editor-config'
import type { ToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'

/** 内容输入、变更回调和表单提交使用的格式。 */
export type EditorContentFormat = 'html' | 'json' | 'text'

/** 各种格式对应的完整文档值。JSON 使用带 type 的根文档对象。 */
export type EditorContentValueMap = {
  html: string
  json: JSONContent & { type: 'doc' }
  text: string
}

type ContentSource<Value> =
  | {
    /** 受控值。传入该属性即进入受控模式，null 和 undefined 均表示空文档。 */
    value: Value | null | undefined
    defaultValue?: never
  }
  | {
    value?: never
    /** 非受控初始值，仅初始化时读取。null 表示空文档。 */
    defaultValue?: Value | null
  }

type FormatProps<Format extends EditorContentFormat> = {
  /** 显式指定内容格式，挂载期间保持格式不变。 */
  contentFormat: Format
  /** 内容变化时返回所选格式的完整文档；空文档统一返回 null。外部回填不触发此回调。 */
  onChange?: (value: EditorContentValueMap[Format] | null) => void
}

/**
 * 编辑器的数据接口。
 * value 与 defaultValue 互斥；未传内容来源时默认使用空文档。
 * showDemoContent 仅在两者都未提供时作为演示内容的回退来源。
 */
export type TiptapEditorContentProps =
  | (FormatProps<'html'> & ContentSource<string>)
  | (FormatProps<'json'> & ContentSource<EditorContentValueMap['json']>)
  | (FormatProps<'text'> & ContentSource<string>)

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
  /** 工具栏配置的 localStorage 键，默认 bad-tiptap-editor:toolbar；保存值优先于初始配置。不同键可隔离设置，挂载期间保持不变。 */
  toolbarStorageKey?: string
  /** 是否显示浅色和深色主题切换按钮，默认 true。 */
  showThemeToggle?: boolean
  /** 是否显示独立的 Tiptap / Badnpm UI 切换按钮，默认 true。 */
  showUiVariantToggle?: boolean
  /** 是否显示打开工具栏设置弹窗的按钮，默认 true。 */
  showToolbarSettings?: boolean
  /** 是否显示路由搜索按钮并启用 ⌘K / Ctrl+K，默认 true，需要 React Router 上下文。 */
  showRouterSearch?: boolean
  /** 主题切换按钮使用的 Badnpm 配置。默认跟随系统并存储在 bad-tiptap-editor:theme，传 false 时复用宿主的 ThemeProvider。 */
  themeProvider?: false | Omit<ComponentProps<typeof ThemeProvider>, 'children'>
}
