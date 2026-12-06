# Server-Side Pagination, Sorting & Filtering

When your dataset has thousands or millions of rows in a database, set `[serverSide]="true"`.

In `serverSide` mode:
- The table does **not** slice, filter, or sort `data()` locally.
- Every change to `page`, `pageSize`, global `search`, per-column `filters`, or `sort` emits `(queryChange)` with the complete `GridQueryState`.
- `[totalItems]` controls the pagination summary and page buttons.

## Example with Angular `HttpClient` & Signals

```typescript
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  NgxSmartTableComponent,
  type DataGridColumn,
  type GridQueryState,
} from 'angular-smart-table-pro';

@Component({
  standalone: true,
  imports: [NgxSmartTableComponent],
  template: `
    <ngx-smart-table
      [data]="rows()"
      [columns]="columns"
      [serverSide]="true"
      [totalItems]="total()"
      [loading]="loading()"
      [showColumnFilters]="true"
      [(page)]="page"
      [(pageSize)]="pageSize"
      (queryChange)="loadUsers($event)"
    />
  `,
})
export class ServerUsersComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly rows = signal<any[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly page = signal(1);
  readonly pageSize = signal(10);

  readonly columns: DataGridColumn<any>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
  ];

  ngOnInit(): void {
    this.loadUsers({
      page: 1,
      pageSize: 10,
      search: '',
      filters: {},
      sort: null,
    });
  }

  loadUsers(q: GridQueryState): void {
    this.loading.set(true);
    let params = new HttpParams()
      .set('page', q.page)
      .set('pageSize', q.pageSize)
      .set('search', q.search);

    if (q.sort) {
      params = params.set('sortBy', q.sort.key).set('sortDir', q.sort.direction);
    }

    this.http
      .get<{ items: any[]; total: number }>('/api/users', { params })
      .subscribe({
        next: (res) => {
          this.rows.set(res.items);
          this.total.set(res.total);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
```
