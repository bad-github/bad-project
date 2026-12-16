import { forwardRef, useCallback, type ComponentProps, type ReactNode } from 'react'
import { Button, Kbd, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@badnpm/ui'
import { Heading1, Heading2, Heading3, Heading4, Heading5, Heading6 } from 'lucide-react'
import {
  HEADING_SHORTCUT_KEYS,
  useHeading,
  type Level,
  type UseHeadingConfig,
} from '@workspace/tiptap-editor/components/tiptap-ui/heading-button/use-heading'
import { useTiptapEditor } from '@workspace/tiptap-editor/hooks/use-tiptap-editor'
import { isMac, parseShortcutKeys } from '@workspace/tiptap-editor/lib/tiptap-utils'

type ButtonProps = ComponentProps<typeof Button>

const headingIcons = {
  1: Heading1,
  2: Heading2,
  3: Heading3,
  4: Heading4,
  5: Heading5,
  6: Heading6,
}

export interface HeadingButtonProps extends Omit<ButtonProps, 'type'>, UseHeadingConfig {
  /** Optional text to display alongside the icon. */
  text?: string
  /** Whether to display the heading shortcut in the button. */
  showShortcut?: boolean
  showTooltip?: boolean
  tooltip?: ReactNode
  /** Shortcut displayed in the tooltip. */
  shortcutKeys?: string
}

export function HeadingShortcutBadge({
  level,
  shortcutKeys = HEADING_SHORTCUT_KEYS[level],
}: {
  level: Level
  shortcutKeys?: string
}) {
  return <Kbd>{parseShortcutKeys({ shortcutKeys }).join(isMac() ? '' : '+')}</Kbd>
}

export const HeadingButton = forwardRef<HTMLButtonElement, HeadingButtonProps>(
  (
    {
      editor: providedEditor,
      level,
      text,
      hideWhenUnavailable = false,
      onToggled,
      showShortcut = false,
      showTooltip = true,
      tooltip,
      shortcutKeys: tooltipShortcutKeys,
      onClick,
      children,
      size,
      variant,
      ...buttonProps
    },
    ref,
  ) => {
    const { editor } = useTiptapEditor(providedEditor)
    const { isVisible, canToggle, isActive, handleToggle, label, shortcutKeys } = useHeading({
      editor,
      level,
      hideWhenUnavailable,
      onToggled,
    })

    const handleClick = useCallback<NonNullable<ButtonProps['onClick']>>(
      (event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        handleToggle()
      },
      [handleToggle, onClick],
    )

    if (!isVisible) return null

    const Icon = headingIcons[level]
    const button = (
      <Button
        type="button"
        variant={variant ?? (isActive ? 'default' : 'ghost')}
        size={size ?? (text || showShortcut ? 'sm' : 'icon-sm')}
        data-active-state={isActive ? 'on' : 'off'}
        role="button"
        tabIndex={-1}
        disabled={!canToggle}
        data-disabled={!canToggle}
        aria-label={label}
        aria-pressed={isActive}
        onClick={handleClick}
        {...buttonProps}
        ref={ref}
      >
        {children ?? (
          <>
            <Icon aria-hidden="true" />
            {text && <span>{text}</span>}
            {showShortcut && (
              <HeadingShortcutBadge level={level} shortcutKeys={shortcutKeys} />
            )}
          </>
        )}
      </Button>
    )

    const tooltipContent = tooltip === undefined ? label : tooltip
    if (!showTooltip || !tooltipContent) return button

    return (
      <TooltipProvider delay={200}>
        <Tooltip>
          <TooltipTrigger render={button} />
          <TooltipContent side="bottom">
            {tooltipContent}
            {tooltipShortcutKeys && (
              <HeadingShortcutBadge level={level} shortcutKeys={tooltipShortcutKeys} />
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  },
)

HeadingButton.displayName = 'HeadingButton'
