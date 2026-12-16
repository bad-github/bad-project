# Tiptap 组件与编辑器工具栏

## 一、Tiptap 和官方组件

Tiptap 3 是构建富文本编辑器的工具包。ProseMirror 提供文档模型和编辑行为，Tiptap 扩展定义可以编辑的内容与命令，React 组件负责把编辑区和操作界面渲染出来。官方 UI 索引中的组件可以逐项安装，也可以通过模板获取已经组合好的界面。组件与套餐核对日期为 2026 年 12 月 14 日。[Tiptap 文档](https://tiptap.dev/docs) · [官方组件总览](https://tiptap.dev/docs/ui-components/components/overview)

### 编辑器核心、扩展与界面

- **编辑器核心与 React 接入**。创建编辑器实例，维护选区和文档状态，提供编辑区。例如 `@tiptap/react`、`@tiptap/pm`、`Tiptap.Content`。
- **扩展**。定义文档结构、格式与编辑命令。例如 StarterKit 提供常用的段落、标题、列表和文字标记；表格、提及等可另行注册。
- **官方编辑器控件**。根据编辑状态执行命令，例如粗体按钮、列表菜单和查找替换面板。
- **节点组件**。为正文中的对象提供样式、渲染或专属交互，例如图片上传节点、表格选区和正文目录。
- **基础与工具组件**。提供可复用的界面容器、交互和定位能力，例如工具栏、弹层和建议菜单。
- **模板**。将编辑区、扩展和 UI 组合为现成的编辑体验。例如 Simple Editor、Notion Editor、DOCX Editor。

同一项功能可能有两种授权。例如底层 Table 和 TableOfContents 扩展开源，现成的表格操作界面和目录侧栏组件属于 Start。注册扩展后，相关按钮才有编辑命令可调用。[React 接入](https://tiptap.dev/docs/editor/getting-started/install/react) · [扩展索引](https://tiptap.dev/docs/editor/extensions/overview) · [UI 接入指南](https://tiptap.dev/docs/ui-components/getting-started/overview)

### 许可、套餐与试用

- **开源**。官方标注 Open source。开源 UI 源码采用 MIT 许可，可用于生产。编辑器开源扩展也可独立使用。
- **Start**。付费组件或模板，需要 Start 或更高套餐用于生产。
- **Team**。付费组件或模板，需要 Team 或更高套餐用于生产。
- **30 天试用**。官方允许免费体验所选套餐包含的付费 UI、扩展和云服务，无需信用卡。用于开发、测试和预发布，正式上线需满足对应套餐与许可条件。

价格、用量和许可证席位以官网为准。**组件套餐决定使用资格，运行依赖决定是否要接服务。** 例如 Start 的字体选择器可纯前端运行，开源图片上传组件却需要业务提供持久化上传能力。公开 npm 扩展、付费 UI 源码和私有 npm 扩展分别查各自的文档。[试用说明](https://tiptap.dev/docs/resources/tiptap-trial) · [套餐和用量](https://tiptap.dev/pricing) · [Pro npm 扩展](https://tiptap.dev/docs/guides/pro-extensions)

### 官方模板

模板包含可直接使用的编辑器界面、扩展配置和样式。

- `simple-editor`（开源）。基础编辑器、工具栏、格式、列表、链接和图片上传。编辑可本地运行，真实图片上传需接存储。 [官方用法](https://tiptap.dev/docs/ui-components/templates/simple-editor)
- `notion-like-editor`（Start）。块编辑、拖拽、斜杠菜单、Emoji、协作和 AI 写作。完整模板需接 Collaboration 和 AI 凭据，持久化图片需上传接口。 [官方用法](https://tiptap.dev/docs/ui-components/templates/notion-like-editor)
- `docx`（Team）。分页、页眉页脚、Word 导入导出、PDF 预览和协作。需配置 Collaboration 房间和 Conversion 凭据。DOCX 导入的嵌入图片可接上传回调。 [官方用法](https://tiptap.dev/docs/ui-components/templates/docx-editor)

官网产品页还列出开发中的 Comments 模板。已发布的评论接入可以使用 `comment-button` 和 Comments 扩展。[UI 产品页](https://tiptap.dev/product/ui-components) · [Comments 安装](https://tiptap.dev/docs/comments/getting-started/install)

### 编辑器控件

每个组件名称都可作为 `pnpm dlx @tiptap/cli@latest add` 的参数。组件条目列出套餐、用途和主要依赖，完整扩展及 props 以组件页面为准。[官方组件索引](https://tiptap.dev/docs/ui-components/components/overview)

#### 样式与结构

- `heading-button`（开源）。用 `level` 指定标题级别，搭配 Heading。 [官方用法](https://tiptap.dev/docs/ui-components/components/heading-button)
- `heading-dropdown-menu`（开源）。在下拉菜单选标题级别，搭配 Heading。 [官方用法](https://tiptap.dev/docs/ui-components/components/heading-dropdown-menu)
- `text-button`（Start）。将当前块转换为普通段落。 [官方用法](https://tiptap.dev/docs/ui-components/components/text-button)
- `blockquote-button`（开源）。切换引用块，搭配 Blockquote。 [官方用法](https://tiptap.dev/docs/ui-components/components/blockquote-button)
- `code-block-button`（开源）。切换代码块，搭配 CodeBlock 或兼容的 Lowlight 实现。 [官方用法](https://tiptap.dev/docs/ui-components/components/code-block-button)
- `turn-into-dropdown`（Start）。将当前块转换成启用了对应扩展的块类型。 [官方用法](https://tiptap.dev/docs/ui-components/components/turn-into-dropdown)

#### 文字与颜色

- `mark-button`（开源）。切换粗体、斜体、行内代码等 mark。启用对应扩展。 [官方用法](https://tiptap.dev/docs/ui-components/components/mark-button)
- `color-highlight-button`（开源）。应用预设高亮色。多色时启用 Highlight 的 `multicolor`。 [官方用法](https://tiptap.dev/docs/ui-components/components/color-highlight-button)
- `color-highlight-popover`（开源）。弹层里选择或移除高亮色，搭配 Highlight。 [官方用法](https://tiptap.dev/docs/ui-components/components/color-highlight-popover)
- `color-text-button`（Start）。快捷设置文字颜色，搭配 TextStyle 和 Color。 [官方用法](https://tiptap.dev/docs/ui-components/components/color-text-button)
- `color-text-popover`（Start）。颜色弹层，支持文字颜色、高亮和最近使用的颜色。 [官方用法](https://tiptap.dev/docs/ui-components/components/color-text-popover)
- `color-menu`（Start）。同一菜单操作文字色、高亮色和块背景色。块背景需 NodeBackground。
- `font-family-dropdown-menu`（开源）。从下拉菜单选择字体，搭配 FontFamily。
- `font-family-combobox`（Start）。可搜索的字体列表，支持分组与预览，搭配 FontFamily。 [官方用法](https://tiptap.dev/docs/ui-components/components/font-family-combobox)
- `font-size-dropdown-menu`（开源）。设置或清除字号，搭配 FontSize。
- `reset-all-formatting-button`（Start）。清除选区的格式标记。 [官方用法](https://tiptap.dev/docs/ui-components/components/reset-all-formatting-button)

#### 段落与列表

- `list-button`（开源）。按列表类型切换无序、有序或任务列表。任务列表需启用 TaskList 和 TaskItem。 [官方用法](https://tiptap.dev/docs/ui-components/components/list-button)
- `list-dropdown-menu`（开源）。在菜单中选已启用的列表类型。 [官方用法](https://tiptap.dev/docs/ui-components/components/list-dropdown-menu)
- `text-align-button`（开源）。应用指定的文字对齐方式，搭配 TextAlign。 [官方用法](https://tiptap.dev/docs/ui-components/components/text-align-button)
- `text-align-dropdown-menu`（开源）。在菜单中选择左、中、右或两端对齐，搭配 TextAlign。
- `indent-button`（Start）。增减当前块的缩进，从 `indent-extension` 注册 Indent。
- `line-spacing-dropdown-menu`（Start）。设置行高和段前段后间距，注册私有 npm 包的 ConvertKit 扩展。单独调节间距时由编辑器处理。
- `numbering-format-dropdown-menu`（Start）。管理有序列表编号样式，注册 OrderedListNumbering。 [官方用法](https://tiptap.dev/docs/ui-components/components/numbering-format-dropdown-menu)

#### 搜索、复制与块操作

- `undo-redo-button`（开源）。撤销或重做。协作时由协作扩展管理历史，按协作指南配置。 [官方用法](https://tiptap.dev/docs/ui-components/components/undo-redo-button)
- `search-and-replace`（开源）。文档内查找、定位、替换，支持匹配选项和正则。注册 `@tiptap/extension-find-and-replace`。 [官方用法](https://tiptap.dev/docs/ui-components/components/search-and-replace)
- `copy-to-clipboard-button`（Start）。把编辑器内容复制到剪贴板。 [官方用法](https://tiptap.dev/docs/ui-components/components/copy-to-clipboard-button)
- `copy-anchor-link-button`（Start）。复制当前块的定位链接，配合稳定节点 ID。 [官方用法](https://tiptap.dev/docs/ui-components/components/copy-anchor-link-button)
- `drag-context-menu`（Start）。拖拽手柄和块操作菜单，可搭配转换、颜色、复制及删除。 [官方用法](https://tiptap.dev/docs/ui-components/components/drag-context-menu)
- `move-node-button`（Start）。上下移动块。 [官方用法](https://tiptap.dev/docs/ui-components/components/move-node-button)
- `duplicate-button`（Start）。复制当前块。 [官方用法](https://tiptap.dev/docs/ui-components/components/duplicate-button)
- `delete-node-button`（Start）。删除当前或指定的节点。 [官方用法](https://tiptap.dev/docs/ui-components/components/delete-node-button)

#### 链接与视图

- `link-popover`（开源）。编辑、打开或移除链接，搭配 Link。 [官方用法](https://tiptap.dev/docs/ui-components/components/link-popover)
- `zoom-dropdown-menu`（开源）。缩放选项与适应页面动作，宿主传入缩放状态和回调。 [官方用法](https://tiptap.dev/docs/ui-components/components/zoom-dropdown-menu)

没有单独链接的控件可在 [附加编辑器控件](https://tiptap.dev/docs/ui-components/components/overview#additional-editor-controls) 查安装名和套餐。

#### 插入、建议菜单、评论与 AI

- `image-upload-button`（开源）。触发 ImageUploadNode。真实上传由业务提供。 [官方用法](https://tiptap.dev/docs/ui-components/components/image-upload-button)
- `image-align-button`（Start）。调整选中图片的对齐，搭配支持对齐属性的图片节点。 [官方用法](https://tiptap.dev/docs/ui-components/components/image-align-button)
- `image-caption-button`（Start）。显示或隐藏选中图片的说明字段，搭配支持 caption 的图片节点。
- `image-download-button`（Start）。下载选中图片，图片地址须允许浏览器访问。
- `mathematics-button`（Start）。插入数学公式或定界符，搭配开源 Mathematics 和 KaTeX。
- `emoji-dropdown-menu`（Start）。输入 `:` 后按名称提示 Emoji，搭配 Emoji 扩展。 [官方用法](https://tiptap.dev/docs/ui-components/components/emoji-dropdown-menu)
- `emoji-menu`（Start）。独立 Emoji 选择器，支持搜索。 [官方用法](https://tiptap.dev/docs/ui-components/components/emoji-menu)
- `emoji-trigger-button`（Start）。在编辑区输入 Emoji 触发字符，搭配同一字符的建议菜单。 [官方用法](https://tiptap.dev/docs/ui-components/components/emoji-trigger-button)
- `mention-dropdown-menu`（Start）。`@` 提及菜单，搭配 Mention 扩展；静态候选可纯前端，真实用户搜索可接业务 API。 [官方用法](https://tiptap.dev/docs/ui-components/components/mention-dropdown-menu)
- `mention-trigger-button`（Start）。插入提及触发字符，搭配相应建议菜单。 [官方用法](https://tiptap.dev/docs/ui-components/components/mention-trigger-button)
- `slash-dropdown-menu`（Start）。通过 `/` 搜索并执行本地插入或格式命令。 [官方用法](https://tiptap.dev/docs/ui-components/components/slash-dropdown-menu)
- `slash-command-trigger-button`（Start）。插入斜杠触发字符，搭配斜杠菜单。 [官方用法](https://tiptap.dev/docs/ui-components/components/slash-command-trigger-button)
- `comment-button`（Start）。为选区打开评论输入。正式评论需要 Comments 扩展、协作 provider 和受管文档。
- `ai-ask-button`（Start）。从当前选区触发 AI 写作，搭配 AI Menu 与 Basic AI Generation。 [官方用法](https://tiptap.dev/docs/ui-components/components/ai-ask-button)
- `ai-menu`（Start）。提示词、生成和改写的交互界面，需 AI 扩展及可用 AI 服务。 [官方用法](https://tiptap.dev/docs/ui-components/components/ai-menu)
- `improve-dropdown`（Start）。翻译、语法修正、语气调整等预设动作，需 AI 扩展及可用 AI 服务。 [官方用法](https://tiptap.dev/docs/ui-components/components/improve-dropdown)

没有单独链接的控件可在 [附加编辑器控件](https://tiptap.dev/docs/ui-components/components/overview#additional-editor-controls) 查安装名和套餐。

### 工具组件

- `floating-element`（Start）。将自定义浮层定位到编辑选区或指定锚点。 [官方用法](https://tiptap.dev/docs/ui-components/utils-components/floating-element)
- `suggestion-menu`（Start）。提供触发字符、查询、键盘导航和候选执行，可用于命令或提及。候选来源由宿主提供。 [官方用法](https://tiptap.dev/docs/ui-components/utils-components/suggestion-menu)

### 节点组件

有的安装项为现有节点补充 SCSS，有的提供 NodeView、节点扩展和操作控件。样式型安装项要确保对应编辑器扩展已启用，并导入组件样式。[节点组件索引](https://tiptap.dev/docs/ui-components/components/overview#node-components) · [开源与付费扩展索引](https://tiptap.dev/docs/editor/extensions/overview)

- `paragraph-node`（开源）。段落样式，搭配 Paragraph。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/paragraph-node)
- `heading-node`（开源）。各级标题的样式，搭配 Heading。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/heading-node)
- `blockquote-node`（开源）。引用块样式，搭配 Blockquote。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/blockquote-node)
- `code-block-node`（开源）。代码块样式，搭配 CodeBlock 或 CodeBlockLowlight。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/code-block-node)
- `horizontal-rule-node`（开源）。分割线样式，搭配 HorizontalRule。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/horizontal-rule-node)
- `list-node`（开源）。有序、无序及任务列表样式，按需启用相应列表扩展。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/list-node)
- `mathematics-node`（开源）。数学公式样式，配合 Mathematics 扩展和 KaTeX。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/mathematics-node)
- `image-node`（开源）。渲染现有图片 URL，搭配 Image。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/image-node)
- `image-node-pro`（Start）。增强图片节点与浮动工具栏，包括说明、缩放、对齐和替换；替换依赖 ImageUploadNode，真实上传需业务接入。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/image-node-pro)
- `image-upload-node`（开源）。拖放、选择文件、进度及取消；向 `upload(file, onProgress, abortSignal)` 提供业务实现，返回可持久访问的图片 URL。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/image-upload-node)
- `table-node`（Start）。表格插入器、行列手柄、菜单、选区与表格操作。由浏览器执行，底层 Table 扩展开源。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/table-node)
- `toc-node`（Start）。正文目录节点、侧栏导航和标题开关。注册开源 TableOfContents，使用 TocProvider 同步标题。 [官方用法](https://tiptap.dev/docs/ui-components/node-components/table-of-contents-node)

- `table-node` 包含 `TableTriggerButton`、`TableHandle`、`TableSelectionOverlay`、`TableCellHandleMenu` 和 `TableExtendRowColumnButtons`。在同一个编辑器 Context 内组合这些控件，按需加入对应的行列增删、移动、复制、排序和单元格操作按钮。[表格组件示例](https://tiptap.dev/docs/ui-components/node-components/table-node)
- `toc-node` 可组合 `TocNode`、`TocSidebar` 和 `TocShowTitleButton`。目录节点与侧栏共用 `TocProvider`，由 TableOfContents 的 `onUpdate` 更新状态。[目录组件示例](https://tiptap.dev/docs/ui-components/node-components/table-of-contents-node)
- `image-node-pro` 的 `ImageNodeFloating` 可组合删除、下载、对齐、说明与替换按钮。为图片编辑功能注册其增强 `Image` 扩展。[图片浮动工具栏](https://tiptap.dev/docs/ui-components/node-components/image-node-pro)

### 基础组件

基础组件用于组合编辑器界面，可以独立复用。列表中的每个组件都可用 CLI 单独安装，运行无需 Tiptap Cloud 或业务后端。[基础组件](https://tiptap.dev/docs/ui-components/components/overview#primitives) · [附加基础组件](https://tiptap.dev/docs/ui-components/components/overview#additional-primitives)

- **按钮、按钮组、工具栏**。`button`、`button-group`、`toolbar`（开源）。
- **提示、弹层、下拉菜单**。`tooltip`、`popover`、`dropdown-menu`（开源）。
- **表单元素**。`input`、`input-group`、`label`、`textarea`、`textarea-autosize`、`checkbox`、`select`、`switch`（开源）。
- **布局、标记和反馈**。`badge`、`card`、`separator`、`spacer`、`empty`、`sonner`（开源）。
- **消息界面**。`bubble`、`message`、`message-scroller`（开源）。
- **头像、可搜索选择、菜单和可折叠侧栏**。`avatar`、`combobox`、`menu`、`sidebar`（Start）。

### 何时需要后端

#### 内容保存与业务数据

- **基础编辑和内容读写**（开源）。本地使用 `getJSON()`、`getHTML()` 与 `setContent()`。刷新后继续编辑可由宿主保存到浏览器存储。跨设备或多人访问时接业务文档 API 和数据库。[内容读写指南](https://tiptap.dev/docs/guides/output-json-html)
- **图片上传**（开源上传组件可用于生产）。浏览器选择文件和显示进度。业务通过上传 API 或对象存储签名上传保存文件，再返回 URL。已有可访问图片 URL 时可直接用 Image。官方示例的上传回调只返回占位地址。[Image Upload Node](https://tiptap.dev/docs/ui-components/node-components/image-upload-node)
- **提及与 Emoji**（现成菜单 Start，底层扩展开源）。静态候选留在前端。跨用户搜索、权限过滤或提及通知按需接业务接口。Emoji 本身使用本地候选即可。[Mention 扩展](https://tiptap.dev/docs/editor/extensions/nodes/mention) · [Emoji 扩展](https://tiptap.dev/docs/editor/extensions/nodes/emoji)

#### 协作与审阅

- **自托管多人协作**（开源 Collaboration、Yjs 与 Hocuspocus）。部署 WebSocket 服务，接入用户鉴权、文档权限和持久化。前端以相同文档 ID 连接 HocuspocusProvider。[Hocuspocus Provider](https://tiptap.dev/docs/hocuspocus/provider/configuration) · [Collaboration 指南](https://tiptap.dev/docs/collaboration/getting-started/overview)
- **Tiptap 托管协作与在线光标**（Start）。在 Tiptap 环境中配置 Document Server，前端连接 TiptapCollabProvider，业务服务签发限定文档权限的 JWT。托管文档计入套餐用量。[安装协作](https://tiptap.dev/docs/collaboration/getting-started/install) · [协作鉴权](https://tiptap.dev/docs/collaboration/getting-started/authenticate)
- **评论与版本历史**（Comments 和 Snapshots 为 Start，Snapshot Compare 为 Team）。依赖受管文档及协作 provider，按角色分配读、写或评论权限。调用 Comments REST API 等高级接口时还需核对 Team 资格。[官方定价](https://tiptap.dev/pricing) · [扩展索引](https://tiptap.dev/docs/editor/extensions/overview) · [版本对比](https://tiptap.dev/docs/editor/extensions/functionality/snapshot-compare)

#### AI、文件转换与页面布局

- **翻译、润色、续写**（Basic AI Generation 为 Start）。使用 Tiptap AI 时，在控制台配置模型服务，后端签发 AI JWT。自选模型可用业务后端对接 LLM，并配置扩展的 resolver。自接模型仍要满足官方 Pro 扩展的订阅条件。[Basic AI 安装](https://tiptap.dev/docs/ai/basic/install) · [自定义 LLM](https://tiptap.dev/docs/ai/basic/custom-llms)
- **AI Toolkit**（付费附加项）。用于更深的 AI 编辑和代理集成。模型、API 和鉴权取决于具体方案，调用 Toolkit API 时按官方说明签发 token。[Toolkit 产品页](https://tiptap.dev/product/ai-toolkit) · [Toolkit 安装](https://tiptap.dev/docs/ai/ai-toolkit/install)
- **DOCX 导入、PDF 预览和导出、其他 Conversion API**（Conversion 为 Start，整套 DOCX Editor 模板为 Team）。服务端为相应转换操作签发 token，或从业务后端调用 REST API。导入 Word 图片可按需配置图片上传回调。DOCX 的 `@tiptap-pro/extension-export-docx` 编辑器扩展是纯客户端导出，安装仍需 Pro 资格，运行无需转换 token。[转换总览](https://tiptap.dev/docs/conversion/getting-started/overview) · [授权与安装](https://tiptap.dev/docs/conversion/getting-started/install)
- **页面布局、页眉页脚和分页**（Pages 为 Team）。Pages 在编辑器中处理布局。多人同步和印刷级导出分别接 Collaboration 和 Conversion。[Pages](https://tiptap.dev/docs/pages/getting-started/overview)

生产环境由业务服务验证会话和文档访问权限，再签发短期、最小权限 JWT。Tiptap 签名私钥、模型 API key 和私有 npm token 都留在服务端或 CI 的密钥配置中。给到浏览器的是本次操作授权所需的短期 token 和公开环境标识。[Tiptap 认证与权限](https://tiptap.dev/docs/authentication)

## 二、文档编辑器的工具栏如何分类

### 分类依据

工具栏可以从两个维度理解。Microsoft Word 的功能区体现了**按用户任务分组**，例如常用编辑和格式、插入、布局、引用、审阅与视图。CKEditor 的文档体现了**按操作出现的位置分组**，包含主工具栏、块工具栏和对象专属的上下文工具栏。W3C 的 WAI-ARIA 工具栏模式提供无障碍语义和键盘操作指南。以下分类综合这些资料，适用于带主工具栏的富文本编辑器。[Microsoft Word 功能区](https://support.microsoft.com/en-us/accessibility/word/keyboard-shortcuts-in-word) · [CKEditor 工具栏](https://ckeditor.com/docs/ckeditor5/latest/getting-started/setup/toolbar.html) · [W3C 工具栏模式](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)

### 按用户任务分组

#### 编辑

修改或查找已有内容。常见操作包括撤销、重做、剪切、复制、粘贴、查找与替换。

#### 样式与结构

设定一段内容在文档中的用途或层级。常见操作包括正文、各级标题、引用块、代码块。

#### 文字格式

修改选中文字或后续输入的外观。常见操作包括字体、字号、粗体、斜体、下划线、删除线、行内代码、上下标、文字颜色、高亮、清除文字格式。

#### 段落与列表

调整段落排列及列表组织方式。常见操作包括对齐、缩进、行距、段间距、项目符号、编号、任务列表。

#### 插入

添加新的内容或对象。常见操作包括链接、图片、表格、分隔线、公式、符号。

#### 文档布局与引用

控制页面结构或建立文档内部引用。常见操作包括页边距、页面方向、分页、页眉页脚、目录、脚注。

#### 审阅

围绕内容给反馈、检查更改。常见操作包括评论、拼写检查、修订、版本对比。

#### 视图与导航

改变阅读和定位方式。常见操作包括缩放、阅读模式、文档大纲、定位到标题。

同一个名词要看作用范围。整段居中属于「段落与列表」，图片居中属于图片操作。插入正文目录属于「文档布局与引用」，通过侧栏大纲跳转属于「视图与导航」。行内代码改变部分文字的格式，代码块改变整段内容的结构。[Word 功能区](https://support.microsoft.com/en-us/accessibility/word/keyboard-shortcuts-in-word) · [Google 文档段落与文字格式](https://support.google.com/docs/answer/1663349)

### 按命令出现的位置分组

#### 主工具栏

高频且随时需要找到的命令，例如撤销、标题样式、常用文字格式、列表、插入。

#### 选区浮动工具栏

选中文字后立即可用的少量命令，例如粗体、斜体、链接、评论。

#### 块菜单

作用于当前段落、列表项或其他内容块的命令，例如移动、复制整块、转换类型、删除、复制块链接。

#### 对象上下文工具栏

选中某种对象后才适用的命令，例如图片的对齐和说明，表格的行列增删和单元格合并。

#### 菜单、面板或侧栏

选择项较多、需要持续展示结果或与阅读有关的功能，例如插入菜单、查找替换面板、目录导航、评论线程。

一项功能可以有全局入口和局部编辑入口。例如主工具栏负责插入表格，表格工具栏负责编辑行列；主栏可放查找按钮，文本输入、结果导航与替换留在搜索面板。键盘操作应允许从工具栏进入和离开，并在组内用方向键移动焦点。[CKEditor 上下文工具栏](https://ckeditor.com/docs/ckeditor5/latest/getting-started/setup/toolbar.html) · [W3C 工具栏键盘交互](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/#keyboard_interaction)

## 三、Tiptap 组件如何放进工具栏

### 主工具栏、展开菜单与右侧入口

本节覆盖官方 UI 索引中的 **49 个编辑器控件、2 个工具组件、12 个节点组件和 27 个基础组件**，包括附加条目。授权与所需扩展见[组件清单](#编辑器控件)。[Tiptap 官方组件总览](https://tiptap.dev/docs/ui-components/components/overview)

主栏从左到右是 **编辑｜样式与结构｜文字格式｜段落与列表｜插入**，右侧提供缩放和导航。常驻入口可使用单个按钮或菜单触发器。完整输入表单、较长选项和低频命令由该入口打开。官方开源 `toolbar` 提供 `Toolbar`、`ToolbarGroup` 和 `ToolbarSeparator`，可组织各组并管理键盘焦点。[Tiptap Toolbar](https://tiptap.dev/docs/ui-components/primitives/toolbar)

#### 编辑

- **常驻入口**。`undo-redo-button` 的 `<UndoRedoButton action="undo" />` 与 `<UndoRedoButton action="redo" />`；`search-and-replace` 的 `<SearchAndReplaceButton />`。
- **展开或配套控件**。同一安装项的 `<SearchAndReplace />` 放独立面板；`copy-to-clipboard-button` 放编辑菜单，宽屏可直接显示。

#### 样式与结构

- **常驻入口**。`heading-dropdown-menu` 的 `<HeadingDropdownMenu levels={[1, 2, 3]} />`。
- **展开或配套控件**。`heading-button` 可作为某级标题的快捷按钮；`text-button` 返回正文；`blockquote-button`、`code-block-button` 切换为引用和代码块；`turn-into-dropdown` 也可放块菜单，提供统一的块转换入口。

#### 文字格式

- **常驻入口**。`mark-button` 的多个实例显示粗体、斜体、下划线等；`font-family-dropdown-menu`、`font-size-dropdown-menu`、`color-highlight-popover` 提供常用入口。
- **字体搜索**。展开时使用 `font-family-combobox`。
- **颜色选择**。`color-highlight-button`、`color-text-button` 提供常用色快捷操作。`color-text-popover` 提供完整的文字颜色选择，`color-menu` 集中文字色、高亮和块背景色。
- **更多文字格式**。`reset-all-formatting-button` 清除格式。行内代码、删除线和上下标可以通过 `mark-button` 放进更多格式菜单。

#### 段落与列表

- **常驻入口**。`text-align-dropdown-menu`、`list-dropdown-menu`，例如 `<ListDropdownMenu types={['bulletList', 'orderedList']} />`。
- **快捷按钮**。`text-align-button`、`list-button` 提供常用对齐和列表操作。
- **展开设置**。`indent-button`、`line-spacing-dropdown-menu` 放段落设置，`numbering-format-dropdown-menu` 放有序列表设置。
- **所需扩展**。对齐需 TextAlign，任务列表需 TaskList 和 TaskItem。

#### 插入

- **常驻入口**。`link-popover` 的 `<LinkPopover />`、`image-upload-button` 的 `<ImageUploadButton />`、`table-node` 的 `<TableTriggerButton />`。
- **展开菜单**。放 `mathematics-button`、`emoji-menu`、`emoji-trigger-button`、`mention-trigger-button`、`slash-command-trigger-button`。分隔线可用基础 `button` 调用 StarterKit 命令，配合 `horizontal-rule-node` 渲染。
- **所需扩展**。图片上传需 ImageUploadNode，表格入口需配套 TableKit。

#### 文档布局与引用

- **常驻入口**。使用目录的场景可在插入菜单设正文目录入口，组合 `button` 和 `toc-node`。
- **展开或配套控件**。分页、页眉页脚等由 Pages 和对应文档布局菜单提供。

#### 审阅与写作

- **常驻入口**。`comment-button` 可作为常驻评论入口；启用 AI 时可显示 `ai-ask-button`。
- **展开或配套控件**。`improve-dropdown` 展开常用写作动作，`ai-menu` 承载输入和结果处理，评论线程放侧栏。

#### 视图与导航

- **常驻入口**。`zoom-dropdown-menu` 可常驻右侧。
- **展开或配套控件**。`toc-node` 的 `<TocSidebar />` 放在目录侧栏，侧栏开关可放在右侧视图组。

可让同一能力有不同的入口形态。例如主栏常驻 `color-highlight-popover`，选区浮层用 `color-highlight-button` 应用常用色；`list-dropdown-menu` 提供完整列表选项，`list-button` 可放在宽屏快捷区。这样逐个接入两种官方控件时，主栏仍保留清晰的操作层级。[查找替换组件](https://tiptap.dev/docs/ui-components/components/search-and-replace) · [官方组件总览](https://tiptap.dev/docs/ui-components/components/overview)

### 示例：用官方组件组成五组主工具栏

下面的 JSX 展示如何用官方 `Toolbar` 组织前五个主栏分组。控件需要放在同一个编辑器 Context 内，并注册相应扩展。当前项目由 `editorFeatures` 自动组织内置工具栏。[Toolbar](https://tiptap.dev/docs/ui-components/primitives/toolbar) · [StarterKit](https://tiptap.dev/docs/editor/extensions/functionality/starterkit) · [React Context](https://tiptap.dev/docs/guides/react-composable-api)

```tsx
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from '@workspace/tiptap-editor/components/tiptap-ui-primitive/toolbar'
import { UndoRedoButton } from '@workspace/tiptap-editor/components/tiptap-ui/undo-redo-button'
import { HeadingDropdownMenu } from '@workspace/tiptap-editor/components/tiptap-ui/heading-dropdown-menu'
import { BlockquoteButton } from '@workspace/tiptap-editor/components/tiptap-ui/blockquote-button'
import { MarkButton } from '@workspace/tiptap-editor/components/tiptap-ui/mark-button'
import { ListDropdownMenu } from '@workspace/tiptap-editor/components/tiptap-ui/list-dropdown-menu'
import { LinkPopover } from '@workspace/tiptap-editor/components/tiptap-ui/link-popover'

export function EditorToolbar() {
  return (
    <Toolbar variant="fixed">
      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3]} />
        <BlockquoteButton />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <ListDropdownMenu types={['bulletList', 'orderedList']} />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <LinkPopover />
      </ToolbarGroup>
    </Toolbar>
  )
}
```

### 上下文工具栏、文档节点和基础组件

#### 文字选区工具栏

用 `BubbleMenu` 或 `floating-element` 定位。可复用 `mark-button`、`color-highlight-button`、`link-popover`，按功能加入 `comment-button`、`ai-ask-button` 或 `improve-dropdown`。

#### 块操作菜单

`drag-context-menu` 提供块操作入口，组合 `turn-into-dropdown`、`move-node-button`、`duplicate-button`、`delete-node-button`、`copy-anchor-link-button`。复制锚点处理块链接，复制文档选区仍在编辑组。

#### 图片上下文工具栏

`image-node-pro` 提供 `<ImageNodeFloating />`。可配 `image-align-button`、`image-caption-button`、`image-download-button`、`image-upload-button` 用于替换及 `delete-node-button`。正文渲染用 `image-node` 或 `image-node-pro`，上传流程由 `image-upload-node` 处理。

#### 表格上下文工具栏

`table-node` 的 `<TableHandle />`、`<TableCellHandleMenu />`、`<TableSelectionOverlay />` 和 `<TableExtendRowColumnButtons />` 随表格交互出现；插入按钮在主栏。

#### 正文输入建议

`emoji-dropdown-menu` 响应 `:`、`mention-dropdown-menu` 响应 `@`、`slash-dropdown-menu` 响应 `/`；`suggestion-menu` 提供可复用的触发和候选交互。工具栏触发按钮与正文菜单用同一个触发字符。

#### 正文内容

`paragraph-node`、`heading-node`、`blockquote-node`、`code-block-node`、`list-node`、`horizontal-rule-node`、`mathematics-node` 负责相应内容的样式或渲染；`toc-node` 可同时提供正文目录与导航侧栏。

#### 主栏与浮动栏的基础控件

`toolbar` 组织分组及焦点；`button`、`button-group`、`separator`、`spacer`、`tooltip` 构成处理按钮和布局的基础。需要状态标记或用户身份时用 `badge`、`avatar`。

#### 菜单、弹层及表单

`dropdown-menu`、`menu`、`popover` 组织选项；`combobox`、`select` 提供选择输入；`label`、`input`、`input-group`、`textarea`、`textarea-autosize`、`checkbox`、`switch` 用于搜索、链接、设置、评论输入等场景。

#### 侧栏、面板与反馈

`sidebar` 承载导航、评论或助手；`card`、`empty`、`sonner` 分别用于内容容器、空态和反馈；`bubble`、`message`、`message-scroller` 可组合成会话面板。

旧编辑器可按这个映射整理。图片上传归插入，图片对齐归图片工具栏，移动、删除和复制块锚点归块菜单。旧版 `!` 与官方 `/` 都可作为命令入口；入口里的命令沿用主栏分组名称。[旧编辑器工具栏](../packages/editor/src/page/tool-bar/index.tsx) · [旧版命令菜单](../packages/editor/src/page/components/custom/suggestion/menu-items.ts) · [Tiptap 菜单与手柄](https://tiptap.dev/docs/editor/extensions/menus)

### 在本项目中逐组接入

`packages/tiptap-editor` 已安装 `@tiptap/react`、`@tiptap/pm` 和 `@tiptap/starter-kit`。工具栏与编辑区共享同一个编辑器实例。第一步先接「样式与结构」组的标题按钮，分别提供 H1、H2、H3；下一步再接 `HeadingDropdownMenu`。插入图片或表格时，连同对应的上下文操作一起接入。每组按上面的分类核对主入口、展开菜单、上下文控件和配套节点。[项目编辑器组件](../packages/tiptap-editor/src/components/tiptap-editor/index.tsx) · [样式与结构组](../packages/tiptap-editor/src/toolbar/style-and-structure-group/index.tsx)

```bash
cd packages/tiptap-editor
pnpm dlx @tiptap/cli@latest view heading-button
pnpm dlx @tiptap/cli@latest add heading-button --dry-run
pnpm dlx @tiptap/cli@latest add heading-button
```

以上命令用于接入单独的标题按钮。后续可执行 `pnpm dlx @tiptap/cli@latest add heading-dropdown-menu` 引入同组的标题下拉菜单。

#### 控制功能开关

所有登记的功能默认启用。传 `features={{ headingButton: false }}` 关闭标题按钮，同时移除没有其他控件的分组和该功能的演示内容。StarterKit 的 Heading 由需要它的功能声明注册。后续标题按钮和标题下拉可以各有开关，并共用一份 Heading 扩展。

```tsx
<TiptapEditor contentFormat="html" features={{ headingButton: false }} />
```

`features` 在编辑器实例初始化时读取。切换文档或功能配置时，可用新的 React `key` 创建实例。若初始文档包含当前配置不支持的节点，例如关闭标题功能后传入标题，编辑器会提示重新启用所需功能。HTML 的格式检查范围遵循 Tiptap 的 schema 校验规则。[Tiptap 内容校验](https://tiptap.dev/docs/guides/invalid-schema)

每个工具栏组件在 `toolbar` 下有独立模块，统一导出 UI、扩展和示例 HTML。在 [`editor-config.ts`](../packages/tiptap-editor/src/lib/editor-config.ts) 的 `editorFeatures` 中登记这三个导出和所属分组。编辑器按同一份启用列表组装工具栏、去重扩展和拼接示例。演示页传 `showDemoContent` 加载启用项的示例 HTML，业务传入的 `value` 或 `defaultValue` 优先。[标题按钮模块](../packages/tiptap-editor/src/toolbar/toolbar-heading-buttons/index.ts)

#### 选择工具栏 UI

从各自的 `toolbar/组件名` 导入工具栏组件。`ToolbarHeadingButtons` 在内部按 `uiVariant` 加载按钮实现。`tiptap` 使用 CLI 生成的组件，也是默认值。`badnpm` 使用 [`src/custom-components/ui`](../packages/tiptap-editor/src/custom-components/ui) 的底层 UI 实现，演示页使用此版本。两版共用扩展和示例内容，运行时切换时保留编辑器实例。Badnpm 版用 `@badnpm/ui` 的按钮、徽标和提示浮层，默认使用 `lucide-react` 图标。需要补写图标时，可在 `src/custom-components/icons` 添加 TSX 组件。

```tsx
import { ToolbarHeadingButtons } from '@workspace/tiptap-editor/toolbar/toolbar-heading-buttons'

<ToolbarHeadingButtons uiVariant="badnpm" />
```

标题按钮默认从所在的编辑器 Context 获取实例。单独组装工具栏时，也可以通过 `editor` 指定已注册 Heading 扩展的实例。

#### 配置工具栏显示

工具栏右侧默认显示主题切换、UI 版本切换、设置和路由搜索按钮。可分别传入 `showThemeToggle={false}`、`showUiVariantToggle={false}` 、`showToolbarSettings={false}` 或 `showRouterSearch={false}` 隐藏。弹窗可即时切换工具栏 UI、按钮文字、快捷键和不可用控件的可见性。独立 UI 切换按钮与弹窗共用同一份配置。两版标题按钮按需加载，切换时沿用编辑器实例。链接配置 `autoOpenOnLinkActive` 随链接控件接入弹窗。

每个 `TiptapEditor` 可通过 `initialToolbarConfig` 指定初始值。演示页通过 `initialToolbarConfig={{ uiVariant: 'badnpm' }}` 指定默认 UI。UI 版本后续通过内部 Context 管理。宿主已有 Badnpm `ThemeProvider` 时，可传入 `themeProvider={false}` 让主题按钮复用宿主的主题。

#### 从外部读取和修改编辑器

给 `TiptapEditor` 传入 `useRef<TiptapEditorRef>(null)`。通过 `ref.current` 调用 `getEditor()`、`getHTML()`、`getJSON()`、`setContent(content, options)` 或 `focus()`。实例不可用时，读取方法返回 `null`，写入和聚焦方法返回 `false`。`getPackageName()` 固定返回 `@badnpm/tiptap-editor`，可用于验证 ref 是否已连接。卸载时 React 会清空 ref；此前保留的接口也会停止访问编辑器，内容读取返回 null、写入和聚焦返回 false。

#### 接入表单

表单通过 `value` 和 `onChange` 管理内容，使用 `onBlur(event)` 执行失焦校验。回调接收编辑区的原生 FocusEvent。空文档输出 null，必填规则由宿主表单定义。

`id`、`aria-label`、`aria-labelledby`、`aria-describedby`、`aria-invalid` 和 `aria-required` 都传给实际可编辑元素。ref 的 `nativeElement` 返回该 DOM，`focus()` 可聚焦字段。字段定位可使用 id 或 nativeElement。Ant Design 的自定义控件要求包括 value、onChange 和 ref 或 id，这次已提供这些接口，集成测试留待后续。[Ant Design 自定义控件约定](https://ant.design/components/form/#components-form-demo-customized-form-controls)

`disabled` 默认为 false，设为 true 时禁止用户输入、聚焦和使用文档编辑按钮。程序仍可通过 value 或 ref 回填内容；禁用切换本身不触发 onChange。主题和设置按钮继续可用。宿主框架的整体表单禁用状态需显式传给编辑器。

组件支持根容器 `className` 和 `style`。在表单内可用 `style={{ blockSize: '20rem' }}` 调整默认的全屏高度。

#### 内容读写与受控模式

[`TiptapEditorContentProps`](../packages/tiptap-editor/src/components/tiptap-editor/types.ts) 已接入组件。通过 `value` 使用受控模式，通过 `defaultValue` 指定非受控初始内容。

| contentFormat | value / defaultValue | onChange 的参数 |
| --- | --- | --- |
| `html` | HTML 字符串、null | HTML 字符串或 null |
| `json` | type 为 doc 的完整 JSON 文档、null | 完整 JSON 文档或 null |
| `text` | 纯文本字符串、null | 纯文本字符串或 null |

- 三种格式都必须显式传入 `contentFormat`。
- 传入 `value` 属性即进入受控模式，包括 `value={undefined}`。null 和 undefined 均表示清空，宿主通过 `onChange` 接收变更并回传 value。
- 非受控模式通过 `defaultValue` 指定初始值，后续修改 defaultValue 不替换正在编辑的文档。
- `value` 与 `defaultValue` 互斥，分别表达受控内容和非受控初始内容。
- 未传内容来源时默认为空文档；`showDemoContent` 为 true 时可回退到演示内容。显式传入 null、undefined 或空字符串均覆盖演示内容。
- 空文档的 `onChange` 参数统一为 null，JSON 中仅包含空段落也按空文档处理。有图片等非文本内容时仍视为有内容。
- 输入法组合输入期间暂缓受控回填，组合结束后同步宿主最新值。宿主转换内容后，聚焦编辑区的文本选区按原位置恢复；新文档变短时限制到合法位置。
- `contentFormat` 在同一次挂载期间保持不变，切换格式时使用新的 React key。纯文本中的 HTML 标签作为普通文字处理，输出保留文本和换行。
- 用户编辑和 ref 的 `setContent()` 默认触发 `onChange`，外部 value 回填不触发。受控模式下通过回调请求宿主更新，非受控模式下直接修改编辑器。ref 的 `getHTML()`、`getJSON()` 继续分别读取对应格式。`setContent()` 沿用 Tiptap 原生命令的 HTML / JSON 输入；非受控模式可用 `emitUpdate: false` 静默回填，受控模式始终请求宿主更新。

以下示例展示三种格式的数据接口。

```tsx
const htmlProps: TiptapEditorContentProps = {
  contentFormat: 'html',
  value: '<p>正文</p>',
  onChange: (html) => console.log(html),
}

const textProps: TiptapEditorContentProps = {
  contentFormat: 'text',
  defaultValue: '第一行\n第二行',
  onChange: (text) => console.log(text),
}

const jsonProps: TiptapEditorContentProps = {
  contentFormat: 'json',
  value: { type: 'doc', content: [{ type: 'paragraph' }] },
  onChange: (json) => console.log(json),
}
```

CLI 会复制 React/SCSS 源码和注册表依赖，并安装 npm 包。组件页的 Usage 和 Requirements 列出需注册的扩展、可用属性及样式。项目别名是 `@workspace/tiptap-editor/`，导入生成文件时使用该别名。检查生成的代码是否仍带官方示例默认的 `@/`，并确认变量和动画样式由全局样式入口加载。付费组件先用 `view <名称>` 确认套餐，登录与私有 npm 配置按官方指南办理。[CLI 手册](https://tiptap.dev/docs/ui-components/getting-started/cli) · [Vite 接入](https://tiptap.dev/docs/ui-components/install/vite) · [Pro 注册表](https://tiptap.dev/docs/guides/pro-extensions)

[全局样式](../packages/tiptap-editor/src/styles/global.css) 由 `main.tsx` 导入，集中加载 Badnpm 基础样式、Tiptap 变量和动画，并设置页面根样式。单一组件的目录可以用 `index.tsx` 和 `index.css` 管理组件和样式。包含多个实现文件的模块保留同名组件文件，由 `index.ts` 统一导出。CLI 生成的组件沿用其原有目录。

## 本地页面路由

Vite 的公共路径为 `/editor/`，通过 `createBrowserRouter` 创建路由，`RouterProvider` 挂载路由，basename 读取 `import.meta.env.BASE_URL`。通过地址栏或工具栏的路由搜索访问以下路径。

| 路径 | 页面 |
| --- | --- |
| `/editor/` | 当前主编辑器 |
| `/editor/playground` | HTML、JSON、Text 的受控与非受控用法演示 |

路由对象集中声明在 `src/router/routes.ts`，实例由 `src/router/index.ts` 创建，页面组件放在 `src/pages` 下。生产部署需将这些路径回退到应用的 `index.html`，以支持直接访问和刷新。

演示页通过格式与模式按钮切换六种组合，提供外部回填、清空、聚焦、禁用和 ref 读取操作，并显示宿主 value、最近一次 onChange、ref 快照及接入代码。切换格式或模式时重新挂载编辑器；受控回填不会产生新的 onChange，非受控内容通过 ref 写入。页面入口、示例面板、内容预览和示例数据分别维护在 `src/pages/playground` 下，组件样式与组件同目录。

路由搜索使用 Badnpm 的 CommandDialog、Command 和 Kbd。按 ⌘K（macOS）或 Ctrl+K（Windows / Linux）切换搜索弹窗，支持页面名称、路径与关键词匹配，方向键选择，回车跳转，Esc 关闭。快捷键通过原生 keydown 事件绑定。页面名称和关键词直接声明在 `src/router/routes.ts` 的 `handle.search` 中，由 `src/router/search.ts` 的 `getSearchRoutes(routes)` 从路由树生成搜索列表。修改路由 path 后搜索地址自动同步；未配置搜索信息的路由、动态参数和通配符路由不显示。

`showRouterSearch` 默认为 true，设为 false 时同时移除按钮和快捷键。独立使用编辑器时，需要外层提供 React Router 上下文才能显示路由搜索。

路由搜索入口使用图标按钮。`showShortcut` 控制搜索图标右侧的组合键显示，按钮使用原生 title 提示。弹窗底部始终提供键盘操作提示，键盘绑定始终可用。搜索弹窗在 640px 以下使用 92vw，从 640px 起使用 90vw，最大宽度为 45rem。

工具栏 UI 切换支持 ⌘⇧U / Ctrl+Shift+U，设置弹窗支持 ⌘, / Ctrl+,。按钮通过原生 title 提供提示，showShortcut 开启时在右侧显示 Kbd。隐藏相应按钮时同时移除它的快捷键。Linux 的 Ctrl+Shift+U 可能与系统 Unicode 输入冲突。

工具栏设置弹窗同样在 640px 以下使用 92vw，从 640px 起使用 90vw，最大宽度为 40rem；内边距从 1rem 增加到 1.5rem。
