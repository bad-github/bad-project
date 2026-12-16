import type { JSONContent } from '@tiptap/core'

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
