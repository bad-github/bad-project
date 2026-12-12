import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import {flexRender, getCoreRowModel, useReactTable, type Row, type TableOptions} from '@tanstack/react-table';
import {useVirtualizer, type VirtualizerOptions} from '@tanstack/react-virtual';
import {cn, Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow} from '@badnpm/ui';
import {useRemSize} from '@/hooks/use-rem-size';

type RowVirtualizerOptions = VirtualizerOptions<HTMLElement, HTMLTableRowElement>;

/** 透传给TanStack Virtual的行虚拟化配置；仅在virtual开启时生效。 */
export type DataTableVirtualOptions = {
  /**
   * 根据行下标预估尚未测量的行高：(index) => height，下标从0开始，返回值为CSS像素。
   * 默认返回当前3rem对应的像素数，用于计算滚动总高度和可见范围。
   * 行挂载后会用实际测量结果修正，因此这里的预估值不会强制设置行的CSS高度。
   */
  estimateSize?: RowVirtualizerOptions['estimateSize'];
  /**
   * 在可见范围之前、之后各额外渲染的行数，传入非负整数，默认5。
   * 例如8表示前后各多渲染最多8行；更大的值有利于快速滚动时提前准备内容，也会增加DOM数量。
   */
  overscan?: RowVirtualizerOptions['overscan'];
  /**
   * 自定义实际行高的测量函数：(element, entry, instance) => height。
   * element为当前tr；entry为ResizeObserver的测量记录，首次测量时可能为undefined；instance为虚拟列表实例。
   * 返回包含内边距和边框的实际高度，单位为CSS像素，例如element.getBoundingClientRect().height。
   * 默认由TanStack在行挂载和尺寸变化时测量，支持多行内容，通常无需自定义。
   */
  measureElement?: RowVirtualizerOptions['measureElement'];
  /**
   * 虚拟列表初始化时的纵向滚动距离，支持数字或返回数字的函数，默认0，单位为CSS像素。
   * 距离从整个滚动容器顶部开始计算，包含表头占用的高度；可用函数延迟读取已保存的位置。
   * 仅在虚拟列表实例初始化时读取，后续修改该配置不会主动滚动到新位置。
   */
  initialOffset?: RowVirtualizerOptions['initialOffset'];
};

export type DataTableProps<T> = Pick<TableOptions<T>, 'data' | 'columns' | 'getRowId'> & {
  /** 支持文字或自定义内容，空数据时仍保留表头。 */
  emptyContent?: ReactNode;
  caption?: ReactNode;
  /** 外层容器样式；实际table元素的样式使用tableClassName。 */
  className?: string;
  tableClassName?: string;
  'aria-label'?: string;
  /** 是否启用行虚拟化，默认关闭。 */
  virtual?: boolean;
  /** 滚动容器的最大高度；普通模式默认随内容增高，虚拟模式默认25rem。数字为CSS像素，字符串为CSS尺寸。 */
  height?: number | string;
  /** 仅在virtual开启时生效；estimateSize/measureElement的返回值为实际CSS像素。 */
  virtualOptions?: DataTableVirtualOptions;
};

// 保持默认列配置引用稳定，避免普通重渲染反复使TanStack的列定义缓存失效。
const defaultColumnSizing = {size: 10, minSize: 1.25};

/**
 * 基于badnpm UI与TanStack列配置的表格，按需开启行虚拟化。
 * 页面只需传入data和columns，统一渲染表头、单元格、空状态与横向滚动容器。
 * columns沿用ColumnDef，可使用accessor列、分组表头和自定义header/cell渲染。
 *
 * 本封装约定列的size/minSize/maxSize为rem数值，默认列宽10rem；这是封装约定，不是TanStack原生单位。
 * 动态列表建议提供getRowId，避免数据增删、重排后以数组下标识别行。
 * 例：<DataTable data={records} columns={columns} getRowId={(row) => String(row.id)} />
 * 虚拟列表：<DataTable data={records} columns={columns} virtual height="30rem" virtualOptions={{overscan: 8}} />
 */
