# Getting Started & Custom Cells

`angular-smart-table-pro` gives you a complete, zero-dependency Angular DataGrid with just `[data]` and `[columns]`.

## 1. Install

```bash
npm install angular-smart-table-pro
```

## 2. Defining Columns (`DataGridColumn<T>`)

Every column only needs `key` and `header`. Nested dot-paths like `'profile.email'` work automatically:

```typescript
import type { DataGridColumn } from 'angular-smart-table-pro';

interface Order {
  id: number;
  customer: { name: string; city: string };
  total: number;
  paid: boolean;
  status: 'Paid' | 'Pending' | 'Refunded';
}

export const ORDER_COLUMNS: DataGridColumn<Order>[] = [
  { key: 'id', header: '#', type: 'number', width: '70px' },
  { key: 'customer.name', header: 'Customer' },
  { key: 'customer.city', header: 'City', visible: false }, // hidden by default, toggleable in Columns menu!
  {
    key: 'total',
    header: 'Total',
    type: 'number',
    align: 'end',
    format: (v) => `$${Number(v).toLocaleString()}`,
  },
  { key: 'paid', header: 'Paid', type: 'boolean', align: 'center' },
  {
    key: 'status',
    header: 'Status',
    type: 'badge',
    align: 'center',
    badgeTone: (v) => (v === 'Paid' ? 'success' : v === 'Pending' ? 'warning' : 'danger'),
  },
];
```

## 3. Custom Cell Templates (`ng-template[ngxTableCell]`)

Import `NgxTableCellDirective` to render buttons, avatars, or links in any column:

```typescript
import { Component, signal } from '@angular/core';
import { NgxSmartTableComponent, NgxTableCellDirective } from 'angular-smart-table-pro';

@Component({
  standalone: true,
  imports: [NgxSmartTableComponent, NgxTableCellDirective],
  template: `
    <ngx-smart-table [data]="orders()" [columns]="columns">
      <ng-template ngxTableCell="actions" let-row>
        <button (click)="edit(row); $event.stopPropagation()">Edit</button>
      </ng-template>
    </ngx-smart-table>
  `,
})
export class OrdersComponent {
  // ...
}
```

## 4. Global App Configuration (`provideEasyDataGrid`)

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
      accentColor: '#4f46e5',
      striped: true,
    }),
  ],
};
```
