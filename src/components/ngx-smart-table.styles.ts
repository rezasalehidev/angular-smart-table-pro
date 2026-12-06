export const NGX_SMART_TABLE_STYLES = `
.nst-host {
  --nst-accent: #4f46e5;
  --nst-accent-soft: color-mix(in srgb, var(--nst-accent) 12%, transparent);
  --nst-bg: #ffffff;
  --nst-surface: #f8fafc;
  --nst-surface-hover: #f1f5f9;
  --nst-border: #e2e8f0;
  --nst-text: #0f172a;
  --nst-text-muted: #64748b;
  --nst-radius: 12px;
  --nst-radius-sm: 8px;
  --nst-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.1);
  --nst-font: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  display: block;
  font-family: var(--nst-font);
  color: var(--nst-text);
  box-sizing: border-box;
}

.nst-host *,
.nst-host *::before,
.nst-host *::after {
  box-sizing: border-box;
}

.nst-host[data-theme='dark'] {
  --nst-accent: #6366f1;
  --nst-bg: #0f172a;
  --nst-surface: #1e293b;
  --nst-surface-hover: #334155;
  --nst-border: #334155;
  --nst-text: #f8fafc;
  --nst-text-muted: #94a3b8;
  --nst-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.5);
}

@media (prefers-color-scheme: dark) {
  .nst-host[data-theme='auto'] {
    --nst-accent: #6366f1;
    --nst-bg: #0f172a;
    --nst-surface: #1e293b;
    --nst-surface-hover: #334155;
    --nst-border: #334155;
    --nst-text: #f8fafc;
    --nst-text-muted: #94a3b8;
    --nst-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.5);
  }
}

.nst-shell {
  background: var(--nst-bg);
  border: 1px solid var(--nst-border);
  border-radius: var(--nst-radius);
  box-shadow: var(--nst-shadow);
  overflow: hidden;
}

.nst-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  background: var(--nst-surface);
  border-bottom: 1px solid var(--nst-border);
}

.nst-toolbar-start,
.nst-toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.nst-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--nst-bg);
  border: 1px solid var(--nst-border);
  border-radius: var(--nst-radius-sm);
  padding: 0 10px;
  height: 36px;
  min-width: 220px;
}

.nst-search-box:focus-within {
  border-color: var(--nst-accent);
  box-shadow: 0 0 0 3px var(--nst-accent-soft);
}

.nst-search-icon {
  color: var(--nst-text-muted);
  flex-shrink: 0;
}

.nst-search-input {
  border: none;
  outline: none;
  background: transparent;
  color: var(--nst-text);
  font-family: inherit;
  font-size: 13px;
  width: 100%;
}

.nst-selected-pill {
  font-size: 12px;
  font-weight: 600;
  color: var(--nst-accent);
  background: var(--nst-accent-soft);
  padding: 4px 10px;
  border-radius: 999px;
}

.nst-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--nst-border);
  border-radius: var(--nst-radius-sm);
  background: var(--nst-bg);
  color: var(--nst-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.nst-btn:hover {
  background: var(--nst-surface-hover);
}

.nst-btn--active {
  border-color: var(--nst-accent);
  color: var(--nst-accent);
}

.nst-btn--accent {
  background: var(--nst-accent);
  border-color: var(--nst-accent);
  color: #ffffff;
}

.nst-btn--accent:hover {
  opacity: 0.92;
  background: var(--nst-accent);
}

.nst-dropdown-wrap {
  position: relative;
}

.nst-chooser-menu {
  position: absolute;
  top: calc(100% + 6px);
  inset-inline-end: 0;
  min-width: 210px;
  background: var(--nst-bg);
  border: 1px solid var(--nst-border);
  border-radius: var(--nst-radius-sm);
  box-shadow: var(--nst-shadow);
  padding: 8px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nst-chooser-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--nst-text-muted);
  padding: 4px 6px 6px;
  border-bottom: 1px solid var(--nst-border);
}

.nst-chooser-reset {
  border: none;
  background: transparent;
  color: var(--nst-accent);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.nst-chooser-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 6px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}

.nst-chooser-item:hover {
  background: var(--nst-surface-hover);
}

.nst-scroll-region {
  position: relative;
  overflow-x: auto;
  width: 100%;
}

.nst-scroll-region--virtual {
  overflow-y: auto;
}

.nst-loading-bar {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--nst-accent), transparent);
  animation: nst-load 1.1s infinite linear;
  z-index: 20;
}

@keyframes nst-load {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}

.nst-table {
  width: 100%;
  border-collapse: collapse;
  text-align: start;
  font-size: 13.5px;
}

.nst-thead--sticky {
  position: sticky;
  top: 0;
  z-index: 10;
}

.nst-th {
  background: var(--nst-surface);
  color: var(--nst-text-muted);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 11px 14px;
  border-bottom: 1px solid var(--nst-border);
  white-space: nowrap;
  user-select: none;
}

.nst-host[data-size='compact'] .nst-th,
.nst-host[data-size='compact'] .nst-td {
  padding: 7px 10px;
}

.nst-host[data-size='comfortable'] .nst-th,
.nst-host[data-size='comfortable'] .nst-td {
  padding: 15px 18px;
}

.nst-th--sortable {
  cursor: pointer;
}

.nst-th--sortable:hover {
  background: var(--nst-surface-hover);
  color: var(--nst-text);
}

.nst-th--dragging {
  opacity: 0.45;
}

.nst-th--drag-over {
  box-shadow: inset 3px 0 0 var(--nst-accent);
  background: var(--nst-accent-soft);
}

.nst-th--select,
.nst-td--select {
  width: 44px;
  text-align: center;
}

.nst-th-inner {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nst-th-inner[data-align='center'] {
  justify-content: center;
}

.nst-th-inner[data-align='end'] {
  justify-content: flex-end;
}

.nst-drag-grip {
  color: var(--nst-text-muted);
  opacity: 0.55;
  cursor: grab;
  font-size: 12px;
  letter-spacing: -1px;
}

.nst-sort-icon {
  font-size: 11px;
  opacity: 0.4;
}

.nst-sort-icon--active {
  opacity: 1;
  color: var(--nst-accent);
}

.nst-th-filter {
  background: var(--nst-bg);
  padding: 6px 10px;
  border-bottom: 1px solid var(--nst-border);
}

.nst-col-filter-input {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--nst-border);
  border-radius: 6px;
  background: var(--nst-surface);
  color: var(--nst-text);
  font-family: inherit;
  font-size: 12px;
  outline: none;
}

.nst-col-filter-input:focus {
  border-color: var(--nst-accent);
}

.nst-tr {
  border-bottom: 1px solid var(--nst-border);
  transition: background-color 0.1s ease;
}

.nst-table--striped .nst-tr:nth-child(even) {
  background: color-mix(in srgb, var(--nst-surface) 55%, transparent);
}

.nst-tr:hover {
  background: var(--nst-surface-hover);
}

.nst-tr--selected {
  background: var(--nst-accent-soft) !important;
}

.nst-td {
  padding: 11px 14px;
  color: var(--nst-text);
  vertical-align: middle;
}

.nst-td[data-align='center'] {
  text-align: center;
}

.nst-td[data-align='end'] {
  text-align: end;
}

.nst-cell-num {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.nst-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--nst-surface);
  color: var(--nst-text);
}

.nst-badge[data-tone='success'] {
  background: rgba(16, 185, 129, 0.14);
  color: #10b981;
}

.nst-badge[data-tone='warning'] {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.nst-badge[data-tone='danger'] {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.nst-badge[data-tone='info'] {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.nst-bool {
  color: var(--nst-text-muted);
  font-weight: 700;
}

.nst-bool--true {
  color: #10b981;
}

.nst-checkbox {
  width: 15px;
  height: 15px;
  accent-color: var(--nst-accent);
  cursor: pointer;
}

.nst-empty {
  text-align: center;
  padding: 36px 16px;
  color: var(--nst-text-muted);
  font-size: 13.5px;
}

.nst-spacer-row td {
  padding: 0 !important;
  border: none !important;
}

.nst-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 16px;
  background: var(--nst-surface);
  border-top: 1px solid var(--nst-border);
  font-size: 12.5px;
  color: var(--nst-text-muted);
}

.nst-page-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nst-pagesize-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.nst-pagesize-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--nst-border);
  border-radius: 6px;
  background: var(--nst-bg);
  color: var(--nst-text);
  font-family: inherit;
  font-size: 12.5px;
}

.nst-page-btns {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.nst-page-btn {
  min-width: 30px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--nst-border);
  border-radius: 6px;
  background: var(--nst-bg);
  color: var(--nst-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.nst-page-btn:hover:not(:disabled):not(.nst-page-btn--active) {
  background: var(--nst-surface-hover);
}

.nst-page-btn--active {
  background: var(--nst-accent);
  border-color: var(--nst-accent);
  color: #ffffff;
}

.nst-page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Responsive Card Layout on Mobile */
@media (max-width: 680px) {
  .nst-host[data-responsive='auto'] .nst-table thead,
  .nst-host[data-responsive='cards'] .nst-table thead {
    display: none;
  }

  .nst-host[data-responsive='auto'] .nst-tr,
  .nst-host[data-responsive='cards'] .nst-tr {
    display: block;
    margin: 10px 12px;
    border: 1px solid var(--nst-border);
    border-radius: var(--nst-radius-sm);
    padding: 8px 12px;
    background: var(--nst-bg);
  }

  .nst-host[data-responsive='auto'] .nst-td,
  .nst-host[data-responsive='cards'] .nst-td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 0;
    border-bottom: 1px dashed var(--nst-border);
  }

  .nst-host[data-responsive='auto'] .nst-td:last-child,
  .nst-host[data-responsive='cards'] .nst-td:last-child {
    border-bottom: none;
  }

  .nst-host[data-responsive='auto'] .nst-td::before,
  .nst-host[data-responsive='cards'] .nst-td::before {
    content: attr(data-label);
    font-size: 11.5px;
    font-weight: 700;
    color: var(--nst-text-muted);
    text-transform: uppercase;
  }
}

.nst-host[data-responsive='cards'] .nst-table thead {
  display: none;
}

.nst-host[data-responsive='cards'] .nst-tr {
  display: block;
  margin: 10px 12px;
  border: 1px solid var(--nst-border);
  border-radius: var(--nst-radius-sm);
  padding: 8px 12px;
}

.nst-host[data-responsive='cards'] .nst-td {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px dashed var(--nst-border);
}

.nst-host[data-responsive='cards'] .nst-td::before {
  content: attr(data-label);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--nst-text-muted);
}
`;
