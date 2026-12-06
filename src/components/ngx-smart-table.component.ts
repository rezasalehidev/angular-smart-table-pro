import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  type TemplateRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { DEFAULT_DATAGRID_CONFIG, NGX_DATAGRID_CONFIG } from '../config/datagrid-config';
import {
  buildCsvContent,
  buildExcelXmlContent,
  triggerBrowserDownload,
} from '../core/export-utils';
import {
  computeVirtualWindow,
  filterRows,
  formatCellDisplay,
  paginateRows,
  reorderColumns,
  resolveCellValue,
  sortRows,
} from '../core/grid-engine';
import type {
  BadgeTone,
  DataGridColumn,
  ExportFormat,
  ExportOptions,
  GridQueryState,
  GridSize,
  GridTheme,
  ResponsiveMode,
  SelectionMode,
  SortState,
  TextDirection,
} from '../core/types';
import {
  NgxTableCellDirective,
  type TableCellTemplateContext,
} from '../directives/ngx-table-cell.directive';
import { NGX_SMART_TABLE_STYLES } from './ngx-smart-table.styles';
import { NGX_SMART_TABLE_TEMPLATE } from './ngx-smart-table.template';

@Component({
  selector: 'ngx-smart-table',
  exportAs: 'ngxSmartTable',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: NGX_SMART_TABLE_TEMPLATE,
  styles: [NGX_SMART_TABLE_STYLES],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'nst-host',
    '[attr.data-theme]': 'resolvedTheme()',
    '[attr.data-size]': 'resolvedSize()',
    '[attr.data-responsive]': 'resolvedResponsive()',
    '[attr.dir]': 'resolvedDir()',
    '[style.--nst-accent]': 'resolvedAccentColor()',
  },
})
export class NgxSmartTableComponent<T = Record<string, unknown>> {
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly injectedConfig = inject(NGX_DATAGRID_CONFIG, { optional: true });
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly cellTemplates = contentChildren(NgxTableCellDirective);

  readonly data = input.required<ReadonlyArray<T>>();
  readonly columns = input.required<ReadonlyArray<DataGridColumn<T>>>();
  readonly rowKey = input<string>('id');

  readonly serverSide = input<boolean>(false);
  readonly totalItems = input<number | null>(null);
  readonly loading = input<boolean>(false);
  readonly pageable = input<boolean>(true);
  readonly page = model<number>(1);
  readonly pageSize = model<number>(
    this.injectedConfig?.pageSize ?? DEFAULT_DATAGRID_CONFIG.pageSize,
  );
  readonly pageSizeOptions = input<ReadonlyArray<number> | undefined>(undefined);

  readonly selectionMode = input<SelectionMode>('none');
  readonly selectedRows = model<ReadonlyArray<T>>([]);

  readonly virtualScroll = input<boolean>(false);
  readonly rowHeight = input<number>(46);
  readonly viewportHeight = input<number>(420);
  readonly overscan = input<number>(4);

  readonly showToolbar = input<boolean | undefined>(undefined);
  readonly showSearch = input<boolean | undefined>(undefined);
  readonly showColumnFilters = input<boolean | undefined>(undefined);
  readonly showColumnChooser = input<boolean | undefined>(undefined);
  readonly showExport = input<boolean | undefined>(undefined);
  readonly exportFormats = input<ReadonlyArray<ExportFormat> | undefined>(undefined);
  readonly sortable = input<boolean | undefined>(undefined);
  readonly draggableColumns = input<boolean | undefined>(undefined);
  readonly stickyHeader = input<boolean | undefined>(undefined);
  readonly striped = input<boolean | undefined>(undefined);
  readonly exportFileName = input<string>('table-export');
  readonly emptyText = input<string>('');
  readonly theme = input<GridTheme | undefined>(undefined);
  readonly size = input<GridSize | undefined>(undefined);
  readonly responsive = input<ResponsiveMode | undefined>(undefined);
  readonly dir = input<TextDirection | undefined>(undefined);
  readonly locale = input<string | undefined>(undefined);
  readonly accentColor = input<string | null | undefined>(undefined);

