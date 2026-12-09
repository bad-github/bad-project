import {useRemSize} from '@/hooks/use-rem-size';
import {VIRTUAL_LAYOUT} from '../layout';
import {memo, useMemo, useRef, useState} from 'react';
import {areEqual, FixedSizeList, type ListChildComponentProps} from 'react-window';
import {useMeasure} from 'react-use';
import {mockData1} from '../tool';
import {useTranslation} from 'react-i18next';

import {Button, Switch, cn} from '@badnpm/ui';

const Row = memo((props: ListChildComponentProps) => {
  const {index, style, data} = props;
  const id = data?.[index]?.id;
  const itemData = useMemo(() => data[index], [index, id]);

  return (
    <div style={style}>
      <div
        className={cn(
          'text-primary flex h-full flex-col items-center justify-center overflow-hidden font-medium',
          index % 2 === 0 ? 'bg-card' : 'bg-muted'
        )}
      >
        {itemData.id}-{itemData.name}
      </div>
    </div>
  );
}, areEqual);

export default function VirtualFixed() {
  const {t} = useTranslation();
  const remSize = useRemSize();
  const [wrapperRef, {height = 12, width = 12}] = useMeasure<HTMLDivElement>();
  const [data, _setData] = useState(mockData1);
  const listRef = useRef<FixedSizeList>(null);
  const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const itemSizeMap = useMemo(() => {
    return {
      vertical: VIRTUAL_LAYOUT.itemHeightRem * remSize, // 垂直时每个元素的高度
      horizontal: VIRTUAL_LAYOUT.horizontalItemWidthRem * remSize, // 水平时每个元素的宽度
    };
  }, [remSize]);
  const heightMap = {
    vertical: height,
    horizontal: '20%',
  };
  const widthMap = {
    vertical: '50%',
    horizontal: width,
  };

  return (
    <div>
      <div className="flex h-full">
        <div className="min-w-100 flex-1 pr-3" ref={wrapperRef}>
          <FixedSizeList
            // useIsScrolling
            layout={layout}
            ref={listRef}
            overscanCount={5}
            itemCount={data.length}
            itemSize={itemSizeMap[layout]}
            // 纵向滚动时高度只能是number，宽度可以是number | string。横向的width同理
            height={heightMap[layout]}
            width={widthMap[layout]}
            itemData={data}
          >
            {(props) => <Row {...props} />}
          </FixedSizeList>
        </div>
        <div className="w-100 flex-shrink-0 border-1 px-4 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center">
              {layout === 'vertical' ? t('lib.vertical') : t('lib.horizontal')}&nbsp;
              {/* 库中的轨道为固定 px、滑块为 rem；在应用侧统一轨道单位，避免放大后滑块越界。 */}
              <Switch
                className="data-[size=default]:h-[1.15rem] data-[size=default]:w-8"
                checked={layout === 'vertical'}
                onCheckedChange={(v) => setLayout(v ? 'vertical' : 'horizontal')}
              />
            </div>
            <Button onClick={() => listRef?.current?.scrollToItem(99, 'start')}>
              {t('lib.scrollToNum', {num: 100})}
            </Button>
            {/* 此按钮演示滚动固定 CSS 像素距离，保留示例语义，不参与界面尺寸换算。 */}
            <Button onClick={() => listRef?.current?.scrollTo(256)}>{t('lib.scrollPx', {value: '256px'})}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