export default function DataTable<T>({
  data,
  columns,
  getRowId,
  emptyContent = '暂无数据',
  caption,
  className,
  tableClassName,
  'aria-label': ariaLabel,
  virtual = false,
  height,
  virtualOptions,
}: DataTableProps<T>) {
  // TanStack Table 8的table实例内部可变，暂不参与React Compiler自动记忆化；升级兼容版本后可移除此指令。
  'use no memo';

  const tableRef = useRef<HTMLTableElement>(null);
  // eslint-disable-next-line react-hooks/incompatible-library -- 已用use no memo隔离此处已知的TanStack 8记忆化兼容问题。
  const table = useReactTable({
    data,
    columns,
    getRowId,
    defaultColumn: defaultColumnSizing,
    // 只使用核心行模型，直接展示传入数据，不自动分页或改变业务数据的顺序。
    getCoreRowModel: getCoreRowModel(),
  });
  const rows = table.getRowModel().rows;
  const headerGroups = table.getHeaderGroups();
  const columnCount = Math.max(1, table.getVisibleLeafColumns().length);
  // 限高滚动与虚拟化分别控制：普通表格也可以限高，虚拟表格则默认提供25rem的可视区域。
  const scrollHeight = height ?? (virtual ? '25rem' : undefined);
  const hasScrollHeight = scrollHeight != null;
  const scrollStyle: CSSProperties & {'--data-table-height'?: string} = hasScrollHeight
    ? {'--data-table-height': typeof scrollHeight === 'number' ? `${scrollHeight}px` : scrollHeight}
    : {};

  return (
    <div
      className={cn(
        'bg-card text-card-foreground min-w-0 overflow-hidden rounded-lg border',
        // 使用Table自带的容器承载两个方向的滚动，避免嵌套滚动容器影响吸顶表头。
        hasScrollHeight &&
          '[&>[data-slot=table-container]]:max-h-(--data-table-height) [&>[data-slot=table-container]]:overflow-auto',
        className
      )}
      style={scrollStyle}
    >
      {/* Table自带横向滚动容器，表头与表体处于同一张原生table中，无需手动同步滚动。 */}
      <Table
        ref={tableRef}
        aria-label={ariaLabel}
        aria-rowcount={virtual ? headerGroups.length + rows.length : undefined}
        className={cn(virtual && 'table-fixed', tableClassName)}
        style={{minWidth: `${table.getTotalSize()}rem`}}
      >
        {caption != null && <TableCaption>{caption}</TableCaption>}
        {virtual && (
          // 固定各列布局，避免虚拟滚动更换可见行后，内容长度变化导致列宽跳动。
          <colgroup>
            {table.getVisibleLeafColumns().map((column) => (
              <col key={column.id} style={{width: `${column.getSize()}rem`}} />
            ))}
          </colgroup>
        )}
        <TableHeader className={cn(hasScrollHeight ? 'bg-muted sticky top-0 z-10' : 'bg-muted/50')}>
          {headerGroups.map((headerGroup, index) => (
            <TableRow key={headerGroup.id} aria-rowindex={virtual ? index + 1 : undefined}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  scope={header.colSpan > 1 ? 'colgroup' : 'col'}
                  className="text-muted-foreground px-4"
                  style={{width: `${header.getSize()}rem`}}
                >
                  {/* flexRender同时支持普通文字和列配置中的渲染函数；占位表头不重复输出内容。 */}
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        {virtual && rows.length > 0 ? (
          <VirtualDataTableBody
            rows={rows}
            columnCount={columnCount}
            headerRowCount={headerGroups.length}
            tableRef={tableRef}
            options={virtualOptions}
          />
        ) : (
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                {/* 使用叶子列数量，确保分组表头下的空状态也能跨越全部数据列。 */}
                <TableCell colSpan={columnCount} className="text-muted-foreground h-28 text-center">
                  {emptyContent}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => <DataTableRow key={row.id} row={row} />)
            )}
          </TableBody>
        )}
      </Table>
    </div>
  );
}

function DataTableRow<T>({row, ...props}: {row: Row<T>} & ComponentProps<'tr'>) {
  return (
    <TableRow {...props}>
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="px-4 py-3">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

function VirtualDataTableBody<T>({
  rows,
  columnCount,
  headerRowCount,
  tableRef,
  options,
}: {
  rows: Row<T>[];
  columnCount: number;
  headerRowCount: number;
  tableRef: RefObject<HTMLTableElement | null>;
  options?: DataTableVirtualOptions;
}) {
  'use no memo';

  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const remSize = useRemSize();
  const [scrollMargin, setScrollMargin] = useState(0);
  const getItemKey = useCallback((index: number) => rows[index].id, [rows]);

  useLayoutEffect(() => {
    const header = tableRef.current?.tHead;
    if (!header) return;
    // 虚拟列表从tbody开始，而滚动容器还包含表头；测量其偏移，兼容多行分组表头与界面缩放。
    const update = () => setScrollMargin(bodyRef.current?.offsetTop ?? 0);
    const observer = new ResizeObserver(update);
    observer.observe(header);
    update();
    return () => observer.disconnect();
  }, [tableRef]);

  // eslint-disable-next-line react-hooks/incompatible-library -- 与上层table一样，用use no memo隔离TanStack的可变实例。
  const rowVirtualizer = useVirtualizer<HTMLElement, HTMLTableRowElement>({
    ...options,
    count: rows.length,
    // badnpm的Table自带一个div容器；tableRef指向内部原生table，父元素即实际滚动节点。
    getScrollElement: () => tableRef.current?.parentElement ?? null,
    // 默认预估3rem，挂载后再测量实际行高；显式传入undefined时也继续使用默认配置。
    estimateSize: options?.estimateSize ?? (() => 3 * remSize),
    overscan: options?.overscan ?? 5,
    getItemKey,
    scrollMargin,
  });

  useLayoutEffect(() => {
    // 根字号或测量规则改变后重新测量，不能继续沿用旧的像素行高。
    rowVirtualizer.measure();
  }, [remSize, options?.estimateSize, options?.measureElement, rowVirtualizer]);

  const virtualRows = rowVirtualizer.getVirtualItems();
  const paddingTop = Math.max(0, (virtualRows[0]?.start ?? scrollMargin) - scrollMargin);
  const paddingBottom = Math.max(
    0,
    rowVirtualizer.getTotalSize() - ((virtualRows.at(-1)?.end ?? scrollMargin) - scrollMargin)
  );

  return (
    <TableBody ref={bodyRef}>
      {/* 通过合法的tr/td占位保留未渲染行的高度；实际行仍参与原生表格布局和动态行高测量。 */}
      {paddingTop > 0 && <VirtualPaddingRow height={paddingTop} columnCount={columnCount} />}
      {virtualRows.map((virtualRow) => (
        <DataTableRow
          key={virtualRow.key}
          row={rows[virtualRow.index]}
          data-index={virtualRow.index}
          aria-rowindex={headerRowCount + virtualRow.index + 1}
          ref={rowVirtualizer.measureElement}
        />
      ))}
      {paddingBottom > 0 && <VirtualPaddingRow height={paddingBottom} columnCount={columnCount} />}
    </TableBody>
  );
}

function VirtualPaddingRow({height, columnCount}: {height: number; columnCount: number}) {
  return (
    <TableRow aria-hidden="true" className="border-0 hover:bg-transparent">
      <TableCell colSpan={columnCount} className="h-auto p-0" style={{height}} />
    </TableRow>
  );
}
