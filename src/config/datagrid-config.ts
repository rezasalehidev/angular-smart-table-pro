import { InjectionToken, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type { EasyDataGridConfig } from '../core/types';

export const DEFAULT_DATAGRID_CONFIG: Required<EasyDataGridConfig> = {
  theme: 'light',
  size: 'md',
  responsive: 'auto',
  dir: 'auto',
  locale: 'en-US',
  pageSize: 10,
  pageSizeOptions: [5, 10, 25, 50, 100],
  showToolbar: true,
  showSearch: true,
  showColumnFilters: false,
  showColumnChooser: true,
  showExport: true,
  exportFormats: ['csv', 'excel'],
  sortable: true,
  draggableColumns: true,
  stickyHeader: true,
  striped: false,
  accentColor: null,
};

export const NGX_DATAGRID_CONFIG = new InjectionToken<EasyDataGridConfig>(
  'NGX_DATAGRID_CONFIG',
);

/**
 * Registers global defaults for all `<ngx-smart-table>` instances in an Angular application.
 */
export function provideEasyDataGrid(config: EasyDataGridConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: NGX_DATAGRID_CONFIG,
      useValue: config,
    },
  ]);
}
