import { describe, expect, it } from 'vitest';
import { buildCsvContent, buildExcelXmlContent } from '../src/core/export-utils';
import type { DataGridColumn } from '../src/core/types';

interface Item {
  readonly id: number;
  readonly title: string;
  readonly amount: number;
  readonly secret: string;
}

const COLS: DataGridColumn<Item>[] = [
  { key: 'id', header: 'ID', type: 'number' },
  { key: 'title', header: 'Title' },
  { key: 'amount', header: 'Amount', type: 'number' },
  { key: 'secret', header: 'Secret', visible: false },
];

const ROWS: Item[] = [
  { id: 1, title: 'گزارش "فروش", آبان', amount: 1250, secret: 'hidden-1' },
  { id: 2, title: 'Invoice #2', amount: 480, secret: 'hidden-2' },
];

describe('CSV and Excel SpreadsheetML Export', () => {
  it('exports UTF-8 BOM RFC-4180 CSV excluding hidden columns', () => {
    const csv = buildCsvContent(ROWS, COLS);
    expect(csv.startsWith('\uFEFFID,Title,Amount\r\n')).toBe(true);
    expect(csv).toContain('"گزارش ""فروش"", آبان"');
    expect(csv).not.toContain('hidden-1');
  });

  it('exports valid Excel SpreadsheetML XML with typed cells and header style', () => {
    const xls = buildExcelXmlContent(ROWS, COLS, { sheetName: 'Sales' });
    expect(xls).toContain('<Worksheet ss:Name="Sales">');
    expect(xls).toContain('<Data ss:Type="Number">1250</Data>');
    expect(xls).toContain('<Data ss:Type="String">Invoice #2</Data>');
    expect(xls).not.toContain('hidden-2');
  });
});
