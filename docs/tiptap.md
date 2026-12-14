# Tiptap 3 官方 React 组件指南

适用于本仓库的 [`packages/tiptap-editor`](../packages/tiptap-editor)（Vite + React + TypeScript）。按官方组件注册表逐项安装，业务代码负责组合编辑区、工具栏和菜单，按组件要求注册扩展、传入数据或回调。下列清单覆盖官方 UI 索引列出的控件、工具组件、节点组件、基础组件和附加条目，以及文档导航中的三套模板。图标、内部 hooks 和通用辅助文件会作为依赖安装。核对日期为 2026 年 12 月 14 日。[官方组件总览](https://tiptap.dev/docs/ui-components/components/overview) · [UI 接入指南](https://tiptap.dev/docs/ui-components/getting-started/overview)

## 费用和运行依赖

| 标记 | 使用条件 |
| --- | --- |
| 开源 | 官方标注 Open source。开源 UI 源码采用 MIT 许可，可用于生产。编辑器开源扩展也可独立使用。 |
| Start | 付费组件或模板，需要 Start 或更高套餐用于生产。 |
| Team | 付费组件或模板，需要 Team 或更高套餐用于生产。 |
| 30 天试用 | 官方允许免费体验所选套餐包含的付费 UI、扩展和云服务，无需信用卡。用于开发、测试和预发布，正式上线需满足对应套餐与许可条件。 |

价格、用量和许可证席位以官网为准。**组件套餐决定使用资格，运行依赖决定是否要接服务。** 例如 Start 的字体选择器可纯前端运行，开源图片上传组件却需要业务提供持久化上传能力。公开 npm 扩展、付费 UI 源码和私有 npm 扩展分别查各自的文档。[试用说明](https://tiptap.dev/docs/resources/tiptap-trial) · [套餐和用量](https://tiptap.dev/pricing) · [Pro npm 扩展](https://tiptap.dev/docs/guides/pro-extensions)

## 在 Vite 项目中使用

1. 从仓库根目录添加开源编辑器依赖。当前项目已安装下面的三个核心包。Vite 和 TypeScript 将 `@workspace/tiptap-editor` 指向本包的 `src/`。[React 快速入门](https://tiptap.dev/docs/editor/getting-started/install/react) · [Vite 接入](https://tiptap.dev/docs/ui-components/install/vite)

   ```bash
   pnpm --filter @badnpm/tiptap-editor add @tiptap/react @tiptap/pm @tiptap/starter-kit
   cd packages/tiptap-editor
   pnpm dlx @tiptap/cli@latest view mark-button
   pnpm dlx @tiptap/cli@latest add mark-button --dry-run
   pnpm dlx @tiptap/cli@latest add mark-button
   ```

2. CLI 会复制 React/SCSS 源码和注册表依赖，并安装所需 npm 包。安装前用 `--dry-run` 或 `--diff` 检查生成内容。若生成的源码、样式或别名配置沿用官方默认 `@/`，将其改用本项目的 `@workspace/tiptap-editor/`。项目已有由 `src/main.tsx` 加载的 `src/index.css`，首次安装后检查变量与动画的 SCSS 导入是否已添加。[Vite 样式接入](https://tiptap.dev/docs/ui-components/install/vite#add-styles) · [CLI 手册](https://tiptap.dev/docs/ui-components/getting-started/cli)

3. 创建一个编辑器实例，在 `extensions` 中启用组件要求的扩展，再导入组件放到工具栏、菜单或编辑区旁。只注册一次同名扩展。需要用单独的扩展替换 StarterKit 已提供的实现时，先在 StarterKit 中禁用对应项。组件既可以接收 `editor`，也可能通过编辑器 Context 读取实例，具体看组件页的 Usage 和 Requirements。[StarterKit](https://tiptap.dev/docs/editor/extensions/functionality/starterkit) · [React Composable API](https://tiptap.dev/docs/guides/react-composable-api)

4. 付费组件先开通对应套餐的试用或订阅，再执行 `pnpm dlx @tiptap/cli@latest login`，并按提示接受许可证。若组件还依赖 `@tiptap-pro/*`，按私有 npm 指南配置安装凭据。CLI 的 `view <名称>` 可查套餐、文件和直接依赖，`search` 可查公开注册表。更新前用 `add <名称> --diff` 查看覆盖范围。[CLI 登录与授权](https://tiptap.dev/docs/ui-components/getting-started/cli) · [私有 npm 注册表](https://tiptap.dev/docs/guides/pro-extensions)

### 最小组合示例

在 [`TiptapEditor`](../packages/tiptap-editor/src/components/tiptap-editor.tsx) 中组合编辑区和官方按钮，让它们共享同一个实例。示例使用 React Composable API 提供 Context，粗体和斜体由 StarterKit 提供。[Mark Button](https://tiptap.dev/docs/ui-components/components/mark-button) · [React Composable API](https://tiptap.dev/docs/guides/react-composable-api)

```tsx
import {Tiptap, useEditor} from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {MarkButton} from '@workspace/tiptap-editor/components/tiptap-ui/mark-button'

export function TiptapEditor() {
  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p></p>',
  })

  if (!editor) return null

  return (
    <Tiptap editor={editor}>
      <div role="toolbar" aria-label="文字格式">
        <MarkButton editor={editor} type="bold" />
        <MarkButton editor={editor} type="italic" />
      </div>
      <Tiptap.Content />
    </Tiptap>
  )
}
```

React 包也提供 `EditorContent` 和 `EditorContext`。选中文字时弹出的 `BubbleMenu`、空段落旁的 `FloatingMenu` 从 `@tiptap/react/menus` 导入，菜单里可放下表的按钮。开源的 `DragHandle` React 组件来自 `@tiptap/extension-drag-handle-react`。这些是 React API 或扩展包导出的组件，安装方式见各自文档。[React 安装指南](https://tiptap.dev/docs/editor/getting-started/install/react) · [菜单与拖拽手柄](https://tiptap.dev/docs/editor/extensions/menus)

## 模板

模板由 CLI 的 `add` 命令复制到现有项目。想逐项组装时，可以阅读模板的扩展和组件组合方式，按需取用下列安装项。

| CLI 名称 | 套餐 | 内容与接入 |
| --- | --- | --- |
| [`simple-editor`](https://tiptap.dev/docs/ui-components/templates/simple-editor) | 开源 | 基础编辑器、工具栏、格式、列表、链接和图片上传。编辑可本地运行，真实图片上传需接存储。 |
| [`notion-like-editor`](https://tiptap.dev/docs/ui-components/templates/notion-like-editor) | Start | 块编辑、拖拽、斜杠菜单、Emoji、协作和 AI 写作。完整模板需接 Collaboration 和 AI 凭据，持久化图片需上传接口。 |
| [`docx`](https://tiptap.dev/docs/ui-components/templates/docx-editor) | Team | 分页、页眉页脚、Word 导入导出、PDF 预览和协作。需配置 Collaboration 房间和 Conversion 凭据。DOCX 导入的嵌入图片可接上传回调。 |

官网产品页还列出开发中的 Comments 模板。已发布的评论接入可以使用 `comment-button` 和 Comments 扩展。[UI 产品页](https://tiptap.dev/product/ui-components) · [Comments 安装](https://tiptap.dev/docs/comments/getting-started/install)

## 编辑器控件

表中每个名称都可作为 `pnpm dlx @tiptap/cli@latest add` 的参数。除标明服务或数据来源的条目外，这些控件只操作编辑器、浏览器或宿主传入的状态。下表的“搭配”是主要依赖，完整扩展与 props 以组件页面为准。[官方组件索引](https://tiptap.dev/docs/ui-components/components/overview)

### 格式、列表与编辑操作

| CLI 名称 | 套餐 | 用法与主要搭配 |
| --- | --- | --- |
| [`mark-button`](https://tiptap.dev/docs/ui-components/components/mark-button) | 开源 | 切换粗体、斜体、行内代码等 mark。启用对应扩展。 |
| [`heading-button`](https://tiptap.dev/docs/ui-components/components/heading-button) | 开源 | 用 `level` 指定标题级别，搭配 Heading。 |
| [`heading-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/heading-dropdown-menu) | 开源 | 在下拉菜单选标题级别，搭配 Heading。 |
| [`blockquote-button`](https://tiptap.dev/docs/ui-components/components/blockquote-button) | 开源 | 切换引用块，搭配 Blockquote。 |
| [`code-block-button`](https://tiptap.dev/docs/ui-components/components/code-block-button) | 开源 | 切换代码块，搭配 CodeBlock 或兼容的 Lowlight 实现。 |
| [`list-button`](https://tiptap.dev/docs/ui-components/components/list-button) | 开源 | 按列表类型切换无序、有序或任务列表。任务列表需启用 TaskList 和 TaskItem。 |
| [`list-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/list-dropdown-menu) | 开源 | 在菜单中选已启用的列表类型。 |
| [`link-popover`](https://tiptap.dev/docs/ui-components/components/link-popover) | 开源 | 编辑、打开或移除链接，搭配 Link。 |
| [`color-highlight-button`](https://tiptap.dev/docs/ui-components/components/color-highlight-button) | 开源 | 应用预设高亮色。多色时启用 Highlight 的 `multicolor`。 |
| [`color-highlight-popover`](https://tiptap.dev/docs/ui-components/components/color-highlight-popover) | 开源 | 弹层里选择或移除高亮色，搭配 Highlight。 |
| [`color-text-button`](https://tiptap.dev/docs/ui-components/components/color-text-button) | Start | 快捷设置文字颜色，搭配 TextStyle 和 Color。 |
| [`color-text-popover`](https://tiptap.dev/docs/ui-components/components/color-text-popover) | Start | 颜色弹层，支持文字颜色、高亮和最近使用的颜色。 |
| `color-menu` | Start | 同一菜单操作文字色、高亮色和块背景色。块背景需 NodeBackground。 |
| `font-family-dropdown-menu` | 开源 | 从下拉菜单选择字体，搭配 FontFamily。 |
| [`font-family-combobox`](https://tiptap.dev/docs/ui-components/components/font-family-combobox) | Start | 可搜索的字体列表，支持分组与预览，搭配 FontFamily。 |
| `font-size-dropdown-menu` | 开源 | 设置或清除字号，搭配 FontSize。 |
| [`text-align-button`](https://tiptap.dev/docs/ui-components/components/text-align-button) | 开源 | 应用指定的文字对齐方式，搭配 TextAlign。 |
| `text-align-dropdown-menu` | 开源 | 在菜单中选择左、中、右或两端对齐，搭配 TextAlign。 |
| `indent-button` | Start | 增减当前块的缩进，从 `indent-extension` 注册 Indent。 |
| `line-spacing-dropdown-menu` | Start | 设置行高和段前段后间距，注册私有 npm 包的 ConvertKit 扩展。单独调节间距时由编辑器处理。 |
| [`numbering-format-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/numbering-format-dropdown-menu) | Start | 管理有序列表编号样式，注册 OrderedListNumbering。 |
| [`text-button`](https://tiptap.dev/docs/ui-components/components/text-button) | Start | 将当前块转换为普通段落。 |
| [`turn-into-dropdown`](https://tiptap.dev/docs/ui-components/components/turn-into-dropdown) | Start | 将当前块转换成启用了对应扩展的块类型。 |
| [`reset-all-formatting-button`](https://tiptap.dev/docs/ui-components/components/reset-all-formatting-button) | Start | 清除选区的格式标记。 |
| [`undo-redo-button`](https://tiptap.dev/docs/ui-components/components/undo-redo-button) | 开源 | 撤销或重做。协作时由协作扩展管理历史，按协作指南配置。 |
| [`search-and-replace`](https://tiptap.dev/docs/ui-components/components/search-and-replace) | 开源 | 文档内查找、定位、替换，支持匹配选项和正则。注册 `@tiptap/extension-find-and-replace`。 |
| [`zoom-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/zoom-dropdown-menu) | 开源 | 缩放选项与适应页面动作，宿主传入缩放状态和回调。 |
| [`copy-anchor-link-button`](https://tiptap.dev/docs/ui-components/components/copy-anchor-link-button) | Start | 复制当前块的定位链接，配合稳定节点 ID。 |
| [`copy-to-clipboard-button`](https://tiptap.dev/docs/ui-components/components/copy-to-clipboard-button) | Start | 把编辑器内容复制到剪贴板。 |
| [`delete-node-button`](https://tiptap.dev/docs/ui-components/components/delete-node-button) | Start | 删除当前或指定的节点。 |
| [`duplicate-button`](https://tiptap.dev/docs/ui-components/components/duplicate-button) | Start | 复制当前块。 |
| [`move-node-button`](https://tiptap.dev/docs/ui-components/components/move-node-button) | Start | 上下移动块。 |
| [`drag-context-menu`](https://tiptap.dev/docs/ui-components/components/drag-context-menu) | Start | 拖拽手柄和块操作菜单，可搭配转换、颜色、复制及删除。 |

没有单独链接的控件可在 [附加编辑器控件](https://tiptap.dev/docs/ui-components/components/overview#additional-editor-controls) 查安装名和套餐。

### 插入、建议菜单、评论与 AI

| CLI 名称 | 套餐 | 用法与主要搭配 |
| --- | --- | --- |
| [`image-upload-button`](https://tiptap.dev/docs/ui-components/components/image-upload-button) | 开源 | 触发 ImageUploadNode。真实上传由业务提供。 |
| [`image-align-button`](https://tiptap.dev/docs/ui-components/components/image-align-button) | Start | 调整选中图片的对齐，搭配支持对齐属性的图片节点。 |
| `image-caption-button` | Start | 显示或隐藏选中图片的说明字段，搭配支持 caption 的图片节点。 |
| `image-download-button` | Start | 下载选中图片，图片地址须允许浏览器访问。 |
| `mathematics-button` | Start | 插入数学公式或定界符，搭配开源 Mathematics 和 KaTeX。 |
| [`emoji-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/emoji-dropdown-menu) | Start | 输入 `:` 后按名称提示 Emoji，搭配 Emoji 扩展。 |
| [`emoji-menu`](https://tiptap.dev/docs/ui-components/components/emoji-menu) | Start | 独立 Emoji 选择器，支持搜索。 |
| [`emoji-trigger-button`](https://tiptap.dev/docs/ui-components/components/emoji-trigger-button) | Start | 在编辑区输入 Emoji 触发字符，搭配同一字符的建议菜单。 |
| [`mention-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/mention-dropdown-menu) | Start | `@` 提及菜单，搭配 Mention 扩展；静态候选可纯前端，真实用户搜索可接业务 API。 |
| [`mention-trigger-button`](https://tiptap.dev/docs/ui-components/components/mention-trigger-button) | Start | 插入提及触发字符，搭配相应建议菜单。 |
| [`slash-dropdown-menu`](https://tiptap.dev/docs/ui-components/components/slash-dropdown-menu) | Start | 通过 `/` 搜索并执行本地插入或格式命令。 |
| [`slash-command-trigger-button`](https://tiptap.dev/docs/ui-components/components/slash-command-trigger-button) | Start | 插入斜杠触发字符，搭配斜杠菜单。 |
| `comment-button` | Start | 为选区打开评论输入。正式评论需要 Comments 扩展、协作 provider 和受管文档。 |
| [`ai-ask-button`](https://tiptap.dev/docs/ui-components/components/ai-ask-button) | Start | 从当前选区触发 AI 写作，搭配 AI Menu 与 Basic AI Generation。 |
| [`ai-menu`](https://tiptap.dev/docs/ui-components/components/ai-menu) | Start | 提示词、生成和改写的交互界面，需 AI 扩展及可用 AI 服务。 |
| [`improve-dropdown`](https://tiptap.dev/docs/ui-components/components/improve-dropdown) | Start | 翻译、语法修正、语气调整等预设动作，需 AI 扩展及可用 AI 服务。 |

没有单独链接的控件可在 [附加编辑器控件](https://tiptap.dev/docs/ui-components/components/overview#additional-editor-controls) 查安装名和套餐。

### 工具组件

| CLI 名称 | 套餐 | 用法 |
| --- | --- | --- |
| [`floating-element`](https://tiptap.dev/docs/ui-components/utils-components/floating-element) | Start | 将自定义浮层定位到编辑选区或指定锚点。 |
| [`suggestion-menu`](https://tiptap.dev/docs/ui-components/utils-components/suggestion-menu) | Start | 提供触发字符、查询、键盘导航和候选执行，可用于命令或提及。候选来源由宿主提供。 |

## 节点组件

有的安装项为现有节点补充 SCSS，有的提供 NodeView、节点扩展和操作控件。样式型安装项要确保对应编辑器扩展已启用，并导入组件样式。[节点组件索引](https://tiptap.dev/docs/ui-components/components/overview#node-components) · [开源与付费扩展索引](https://tiptap.dev/docs/editor/extensions/overview)

| CLI 名称 | 套餐 | 用法与服务要求 |
| --- | --- | --- |
| [`paragraph-node`](https://tiptap.dev/docs/ui-components/node-components/paragraph-node) | 开源 | 段落样式，搭配 Paragraph。 |
| [`heading-node`](https://tiptap.dev/docs/ui-components/node-components/heading-node) | 开源 | 各级标题的样式，搭配 Heading。 |
| [`blockquote-node`](https://tiptap.dev/docs/ui-components/node-components/blockquote-node) | 开源 | 引用块样式，搭配 Blockquote。 |
| [`code-block-node`](https://tiptap.dev/docs/ui-components/node-components/code-block-node) | 开源 | 代码块样式，搭配 CodeBlock 或 CodeBlockLowlight。 |
| [`horizontal-rule-node`](https://tiptap.dev/docs/ui-components/node-components/horizontal-rule-node) | 开源 | 分割线样式，搭配 HorizontalRule。 |
| [`list-node`](https://tiptap.dev/docs/ui-components/node-components/list-node) | 开源 | 有序、无序及任务列表样式，按需启用相应列表扩展。 |
| [`mathematics-node`](https://tiptap.dev/docs/ui-components/node-components/mathematics-node) | 开源 | 数学公式样式，配合 Mathematics 扩展和 KaTeX。 |
| [`image-node`](https://tiptap.dev/docs/ui-components/node-components/image-node) | 开源 | 渲染现有图片 URL，搭配 Image。 |
| [`image-node-pro`](https://tiptap.dev/docs/ui-components/node-components/image-node-pro) | Start | 增强图片节点与浮动工具栏，包括说明、缩放、对齐和替换；替换依赖 ImageUploadNode，真实上传需业务接入。 |
| [`image-upload-node`](https://tiptap.dev/docs/ui-components/node-components/image-upload-node) | 开源 | 拖放、选择文件、进度及取消；向 `upload(file, onProgress, abortSignal)` 提供业务实现，返回可持久访问的图片 URL。 |
| [`table-node`](https://tiptap.dev/docs/ui-components/node-components/table-node) | Start | 表格插入器、行列手柄、菜单、选区与表格操作。由浏览器执行，底层 Table 扩展开源。 |
| [`toc-node`](https://tiptap.dev/docs/ui-components/node-components/table-of-contents-node) | Start | 正文目录节点、侧栏导航和标题开关。注册开源 TableOfContents，使用 TocProvider 同步标题。 |

- `table-node` 包含 `TableTriggerButton`、`TableHandle`、`TableSelectionOverlay`、`TableCellHandleMenu` 和 `TableExtendRowColumnButtons`。在同一个编辑器 Context 内组合这些控件，按需加入对应的行列增删、移动、复制、排序和单元格操作按钮。[表格组件示例](https://tiptap.dev/docs/ui-components/node-components/table-node)
- `toc-node` 可组合 `TocNode`、`TocSidebar` 和 `TocShowTitleButton`。目录节点与侧栏共用 `TocProvider`，由 TableOfContents 的 `onUpdate` 更新状态。[目录组件示例](https://tiptap.dev/docs/ui-components/node-components/table-of-contents-node)
- `image-node-pro` 的 `ImageNodeFloating` 可组合删除、下载、对齐、说明与替换按钮。为图片编辑功能注册其增强 `Image` 扩展。[图片浮动工具栏](https://tiptap.dev/docs/ui-components/node-components/image-node-pro)

## 基础组件

基础组件用于组合编辑器界面，可以独立复用。下表每个反引号名称都是单独的 CLI 安装项。它们无需 Tiptap Cloud 或业务后端。[基础组件](https://tiptap.dev/docs/ui-components/components/overview#primitives) · [附加基础组件](https://tiptap.dev/docs/ui-components/components/overview#additional-primitives)

| 套餐 | 用途 | CLI 名称 |
| --- | --- | --- |
| 开源 | 按钮、按钮组、工具栏 | `button`、`button-group`、`toolbar` |
| 开源 | 提示、弹层、下拉菜单 | `tooltip`、`popover`、`dropdown-menu` |
| 开源 | 表单元素 | `input`、`input-group`、`label`、`textarea`、`textarea-autosize`、`checkbox`、`select`、`switch` |
| 开源 | 布局、标记和反馈 | `badge`、`card`、`separator`、`spacer`、`empty`、`sonner` |
| 开源 | 消息界面 | `bubble`、`message`、`message-scroller` |
| Start | 头像、可搜索选择、菜单和可折叠侧栏 | `avatar`、`combobox`、`menu`、`sidebar` |

## 何时需要后端

| 场景 | 授权 | 接入要求 |
| --- | --- | --- |
| 基础编辑和内容读写 | 开源 | 本地使用 `getJSON()`、`getHTML()` 与 `setContent()`。刷新后继续编辑可由宿主保存到浏览器存储。跨设备或多人访问时接业务文档 API 和数据库。[内容读写指南](https://tiptap.dev/docs/guides/output-json-html) |
| 图片上传 | 开源上传组件可用于生产 | 浏览器选择文件和显示进度。业务通过上传 API 或对象存储签名上传保存文件，再返回 URL。已有可访问图片 URL 时可直接用 Image。官方示例的上传回调只返回占位地址。[Image Upload Node](https://tiptap.dev/docs/ui-components/node-components/image-upload-node) |
| 提及与 Emoji | 现成菜单 Start，底层扩展开源 | 静态候选留在前端。跨用户搜索、权限过滤或提及通知按需接业务接口。Emoji 本身使用本地候选即可。[Mention 扩展](https://tiptap.dev/docs/editor/extensions/nodes/mention) · [Emoji 扩展](https://tiptap.dev/docs/editor/extensions/nodes/emoji) |
| 自托管多人协作 | 开源 Collaboration、Yjs 与 Hocuspocus | 部署 WebSocket 服务，接入用户鉴权、文档权限和持久化。前端以相同文档 ID 连接 HocuspocusProvider。[Hocuspocus Provider](https://tiptap.dev/docs/hocuspocus/provider/configuration) · [Collaboration 指南](https://tiptap.dev/docs/collaboration/getting-started/overview) |
| Tiptap 托管协作与在线光标 | Start | 在 Tiptap 环境中配置 Document Server，前端连接 TiptapCollabProvider，业务服务签发限定文档权限的 JWT。托管文档计入套餐用量。[安装协作](https://tiptap.dev/docs/collaboration/getting-started/install) · [协作鉴权](https://tiptap.dev/docs/collaboration/getting-started/authenticate) |
| 评论与版本历史 | Comments 和 Snapshots 为 Start，Snapshot Compare 为 Team | 依赖受管文档及协作 provider，按角色分配读、写或评论权限。调用 Comments REST API 等高级接口时还需核对 Team 资格。[官方定价](https://tiptap.dev/pricing) · [扩展索引](https://tiptap.dev/docs/editor/extensions/overview) · [版本对比](https://tiptap.dev/docs/editor/extensions/functionality/snapshot-compare) |
| 翻译、润色、续写 | Basic AI Generation 为 Start | 使用 Tiptap AI 时，在控制台配置模型服务，后端签发 AI JWT。自选模型可用业务后端对接 LLM，并配置扩展的 resolver。自接模型仍要满足官方 Pro 扩展的订阅条件。[Basic AI 安装](https://tiptap.dev/docs/ai/basic/install) · [自定义 LLM](https://tiptap.dev/docs/ai/basic/custom-llms) |
| AI Toolkit | 付费附加项 | 用于更深的 AI 编辑和代理集成。模型、API 和鉴权取决于具体方案，调用 Toolkit API 时按官方说明签发 token。[Toolkit 产品页](https://tiptap.dev/product/ai-toolkit) · [Toolkit 安装](https://tiptap.dev/docs/ai/ai-toolkit/install) |
| DOCX 导入、PDF 预览和导出、其他 Conversion API | Conversion 为 Start，整套 DOCX Editor 模板为 Team | 服务端为相应转换操作签发 token，或从业务后端调用 REST API。导入 Word 图片可按需配置图片上传回调。DOCX 的 `@tiptap-pro/extension-export-docx` 编辑器扩展是纯客户端导出，安装仍需 Pro 资格，运行无需转换 token。[转换总览](https://tiptap.dev/docs/conversion/getting-started/overview) · [授权与安装](https://tiptap.dev/docs/conversion/getting-started/install) |
| 页面布局、页眉页脚和分页 | Pages 为 Team | Pages 在编辑器中处理布局。多人同步和印刷级导出分别接 Collaboration 和 Conversion。[Pages](https://tiptap.dev/docs/pages/getting-started/overview) |

生产环境由业务服务验证会话和文档访问权限，再签发短期、最小权限 JWT。Tiptap 签名私钥、模型 API key 和私有 npm token 都留在服务端或 CI 的密钥配置中。给到浏览器的是本次操作授权所需的短期 token 和公开环境标识。[Tiptap 认证与权限](https://tiptap.dev/docs/authentication)

## 按组件推进的顺序

1. 先用 `Tiptap.Content` 和 StarterKit 跑通输入、回填与只读，再加官方 `toolbar`、`mark-button`、`heading-dropdown-menu` 和 `undo-redo-button`。
2. 逐项加入列表、引用、代码块、链接、高亮、对齐、查找替换。每次安装后核对该组件所需的扩展和样式。
3. 加入 Image 节点和上传按钮。先用已有图片 URL 验证编辑体验，再接业务存储。
4. 需要表格工具栏、目录、斜杠菜单、提及或 Emoji 现成界面时，按上表核对 Start 资格，再逐项组合。进入评论、多人协作、AI 或文件转换后，按功能接对应服务。