  readonly queryChange = output<GridQueryState>();
  readonly rowClick = output<T>();
  readonly columnsChange = output<ReadonlyArray<DataGridColumn<T>>>();

  readonly search = model<string>('');
  readonly columnFilters = model<Readonly<Record<string, string>>>({});
  readonly sort = model<SortState | null>(null);
  readonly columnOrder = signal<ReadonlyArray<DataGridColumn<T>>>([]);
  readonly hiddenColumnKeys = signal<ReadonlySet<string>>(new Set());
  readonly columnChooserOpen = signal<boolean>(false);
  readonly draggedColumnKey = signal<string | null>(null);
  readonly dragOverColumnKey = signal<string | null>(null);
  readonly scrollTop = signal<number>(0);

  readonly resolvedTheme = computed<GridTheme>(
    () => this.theme() ?? this.injectedConfig?.theme ?? DEFAULT_DATAGRID_CONFIG.theme,
  );
  readonly resolvedSize = computed<GridSize>(
    () => this.size() ?? this.injectedConfig?.size ?? DEFAULT_DATAGRID_CONFIG.size,
  );
  readonly resolvedResponsive = computed<ResponsiveMode>(
    () =>
      this.responsive() ?? this.injectedConfig?.responsive ?? DEFAULT_DATAGRID_CONFIG.responsive,
  );
  readonly resolvedLocale = computed<string>(
    () => this.locale() ?? this.injectedConfig?.locale ?? DEFAULT_DATAGRID_CONFIG.locale,
  );
  readonly isPersianUi = computed<boolean>(() =>
    this.resolvedLocale().toLowerCase().startsWith('fa'),
  );
  readonly resolvedDir = computed<'ltr' | 'rtl'>(() => {
    const cfg = this.dir() ?? this.injectedConfig?.dir ?? DEFAULT_DATAGRID_CONFIG.dir;
    if (cfg === 'ltr' || cfg === 'rtl') return cfg;
    const loc = this.resolvedLocale().toLowerCase();
    return loc.startsWith('fa') || loc.startsWith('ar') || loc.startsWith('he') ? 'rtl' : 'ltr';
  });
  readonly resolvedAccentColor = computed<string | null>(
    () => this.accentColor() ?? this.injectedConfig?.accentColor ?? DEFAULT_DATAGRID_CONFIG.accentColor,
  );
  readonly resolvedShowToolbar = computed<boolean>(
    () =>
      this.showToolbar() ?? this.injectedConfig?.showToolbar ?? DEFAULT_DATAGRID_CONFIG.showToolbar,
  );
  readonly resolvedShowSearch = computed<boolean>(
    () => this.showSearch() ?? this.injectedConfig?.showSearch ?? DEFAULT_DATAGRID_CONFIG.showSearch,
  );
  readonly resolvedShowColumnFilters = computed<boolean>(
    () =>
      this.showColumnFilters() ??
      this.injectedConfig?.showColumnFilters ??
      DEFAULT_DATAGRID_CONFIG.showColumnFilters,
  );
  readonly resolvedShowColumnChooser = computed<boolean>(
    () =>
      this.showColumnChooser() ??
      this.injectedConfig?.showColumnChooser ??
      DEFAULT_DATAGRID_CONFIG.showColumnChooser,
  );
  readonly resolvedShowExport = computed<boolean>(
    () =>
      this.showExport() ?? this.injectedConfig?.showExport ?? DEFAULT_DATAGRID_CONFIG.showExport,
  );
  readonly resolvedExportFormats = computed<ReadonlyArray<ExportFormat>>(
    () =>
      this.exportFormats() ??
      this.injectedConfig?.exportFormats ??
      DEFAULT_DATAGRID_CONFIG.exportFormats,
  );
  readonly resolvedSortable = computed<boolean>(
    () => this.sortable() ?? this.injectedConfig?.sortable ?? DEFAULT_DATAGRID_CONFIG.sortable,
  );
  readonly resolvedDraggableColumns = computed<boolean>(
    () =>
      this.draggableColumns() ??
      this.injectedConfig?.draggableColumns ??
      DEFAULT_DATAGRID_CONFIG.draggableColumns,
  );
  readonly resolvedStickyHeader = computed<boolean>(
    () =>
      this.stickyHeader() ??
      this.injectedConfig?.stickyHeader ??
      DEFAULT_DATAGRID_CONFIG.stickyHeader,
  );
  readonly resolvedStriped = computed<boolean>(
    () => this.striped() ?? this.injectedConfig?.striped ?? DEFAULT_DATAGRID_CONFIG.striped,
  );
  readonly resolvedPageSizeOptions = computed<ReadonlyArray<number>>(
    () =>
      this.pageSizeOptions() ??
      this.injectedConfig?.pageSizeOptions ??
      DEFAULT_DATAGRID_CONFIG.pageSizeOptions,
  );

