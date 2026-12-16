import StarterKit from '@tiptap/starter-kit'
import { StyleAndStructureGroup } from '@workspace/tiptap-editor/toolbar/style-and-structure-group'
import {
  ToolbarHeadingButtons,
  ToolbarHeadingButtonsContent,
  ToolbarHeadingButtonsExtension,
} from '@workspace/tiptap-editor/toolbar/toolbar-heading-buttons'
import type { ToolbarControlComponent, ToolbarGroupComponent, ToolbarItem } from '@workspace/tiptap-editor/toolbar/types'
import type { EditorExtensionGroup } from '@workspace/tiptap-editor/lib/resolve-editor-extensions'
import { resolveEditorExtensions } from '@workspace/tiptap-editor/lib/resolve-editor-extensions'

type EditorFeature = EditorExtensionGroup & {
  content: string
  ToolbarGroup: ToolbarGroupComponent
  ToolbarControl: ToolbarControlComponent
}

const editorFeatures = {
  headingButton: {
    source: 'ToolbarHeadingButtons',
    extensions: ToolbarHeadingButtonsExtension,
    content: ToolbarHeadingButtonsContent,
    ToolbarGroup: StyleAndStructureGroup,
    ToolbarControl: ToolbarHeadingButtons,
  },
} satisfies Record<string, EditorFeature>

type FeatureName = keyof typeof editorFeatures

export type EditorFeatures = Partial<Record<FeatureName, boolean>>

export function createEditorConfig(features: EditorFeatures = {}) {
  const enabledFeatures = (Object.keys(editorFeatures) as FeatureName[])
    .filter((name) => features[name] !== false)
    .map((name) => ({ name, ...editorFeatures[name] }))

  const groups = new Map<ToolbarGroupComponent, ToolbarItem[]>()
  for (const { name, ToolbarGroup, ToolbarControl } of enabledFeatures) {
    const control = { name, ToolbarControl }
    const group = groups.get(ToolbarGroup)
    if (group) {
      group.push(control)
    } else {
      groups.set(ToolbarGroup, [control])
    }
  }

  return {
    extensions: resolveEditorExtensions([
      { source: 'StarterKit', extensions: [StarterKit.configure({ heading: false })], fallback: true },
      ...enabledFeatures,
    ]),
    // 遍历 Map 时，每项是 [键, 值]；这里解构为分组组件 Group 和它的控件列表 controls。
    // Array.from 的第二个参数将每项转成 { Group, controls }，并按插入顺序收集成数组。
    toolbarGroups: Array.from(groups, ([Group, controls]) => ({ Group, controls })),
    demoContent: enabledFeatures.map(({ content }) => content).join('\n'),
  }
}
