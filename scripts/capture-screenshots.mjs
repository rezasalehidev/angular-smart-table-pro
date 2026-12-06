import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '@angular/compiler';
import { NGX_SMART_TABLE_STYLES } from '../src/components/ngx-smart-table.styles.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'docs', 'screenshots');
const tmpHtmlDir = path.join(rootDir, '.tmp-screenshots');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

function wrapPage(badge, title, subtitle, bodyHtml, darkBg = false) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 30px 36px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: ${
        darkBg
          ? 'radial-gradient(circle at 12% 10%, #064e3b 0%, #090d1a 55%, #020617 100%)'
          : 'radial-gradient(circle at 12% 0%, #eef2ff 0%, #f8fafc 55%, #f1f5f9 100%)'
      };
      color: ${darkBg ? '#f8fafc' : '#0f172a'};
      min-height: 100vh;
    }
    .hero {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 1px solid ${darkBg ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)'};
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      background: ${darkBg ? 'rgba(16, 185, 129, 0.2)' : 'rgba(79, 70, 229, 0.12)'};
      color: ${darkBg ? '#34d399' : '#4338ca'};
      margin-bottom: 7px;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 23px;
      font-weight: 800;
      letter-spacing: -0.025em;
    }
    .sub {
      margin: 0;
      font-size: 13px;
      color: ${darkBg ? '#94a3b8' : '#475569'};
    }
    .meta {
      font-size: 11.5px;
      font-weight: 600;
      color: ${darkBg ? '#cbd5e1' : '#64748b'};
      background: ${darkBg ? 'rgba(30,41,59,0.8)' : '#ffffff'};
      border: 1px solid ${darkBg ? '#334155' : '#e2e8f0'};
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1.45fr 0.85fr;
      gap: 22px;
      align-items: start;
    }
    .card-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .card-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 700;
      color: ${darkBg ? '#e2e8f0' : '#1e293b'};
    }
    .card-pill {
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      text-transform: uppercase;
    }
    ${NGX_SMART_TABLE_STYLES}
  </style>
</head>
<body>
  <header class="hero">
    <div>
      <span class="badge">${badge}</span>
      <h1>${title}</h1>
      <p class="sub">${subtitle}</p>
    </div>
    <div class="meta">Zero Dependencies · Signals · Zoneless · SSR-Safe</div>
  </header>
  ${bodyHtml}
