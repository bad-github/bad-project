import { lazy, Suspense } from 'react'
import type { Editor } from '@tiptap/react'
import { useToolbarConfig } from '@workspace/tiptap-editor/provider/toolbar-config'
import type { EditorUiVariant } from '../types'

const headingLevels = [1, 2, 3] as const

const headingButtons = {
  tiptap: lazy(() =>
    import('@workspace/tiptap-editor/components/tiptap-ui/heading-button')
      .then(({ HeadingButton }) => ({ default: HeadingButton })),
  ),
  badnpm: lazy(() =>
    import('@workspace/tiptap-editor/custom-components/ui/heading-button')
      .then(({ HeadingButton }) => ({ default: HeadingButton })),
  ),
}

export function ToolbarHeadingButtons({ editor, uiVariant }: { editor?: Editor | null; uiVariant?: EditorUiVariant }) {
  const { uiVariant: configuredVariant, showText, showShortcut, hideWhenUnavailable } = useToolbarConfig()
  const HeadingButton = headingButtons[uiVariant ?? configuredVariant]

  return (
    <Suspense fallback={null}>
      {headingLevels.map((level) => (
        <HeadingButton
          key={level}
          editor={editor}
          level={level}
          text={showText ? `标题 ${level}` : undefined}
          showShortcut={showShortcut}
          hideWhenUnavailable={hideWhenUnavailable}
          aria-label={`标题 ${level}`}
          tabIndex={0}
        />
      ))}
    </Suspense>
  )
}
