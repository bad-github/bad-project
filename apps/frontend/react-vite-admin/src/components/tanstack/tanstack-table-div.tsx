import {useTranslation} from 'react-i18next';

import {BadEmpty} from '@badnpm/ui';
import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  type ExpandedState,
  type Row,
  type Table,
  type TableOptions,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {useVirtualizer} from '@tanstack/react-virtual';
import {useRemSize} from '@/hooks/use-rem-size';
import classes from './table-div.module.less';
import useScrollable from '@/hooks/use-scrollable';

/** 列定义和列宽状态中的 size/minSize/maxSize 使用 rem 数值；height 保留 CSS 尺寸语义。 */
type TanstackTableProps<T> = Omit<TableOptions<T>, 'getCoreRowModel'> & {
  height?: number | string;
  virtual?: boolean;
  style?: React.CSSProperties;
};

type TableBodyProps = {
  table: Table<any>;
  tbodyWrapperRef: React.RefObject<HTMLDivElement | null>;
};

export default function TanstackTableDiv<T>(props: TanstackTableProps<T>) {
  const {data, columns: _columns, virtual, style, height = style?.height ?? '25rem'} = props;
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const theadWrapperRef = useRef<HTMLDivElement>(null);
  const {ref: tbodyWrapperRef, isScrollable, scrollbarWidth} = useScrollable();
  const [headerHeight, setHeaderHeight] = useState(0);

  const finalStyle = useMemo(() => {
    if (data.length > 0) {
      return {...style, maxHeight: virtual ? height : '100%'};
    }
    return {};
  }, [style, virtual, height, data.length]);

  useLayoutEffect(() => {
    const header = theadWrapperRef.current;
    if (!virtual || !header) return;
    const update = () => setHeaderHeight(header.getBoundingClientRect().height);
    const observer = new ResizeObserver(update);
    observer.observe(header);
    update();
    return () => observer.disconnect();
  }, [virtual]);

  // 列宽直接以 rem 配置，渲染时只拼接单位，不再进行设计像素换算。
  const table = useReactTable<T>({
    state: {
      expanded,
    },
    ...(props.initialState?.expanded ? {} : {onExpandedChange: setExpanded}),
    getSubRows: (row: any) => row.subRows,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    // 若要默认全部展开，则需要加上initialState: {expanded: true},同时需要删除onExpandedChange以及state:{expanded}
    ...props,
    defaultColumn: {
      size: 9.375,
      minSize: 1.25,
      ...props.defaultColumn,
    },
  });

  // 表头和表体是分开的，表头需要跟随表体滚动
  const handleBodyScroll = () => {
    if (!tbodyWrapperRef.current || !theadWrapperRef.current) return;
    const scrollLeft = tbodyWrapperRef.current.scrollLeft;
    if (!theadWrapperRef.current) return;
    theadWrapperRef.current.scrollLeft = scrollLeft;
  };

  return (
    <div className={classes.table} style={finalStyle}>
      <div
        className={classes.thead}
        ref={theadWrapperRef}
        style={{
          ...({'--th-scroll-width': isScrollable ? `${scrollbarWidth}px` : 0} as any),
        }}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <div className={classes.tr} key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              return (
                <div
                  className={classes.th}
                  key={header.id}
                  style={{width: `${header.getSize()}rem`, minWidth: `${header.getSize()}rem`}}
                >
                  <div>{flexRender(header.column.columnDef.header, header.getContext())}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {virtual ? (
        <div
          ref={tbodyWrapperRef}
          onScroll={handleBodyScroll}
          style={{
            position: 'relative',
            maxHeight: `calc(${typeof height === 'number' ? `${height}px` : height} - ${headerHeight}px)`,
            overflow: 'auto',
          }}
        >
          <VirtualTableBody table={table} tbodyWrapperRef={tbodyWrapperRef} />
        </div>
      ) : (
        <div className={classes.tbody} ref={tbodyWrapperRef} onScroll={handleBodyScroll}>
          {table.getRowModel().rows.map((row) => {
            return (
              <div className={classes.tr} key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  return (
                    <div
                      className={classes.td}
                      key={cell.id}
                      style={{
                        width: `${cell.column.getSize()}rem`,
                        minWidth: `${cell.column.getSize()}rem`,
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </div>
                  );
                })}
              </div>
            );
          })}
          <TBodyEmpty table={table} />
        </div>
      )}
    </div>
  );
}

function VirtualTableBody({table, tbodyWrapperRef}: TableBodyProps) {
  const {rows} = table.getRowModel();
  const remSize = useRemSize();
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: rows.length,
    // 预估行高为 2rem，与样式中的最小行高一致；实际高度由虚拟列表测量。
    estimateSize: () => 2 * remSize,
    getScrollElement: () => tbodyWrapperRef.current,
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 0,
  });

  // 根字号变化后清除旧的像素测量缓存，重新计算虚拟行的位置。
  useEffect(() => {
    rowVirtualizer.measure();
  }, [remSize, rowVirtualizer]);

  return (
    <>
      {/* 本组件采用 div + flex 布局，虚拟分支也使用 div；tbody/tr/td 需要合法的原生 table 层级。
          表体保留完整列宽，横向溢出交给外层滚动容器，确保表头仍能跟随滚动。 */}
      <div
        className={classes.tbody}
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: `${table.getTotalSize()}rem`,
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const row = rows[virtualRow.index] as Row<any>;
          return (
            <div
              className={classes.tr}
              data-index={virtualRow.index}
              ref={(node) => rowVirtualizer.measureElement(node)}
              key={row.id}
              style={{transform: `translateY(${virtualRow.start}px)`, position: 'absolute'}}
            >
              {row.getVisibleCells().map((cell) => {
                return (
                  <div
                    className={classes.td}
                    key={cell.id}
                    style={{
                      width: `${cell.column.getSize()}rem`,
                      minWidth: `${cell.column.getSize()}rem`,
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <TBodyEmpty table={table} />
    </>
  );
}

function TBodyEmpty({table}: Omit<TableBodyProps, 'tbodyWrapperRef'>) {
  const {t} = useTranslation();
  return (
    <>
      {table.getRowModel().rows.length === 0 && (
        <div className="py-6" style={{width: `${table.getTotalSize()}rem`}}>
          <BadEmpty text={t('common.no-data')} />
        </div>
      )}
    </>
  );
}
