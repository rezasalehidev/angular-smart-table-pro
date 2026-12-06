import { describe, expect, it } from 'vitest';
import {
  computeVirtualWindow,
  filterRows,
  formatCellDisplay,
  paginateRows,
  reorderColumns,
  resolveCellValue,
  sortRows,
} from '../src/core/grid-engine';
import type { DataGridColumn } from '../src/core/types';

interface UserRow {
  readonly id: number;
  readonly name: string;
  readonly age: number;
  readonly profile: { readonly city: string };
}

const COLS: DataGridColumn<UserRow>[] = [
  { key: 'id', header: 'ID', type: 'number' },
  { key: 'name', header: 'Name' },
  { key: 'age', header: 'Age', type: 'number' },
  { key: 'profile.city', header: 'City' },
];

const ROWS: UserRow[] = [
  { id: 1, name: 'Sara', age: 29, profile: { city: 'Tehran' } },
  { id: 2, name: 'Ali', age: 34, profile: { city: 'Shiraz' } },
  { id: 3, name: 'Reza', age: 24, profile: { city: 'Tehran' } },
  { id: 4, name: 'Mina', age: 31, profile: { city: 'Isfahan' } },
];

describe('DataGrid Engine (filter, sort, paginate, reorder, virtual scroll)', () => {
  it('resolves nested dot-paths and custom formatters', () => {
    expect(resolveCellValue(ROWS[0]!, 'profile.city')).toBe('Tehran');
    expect(
      formatCellDisplay(ROWS[0]!, {
        key: 'age',
        header: 'Age',
        format: (v) => `${v} yrs`,
      }),
    ).toBe('29 yrs');
  });

  it('filters rows by global search and per-column filters', () => {
    expect(filterRows(ROWS, COLS, 'tehran', {})).toHaveLength(2);
    expect(filterRows(ROWS, COLS, '', { name: 'ali' }).map((r) => r.id)).toEqual([2]);
    expect(filterRows(ROWS, COLS, 'tehran', { name: 'rez' }).map((r) => r.id)).toEqual([3]);
  });

  it('sorts numerically and alphabetically ascending/descending', () => {
    expect(sortRows(ROWS, COLS, { key: 'age', direction: 'asc' }).map((r) => r.id)).toEqual([
      3, 1, 4, 2,
    ]);
    expect(sortRows(ROWS, COLS, { key: 'name', direction: 'desc' }).map((r) => r.name)).toEqual([
      'Sara',
      'Reza',
      'Mina',
      'Ali',
    ]);
  });

  it('paginates rows safely with bounds clamping', () => {
    const p1 = paginateRows(ROWS, 1, 2);
    expect(p1.items.map((r) => r.id)).toEqual([1, 2]);
    expect(p1.totalPages).toBe(2);
    expect(p1.startItem).toBe(1);
    expect(p1.endItem).toBe(2);

    const pOut = paginateRows(ROWS, 99, 2);
    expect(pOut.safePage).toBe(2);
    expect(pOut.items.map((r) => r.id)).toEqual([3, 4]);
  });

  it('reorders columns immutably on drag & drop', () => {
    const reordered = reorderColumns(COLS, 'profile.city', 'name');
    expect(reordered.map((c) => c.key)).toEqual(['id', 'profile.city', 'name', 'age']);
  });

  it('computes O(1) virtual scroll window for 10,000 rows', () => {
    const large = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1 }));
    const win = computeVirtualWindow(large, {
      scrollTop: 4600,
      viewportHeight: 460,
      rowHeight: 46,
      overscan: 3,
    });
    expect(win.startIndex).toBe(97);
    expect(win.endIndex).toBe(113);
    expect(win.items).toHaveLength(16);
    expect(win.topSpacerPx).toBe(97 * 46);
    expect(win.totalHeightPx).toBe(460000);
  });
});
