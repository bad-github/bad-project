import {expect, test} from 'vitest';
import {getChildRowCount, rootRowCount, setSubRows} from './data';

type TestRow = {id: number; label: string; subRows?: TestRow[]};

test('preserves the original tree capacity without requiring descendants at startup', () => {
  expect(rootRowCount).toBe(500);
  expect([0, 1, 2].map(getChildRowCount)).toEqual([10, 5, 0]);
  expect(rootRowCount * (1 + getChildRowCount(0) * (1 + getChildRowCount(1)))).toBe(30_500);
});

test('attaches descendants by business ID after rows have been sorted', () => {
  const first: TestRow = {id: 42, label: '乙'};
  const second: TestRow = {id: 7, label: '甲'};
  const rows = [second, first];
  const children: TestRow[] = [{id: 501, label: '子节点'}];
  const next = setSubRows(rows, 42, children);
  expect(next[0]).toBe(second);
  expect(next[1]).toEqual({...first, subRows: children});
  expect(next[1]).not.toBe(first);
  expect(first.subRows).toBeUndefined();
});

test('adds grandchildren while preserving untouched branches and existing data', () => {
  const child: TestRow = {id: 501, label: '子节点'};
  const sibling: TestRow = {id: 502, label: '旁支'};
  const unrelated: TestRow = {id: 2, label: '其他根节点'};
  const rows: TestRow[] = [{id: 1, label: '根节点', subRows: [child, sibling]}, unrelated];
  const grandchildren: TestRow[] = [{id: 503, label: '孙节点'}];
  const next = setSubRows(rows, 501, grandchildren);
  expect(next[0].subRows?.[0].subRows).toBe(grandchildren);
  expect(next[0].subRows?.[1]).toBe(sibling);
  expect(next[1]).toBe(unrelated);
  expect(child.subRows).toBeUndefined();
  expect(setSubRows(rows, 999, grandchildren)).toBe(rows);
});