</body>
</html>`;
}

function captureJpg(name, html, width, height) {
  const htmlPath = path.join(tmpHtmlDir, `${name}.html`);
  const pngPath = path.join(tmpHtmlDir, `${name}.png`);
  const jpgPath = path.join(outDir, `${name}.jpg`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  execFileSync(
    CHROME_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1.15',
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' },
  );
  execFileSync(
    'sips',
    ['--resampleWidth', '1180', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', pngPath, '--out', jpgPath],
    { stdio: 'pipe' },
  );
  console.log(`Captured ${jpgPath}`);
}

const rows = [
  { id: 101, name: 'Sara Ahmadi', email: 'sara@acme.dev', role: 'Admin', salary: '$4,850', status: 'Active', tone: 'success', verified: true, selected: true },
  { id: 102, name: 'Reza Salehi', email: 'reza@acme.dev', role: 'Architect', salary: '$5,400', status: 'Active', tone: 'success', verified: true, selected: true },
  { id: 103, name: 'Nima Karimi', email: 'nima@acme.dev', role: 'Editor', salary: '$3,600', status: 'Pending', tone: 'warning', verified: false, selected: false },
  { id: 104, name: 'Mina Razi', email: 'mina@acme.dev', role: 'Product', salary: '$4,100', status: 'Active', tone: 'success', verified: true, selected: false },
  { id: 105, name: 'Dara Moradi', email: 'dara@acme.dev', role: 'Support', salary: '$2,950', status: 'Paused', tone: 'danger', verified: false, selected: false },
];

const overviewHtml = wrapPage(
  'ANGULAR-SMART-TABLE-PRO · ANGULAR 17.2+',
  'Smart Angular DataGrid — Built in 2 Lines of HTML',
  'Global search, per-column filters, drag & drop headers, row selection, column chooser, and instant Excel/CSV export',
  `<div class="nst-host" data-theme="light" data-size="md" data-responsive="scroll" dir="ltr">
    <div class="nst-shell">
      <div class="nst-toolbar">
        <div class="nst-toolbar-start">
          <div class="nst-search-box">
            <svg class="nst-search-icon" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4" stroke-linecap="round"/></svg>
            <input class="nst-search-input" value="" placeholder="Search table..." readonly />
          </div>
          <span class="nst-selected-pill">2 selected</span>
        </div>
        <div class="nst-toolbar-actions">
          <button class="nst-btn">CSV</button>
          <button class="nst-btn nst-btn--accent">Excel</button>
          <div class="nst-dropdown-wrap">
            <button class="nst-btn nst-btn--active">Columns</button>
            <div class="nst-chooser-menu" style="min-width:172px;">
              <div class="nst-chooser-head"><span>Visible Columns</span><span class="nst-chooser-reset">Reset</span></div>
              <label class="nst-chooser-item"><input type="checkbox" checked /><span>Member</span></label>
              <label class="nst-chooser-item"><input type="checkbox" checked /><span>Role</span></label>
              <label class="nst-chooser-item"><input type="checkbox" checked /><span>Salary</span></label>
              <label class="nst-chooser-item"><input type="checkbox" checked /><span>Status</span></label>
              <label class="nst-chooser-item"><input type="checkbox" /><span>Joined Date</span></label>
            </div>
          </div>
        </div>
      </div>

      <div class="nst-scroll-region">
        <table class="nst-table">
          <thead>
            <tr>
              <th class="nst-th nst-th--select"><input type="checkbox" class="nst-checkbox" /></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner"><span class="nst-drag-grip">⋮⋮</span><span>Member</span><span class="nst-sort-icon nst-sort-icon--active">▲</span></div></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner"><span class="nst-drag-grip">⋮⋮</span><span>Email</span><span class="nst-sort-icon">⇅</span></div></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner"><span class="nst-drag-grip">⋮⋮</span><span>Role</span><span class="nst-sort-icon">⇅</span></div></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner" data-align="end"><span class="nst-drag-grip">⋮⋮</span><span>Salary</span><span class="nst-sort-icon">⇅</span></div></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner" data-align="center"><span class="nst-drag-grip">⋮⋮</span><span>Status</span><span class="nst-sort-icon">⇅</span></div></th>
              <th class="nst-th nst-th--sortable"><div class="nst-th-inner" data-align="center"><span class="nst-drag-grip">⋮⋮</span><span>Verified</span><span class="nst-sort-icon">⇅</span></div></th>
            </tr>
            <tr class="nst-filter-row">
              <th class="nst-th-filter"></th>
              <th class="nst-th-filter"><input class="nst-col-filter-input" placeholder="Filter Member" readonly /></th>
              <th class="nst-th-filter"><input class="nst-col-filter-input" placeholder="Filter Email" readonly /></th>
              <th class="nst-th-filter"><input class="nst-col-filter-input" value="Admin" readonly /></th>
              <th class="nst-th-filter"><input class="nst-col-filter-input" placeholder="Filter Salary" readonly /></th>
              <th class="nst-th-filter"><input class="nst-col-filter-input" placeholder="Filter Status" readonly /></th>
              <th class="nst-th-filter"></th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `<tr class="nst-tr ${r.selected ? 'nst-tr--selected' : ''}">
                  <td class="nst-td nst-td--select"><input type="checkbox" class="nst-checkbox" ${r.selected ? 'checked' : ''} /></td>
                  <td class="nst-td"><strong>${r.name}</strong></td>
                  <td class="nst-td" style="color:#64748b;">${r.email}</td>
                  <td class="nst-td">${r.role}</td>
                  <td class="nst-td" data-align="end"><span class="nst-cell-num">${r.salary}</span></td>
                  <td class="nst-td" data-align="center"><span class="nst-badge" data-tone="${r.tone}">${r.status}</span></td>
                  <td class="nst-td" data-align="center"><span class="nst-bool ${r.verified ? 'nst-bool--true' : ''}">${r.verified ? '✓' : '—'}</span></td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <div class="nst-pagination">
        <div class="nst-page-info">Showing <strong>1–5</strong> of <strong>48</strong></div>
        <div class="nst-page-controls">
          <label class="nst-pagesize-label"><span>Rows:</span><select class="nst-pagesize-select"><option>10</option></select></label>
          <div class="nst-page-btns">
            <button class="nst-page-btn" disabled>‹</button>
            <button class="nst-page-btn nst-page-btn--active">1</button>
            <button class="nst-page-btn">2</button>
            <button class="nst-page-btn">3</button>
            <button class="nst-page-btn">4</button>
            <button class="nst-page-btn">5</button>
            <button class="nst-page-btn">›</button>
          </div>
        </div>
      </div>
    </div>
  </div>`,
);
captureJpg('datagrid-desktop-overview', overviewHtml, 1180, 560);

