# Responsive Design & Custom Themes

![Smart Table Desktop Overview](./screenshots/datagrid-desktop-overview.jpg)

## 1. Responsive Modes (`responsive`)

Control how the table behaves on mobile screens (`<= 680px`):

- `responsive="auto"` *(default)*: Full table on desktop; automatically converts each row into a clean stacked key-value card on mobile (`<= 680px`).
- `responsive="cards"`: Always render as stacked cards (great for narrow sidebars).
- `responsive="scroll"`: Keep traditional horizontal scrolling table at all widths.

## 2. Themes, Density & Accent Color

```html
<ngx-smart-table
  [data]="rows()"
  [columns]="columns"
  theme="dark"
  size="compact"
  [striped]="true"
  accentColor="#10b981"
/>
```

- **`theme`:** `'light'` | `'dark'` | `'auto'`
- **`size`:** `'compact'` | `'md'` | `'comfortable'`
- **`locale="fa-IR"`:** Automatically translates toolbar/pagination UI to Persian and enables `RTL` layout!

## 3. CSS Custom Properties (`--nst-*`)

| Variable | Default (Light) | Controls |
| :--- | :--- | :--- |
| `--nst-accent` | `#4f46e5` | Active page, checkboxes, Excel button, sort arrow |
| `--nst-accent-soft` | 12% accent mix | Selected row tint, selected count pill |
| `--nst-bg` | `#ffffff` | Table body & card background |
| `--nst-surface` | `#f8fafc` | Toolbar, header row, pagination footer |
| `--nst-surface-hover` | `#f1f5f9` | Row & button hover background |
| `--nst-border` | `#e2e8f0` | Cell & container borders |
| `--nst-text` | `#0f172a` | Primary text |
| `--nst-text-muted` | `#64748b` | Column headers & helper text |
| `--nst-radius` | `12px` | Outer shell radius |
| `--nst-font` | System sans stack | Font family (e.g. `'Vazirmatn'`) |
