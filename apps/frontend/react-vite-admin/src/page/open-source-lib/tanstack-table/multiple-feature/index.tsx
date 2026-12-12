import {useRemSize} from '@/hooks/use-rem-size';
import {type RefObject, useCallback, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  type ColumnDef,
  type ExpandedState,
  getCoreRowModel,
  getExpandedRowModel,
  getSortedRowModel,
  type SortingState,
  type Row,
  useReactTable,
} from '@tanstack/react-table';
import {useMeasure} from 'react-use';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {restrictToHorizontalAxis, restrictToParentElement} from '@dnd-kit/modifiers';
import {arrayMove, horizontalListSortingStrategy, SortableContext} from '@dnd-kit/sortable';
import useScrollable from '@/hooks/use-scrollable';
import ExpandCell from '@/components/tanstack/expand-cell';
import DragTh from './drag-th';
import {TableBody} from './table-body';
import {makeData, type Person} from '../tool';
import {getChildRowCount, rootRowCount, setSubRows} from './data';
import classes from './index.module.less';

/**
 * 表格布局
 * (1)表头与表体分成两部分
 * (2)表头的包裹容器需要设置最大宽度
 *     (2.1)设置overflow-x:hidden，隐藏横向滚动条（但仍能通过鼠标滚轴或触控板手势滚动），也可设置滚动条高度为0
 *     (2.2)设置overflow-y:scroll，强制滚动对齐，注意表头滚动条的宽度必须和表体宽度一致，通过css变量实现
 * (3)外层宽度为列宽总和加纵向滚动条占位，最大不超过可用宽度；表体包裹容器需要设置最大高度
 *     (2.1)需要设置overflow:auto
 * (4)表头需要跟随表体滚动，通过scrollLeft实现
 */

