import {SearchIcon} from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {shortcut} from '@workspace/utils';
import {Button, Kbd, cn} from '@badnpm/ui';
import {useGlobalSearch} from '@/provider/global-search-context';

export default function GlobalSearch({
  compact = false,
  className,
}: {
  /**
   * 是否使用紧凑触发按钮，默认 false。
   * true：仅显示搜索图标；false：显示图标、搜索文字和快捷键。
   * 只影响触发按钮的外观，不影响搜索弹窗和键盘快捷键。
   */
  compact?: boolean;
  /** 合并到搜索触发 Button，可覆盖默认样式；不影响弹窗。 */
  className?: string;
}) {
  const {open, openSearch} = useGlobalSearch();
  const {t} = useTranslation();
  const shortcutLabel = shortcut.getShortcutLabel('globalSearch');

  return (
    <Button
      variant="secondary"
      aria-label={t('search.title')}
      aria-haspopup="dialog"
      aria-expanded={open}
      title={t('search.title')}
      onClick={() => openSearch()}
      className={cn(
        compact
          ? 'text-muted-foreground size-8 shrink-0 rounded-md p-0'
          : 'text-muted-foreground h-8 w-full min-w-0 justify-start rounded-md px-2',
        className
      )}
    >
      <SearchIcon className="shrink-0" />
      {!compact && (
        <>
          <span className="min-w-0 flex-1 truncate text-left">{t('search.searchRoutes')}</span>
          <Kbd className="bg-background shrink-0">{shortcutLabel}</Kbd>
        </>
      )}
    </Button>
  );
}
