# angular-smart-table-pro

[![npm version](https://img.shields.io/npm/v/angular-smart-table-pro.svg)](https://www.npmjs.com/package/angular-smart-table-pro)
[![license](https://img.shields.io/npm/l/angular-smart-table-pro.svg)](./LICENSE)
[![Angular](https://img.shields.io/badge/Angular-17.2%2B%20%7C%20Signals%20%7C%20Zoneless%20%7C%20SSR-dd0031.svg)](https://angular.dev/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-10b981.svg)](#features)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](https://www.typescriptlang.org/)

**A professional, extensible Angular Smart Table & DataGrid in 2 lines of code.**  
Built from the ground up with **Angular Signals**, **Zoneless & SSR** safety, and **zero external runtime dependencies** (no `@angular/material`, no `@angular/cdk`, no `xlsx` bloat).

---

## Screenshots

### 1. Desktop Smart Table (Filters, Drag & Drop, Selection, Column Chooser, Excel/CSV)
![Smart Table Desktop Overview](https://raw.githubusercontent.com/rezasalehidev/angular-smart-table-pro/main/docs/screenshots/datagrid-desktop-overview.jpg)

### 2. Virtual Scrolling (10,000+ Rows), Dark Mode & Responsive Mobile Cards
![Virtual Scroll, Dark Mode, and Responsive Mobile Cards](https://raw.githubusercontent.com/rezasalehidev/angular-smart-table-pro/main/docs/screenshots/datagrid-dark-mobile-virtual.jpg)

---

## Features

| Feature | Included Out of the Box |
| :--- | :--- |
| **Server-Side Pagination, Sort & Filter** | `[serverSide]="true"`, `[totalItems]`, `[loading]`, `(queryChange)` |
| **Sorting & Filtering** | Single-click ascending/descending/reset + global search + `[showColumnFilters]="true"` |
| **Column Visibility** | Built-in toolbar **Columns** chooser popover + Reset button |
| **Drag & Drop Columns** | Native HTML5 column reordering (`[draggableColumns]="true"`, `(columnsChange)`) |
| **Row Selection** | `selectionMode="multiple" \| "single" \| "none"` + `[(selectedRows)]` Signal model |
| **Export to Excel & CSV** | Built-in UTF-8 BOM CSV (Persian/Unicode safe) + styled Excel `.xls` workbook |
| **Virtual Scrolling** | `[virtualScroll]="true"` O(1) windowing for 10,000+ rows at 60fps |
| **Responsive Design** | Automatic mobile stacked cards (`responsive="auto" \| "cards" \| "scroll"`) |
| **Custom Cell Templates** | `<ng-template ngxTableCell="status" let-row let-value="value">` |

---

## Installation

```bash
npm install angular-smart-table-pro
# or
pnpm add angular-smart-table-pro
```

Requires Angular `>=17.2.0` (`@angular/core`, `@angular/common`).

---

## Quick Start (2 Lines)

```typescript
import { Component, signal } from '@angular/core';
import { NgxSmartTableComponent, type DataGridColumn } from 'angular-smart-table-pro';

interface User {
  id: number;
  name: string;
  role: string;
  salary: number;
  status: 'Active' | 'Pending';
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [NgxSmartTableComponent],
  template: `
    <ngx-smart-table
      [data]="users()"
      [columns]="columns"
      selectionMode="multiple"
      [(selectedRows)]="selected"
      [showColumnFilters]="true"
    />
  `,
})
export class UsersComponent {
  readonly selected = signal<readonly User[]>([]);

  readonly columns: DataGridColumn<User>[] = [
    { key: 'name', header: 'Member' },
    { key: 'role', header: 'Role' },
    { key: 'salary', header: 'Salary', type: 'number', align: 'end', format: (v) => `$${v}` },
    {
      key: 'status',
      header: 'Status',
      type: 'badge',
      badgeTone: (v) => (v === 'Active' ? 'success' : 'warning'),
    },
  ];

  readonly users = signal<User[]>([
    { id: 1, name: 'Sara Ahmadi', role: 'Admin', salary: 4850, status: 'Active' },
    { id: 2, name: 'Reza Salehi', role: 'Architect', salary: 5400, status: 'Active' },
    { id: 3, name: 'Nima Karimi', role: 'Editor', salary: 3600, status: 'Pending' },
  ]);
}
```

---

## Feature Guides & Examples

### 1. Server-Side Pagination, Sorting & Filtering

```html
<ngx-smart-table
  [data]="rows()"
  [columns]="columns"
  [serverSide]="true"
  [totalItems]="totalCount()"
  [loading]="isLoading()"
  [(page)]="page"
  [(pageSize)]="pageSize"
  (queryChange)="fetchFromApi($event)"
/>
```

```typescript
fetchFromApi(query: GridQueryState): void {
  // query = { page: 2, pageSize: 10, search: 'ali', filters: { role: 'Admin' }, sort: { key: 'salary', direction: 'desc' } }
  this.api.getUsers(query).subscribe((res) => {
    this.rows.set(res.items);
    this.totalCount.set(res.total);
  });
}
```

### 2. Custom Cell Templates (`ngxTableCell`)

```html
<ngx-smart-table [data]="users()" [columns]="columns">
  <ng-template ngxTableCell="name" let-row>
    <div class="user-cell">
      <img [src]="row.avatar" width="28" height="28" />
      <span>{{ row.name }}</span>
    </div>
  </ng-template>
</ngx-smart-table>
```

### 3. Virtual Scrolling (10,000+ Rows)

```html
<ngx-smart-table
  [data]="massiveDataset()"
  [columns]="columns"
  [virtualScroll]="true"
  [rowHeight]="44"
  [viewportHeight]="440"
/>
```

### 4. Global App Defaults (`provideEasyDataGrid`)

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideEasyDataGrid } from 'angular-smart-table-pro';

export const appConfig: ApplicationConfig = {
  providers: [
    provideEasyDataGrid({
      theme: 'auto',
      size: 'md',
      responsive: 'auto',
      pageSize: 25,
      accentColor: '#10b981',
      striped: true,
    }),
  ],
};
```

---

## Documentation Guides

- [**Getting Started & Custom Cells**](./docs/getting-started.md) — Setup, nested dot-path keys (`profile.email`), `ngxTableCell`, `provideEasyDataGrid`
- [**Server-Side Pagination, Sort & Filter**](./docs/server-side-pagination.md) — `queryChange` payload, `loading` state, and Angular `HttpClient` integration
- [**Virtual Scroll, Drag-Drop & Excel/CSV Export**](./docs/virtual-scroll-and-export.md) — Handling 10k+ rows, exporting selected rows, and column visibility
- [**Responsive Cards & Custom Themes**](./docs/theming-and-responsive.md) — Mobile card mode, Dark/Auto themes, `accentColor`, and `--nst-*` CSS variables

---

## API Reference

### Inputs (`NgxSmartTableComponent`)

| Input | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `data` *(required)* | `ReadonlyArray<T>` | — | Array of row objects |
| `columns` *(required)* | `ReadonlyArray<DataGridColumn<T>>` | — | Column definitions |
| `rowKey` | `string` | `'id'` | Unique key property for selection & tracking |
| `serverSide` | `boolean` | `false` | Delegate sorting/filtering/paging to backend via `queryChange` |
| `totalItems` | `number \| null` | `null` | Total server row count when `serverSide` is `true` |
| `loading` | `boolean` | `false` | Show top animated loading bar |
| `pageable` | `boolean` | `true` | Enable pagination bar |
| `page` (model) | `number` | `1` | Current 1-based page (`[(page)]`) |
| `pageSize` (model) | `number` | `10` | Rows per page (`[(pageSize)]`) |
| `pageSizeOptions` | `number[]` | `[5, 10, 25, 50, 100]` | Page size selector options |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | `'none'` | Row selection mode |
| `selectedRows` (model) | `ReadonlyArray<T>` | `[]` | Selected rows Signal model (`[(selectedRows)]`) |
| `virtualScroll` | `boolean` | `false` | Enable O(1) virtual row windowing |
| `rowHeight` | `number` | `46` | Fixed row height (px) for virtual scrolling |
| `viewportHeight` | `number` | `420` | Scroll container height (px) for virtual scrolling |
| `overscan` | `number` | `4` | Extra rows rendered above/below virtual viewport |
| `sortable` | `boolean` | `true` | Enable or disable column sorting table-wide |
| `sort` (model) | `SortState \| null` | `null` | Active sort state (`[(sort)]`) |
| `search` (model) | `string` | `''` | Global search term (`[(search)]`) |
| `columnFilters` (model) | `Record<string, string>` | `{}` | Per-column filter values (`[(columnFilters)]`) |
| `showToolbar` | `boolean` | `true` | Show search, column chooser, and export toolbar |
| `showSearch` | `boolean` | `true` | Show global search input inside toolbar |
| `showColumnFilters` | `boolean` | `false` | Show per-column filter inputs under headers |
| `showColumnChooser` | `boolean` | `true` | Show column visibility dropdown |
| `showExport` | `boolean` | `true` | Show export buttons in toolbar |
| `exportFormats` | `Array<'csv' \| 'excel'>` | `['csv', 'excel']` | Control which export buttons are displayed |
| `exportFileName` | `string` | `'table-export'` | Base filename for downloaded CSV/Excel files |
| `draggableColumns` | `boolean` | `true` | Allow drag-and-drop column reordering |
| `stickyHeader` | `boolean` | `true` | Stick table header when scrolling |
| `striped` | `boolean` | `false` | Alternating row shading |
| `emptyText` | `string` | `''` | Custom message shown when no rows match |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Visual color scheme |
| `size` | `'compact' \| 'md' \| 'comfortable'` | `'md'` | Cell density |
| `responsive` | `'auto' \| 'scroll' \| 'cards'` | `'auto'` | Mobile card stacking vs horizontal scroll |
| `accentColor` | `string \| null` | `null` | Custom brand accent color |
| `locale` / `dir` | `string` / `'auto' \| 'ltr' \| 'rtl'` | `'en-US'` / `'auto'` | Localization & RTL support (supports `'fa-IR'`) |

### Outputs

| Output | Payload | Description |
| :--- | :--- | :--- |
| `queryChange` | `GridQueryState` | Fires on page, pageSize, search, column filter, or sort changes |
| `sortChange` | `SortState \| null` | Fires when `sort` model changes |
| `searchChange` | `string` | Fires when `search` model changes |
| `columnFiltersChange` | `Record<string, string>` | Fires when `columnFilters` model changes |
| `rowClick` | `T` | Fires when a user clicks a row |
| `columnsChange` | `DataGridColumn<T>[]` | Fires when columns are reordered or reset |

---

## Development & Testing

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

---

## License

MIT © [Reza Salehi](./LICENSE)
