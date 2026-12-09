import {useRemSize} from '@/hooks/use-rem-size';
import {VIRTUAL_LAYOUT} from '../layout';
import {cn} from '@badnpm/ui';
import {memo, useCallback, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {areEqual, type ListChildComponentProps, VariableSizeList} from 'react-window';
import {useMeasure} from 'react-use';
import {mockData2} from '../tool';

const Row = memo(
  (
    props: ListChildComponentProps & {
      handleSizeChange: (index: number, size: number) => void;
    }
  ) => {
    const {index, style, data, handleSizeChange} = props;
    const id = data?.[index]?.id;
    // 直接data[index]也可以，因为条件执行handleSizeChange，那么父组件不会重新render，则data的引用也是稳定的
    const itemData = useMemo(() => data[index], [index, id]);
    const itemRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
      const element = itemRef.current;
      if (!element) return;
      // 内容换行或字号变化后重测实际行高，不对测量结果再次缩放。
      const update = () => handleSizeChange(index, element.getBoundingClientRect().height);
      const observer = new ResizeObserver(update);
      observer.observe(element);
      update();
      return () => observer.disconnect();
    }, [index, handleSizeChange]);

    return (
      <div style={style}>
        <div ref={itemRef} className={cn('flex flex-col p-2', index % 2 === 0 ? 'bg-card' : 'bg-muted')}>
          <div className="text-primary font-medium">
            {itemData.id}-{itemData.name}
          </div>
          <div>{itemData.text}</div>
        </div>
      </div>
    );
  },
  areEqual
);

export default function VirtualVariable() {
  const remSize = useRemSize();
  const [wrapperRef, {height = 12, width}] = useMeasure<HTMLDivElement>();
  const [data, _setData] = useState(mockData2);
  const defaultItemSize = VIRTUAL_LAYOUT.itemHeightRem * remSize;
  // 缓存绑定根字号和容器宽度，缩放或换行后丢弃旧测量，未渲染项使用新预估值。
  const [cache, setCache] = useState<{remSize: number; width: number; sizes: Record<number, number>}>(() => ({
    remSize,
    width,
    sizes: {},
  }));
  const itemSizeMap = useMemo(
    () => (cache.remSize === remSize && cache.width === width ? cache.sizes : {}),
    [cache, remSize, width]
  );
  const listRef = useRef<VariableSizeList>(null);
  const getItemSize = useCallback(
    (index: number) => itemSizeMap[index] || defaultItemSize,
    [itemSizeMap, defaultItemSize]
  );
  const handleSizeChange = useCallback(
    (index: number, size: number) => {
      setCache((prev) => {
        const sizes = prev.remSize === remSize && prev.width === width ? prev.sizes : {};
        if (sizes[index] === size) return prev;
        return {remSize, width, sizes: {...sizes, [index]: size}};
      });
      listRef.current?.resetAfterIndex(index);
    },
    [remSize, width]
  );
  useLayoutEffect(() => {
    listRef.current?.resetAfterIndex(0);
  }, [remSize, width]);

  return (
    <div>
      <div className="flex h-full">
        <div className="min-w-100 flex-1 pr-3" ref={wrapperRef}>
          <VariableSizeList
            layout="vertical"
            ref={listRef}
            overscanCount={5}
            itemCount={data.length}
            itemSize={getItemSize}
            height={height}
            width="50%"
            itemData={data}
          >
            {(props) => <Row {...props} handleSizeChange={handleSizeChange} />}
          </VariableSizeList>
        </div>
      </div>
    </div>
  );
}