const virtualRows = [
  { id: 1041, region: 'EU-West', latency: '18 ms', status: 'Healthy', tone: 'success' },
  { id: 1042, region: 'US-East', latency: '24 ms', status: 'Healthy', tone: 'success' },
  { id: 1043, region: 'AP-South', latency: '92 ms', status: 'Degraded', tone: 'warning' },
  { id: 1044, region: 'EU-Central', latency: '15 ms', status: 'Healthy', tone: 'success' },
  { id: 1045, region: 'ME-Tehran', latency: '11 ms', status: 'Healthy', tone: 'success' },
  { id: 1046, region: 'US-West', latency: '31 ms', status: 'Healthy', tone: 'success' },
];

const darkMobileHtml = wrapPage(
  'VIRTUAL SCROLL · DARK MODE · RESPONSIVE CARDS',
  '10,000+ Row Virtual Scroll & Mobile Card Mode',
  'Smooth O(1) virtual scrolling in Dark Emerald theme + automatic mobile card stacking on small screens',
  `<div class="grid-2">
    <div class="card-wrap">
      <div class="card-label">
        <span>Virtual Scroll (10,000 Rows · Server-Side Ready)</span>
        <span class="card-pill">[virtualScroll]="true"</span>
      </div>
      <div class="nst-host" data-theme="dark" data-size="compact" data-responsive="scroll" style="--nst-accent:#10b981;">
        <div class="nst-shell">
          <div class="nst-loading-bar"></div>
          <div class="nst-toolbar">
            <div class="nst-toolbar-start">
              <div class="nst-search-box" style="min-width:170px;">
                <input class="nst-search-input" value="" placeholder="Search 10,000 nodes..." readonly />
              </div>
              <span class="nst-selected-pill">Rows #1041–1046</span>
            </div>
            <div class="nst-toolbar-actions">
              <button class="nst-btn">CSV</button>
              <button class="nst-btn nst-btn--accent">Excel</button>
            </div>
          </div>
          <div class="nst-scroll-region">
            <table class="nst-table nst-table--striped">
              <thead>
                <tr>
                  <th class="nst-th"><div class="nst-th-inner">Node ID</div></th>
                  <th class="nst-th"><div class="nst-th-inner">Region</div></th>
                  <th class="nst-th"><div class="nst-th-inner" data-align="end">Latency</div></th>
                  <th class="nst-th"><div class="nst-th-inner" data-align="center">Status</div></th>
                </tr>
              </thead>
              <tbody>
                ${virtualRows
                  .map(
                    (r) => `<tr class="nst-tr">
                      <td class="nst-td"><span class="nst-cell-num">#${r.id}</span></td>
                      <td class="nst-td">${r.region}</td>
                      <td class="nst-td" data-align="end"><span class="nst-cell-num">${r.latency}</span></td>
                      <td class="nst-td" data-align="center"><span class="nst-badge" data-tone="${r.tone}">${r.status}</span></td>
                    </tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="card-wrap">
      <div class="card-label">
        <span>Mobile Card Layout</span>
        <span class="card-pill">responsive="cards"</span>
      </div>
      <div class="nst-host" data-theme="dark" data-size="compact" data-responsive="cards" style="--nst-accent:#10b981;">
        <div class="nst-shell" style="padding:4px 0;">
          <table class="nst-table">
            <thead><tr><th>Member</th><th>Role</th><th>Salary</th><th>Status</th></tr></thead>
            <tbody>
              <tr class="nst-tr nst-tr--selected">
                <td class="nst-td" data-label="Member"><strong>Sara Ahmadi</strong></td>
                <td class="nst-td" data-label="Role">Admin</td>
                <td class="nst-td" data-label="Salary"><span class="nst-cell-num">$4,850</span></td>
                <td class="nst-td" data-label="Status"><span class="nst-badge" data-tone="success">Active</span></td>
              </tr>
              <tr class="nst-tr">
                <td class="nst-td" data-label="Member"><strong>Nima Karimi</strong></td>
                <td class="nst-td" data-label="Role">Editor</td>
                <td class="nst-td" data-label="Salary"><span class="nst-cell-num">$3,600</span></td>
                <td class="nst-td" data-label="Status"><span class="nst-badge" data-tone="warning">Pending</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>`,
  true,
);
captureJpg('datagrid-dark-mobile-virtual', darkMobileHtml, 1180, 520);

fs.rmSync(tmpHtmlDir, { recursive: true, force: true });