  readonly searchPlaceholder = computed<string>(() =>
    this.isPersianUi() ? 'جستجو در جدول...' : 'Search table...',
  );

  readonly orderedColumns = computed<ReadonlyArray<DataGridColumn<T>>>(() => {
    const custom = this.columnOrder();
    return custom.length > 0 ? custom : this.columns();
  });

  readonly visibleColumns = computed<ReadonlyArray<DataGridColumn<T>>>(() => {
    const hidden = this.hiddenColumnKeys();
    return this.orderedColumns().filter((col) => !hidden.has(col.key));
  });

  readonly totalColumnSpan = computed<number>(
    () => this.visibleColumns().length + (this.selectionMode() !== 'none' ? 1 : 0),
  );

  readonly processedRows = computed<ReadonlyArray<T>>(() => {
    const raw = this.data();
    if (this.serverSide()) {
      return raw;
    }
    const filtered = filterRows(raw, this.orderedColumns(), this.search(), this.columnFilters());
    return sortRows(filtered, this.orderedColumns(), this.resolvedSortable() ? this.sort() : null);
  });

  readonly paginationInfo = computed(() => {
    const rows = this.processedRows();
    if (this.serverSide()) {
      const total = this.totalItems() ?? rows.length;
      const safeSize = Math.max(1, this.pageSize());
      const totalPages = Math.max(1, Math.ceil(total / safeSize));
      const safePage = Math.min(totalPages, Math.max(1, this.page()));
      const startItem = total === 0 ? 0 : (safePage - 1) * safeSize + 1;
      const endItem = Math.min(total, startItem + rows.length - 1);
      return {
        items: rows,
        totalItems: total,
        totalPages,
        safePage,
        startItem,
        endItem: total === 0 ? 0 : endItem,
      };
    }

    if (!this.pageable()) {
      return {
        items: rows,
        totalItems: rows.length,
        totalPages: 1,
        safePage: 1,
        startItem: rows.length === 0 ? 0 : 1,
        endItem: rows.length,
      };
    }

    return paginateRows(rows, this.page(), this.pageSize());
  });

  readonly virtualWindow = computed(() =>
    computeVirtualWindow(this.processedRows(), {
      scrollTop: this.scrollTop(),
      viewportHeight: this.viewportHeight(),
      rowHeight: this.rowHeight(),
      overscan: Math.max(0, this.overscan()),
    }),
  );

  readonly renderedRows = computed<ReadonlyArray<T>>(() =>
    this.virtualScroll() ? this.virtualWindow().items : this.paginationInfo().items,
  );

