import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const TABLE_INPUTS = [
  'data',
  'columns',
  'rowKey',
  'serverSide',
  'totalItems',
  'loading',
  'pageable',
  'page',
  'pageSize',
  'pageSizeOptions',
  'selectionMode',
  'selectedRows',
  'virtualScroll',
  'rowHeight',
  'viewportHeight',
  'overscan',
  'showToolbar',
  'showSearch',
  'showColumnFilters',
  'showColumnChooser',
  'showExport',
  'exportFormats',
  'sortable',
  'draggableColumns',
  'stickyHeader',
  'striped',
  'exportFileName',
  'emptyText',
  'theme',
  'size',
  'responsive',
  'dir',
  'locale',
  'accentColor',
  'search',
  'columnFilters',
  'sort',
];

const TABLE_OUTPUTS = {
  pageChange: 'pageChange',
  pageSizeChange: 'pageSizeChange',
  selectedRowsChange: 'selectedRowsChange',
  searchChange: 'searchChange',
  columnFiltersChange: 'columnFiltersChange',
  sortChange: 'sortChange',
  queryChange: 'queryChange',
  rowClick: 'rowClick',
  columnsChange: 'columnsChange',
};

function buildInputsObject(names, requiredSet = new Set()) {
  return `{\n${names
    .map(
      (n) =>
        `    ${n}: { classPropertyName: "${n}", publicName: "${n}", isSignal: true, isRequired: ${requiredSet.has(n)}, transformFunction: null }`,
    )
    .join(',\n')}\n  }`;
}

function buildIvyDeclarations(isEsm) {
  const header = isEsm
    ? `import * as __ngCore from '@angular/core';\nimport { NgTemplateOutlet as __NgTemplateOutlet } from '@angular/common';`
    : `const __ngCore = require('@angular/core');\nconst __ngCommon = require('@angular/common');`;
  const outletRef = isEsm ? '__NgTemplateOutlet' : '__ngCommon.NgTemplateOutlet';

  const cellRef = isEsm ? 'NgxTableCellDirective' : 'exports.NgxTableCellDirective';
  const tableRef = isEsm ? 'NgxSmartTableComponent' : 'exports.NgxSmartTableComponent';

  const cellBlock = `${header}
${cellRef}.ɵfac = __ngCore.ɵɵngDeclareFactory({
  minVersion: "12.0.0",
  version: "19.2.25",
  ngImport: __ngCore,
  type: ${cellRef},
  deps: [],
  target: __ngCore.ɵɵFactoryTarget.Directive
});
${cellRef}.ɵdir = __ngCore.ɵɵngDeclareDirective({
  minVersion: "17.2.0",
  version: "19.2.25",
  type: ${cellRef},
  isStandalone: true,
  selector: "ng-template[ngxTableCell]",
  inputs: ${buildInputsObject(['ngxTableCell'], new Set(['ngxTableCell']))},
  ngImport: __ngCore
});`;

  const tableBlock = `
${tableRef}.ɵfac = __ngCore.ɵɵngDeclareFactory({
  minVersion: "12.0.0",
  version: "19.2.25",
  ngImport: __ngCore,
  type: ${tableRef},
  deps: [],
  target: __ngCore.ɵɵFactoryTarget.Component
});
${tableRef}.ɵcmp = __ngCore.ɵɵngDeclareComponent({
  minVersion: "17.2.0",
  version: "19.2.25",
  type: ${tableRef},
  isStandalone: true,
  selector: "ngx-smart-table",
  inputs: ${buildInputsObject(TABLE_INPUTS, new Set(['data', 'columns']))},
  outputs: ${JSON.stringify(TABLE_OUTPUTS)},
  host: {
    properties: {
      "attr.data-theme": "resolvedTheme()",
      "attr.data-size": "resolvedSize()",
      "attr.data-responsive": "resolvedResponsive()",
      "attr.dir": "resolvedDir()",
      "style.--nst-accent": "resolvedAccentColor()"
    },
    classAttribute: "nst-host"
  },
  queries: [
    { propertyName: "cellTemplates", predicate: ${cellRef}, descendants: true, isSignal: true }
  ],
  exportAs: ["ngxSmartTable"],
  ngImport: __ngCore,
  template: NGX_SMART_TABLE_TEMPLATE,
  styles: [NGX_SMART_TABLE_STYLES],
  dependencies: [
    { kind: "directive", type: ${outletRef}, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }
  ],
  changeDetection: __ngCore.ChangeDetectionStrategy.OnPush,
  encapsulation: __ngCore.ViewEncapsulation.None
});`;

  return { cellBlock, tableBlock };
}

function patchBundle(filePath, isEsm) {
  if (!fs.existsSync(filePath)) return;
  let source = fs.readFileSync(filePath, 'utf8');
  const { cellBlock, tableBlock } = buildIvyDeclarations(isEsm);

  const cellPat = /(?:exports\.)?NgxTableCellDirective\s*=\s*__decorateClass\(\[[\s\S]*?\],\s*(?:exports\.)?NgxTableCellDirective\);/;
  const tablePat = /(?:exports\.)?NgxSmartTableComponent\s*=\s*__decorateClass\(\[[\s\S]*?\],\s*(?:exports\.)?NgxSmartTableComponent\);/;

  if (!cellPat.test(source) || !tablePat.test(source)) {
    throw new Error(`Could not locate directive/component decorate blocks in ${filePath}`);
  }
  source = source.replace(cellPat, cellBlock).replace(tablePat, tableBlock);
  fs.writeFileSync(filePath, source);
}

function patchDts(filePath) {
  if (!fs.existsSync(filePath)) return;
  let dts = fs.readFileSync(filePath, 'utf8');

  if (!dts.includes('NgxTableCellDirective.ɵdir')) {
    dts = dts.replace(
      /declare class NgxTableCellDirective<[^\n]+>\s*\{/,
      (m) => `${m}
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<NgxTableCellDirective<any>, never>;
    static ɵdir: _angular_core.ɵɵDirectiveDeclaration<NgxTableCellDirective<any>, "ng-template[ngxTableCell]", never, { "ngxTableCell": { readonly alias: "ngxTableCell"; readonly required: true; }; }, {}, never, never, true, never>;`,
    );
  }

  if (!dts.includes('NgxSmartTableComponent.ɵcmp')) {
    const inputsType = TABLE_INPUTS.map(
      (n) =>
        `"${n}": { readonly alias: "${n}"; readonly required: ${n === 'data' || n === 'columns'}; }`,
    ).join('; ');
    const outputsType = Object.keys(TABLE_OUTPUTS)
      .map((n) => `"${n}": "${n}"`)
      .join('; ');

    dts = dts.replace(
      /declare class NgxSmartTableComponent<[^\n]+>\s*\{/,
      (m) => `${m}
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<NgxSmartTableComponent<any>, never>;
    static ɵcmp: _angular_core.ɵɵComponentDeclaration<NgxSmartTableComponent<any>, "ngx-smart-table", ["ngxSmartTable"], { ${inputsType} }, { ${outputsType} }, ["cellTemplates"], never, true, never>;`,
    );
  }

  fs.writeFileSync(filePath, dts);
}

patchBundle(path.join(distDir, 'index.js'), true);
patchBundle(path.join(distDir, 'index.cjs'), false);
patchDts(path.join(distDir, 'index.d.ts'));
patchDts(path.join(distDir, 'index.d.cts'));
console.log('Emitted Angular Ivy partial declarations into dist/.');
