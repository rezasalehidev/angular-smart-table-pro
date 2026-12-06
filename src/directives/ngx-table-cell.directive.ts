import { Directive, TemplateRef, inject, input } from '@angular/core';

export interface TableCellTemplateContext<T = Record<string, unknown>> {
  readonly $implicit: T;
  readonly row: T;
  readonly value: unknown;
  readonly index: number;
}

/**
 * Marks a custom `<ng-template ngxTableCell="columnKey" let-row let-value="value">` for a column.
 */
@Directive({
  selector: 'ng-template[ngxTableCell]',
  standalone: true,
})
export class NgxTableCellDirective<T = Record<string, unknown>> {
  readonly ngxTableCell = input.required<string>();
  readonly template = inject(TemplateRef<TableCellTemplateContext<T>>);
}