export default function MultipleFeatureTable() {
  const remSize = useRemSize();
  // 维持 TanStack 原有的内部列宽状态与拖动更新顺序，所有数字尺寸都是实际 CSS 像素。
  const previousRemSize = useRef(remSize);
  // 虚拟列表只减少DOM，不能减少makeData的工作量；首屏只生成可见层级的500个根节点。
  const [data, setData] = useState(() => makeData(rootRowCount));
  const nextRowId = useRef(rootRowCount);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [tableWrapperRef, {height}] = useMeasure<HTMLDivElement>();
  const {ref: tbodyWrapperRef, isScrollable, scrollbarWidth} = useScrollable();
  const tbodyScrollXRef = useRef<HTMLDivElement>(null);
  const theadWrapperRef = useRef<HTMLDivElement>(null);

  const [headerHeight, setHeaderHeight] = useState(0);
  useLayoutEffect(() => {
    const header = theadWrapperRef.current;
    if (!header) return;
    const update = () => setHeaderHeight(header.getBoundingClientRect().height);
    const observer = new ResizeObserver(update);
    observer.observe(header);
    update();
    return () => observer.disconnect();
  }, []);

  // 容器和表头高度均为实测 CSS 像素，不再乘缩放比例。
  const scrollStyle = {
    maxHeight: height ? Math.max(0, height - headerHeight) : 25 * remSize,
    // marginRight: isScrollable ? -scrollbarWidth : 0
  };

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {distance: 4},
    }),
    useSensor(TouchSensor, {
      activationConstraint: {delay: 100, tolerance: 4},
    })
  );

  const loadSubRows = useCallback((row: Row<Person>): Promise<void> => {
    const count = getChildRowCount(row.depth);
    if (count === 0 || row.original.subRows) return Promise.resolve();
    // 各次makeData调用内部ID都会从1开始，这里分配跨批次唯一ID，确保排序、折叠和加载态定位稳定。
    const children = makeData(count).map((child) => ({...child, id: ++nextRowId.current}));
    setData((current) => setSubRows(current, row.original.id, children));
    // 本地生成无须等待网络，保留ExpandCell的Promise接口；已加载的子节点折叠后会继续保留。
    return Promise.resolve();
  }, []);

  // 列宽按 12.5rem 设置；TanStack 的列宽与拖动坐标均使用实际 CSS 像素。
  const columns = useMemo<ColumnDef<Person>[]>(() => {
    return [
      {
        size: 12.5 * remSize,
        id: 'firstName',
        accessorKey: 'firstName',
        header: 'First Name',
        cell: (cellProps) => (
          <ExpandCell addSubRows={() => loadSubRows(cellProps.row)} getRowId={() => cellProps.row.id} {...cellProps} />
        ),
      },
      {
        size: 12.5 * remSize,
        id: 'lastName',
        accessorKey: 'lastName',
        header: 'Last Name',
      },
      {
        size: 12.5 * remSize,
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
      },
      {
        size: 12.5 * remSize,
        id: 'age',
        accessorKey: 'age',
        header: 'Age',
      },
      {
        size: 12.5 * remSize,
        id: 'gender',
        accessorKey: 'gender',
        header: 'Gender',
      },
      {
        size: 12.5 * remSize,
        id: 'progress',
        accessorKey: 'progress',
        header: 'Progress',
      },
      {
        size: 12.5 * remSize,
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
      },
    ];
  }, [remSize, loadSubRows]);
  const [columnOrder, setColumnOrder] = useState<string[]>(columns.map((c) => c.id!));

  const table = useReactTable({
    defaultColumn: {
      size: 6.25 * remSize,
      minSize: 1.25 * remSize,
      maxSize: 31.25 * remSize,
    },
    data,
    columns,
    state: {
      expanded, // 折叠
      columnOrder, // 表格列拖拽排序
      sorting, // 行排序
    },
    columnResizeMode: 'onChange',
    getRowId: (row) => String(row.id),
    getSubRows: (row) => row.subRows,
    // 未生成subRows的节点仍需显示展开入口；getSubRows本身不能异步加载数据。
    getRowCanExpand: (row) => getChildRowCount(row.depth) > 0,
    onExpandedChange: setExpanded,
    onColumnOrderChange: setColumnOrder,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    // 动态加载
    // getRowCanExpand: (row) => row.original.hasPayload,
    getSortedRowModel: getSortedRowModel(),
  });

  // 仅在根字号变化时缩放用户已调整的列宽；普通拖动继续使用原有内部更新逻辑。
  // 默认列宽由 columns 中的 rem 设计配置生成，不在此重复缩放。
  useLayoutEffect(() => {
    const ratio = remSize / previousRemSize.current;
    previousRemSize.current = remSize;
    if (ratio === 1) return;
    table.setColumnSizing((sizes) => Object.fromEntries(Object.entries(sizes).map(([id, size]) => [id, size * ratio])));
  }, [remSize, table]);

  // 表头和单元格共享同一个列宽变量，不能分别换算或缓存稳定 table 引用的旧尺寸。
  // 这些值已是实际 CSS 像素，拖动位移和总宽度使用相同坐标单位。
  const columnSizeVars: Record<string, string> = {};
  for (const column of table.getAllLeafColumns()) {
    columnSizeVars[`--column-${column.id}-width`] = `${column.getSize()}px`;
  }

  // 表头和表体是分开的，表头需要跟随表体滚动
  const handleBodyScroll = () => {
    if (!tbodyWrapperRef.current || !theadWrapperRef.current) return;
    const scrollLeft = tbodyWrapperRef.current.scrollLeft;
    if (!theadWrapperRef.current) return;
    theadWrapperRef.current.scrollLeft = scrollLeft;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (tbodyWrapperRef.current) {
      tbodyWrapperRef.current.style.overflowY = 'scroll';
    }
    const {active, over} = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = columnOrder.indexOf(active.id as string);
      const newIndex = columnOrder.indexOf(over.id as string);
      const nextOrderIds = arrayMove(columnOrder, oldIndex, newIndex);
      setColumnOrder(nextOrderIds);
      // 需要更新列顺序
      // const col = new Map(columns.map(col => [col.id, col]));
      // setAllColumnsMap({[kind]: nextOrderIds.map(id => colMap.get(id)).filter(Boolean)});
    }
  };

  return (
    <DndContext
      autoScroll={{
        threshold: {
          x: 0.1, // 横向：距离边缘 10% 时触发滚动
          y: 0, // 彻底禁用上下自动滚动
        },
      }}
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        if (tbodyWrapperRef.current) tbodyWrapperRef.current.style.overflowY = 'scroll';
      }}
      sensors={sensors}
      onDragStart={() => {
        if (tbodyWrapperRef.current) {
          tbodyWrapperRef.current.style.overflowY = 'hidden';
        }
      }}
    >
      <div className={classes.featureTable}>
        <div className={classes.tableWrapper} ref={tableWrapperRef}>
          {/* 宽屏按列总宽度收拢，让滚动条紧贴末列；额外预留滚动条占位，避免它挤出横向滚动。
              窄屏由 max-width: 100% 限制外层宽度，表体内部仍保留完整列宽并横向滚动。 */}
          <div
            className={classes.table}
            style={{...columnSizeVars, width: table.getTotalSize() + (isScrollable ? scrollbarWidth : 0)}}
          >
            <div
              ref={theadWrapperRef}
              className={classes.thead}
              style={{
                ...({'--th-scroll-width': isScrollable ? `${scrollbarWidth}px` : 0} as any),
              }}
            >
              {table.getHeaderGroups().map((headerGroup) => {
                return (
                  <div key={headerGroup.id} className={classes.tr}>
                    <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                      {headerGroup.headers.map((header) => (
                        <DragTh key={header.id} header={header} />
                      ))}
                    </SortableContext>
                  </div>
                );
              })}
            </div>
            <div
              className={classes.tbodyWrapper}
              ref={tbodyWrapperRef}
              style={{maxHeight: scrollStyle.maxHeight, overflow: 'auto'}}
              onScroll={handleBodyScroll}
            >
              <div ref={tbodyScrollXRef} style={{width: table.getTotalSize(), position: 'relative'}}>
                {/* 必须包裹一层设置总宽度，要保证虚拟滚动的父容器是一个稳定的引用 */}
                {tbodyWrapperRef.current && (
                  <TableBody
                    columnOrder={columnOrder}
                    table={table}
                    parentRef={tbodyWrapperRef as RefObject<HTMLDivElement>}
                    isResizing={table.getState().columnSizingInfo.isResizingColumn}
                  />
                )}
              </div>
              {table.getRowModel().rows.length === 0 && (
                <div style={{border: '1px solid transparent', width: table.getTotalSize()}}></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  );
}