  readonly visiblePageNumbers = computed<readonly number[]>(() => {
    const total = this.paginationInfo().totalPages;
    const current = this.paginationInfo().safePage;
    const maxButtons = 5;
    let start = Math.max(1, current - Math.floor(maxButtons / 2));
    const end = Math.min(total, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });

  readonly allVisibleSelected = computed<boolean>(() => {
    const visible = this.renderedRows();
    return visible.length > 0 && visible.every((row) => this.isRowSelected(row));
  });

  readonly someVisibleSelected = computed<boolean>(() => {
    const visible = this.renderedRows();
    return visible.some((row) => this.isRowSelected(row));
  });

  constructor() {
    effect(() => {
      const cols = this.columns();
      this.columnOrder.set([...cols]);
      const initialHidden = new Set(cols.filter((c) => c.visible === false).map((c) => c.key));
      this.hiddenColumnKeys.set(initialHidden);
    });

    if (this.isBrowser) {
      const closeChooser = () => {
        if (this.columnChooserOpen()) {
          this.columnChooserOpen.set(false);
        }
      };
      this.doc.addEventListener('click', closeChooser);
      this.destroyRef.onDestroy(() => this.doc.removeEventListener('click', closeChooser));
    }
  }

  getCellTemplate(key: string): TemplateRef<TableCellTemplateContext<T>> | null {
    const found = this.cellTemplates().find((item) => item.ngxTableCell() === key);
    return (found?.template as TemplateRef<TableCellTemplateContext<T>> | undefined) ?? null;
  }

  getRawCellValue(row: T, key: string): unknown {
    return resolveCellValue(row, key);
  }

  formatCell(row: T, col: DataGridColumn<T>): string {
    return formatCellDisplay(row, col);
  }

  getBadgeTone(row: T, col: DataGridColumn<T>): BadgeTone {
    const val = resolveCellValue(row, col.key);
    return col.badgeTone ? col.badgeTone(val, row) : 'neutral';
  }

  trackRow(index: number, row: T): unknown {
    const id = resolveCellValue(row, this.rowKey());
    return id !== undefined ? id : index;
  }

  isColumnVisible(key: string): boolean {
    return !this.hiddenColumnKeys().has(key);
  }

  isColumnSortable(col: DataGridColumn<T>): boolean {
    return this.resolvedSortable() && col.sortable !== false;
  }

  canExportFormat(format: ExportFormat): boolean {
    return this.resolvedShowExport() && this.resolvedExportFormats().includes(format);
  }

  toggleColumnChooser(event: Event): void {
    event.stopPropagation();
    this.columnChooserOpen.update((v) => !v);
  }

  toggleColumnVisibility(key: string): void {
    this.hiddenColumnKeys.update((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (this.visibleColumns().length > 1) {
        next.add(key);
      }
      return next;
    });
  }

  resetColumns(): void {
    const cols = this.columns();
    this.columnOrder.set([...cols]);
    this.hiddenColumnKeys.set(new Set(cols.filter((c) => c.visible === false).map((c) => c.key)));
    this.columnsChange.emit(this.orderedColumns());
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.search.set(value);
    this.page.set(1);
    this.emitQuery();
  }

  onColumnFilterInput(key: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.columnFilters.update((prev) => ({ ...prev, [key]: value }));
    this.page.set(1);
    this.emitQuery();
  }

  onSortClick(col: DataGridColumn<T>): void {
    if (!this.isColumnSortable(col)) return;
    const current = this.sort();
    let next: SortState | null;
    if (!current || current.key !== col.key) {
      next = { key: col.key, direction: 'asc' };
    } else if (current.direction === 'asc') {
      next = { key: col.key, direction: 'desc' };
    } else {
      next = null;
    }
    this.sort.set(next);
    this.emitQuery();
  }

  onColumnDragStart(event: DragEvent, key: string): void {
    if (!this.resolvedDraggableColumns()) return;
    this.draggedColumnKey.set(key);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', key);
    }
  }

  onColumnDragOver(event: DragEvent, key: string): void {
    if (!this.resolvedDraggableColumns() || !this.draggedColumnKey()) return;
    event.preventDefault();
    this.dragOverColumnKey.set(key);
  }

  onColumnDrop(event: DragEvent, targetKey: string): void {
    event.preventDefault();
    const sourceKey = this.draggedColumnKey();
    this.draggedColumnKey.set(null);
    this.dragOverColumnKey.set(null);
    if (!sourceKey || sourceKey === targetKey) return;

    const reordered = reorderColumns(this.orderedColumns(), sourceKey, targetKey);
    this.columnOrder.set(reordered);
    this.columnsChange.emit(reordered);
  }

