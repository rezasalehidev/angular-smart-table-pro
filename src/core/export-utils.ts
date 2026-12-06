import { formatCellDisplay, resolveCellValue } from './grid-engine';
import type { DataGridColumn, ExportOptions } from './types';

function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getExportableColumns<T>(
  columns: ReadonlyArray<DataGridColumn<T>>,
  includeHidden: boolean,
): DataGridColumn<T>[] {
  return columns.filter((col) => {
    if (col.exportable === false) return false;
    if (!includeHidden && col.visible === false) return false;
    return true;
  });
}

/**
 * Generates UTF-8 BOM-prefixed RFC 4180 CSV text (safe for Excel Persian & Unicode characters).
 */
export function buildCsvContent<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<DataGridColumn<T>>,
  options: ExportOptions = {},
): string {
  const cols = getExportableColumns(columns, Boolean(options.includeHiddenColumns));
  const headerLine = cols.map((c) => escapeCsvField(c.header)).join(',');
  const dataLines = rows.map((row) =>
    cols.map((col) => escapeCsvField(formatCellDisplay(row, col))).join(','),
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}

/**
 * Generates an Excel-compatible SpreadsheetML (.xls) XML workbook with styled header row and typed cells.
 */
export function buildExcelXmlContent<T>(
  rows: ReadonlyArray<T>,
  columns: ReadonlyArray<DataGridColumn<T>>,
  options: ExportOptions = {},
): string {
  const cols = getExportableColumns(columns, Boolean(options.includeHiddenColumns));
  const sheetName = escapeXml((options.sheetName ?? 'DataGrid').slice(0, 31));

  const headerCells = cols
    .map(
      (c) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(c.header)}</Data></Cell>`,
    )
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = cols
        .map((col) => {
          const raw = resolveCellValue(row, col.key);
          if (typeof raw === 'number' && Number.isFinite(raw) && !col.format) {
            return `<Cell><Data ss:Type="Number">${raw}</Data></Cell>`;
          }
          return `<Cell><Data ss:Type="String">${escapeXml(formatCellDisplay(row, col))}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#4F46E5" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="${sheetName}">
  <Table>
   <Row>${headerCells}</Row>
   ${bodyRows}
  </Table>
 </Worksheet>
</Workbook>`;
}

/**
 * Triggers a file download in browser environments safely (no-op in SSR).
 */
export function triggerBrowserDownload(
  content: string,
  fileName: string,
  mimeType: string,
  doc?: Document | null,
): void {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : null);
  if (!targetDoc || typeof URL === 'undefined' || typeof Blob === 'undefined') return;

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = targetDoc.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  targetDoc.body.appendChild(link);
  link.click();
  targetDoc.body.removeChild(link);
  URL.revokeObjectURL(url);
}
