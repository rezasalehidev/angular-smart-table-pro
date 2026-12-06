export type SortDirection = 'asc' | 'desc';

export type SelectionMode = 'none' | 'single' | 'multiple';

export type ResponsiveMode = 'auto' | 'scroll' | 'cards';

export type GridTheme = 'light' | 'dark' | 'auto';

export type GridSize = 'compact' | 'md' | 'comfortable';

export type CellAlign = 'start' | 'center' | 'end';

export type ColumnType = 'text' | 'number' | 'date' | 'boolean' | 'badge';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export type TextDirection = 'auto' | 'ltr' | 'rtl';

export type ExportFormat = 'csv' | 'excel';

export interface SortState {
  readonly key: string;
  readonly direction: SortDirection;
}

export interface DataGridColumn<T = Record<string, unknown>> {
  readonly key: (keyof T & string) | (string & {});
  readonly header: string;
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly visible?: boolean;
  readonly draggable?: boolean;
  readonly exportable?: boolean;
  readonly width?: string;
  readonly minWidth?: string;
  readonly align?: CellAlign;
  readonly type?: ColumnType;
  readonly format?: (value: unknown, row: T) => string;
  readonly badgeTone?: (value: unknown, row: T) => BadgeTone;
  readonly sortBy?: (a: T, b: T) => number;
}

export interface GridQueryState {
  readonly page: number;
  readonly pageSize: number;
  readonly search: string;
  readonly filters: Readonly<Record<string, string>>;
  readonly sort: SortState | null;
}

export interface VirtualScrollWindow<T> {
  readonly items: ReadonlyArray<T>;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly topSpacerPx: number;
  readonly bottomSpacerPx: number;
  readonly totalHeightPx: number;
}

export interface PaginationSlice<T> {
  readonly items: ReadonlyArray<T>;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly safePage: number;
  readonly startItem: number;
  readonly endItem: number;
}

export interface ExportOptions {
  readonly fileName?: string;
  readonly sheetName?: string;
  readonly onlySelected?: boolean;
  readonly includeHiddenColumns?: boolean;
}

export interface EasyDataGridConfig {
  readonly theme?: GridTheme;
  readonly size?: GridSize;
  readonly responsive?: ResponsiveMode;
  readonly dir?: TextDirection;
  readonly locale?: string;
  readonly pageSize?: number;
  readonly pageSizeOptions?: ReadonlyArray<number>;
  readonly showToolbar?: boolean;
  readonly showSearch?: boolean;
  readonly showColumnFilters?: boolean;
  readonly showColumnChooser?: boolean;
  readonly showExport?: boolean;
  readonly exportFormats?: ReadonlyArray<ExportFormat>;
  readonly sortable?: boolean;
  readonly draggableColumns?: boolean;
  readonly stickyHeader?: boolean;
  readonly striped?: boolean;
  readonly accentColor?: string | null;
}
