export const NGX_SMART_TABLE_TEMPLATE = `
<div class="nst-shell">
  @if (resolvedShowToolbar()) {
    <div class="nst-toolbar">
      <div class="nst-toolbar-start">
        @if (resolvedShowSearch()) {
          <div class="nst-search-box">
            <svg class="nst-search-icon" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="M13 13l4 4" stroke-linecap="round" />
            </svg>
            <input
              type="search"
              class="nst-search-input"
              [value]="search()"
              [placeholder]="searchPlaceholder()"
              (input)="onSearchInput($event)"
            />
          </div>
        }

        @if (selectedRows().length > 0) {
          <span class="nst-selected-pill">
            {{ selectedRows().length }} {{ isPersianUi() ? 'مورد انتخاب‌شده' : 'selected' }}
          </span>
        }
      </div>

      <div class="nst-toolbar-actions">
        @if (resolvedShowColumnChooser()) {
          <div class="nst-dropdown-wrap">
            <button
              type="button"
              class="nst-btn"
              [class.nst-btn--active]="columnChooserOpen()"
              (click)="toggleColumnChooser($event)"
            >
              <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="2" y="3" width="16" height="14" rx="2" />
                <path d="M7.5 3v14M12.5 3v14" />
              </svg>
              <span>{{ isPersianUi() ? 'ستون‌ها' : 'Columns' }}</span>
            </button>

            @if (columnChooserOpen()) {
              <div class="nst-chooser-menu" (click)="$event.stopPropagation()">
                <div class="nst-chooser-head">
                  <span>{{ isPersianUi() ? 'نمایش ستون‌ها' : 'Visible Columns' }}</span>
                  <button type="button" class="nst-chooser-reset" (click)="resetColumns()">
                    {{ isPersianUi() ? 'بازنشانی' : 'Reset' }}
                  </button>
                </div>
                @for (col of orderedColumns(); track col.key) {
                  <label class="nst-chooser-item">
                    <input
                      type="checkbox"
                      [checked]="isColumnVisible(col.key)"
                      (change)="toggleColumnVisibility(col.key)"
                    />
                    <span>{{ col.header }}</span>
                  </label>
                }
              </div>
            }
          </div>
        }

        @if (canExportFormat('csv')) {
          <button type="button" class="nst-btn" (click)="exportCsv()">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5M4 15.5h12" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>CSV</span>
          </button>
        }
        @if (canExportFormat('excel')) {
          <button type="button" class="nst-btn nst-btn--accent" (click)="exportExcel()">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M10 3v9m0 0l-3.5-3.5M10 12l3.5-3.5M4 15.5h12" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>Excel</span>
          </button>
        }
      </div>
    </div>
  }

  <div
    class="nst-scroll-region"
    [class.nst-scroll-region--virtual]="virtualScroll()"
    [style.maxHeight.px]="virtualScroll() ? viewportHeight() : null"
    (scroll)="onVirtualScroll($event)"
  >
    @if (loading()) {
      <div class="nst-loading-bar" aria-label="Loading"></div>
    }

    <table class="nst-table" [class.nst-table--striped]="resolvedStriped()">
      <thead [class.nst-thead--sticky]="resolvedStickyHeader()">
        <tr>
          @if (selectionMode() !== 'none') {
            <th class="nst-th nst-th--select">
              @if (selectionMode() === 'multiple') {
                <input
                  type="checkbox"
                  class="nst-checkbox"
                  [checked]="allVisibleSelected()"
                  [indeterminate]="someVisibleSelected() && !allVisibleSelected()"
                  aria-label="Select all rows"
                  (change)="toggleSelectAll()"
                />
              }
            </th>
          }

          @for (col of visibleColumns(); track col.key) {
            <th
              class="nst-th"
              [style.width]="col.width ?? null"
              [style.minWidth]="col.minWidth ?? null"
              [class.nst-th--sortable]="isColumnSortable(col)"
              [class.nst-th--dragging]="draggedColumnKey() === col.key"
              [class.nst-th--drag-over]="dragOverColumnKey() === col.key"
              [attr.draggable]="resolvedDraggableColumns() && col.draggable !== false"
              (dragstart)="onColumnDragStart($event, col.key)"
              (dragover)="onColumnDragOver($event, col.key)"
              (drop)="onColumnDrop($event, col.key)"
              (dragend)="onColumnDragEnd()"
              (click)="onSortClick(col)"
            >
              <div class="nst-th-inner" [attr.data-align]="col.align ?? 'start'">
                @if (resolvedDraggableColumns() && col.draggable !== false) {
                  <span class="nst-drag-grip" aria-hidden="true">⋮⋮</span>
                }
                <span class="nst-th-title">{{ col.header }}</span>
                @if (isColumnSortable(col)) {
                  <span class="nst-sort-icon" [class.nst-sort-icon--active]="sort()?.key === col.key">
                    @if (sort()?.key === col.key && sort()?.direction === 'asc') {
                      ▲
                    } @else if (sort()?.key === col.key && sort()?.direction === 'desc') {
                      ▼
                    } @else {
                      ⇅
                    }
                  </span>
                }
              </div>
            </th>
          }
        </tr>

        @if (resolvedShowColumnFilters()) {
          <tr class="nst-filter-row">
            @if (selectionMode() !== 'none') {
              <th class="nst-th-filter"></th>
            }
            @for (col of visibleColumns(); track col.key) {
              <th class="nst-th-filter">
                @if (col.filterable !== false) {
                  <input
                    type="text"
                    class="nst-col-filter-input"
                    [value]="columnFilters()[col.key] ?? ''"
                    [placeholder]="(isPersianUi() ? 'فیلتر ' : 'Filter ') + col.header"
                    (input)="onColumnFilterInput(col.key, $event)"
                  />
                }
              </th>
            }
          </tr>
        }
      </thead>

      <tbody>
        @if (virtualScroll() && virtualWindow().topSpacerPx > 0) {
          <tr class="nst-spacer-row" aria-hidden="true">
            <td [attr.colspan]="totalColumnSpan()" [style.height.px]="virtualWindow().topSpacerPx"></td>
          </tr>
        }

        @for (row of renderedRows(); track trackRow($index, row); let rowIdx = $index) {
          <tr
            class="nst-tr"
            [class.nst-tr--selected]="isRowSelected(row)"
            [style.height.px]="virtualScroll() ? rowHeight() : null"
            (click)="onRowClicked(row)"
          >
            @if (selectionMode() !== 'none') {
              <td class="nst-td nst-td--select" (click)="$event.stopPropagation()">
                <input
                  [type]="selectionMode() === 'single' ? 'radio' : 'checkbox'"
                  class="nst-checkbox"
                  [checked]="isRowSelected(row)"
                  (change)="toggleRowSelection(row)"
                />
              </td>
            }

            @for (col of visibleColumns(); track col.key) {
              <td
                class="nst-td"
                [attr.data-label]="col.header"
                [attr.data-align]="col.align ?? 'start'"
              >
                @if (getCellTemplate(col.key); as tpl) {
                  <ng-container
                    [ngTemplateOutlet]="tpl"
                    [ngTemplateOutletContext]="{
                      $implicit: row,
                      row: row,
                      value: getRawCellValue(row, col.key),
                      index: rowIdx
                    }"
                  />
                } @else if (col.type === 'badge') {
                  <span class="nst-badge" [attr.data-tone]="getBadgeTone(row, col)">
                    {{ formatCell(row, col) }}
                  </span>
                } @else if (col.type === 'boolean') {
                  <span class="nst-bool" [class.nst-bool--true]="!!getRawCellValue(row, col.key)">
                    {{ getRawCellValue(row, col.key) ? '✓' : '—' }}
                  </span>
                } @else {
                  <span class="nst-cell-text" [class.nst-cell-num]="col.type === 'number'">
                    {{ formatCell(row, col) }}
                  </span>
                }
              </td>
            }
          </tr>
        } @empty {
          <tr>
            <td class="nst-empty" [attr.colspan]="totalColumnSpan()">
              {{ emptyText() || (isPersianUi() ? 'داده‌ای برای نمایش یافت نشد' : 'No matching records found') }}
            </td>
          </tr>
        }

        @if (virtualScroll() && virtualWindow().bottomSpacerPx > 0) {
          <tr class="nst-spacer-row" aria-hidden="true">
            <td [attr.colspan]="totalColumnSpan()" [style.height.px]="virtualWindow().bottomSpacerPx"></td>
          </tr>
        }
      </tbody>
    </table>
  </div>

  @if (!virtualScroll() && pageable()) {
    <div class="nst-pagination">
      <div class="nst-page-info">
        @if (isPersianUi()) {
          نمایش {{ paginationInfo().startItem }} تا {{ paginationInfo().endItem }} از {{ paginationInfo().totalItems }}
        } @else {
          Showing <strong>{{ paginationInfo().startItem }}–{{ paginationInfo().endItem }}</strong> of
          <strong>{{ paginationInfo().totalItems }}</strong>
        }
      </div>

      <div class="nst-page-controls">
        <label class="nst-pagesize-label">
          <span>{{ isPersianUi() ? 'تعداد:' : 'Rows:' }}</span>
          <select class="nst-pagesize-select" [value]="pageSize()" (change)="onPageSizeChange($event)">
            @for (opt of resolvedPageSizeOptions(); track opt) {
              <option [value]="opt" [selected]="opt === pageSize()">{{ opt }}</option>
            }
          </select>
        </label>

        <div class="nst-page-btns">
          <button
            type="button"
            class="nst-page-btn"
            [disabled]="paginationInfo().safePage <= 1"
            aria-label="Previous page"
            (click)="goToPage(paginationInfo().safePage - 1)"
          >
            {{ resolvedDir() === 'rtl' ? '›' : '‹' }}
          </button>

          @for (p of visiblePageNumbers(); track p) {
            <button
              type="button"
              class="nst-page-btn"
              [class.nst-page-btn--active]="p === paginationInfo().safePage"
              (click)="goToPage(p)"
            >
              {{ p }}
            </button>
          }

          <button
            type="button"
            class="nst-page-btn"
            [disabled]="paginationInfo().safePage >= paginationInfo().totalPages"
            aria-label="Next page"
            (click)="goToPage(paginationInfo().safePage + 1)"
          >
            {{ resolvedDir() === 'rtl' ? '‹' : '›' }}
          </button>
        </div>
      </div>
    </div>
  }
</div>
`;
