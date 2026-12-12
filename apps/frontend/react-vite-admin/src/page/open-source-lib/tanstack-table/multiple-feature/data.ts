// 保留500个根节点及10、5的子层级规模，但只在展开时生成下一层，避免首屏生成30,500份完整用户资料。
export const rootRowCount = 500;
const childRowCounts = [10, 5];

export function getChildRowCount(depth: number): number {
  return childRowCounts[depth] ?? 0;
}

type TreeRow<T> = {id: number; subRows?: T[]};

/** 按稳定业务ID替换子节点，排序后也能找到正确父节点；未改变的分支保留引用。 */
export function setSubRows<T extends TreeRow<T>>(rows: T[], parentId: number, subRows: T[]): T[] {
  let changed = false;
  const next = rows.map((row) => {
    if (row.id === parentId) {
      changed = true;
      return {...row, subRows};
    }
    if (!row.subRows) return row;
    const children = setSubRows(row.subRows, parentId, subRows);
    if (children === row.subRows) return row;
    changed = true;
    return {...row, subRows: children};
  });
  return changed ? next : rows;
}
