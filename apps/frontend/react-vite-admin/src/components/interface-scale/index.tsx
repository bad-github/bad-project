import {useEffect, useRef, useState, type PointerEvent} from 'react';
import {shortcut} from '@workspace/utils';
import {useTranslation} from 'react-i18next';
import {useHotkeys} from 'react-hotkeys-hook';
import {Button} from '@badnpm/ui';
import {ChevronRightIcon, GripVerticalIcon, MinusIcon, PlusIcon} from 'lucide-react';
import {useInterfaceScale} from '@/provider/interface-scale-context';
import {INTERFACE_SCALE_OPTIONS, isInterfaceScale} from '@/utils/interface-scale';

/** 界面缩放快捷操作；复用偏好设置的状态和持久化，在 AppProviders 中统一挂载。 */
type InterfaceScaleProps = {
  /** 是否显示拖动手柄，使用原生 Pointer Events，支持鼠标、触摸和触控笔。 */
  draggable?: boolean;
};

export default function InterfaceScale(props: InterfaceScaleProps) {
  const {showScaleControls} = useInterfaceScale();
  // 关闭时卸载操作组件，同时清理拖动监听和快捷键。
  return showScaleControls ? <InterfaceScaleControls {...props} /> : null;
}

function InterfaceScaleControls({draggable = false}: InterfaceScaleProps) {
  const {scale, setScale} = useInterfaceScale();
  const {t} = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const index = INTERFACE_SCALE_OPTIONS.indexOf(scale);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{id: number; x: number; y: number; left: number; top: number} | null>(null);
  const [position, setPosition] = useState<{left: number; top: number} | null>(null);
  const decreaseLabel = shortcut.getShortcutLabel('decreaseInterfaceScale');
  const increaseLabel = shortcut.getShortcutLabel('increaseInterfaceScale');

  function keepInViewport(left: number, top: number) {
    const rect = toolbarRef.current!.getBoundingClientRect();
    return {
      left: Math.max(0, Math.min(left, Math.max(0, window.innerWidth - rect.width))),
      top: Math.max(0, Math.min(top, Math.max(0, window.innerHeight - rect.height))),
    };
  }

  // 窗口尺寸或收起状态变化时，保证拖动后的工具栏仍在视口内。
  useEffect(() => {
    const update = () => setPosition((previous) => (previous ? keepInViewport(previous.left, previous.top) : previous));
    const observer = new ResizeObserver(update);
    observer.observe(toolbarRef.current!);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = toolbarRef.current!.getBoundingClientRect();
    dragRef.current = {id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top};
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    setPosition(keepInViewport(drag.left + event.clientX - drag.x, drag.top + event.clientY - drag.y));
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
  }

  function stepScale(direction: number) {
    const nextScale = INTERFACE_SCALE_OPTIONS[index + direction];
    if (nextScale !== undefined) setScale(nextScale);
  }

  useHotkeys(
    `${shortcut.getHotkey('decreaseInterfaceScale')},${shortcut.getHotkey('increaseInterfaceScale')}`,
    (event) => stepScale(event.code === 'Minus' ? -1 : 1),
    {preventDefault: true},
    [index, setScale]
  );

  return (
    // 此组件是页面缩放的控制入口，属于业务界面使用 rem 的例外：
    // 若自身也随根字号放大，按钮、布局和拖动目标会不断变化，难以继续调整或恢复比例。
    // 因此控件、图标、文字和间距统一使用 CSS px，独立于应用缩放；
    // 视口大小变化时仍通过 max-width / max-height 保证可操作。
    <div
      ref={toolbarRef}
      className="bg-popover text-popover-foreground fixed right-[12px] bottom-[12px] z-[60] flex max-h-[calc(100dvh-24px)] max-w-[calc(100vw-24px)] flex-wrap items-center gap-[4px] overflow-auto rounded-[8px] border p-[4px]"
      style={position ? {...position, right: 'auto', bottom: 'auto'} : undefined}
      role="toolbar"
      aria-label={t('preference.scaleDebugger')}
    >
      {draggable && (
        <Button
          variant="ghost"
          size="icon"
          className="h-[28px] w-[20px] cursor-grab touch-none rounded-[4px] p-0 active:cursor-grabbing"
          aria-label={t('preference.moveScaleControl')}
          title={t('preference.moveScaleControl')}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDoubleClick={() => setPosition(null)}
          onLostPointerCapture={() => {
            dragRef.current = null;
          }}
        >
          <GripVerticalIcon className="size-[14px]" />
        </Button>
      )}
      {collapsed ? (
        <Button
          key="expand"
          variant="ghost"
          className="h-[28px] w-[64px] max-w-full gap-0 rounded-[4px] p-0 text-[12px] leading-[16px] tabular-nums"
          aria-label={t('preference.expandScale')}
          title={t('preference.expandScale')}
          onClick={() => setCollapsed(false)}
        >
          {scale}%
        </Button>
      ) : (
        <>
          <select
            value={scale}
            onChange={(event) => {
              const value = Number(event.currentTarget.value);
              if (isInterfaceScale(value)) setScale(value);
            }}
            className="border-input bg-popover text-popover-foreground h-[28px] w-[80px] max-w-full rounded-[4px] border px-[8px] py-0 text-[12px] leading-[16px] tabular-nums"
            aria-label={t('preference.chooseScale')}
            title={t('preference.chooseScale')}
          >
            {INTERFACE_SCALE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}%
              </option>
            ))}
          </select>
          <Button
            variant="ghost"
            size="icon"
            className="h-[28px] w-[28px] gap-0 rounded-[4px] p-0 text-[12px] leading-[16px] tabular-nums"
            aria-label={t('preference.decreaseScale')}
            title={`${t('preference.decreaseScale')} (${decreaseLabel})`}
            disabled={index === 0}
            onClick={() => stepScale(-1)}
          >
            <MinusIcon className="size-[14px]" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-[28px] w-[28px] gap-0 rounded-[4px] p-0 text-[12px] leading-[16px] tabular-nums"
            aria-label={t('preference.increaseScale')}
            title={`${t('preference.increaseScale')} (${increaseLabel})`}
            disabled={index === INTERFACE_SCALE_OPTIONS.length - 1}
            onClick={() => stepScale(1)}
          >
            <PlusIcon className="size-[14px]" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-[28px] w-[28px] gap-0 rounded-[4px] p-0 text-[12px] leading-[16px] tabular-nums"
            aria-label={t('preference.collapseScale')}
            title={t('preference.collapseScale')}
            onClick={() => setCollapsed(true)}
          >
            <ChevronRightIcon className="size-[14px]" />
          </Button>
        </>
      )}
    </div>
  );
}