  onColumnDragEnd(): void {
    this.draggedColumnKey.set(null);
    this.dragOverColumnKey.set(null);
  }

  isRowSelected(row: T): boolean {
    const key = resolveCellValue(row, this.rowKey());
    return this.selectedRows().some((item) => {
      if (key !== undefined) {
        return resolveCellValue(item, this.rowKey()) === key;
      }
      return item === row;
    });
  }

  toggleRowSelection(row: T): void {
    const mode = this.selectionMode();
    if (mode === 'none') return;
    if (mode === 'single') {
      this.selectedRows.set(this.isRowSelected(row) ? [] : [row]);
      return;
    }

    const key = resolveCellValue(row, this.rowKey());
    if (this.isRowSelected(row)) {
      this.selectedRows.update((list) =>
        list.filter((item) =>
          key !== undefined ? resolveCellValue(item, this.rowKey()) !== key : item !== row,
        ),
      );
    } else {
      this.selectedRows.update((list) => [...list, row]);
    }
  }

  toggleSelectAll(): void {
    if (this.selectionMode() !== 'multiple') return;
    const visible = this.renderedRows();
    if (this.allVisibleSelected()) {
      const visibleKeys = new Set(visible.map((r) => resolveCellValue(r, this.rowKey())));
      this.selectedRows.update((list) =>
        list.filter((item) => {
          const k = resolveCellValue(item, this.rowKey());
          return k !== undefined ? !visibleKeys.has(k) : !visible.includes(item);
        }),
      );
      return;
    }

    const merged = [...this.selectedRows()];
    for (const row of visible) {
      if (!this.isRowSelected(row)) {
        merged.push(row);
      }
    }
    this.selectedRows.set(merged);
  }

  onRowClicked(row: T): void {
    this.rowClick.emit(row);
  }

  goToPage(targetPage: number): void {
    const safe = Math.min(this.paginationInfo().totalPages, Math.max(1, targetPage));
    if (safe === this.page()) return;
    this.page.set(safe);
    this.emitQuery();
  }

  onPageSizeChange(event: Event): void {
    const nextSize = Number((event.target as HTMLSelectElement).value);
    if (!Number.isFinite(nextSize) || nextSize <= 0) return;
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.emitQuery();
  }

  onVirtualScroll(event: Event): void {
    if (!this.virtualScroll()) return;
    this.scrollTop.set((event.target as HTMLElement).scrollTop);
  }

  exportCsv(options: ExportOptions = {}): string {
    const rows =
      options.onlySelected && this.selectedRows().length > 0
        ? this.selectedRows()
        : this.selectedRows().length > 0
          ? this.selectedRows()
          : this.processedRows();
    const cols = this.orderedColumns().map((c) => ({
      ...c,
      visible: this.isColumnVisible(c.key),
    }));
    const csv = buildCsvContent(rows, cols, options);
    const file = `${options.fileName ?? this.exportFileName()}.csv`;
    if (this.isBrowser) {
      triggerBrowserDownload(csv, file, 'text/csv;charset=utf-8;', this.doc);
    }
    return csv;
  }

  exportExcel(options: ExportOptions = {}): string {
    const rows =
      options.onlySelected && this.selectedRows().length > 0
        ? this.selectedRows()
        : this.selectedRows().length > 0
          ? this.selectedRows()
          : this.processedRows();
    const cols = this.orderedColumns().map((c) => ({
      ...c,
      visible: this.isColumnVisible(c.key),
    }));
    const xml = buildExcelXmlContent(rows, cols, options);
    const file = `${options.fileName ?? this.exportFileName()}.xls`;
    if (this.isBrowser) {
      triggerBrowserDownload(xml, file, 'application/vnd.ms-excel;charset=utf-8;', this.doc);
    }
    return xml;
  }

  private emitQuery(): void {
    this.queryChange.emit({
      page: this.page(),
      pageSize: this.pageSize(),
      search: this.search(),
      filters: this.columnFilters(),
      sort: this.sort(),
    });
  }
}
