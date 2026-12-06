import { DestroyRef, PLATFORM_ID, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { NgxSmartTableComponent } from '../src/components/ngx-smart-table.component';
import { provideEasyDataGrid } from '../src/config/datagrid-config';
import type { DataGridColumn, ExportFormat, GridQueryState } from '../src/core/types';

interface Row {
  readonly id: number;
  readonly name: string;
  readonly role: string;
  readonly salary: number;
}

const COLUMNS: DataGridColumn<Row>[] = [
  { key: 'id', header: 'ID', type: 'number' },
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role' },
  { key: 'salary', header: 'Salary', type: 'number' },
];

const DATA: Row[] = [
  { id: 1, name: 'Sara', role: 'Admin', salary: 4200 },
  { id: 2, name: 'Ali', role: 'Editor', salary: 3100 },
  { id: 3, name: 'Reza', role: 'Admin', salary: 5000 },
  { id: 4, name: 'Mina', role: 'Viewer', salary: 2500 },
];

const MOCK_SIGNALS = new WeakSet<object>();

function setInputSignal<T>(target: object, key: string, value: T): void {
  const existing = (target as Record<string, unknown>)[key];
  if (typeof existing === 'function' && MOCK_SIGNALS.has(existing)) {
    (existing as ReturnType<typeof signal<T>>).set(value);
    return;
  }
  const s = signal(value);
  MOCK_SIGNALS.add(s);
  Object.defineProperty(target, key, { value: s, configurable: true });
}

describe('NgxSmartTableComponent (Server-side, Sort/Filter, DragDrop, Selection, Export, Virtual)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function createTable(
    options: {
      readonly providers?: unknown[];
      readonly data?: Row[];
      readonly columns?: DataGridColumn<Row>[];
      readonly serverSide?: boolean;
      readonly totalItems?: number | null;
      readonly pageSize?: number;
      readonly selectionMode?: 'none' | 'single' | 'multiple';
      readonly sortable?: boolean;
      readonly showSearch?: boolean;
      readonly showExport?: boolean;
      readonly exportFormats?: ReadonlyArray<ExportFormat>;
      readonly overscan?: number;
    } = {},
  ): NgxSmartTableComponent<Row> {
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
        { provide: PLATFORM_ID, useValue: 'server' },
        ...((options.providers ?? []) as never[]),
      ],
    });
    const table = TestBed.runInInjectionContext(() => new NgxSmartTableComponent<Row>());
    setInputSignal(table, 'data', options.data ?? DATA);
    setInputSignal(table, 'columns', options.columns ?? COLUMNS);
    if (options.serverSide !== undefined) setInputSignal(table, 'serverSide', options.serverSide);
    if (options.totalItems !== undefined) setInputSignal(table, 'totalItems', options.totalItems);
    if (options.pageSize !== undefined) table.pageSize.set(options.pageSize);
    if (options.selectionMode !== undefined) setInputSignal(table, 'selectionMode', options.selectionMode);
    if (options.sortable !== undefined) setInputSignal(table, 'sortable', options.sortable);
    if (options.showSearch !== undefined) setInputSignal(table, 'showSearch', options.showSearch);
    if (options.showExport !== undefined) setInputSignal(table, 'showExport', options.showExport);
    if (options.exportFormats !== undefined) setInputSignal(table, 'exportFormats', options.exportFormats);
    if (options.overscan !== undefined) setInputSignal(table, 'overscan', options.overscan);
    return table;
  }

  it('respects global defaults provided by provideEasyDataGrid()', () => {
    const table = createTable({
      providers: [
        provideEasyDataGrid({
          theme: 'dark',
          size: 'compact',
          pageSize: 25,
          locale: 'fa-IR',
          accentColor: '#10b981',
        }),
      ],
    });

    expect(table.resolvedTheme()).toBe('dark');
    expect(table.resolvedSize()).toBe('compact');
    expect(table.pageSize()).toBe(25);
    expect(table.resolvedDir()).toBe('rtl');
    expect(table.resolvedAccentColor()).toBe('#10b981');
  });

  it('handles sorting, filtering, selection, column visibility, drag-drop, and Excel/CSV export', () => {
    const table = createTable({ selectionMode: 'multiple', pageSize: 2 });

    // Pagination
    expect(table.renderedRows().map((r) => r.id)).toEqual([1, 2]);
    table.goToPage(2);
    expect(table.renderedRows().map((r) => r.id)).toEqual([3, 4]);

    // Sorting
    table.onSortClick(COLUMNS[3]!); // salary asc
    table.goToPage(1);
    expect(table.renderedRows().map((r) => r.id)).toEqual([4, 2]);

    // Filtering
    table.onSearchInput({ target: { value: 'Admin' } } as unknown as Event);
    expect(table.processedRows().map((r) => r.id)).toEqual([1, 3]);

    // Selection
    table.toggleSelectAll();
    expect(table.selectedRows()).toHaveLength(2);

    // Column visibility
    table.toggleColumnVisibility('role');
    expect(table.visibleColumns().map((c) => c.key)).toEqual(['id', 'name', 'salary']);

    // Drag & Drop column reorder
    const dropEvent = { preventDefault: () => {} } as unknown as DragEvent;
    table.onColumnDragStart({ dataTransfer: null } as unknown as DragEvent, 'salary');
    table.onColumnDrop(dropEvent, 'name');
    expect(table.visibleColumns().map((c) => c.key)).toEqual(['id', 'salary', 'name']);

    // Export CSV & Excel excluding hidden 'role' column and using selected rows
    const csv = table.exportCsv();
    expect(csv).not.toContain('Role');
    expect(csv).toContain('Reza');

    const xls = table.exportExcel();
    expect(xls).toContain('<Worksheet ss:Name="DataGrid">');
    expect(xls).toContain('<Data ss:Type="Number">5000</Data>');
  });

  it('emits server-side queryChange on page, sort, and search without slicing locally', () => {
    const table = createTable({
      data: DATA.slice(0, 2),
      serverSide: true,
      totalItems: 120,
      pageSize: 2,
    });

    const queries: GridQueryState[] = [];
    const sub = table.queryChange.subscribe((q) => queries.push(q));

    expect(table.paginationInfo().totalPages).toBe(60);
    table.goToPage(3);
    table.onSortClick(COLUMNS[1]!);
    table.onSearchInput({ target: { value: 'Sara' } } as unknown as Event);

    expect(queries).toHaveLength(3);
    expect(queries[0]?.page).toBe(3);
    expect(queries[1]?.sort).toEqual({ key: 'name', direction: 'asc' });
    expect(queries[2]?.page).toBe(1);
    expect(queries[2]?.search).toBe('Sara');
    sub.unsubscribe();
  });

  it('controls sortable, showSearch, exportFormats, two-way filter/sort models, and overscan via props', () => {
    const table = createTable({
      sortable: false,
      showSearch: false,
      exportFormats: ['excel'],
      overscan: 2,
    });

    expect(table.resolvedSortable()).toBe(false);
    expect(table.isColumnSortable(COLUMNS[0]!)).toBe(false);
    expect(table.resolvedShowSearch()).toBe(false);
    expect(table.canExportFormat('csv')).toBe(false);
    expect(table.canExportFormat('excel')).toBe(true);

    // Clicking sort when sortable=false is ignored
    table.onSortClick(COLUMNS[3]!);
    expect(table.sort()).toBeNull();
    expect(table.processedRows().map((r) => r.id)).toEqual([1, 2, 3, 4]);

    // Enabling sortable makes two-way sort model sort rows
    setInputSignal(table, 'sortable', true);
    table.sort.set({ key: 'salary', direction: 'desc' });
    expect(table.processedRows().map((r) => r.id)).toEqual([3, 1, 2, 4]);

    // Controlled search and columnFilters models filter rows directly
    table.search.set('Admin');
    table.columnFilters.set({ name: 'Sara' });
    expect(table.processedRows().map((r) => r.id)).toEqual([1]);

    // Overscan prop drives virtualWindow
    setInputSignal(table, 'viewportHeight', 92);
    setInputSignal(table, 'overscan', 1);
    table.search.set('');
    table.columnFilters.set({});
    expect(table.virtualWindow().items).toHaveLength(3); // 2 visible + 1 overscan below
  });

  it('compiles component template cleanly via Angular compiler without errors', async () => {
    const { parseTemplate } = await import('@angular/compiler');
    const { NGX_SMART_TABLE_TEMPLATE } = await import('../src/components/ngx-smart-table.template');
    const parsed = parseTemplate(NGX_SMART_TABLE_TEMPLATE, 'ngx-smart-table.component.html');
    expect(parsed.errors ?? []).toEqual([]);
    expect(parsed.nodes.length).toBeGreaterThan(0);
  });
});
