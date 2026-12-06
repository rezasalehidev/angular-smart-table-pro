# Virtual Scrolling, Drag-Drop & Excel/CSV Export

![Virtual Scroll, Dark Mode, and Responsive Mobile Cards](./screenshots/datagrid-dark-mobile-virtual.jpg)

## 1. Virtual Scrolling (10,000+ Rows at 60fps)

Enable `[virtualScroll]="true"` to render only the rows visible inside `[viewportHeight]` (plus a small overscan buffer):

```html
<ngx-smart-table
  [data]="tenThousandRows()"
  [columns]="columns"
  [virtualScroll]="true"
  [rowHeight]="46"
  [viewportHeight]="460"
/>
```

- Zero `@angular/cdk` dependency.
- Supports row selection, sorting, filtering, and export seamlessly.

## 2. Drag & Drop Column Reordering

Enabled by default (`[draggableColumns]="true"`):
- Drag any column header by its grip (`⋮⋮`) and drop it onto another column header.
- Listen to `(columnsChange)` to persist the user's preferred column order in `localStorage` or user settings.
- Disable dragging on a specific column with `{ key: 'id', header: 'ID', draggable: false }`.

## 3. Column Visibility Chooser

- The **Columns** button in the toolbar lets users show/hide any column dynamically or click **Reset**.
- Set `{ key: 'secret', header: 'Internal Note', visible: false }` to hide a column initially while keeping it available in the chooser.

## 4. Exporting to Excel (`.xls`) & CSV (`.csv`)

- Built-in **CSV** and **Excel** buttons export:
  - Currently **selected rows** (if any rows are checked), otherwise all **filtered & sorted rows**.
  - Only **currently visible & exportable** columns (`exportable: false` excludes action/button columns automatically!).
- **UTF-8 BOM** is included in CSV exports so Excel opens Persian/Arabic/Unicode text cleanly.
- You can also trigger export programmatically via a template reference:

```html
<ngx-smart-table #grid [data]="rows()" [columns]="columns" exportFileName="monthly-sales" />
<button (click)="grid.exportExcel({ sheetName: 'Sales', onlySelected: true })">
  Download Selected Excel
</button>
```
