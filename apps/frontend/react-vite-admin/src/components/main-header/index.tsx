import {AlignJustifyIcon, RotateCwIcon} from 'lucide-react';

import {Button, cn, useSidebar} from '@badnpm/ui';
import useRefreshRouterStore from '@/store/refresh-router-store';
import nprogress from '@/utils/nprogress';
import ThemeSwitch from '../theme-switch';
import LngSwitch from '../lng-switch';
import Preference from '../preference';
import Profile from '../profile';
import RouteBread from '../route-bread';
import FullSwitch from '../full-switch';
import Notify from '../notify';

type TProps = {
  toggleSidebar: () => void;
  className?: string;
};

export default function MainHeader(props: TProps) {
  const {toggleSidebar, className} = props;
  const {isMobile, openMobile, toggleSidebar: toggleMobileSidebar} = useSidebar();
  const reloadRouter = () => {
    useRefreshRouterStore.getState().triggerRefresh();
    nprogress.once();
  };

  return (
    <div
      className={cn(
        '@container/main-header flex h-12 shrink-0 items-center gap-2 overflow-hidden border-b px-2',
        className
      )}
    >
      <div className="flex shrink-0 items-center">
        <Button
          size="icon"
          variant="ghost"
          className="size-7 rounded-md"
          aria-label={isMobile ? (openMobile ? '关闭菜单' : '打开菜单') : '切换侧边栏'}
          aria-expanded={isMobile ? openMobile : undefined}
          onClick={isMobile ? toggleMobileSidebar : toggleSidebar}
        >
          <AlignJustifyIcon />
        </Button>
        <Button size="icon" variant="ghost" className="size-7 rounded-md" onClick={reloadRouter}>
          <RotateCwIcon />
        </Button>
      </div>
      <RouteBread className="hidden min-w-0 overflow-hidden @min-[36rem]/main-header:block" />
      <div className="ml-auto flex shrink-0 items-center gap-0 @min-[24rem]/main-header:gap-1">
        <Preference />
        <FullSwitch />
        <LngSwitch />
        <ThemeSwitch />
        <Notify />
        <Profile className="ml-2" />
      </div>
    </div>
  );
}
