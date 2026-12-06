import type {
  DataGridColumn,
  PaginationSlice,
  SortState,
  VirtualScrollWindow,
} from './types';

/**
 * Resolves a top-level key or dot-separated nested path (e.g. 'profile.email') from a row object.
 */
export function resolveCellValue<T>(row: T, key: string): unknown {
  if (row === null || row === undefined) return undefined;
  const record = row as Record<string, unknown>;
  if (key in record) {
    return record[key];
  }
  const parts = key.split('.');
  let current: unknown = row;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Formats a cell value into a human-readable string using column formatter or smart type defaults.
 */
export function formatCellDisplay<T>(row: T, col: DataGridColumn<T>): string {
  const raw = resolveCellValue(row, col.key);
  if (col.format) {
    return col.format(raw, row);
  }
  if (raw === null || raw === undefined) return '';
  if (raw instanceof Date) {
    return raw.toISOString().slice(0, 10);
  }
  if (typeof raw === 'boolean') {
    return raw ? 'Yes' : 'No';
  }
  return String(raw);
}

/**
 * Filters rows by global search query and per-column filter terms.
 */
export function filterRows<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<DataGridColumn<T>>,
  search: string,
  columnFilters: Readonly<Record<string, string>>,
): T[] {
  const globalTerm = search.trim().toLowerCase();
  const activeColFilters = Object.entries(columnFilters)
    .map(([k, v]) => [k, v.trim().toLowerCase()] as const)
    .filter(([, v]) => v.length > 0);

  if (!globalTerm && activeColFilters.length === 0) {
    return [...rows];
  }

  const colMap = new Map(columns.map((c) => [c.key, c]));

  return rows.filter((row) => {
    for (const [key, term] of activeColFilters) {
      const col = colMap.get(key);
      const text = (col ? formatCellDisplay(row, col) : String(resolveCellValue(row, key) ?? '')).toLowerCase();
      if (!text.includes(term)) {
        return false;
      }
    }

    if (!globalTerm) return true;

    return columns.some((col) => {
      if (col.filterable === false) return false;
      return formatCellDisplay(row, col).toLowerCase().includes(globalTerm);
    });
  });
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return a === b ? 0 : a ? -1 : 1;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Returns a new sorted array of rows according to the active SortState.
 */
export function sortRows<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<DataGridColumn<T>>,
  sort: SortState | null,
): T[] {
  if (!sort) return [...rows];
  const col = columns.find((c) => c.key === sort.key);
  const multiplier = sort.direction === 'asc' ? 1 : -1;

  return [...rows].sort((rowA, rowB) => {
    const base = col?.sortBy
      ? col.sortBy(rowA, rowB)
      : compareValues(resolveCellValue(rowA, sort.key), resolveCellValue(rowB, sort.key));
    return base * multiplier;
  });
}

/**
 * Slices a row array into a 1-based page window with clamped bounds.
 */
export function paginateRows<T>(
  rows: ReadonlyArray<T>,
  page: number,
  pageSize: number,
): PaginationSlice<T> {
  const safeSize = Math.max(1, pageSize);
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(totalPages, Math.max(1, page));
  const startIdx = (safePage - 1) * safeSize;
  const items = rows.slice(startIdx, startIdx + safeSize);

  return {
    items,
    totalItems,
    totalPages,
    safePage,
    startItem: totalItems === 0 ? 0 : startIdx + 1,
    endItem: Math.min(totalItems, startIdx + items.length),
  };
}

/**
 * Reorders columns immutably by moving `fromKey` to the position of `toKey`.
 */
export function reorderColumns<T>(
  columns: ReadonlyArray<DataGridColumn<T>>,
  fromKey: string,
  toKey: string,
): DataGridColumn<T>[] {
  if (fromKey === toKey) return [...columns];
  const fromIdx = columns.findIndex((c) => c.key === fromKey);
  const toIdx = columns.findIndex((c) => c.key === toKey);
  if (fromIdx === -1 || toIdx === -1) return [...columns];

  const next = [...columns];
  const [moved] = next.splice(fromIdx, 1);
  if (!moved) return [...columns];
  next.splice(toIdx, 0, moved);
  return next;
}

/**
 * Computes O(1) virtual scroll slice and top/bottom spacer heights for large datasets.
 */
export function computeVirtualWindow<T>(
  rows: ReadonlyArray<T>,
  options: {
    readonly scrollTop: number;
    readonly viewportHeight: number;
    readonly rowHeight: number;
    readonly overscan?: number;
  },
): VirtualScrollWindow<T> {
  const rowH = Math.max(24, options.rowHeight);
  const overscan = options.overscan ?? 4;
  const total = rows.length;
  const totalHeightPx = total * rowH;

  if (total === 0) {
    return {
      items: [],
      startIndex: 0,
      endIndex: 0,
      topSpacerPx: 0,
      bottomSpacerPx: 0,
      totalHeightPx: 0,
    };
  }

  const rawStart = Math.floor(Math.max(0, options.scrollTop) / rowH);
  const visibleCount = Math.ceil(Math.max(rowH, options.viewportHeight) / rowH);
  const startIndex = Math.max(0, rawStart - overscan);
  const endIndex = Math.min(total, rawStart + visibleCount + overscan);

  return {
    items: rows.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    topSpacerPx: startIndex * rowH,
    bottomSpacerPx: Math.max(0, (total - endIndex) * rowH),
    totalHeightPx,
  };
}
