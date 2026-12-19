# Web Scraper Pro — Customer-Facing Redesign

## What This Tool Does (In Plain Language)

**Web Scraper Pro** is a **productivity tool for e-commerce professionals** who need product data from India's two largest marketplaces — **Amazon.in** and **Flipkart** — without manual copy-pasting.

### The Core Problem It Solves
- You have a list of 50, 500, or 5,000 product IDs (ASINs for Amazon, PIDs for Flipkart)
- You need: **title, price, MRP, discount %, rating, review count, availability, images, category, brand, description**
- Doing this manually takes hours. This tool does it in minutes.

### How It Works (Customer View)
1. **Paste or upload** your product IDs (CSV/Excel or direct paste)
2. **Click "Start Scraping"** — the tool visits each product page automatically
3. **Watch real-time progress** — see each product complete with live logs
4. **Download results** — clean CSV or Excel file ready for analysis, pricing, catalog management

---

## What's Achievable (Capabilities)

| Capability | Detail |
|------------|--------|
| **Scale** | 1 to 10,000+ products per run (batched in 500-row chunks) |
| **Sources** | Amazon.in (ASIN) + Flipkart (PID) — both fully supported |
| **Data Fields** | 15+ fields per product (title, price, MRP, discount, rating, reviews, availability, images, category, brand, description, URL, status, timestamp) |
| **Modes** | **Local** (your machine, full browser) • **Cloud** (Vercel serverless, no install) |
| **Resilience** | Auto-retries, browser fallback when HTML fails, random delays to avoid blocks |
| **Output** | CSV (UTF-8) • Excel (.xlsx) — both with proper headers |
| **Progress** | Live SSE streaming — see every row as it completes |
| **History** | Browser localStorage keeps your last runs (cloud mode) |
| **Deployment** | One-click Vercel deploy • runs on 5 GB Fluid Compute functions |

---

## What You Get (Value Proposition)

### For Category Managers / Buyers
- **Competitive pricing intelligence** — refresh your entire catalog's competitor prices weekly in 10 minutes
- **Stock monitoring** — know instantly when competitors go out of stock
- **Assortment gaps** — compare your catalog vs. marketplace to find missing SKUs

### For Marketplace Sellers
- **Price optimization** — track your own listings + competitors' prices daily
- **Buy Box tracking** — monitor who holds the Buy Box on your ASINs
- **Listing health** — verify your titles, images, descriptions match what's live

### For Agencies / Consultants
- **Client deliverables** — hand over clean Excel files, not screenshots
- **Audit speed** — 500-product audit in < 5 minutes vs. 3 hours manual
- **Recurring revenue** — set up scheduled cloud runs for clients

### For Data Analysts / BI Teams
- **Clean, structured data** — no parsing HTML, no regex cleanup
- **Pipeline ready** — CSV/Excel drops straight into Power BI, Tableau, Looker, Python pandas
- **Scheduled refresh** — Vercel Cron / Schedules for daily/weekly automation

---

## Customer Journey Map

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  DISCOVER   │───▶│   TRY       │───▶│  ADOPT      │───▶│  SCALE      │───▶│  AUTOMATE   │
│             │    │             │    │             │    │             │    │             │
│ Landing pg  │    │ Paste 5 IDs │    │ Weekly runs │    │ 500+ IDs    │    │ Vercel Cron │
│ Demo video  │    │ See results │    │ Team share  │    │ Batch CSV   │    │ API/webhook │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

---

## Redesigned UI — Applying the Design System

### Design System Summary (from `design-system/web-scraper-pro/MASTER.md`)

| Token | Value | Usage |
|-------|-------|-------|
| **Primary** | `#0D9488` (Teal) | Brand, focus rings, primary actions |
| **Accent/CTA** | `#EA580C` (Orange) | Primary buttons, key CTAs |
| **Background** | `#F0FDFA` | Page background |
| **Card** | `#FFFFFF` | Panels, modals, input areas |
| **Foreground** | `#134E4A` | Primary text |
| **Muted** | `#E8F1F4` | Secondary text, disabled states |
| **Border** | `#99F6E4` | Input borders, dividers |
| **Font** | Plus Jakarta Sans (300-700) | All text |
| **Spacing** | 4px base scale (--space-xs to --space-3xl) | Consistent rhythm |
| **Shadows** | 4 levels (sm → xl) | Depth hierarchy |
| **Radius** | 8px (inputs/buttons), 12px (cards), 16px (modals) | Rounded consistency |

### Style: Flat Design
- No gradients, no heavy shadows
- Color/opacity shifts on hover (150-200ms)
- Clean transitions, fast loading
- SVG icons only (Heroicons/Lucide)
- 4.5:1 minimum contrast
- Visible focus states for keyboard navigation
- Respects `prefers-reduced-motion`

---

## Page Architecture (Product Demo + Features Pattern)

```
┌─────────────────────────────────────────────────────────────────┐
│ HERO SECTION                                                    │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │  Web Scraper Pro                                            │ │
│ │  Extract product data from Amazon.in & Flipkart — fast.     │ │
│ │  [Start Free] [Watch Demo] [View Docs]                      │ │
│ └─────────────────────────────────────────────────────────────┘ │
│  📊 Live demo: Interactive scraper with 5 pre-loaded ASINs      │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ FEATURE BREAKDOWN (3-column grid)                               │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│ │ 🎯 Accurate  │ │ ⚡ Fast      │ │ ☁️ Cloud     │             │
│ │ 15+ fields   │ │ 500/min      │ │ No install  │             │
│ │ per product  │ │ batched      │ │ Vercel deploy│             │
│ └──────────────┘ └──────────────┘ └──────────────┘             │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│ │ 🔄 Resilient │ │ 📊 Export    │ │ 🔒 Private   │             │
│ │ Auto-retry   │ │ CSV + Excel  │ │ Your data,  │             │
│ │ Browser fallback           │ │ your machine │             │
│ └──────────────┘ └──────────────┘ └──────────────┘             │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ INTERACTIVE DEMO (center stage)                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │  [Amazon.in] [Flipkart]  Paste IDs ▼  [Upload CSV] [Run]   │ │
│ │  ████████████░░░░░░░░  12/50  2.3s/row  ETA: 1m 28s        │ │
│ │  ┌────────────────────────────────────────────────────────┐ │ │
│ │  │ ✓ B09V3KXJPB  iPhone 14  128GB  ₹69,999  4.5★  2,341  │ │ │
│ │  │ ✓ B0BDHY8Z8Q  Samsung S23  ₹54,999  4.3★  1,892        │ │ │
│ │  │ ⋮ B0CJ5Y9K2L  OnePlus 11  …loading…                    │ │ │
│ │  └────────────────────────────────────────────────────────┘ │ │
│ │  [Download CSV] [Download Excel] [Clear & Rerun]            │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ COMPARISON / SOCIAL PROOF                                       │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ │
│ │ Manual           │ │ Web Scraper Pro  │ │ Your Current     │ │
│ │ Copy-paste       │ │ Automated        │ │ Tool             │ │
│ │ 3 hrs / 500      │ │ 4 min / 500      │ │ ?                │ │
│ │ Error-prone      │ │ Structured data  │ │ ?                │ │
│ │ No history       │ │ Full audit trail │ │ ?                │ │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ CTA SECTION                                                     │
│  Ready to automate your product research?                      │
│  [Deploy to Vercel Free]  [Run Locally]  [Read Docs]           │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Specs (Ready for Implementation)

### 1. Hero Section
```html
<section class="hero">
  <div class="hero-content">
    <h1 class="hero-title">Web Scraper Pro</h1>
    <p class="hero-subtitle">
      Extract product data from Amazon.in &amp; Flipkart — fast, accurate, zero setup.
    </p>
    <div class="hero-ctas">
      <a href="#demo" class="btn btn-primary">Try Live Demo</a>
      <a href="https://vercel.com/new/clone?repository-url=..." class="btn btn-secondary">Deploy Free</a>
    </div>
    <p class="hero-meta">No credit card · Runs on Vercel free tier · Open source</p>
  </div>
  <div class="hero-demo-preview" aria-label="Live demo preview">
    <!-- Static screenshot or GIF of the scraper in action -->
  </div>
</section>
```

### 2. Feature Cards (3×2 Grid)
```html
<section class="features">
  <div class="feature-card">
    <div class="feature-icon" aria-hidden="true"><svg>...</svg></div>
    <h3>15+ Fields Per Product</h3>
    <p>Title, price, MRP, discount %, rating, reviews, availability, images, category, brand, description, URL, status, timestamp.</p>
  </div>
  <!-- 5 more cards... -->
</section>
```

### 3. Interactive Demo (Core Product)
```html
<section id="demo" class="demo" aria-live="polite">
  <div class="demo-header">
    <div class="demo-tabs" role="tablist">
      <button role="tab" aria-selected="true" data-tab="amazon">Amazon.in (ASIN)</button>
      <button role="tab" aria-selected="false" data-tab="flipkart">Flipkart (PID)</button>
    </div>
  </div>
  <div class="demo-input" role="tabpanel" id="tab-amazon">
    <label for="asin-input" class="visually-hidden">Amazon ASINs</label>
    <textarea id="asin-input" placeholder="B09V3KXJPB
B0BDHY8Z8Q
B0CJ5Y9K2L
(one per line, up to 10,000)"></textarea>
    <div class="demo-input-actions">
      <button type="button" class="btn btn-secondary" id="upload-csv">Upload CSV/Excel</button>
      <input type="file" id="file-input" accept=".csv,.xlsx" hidden>
      <button type="button" class="btn btn-primary" id="run-scraper" aria-busy="false">Start Scraping</button>
    </div>
  </div>
  <div class="demo-progress" aria-live="polite" hidden>
    <div class="progress-bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-fill" style="width: 0%"></div>
    </div>
    <div class="progress-meta">
      <span class="progress-count">0 / 0</span>
      <span class="progress-rate">—</span>
      <span class="progress-eta">—</span>
    </div>
  </div>
  <div class="demo-results" hidden>
    <div class="results-table-wrapper">
      <table class="results-table">
        <thead>
          <tr>
            <th scope="col">Status</th>
            <th scope="col">ID</th>
            <th scope="col">Title</th>
            <th scope="col">Price</th>
            <th scope="col">MRP</th>
            <th scope="col">Discount</th>
            <th scope="col">Rating</th>
            <th scope="col">Reviews</th>
            <th scope="col">Availability</th>
          </tr>
        </thead>
        <tbody id="results-body"></tbody>
      </table>
    </div>
    <div class="demo-exports">
      <button class="btn btn-primary" id="download-csv" disabled>Download CSV</button>
      <button class="btn btn-secondary" id="download-xlsx" disabled>Download Excel</button>
      <button class="btn btn-ghost" id="clear-results">Clear & Rerun</button>
    </div>
  </div>
  <div class="demo-logs" hidden>
    <h4>Live Logs</h4>
    <pre id="log-output" aria-live="polite"></pre>
  </div>
</section>
```

### 4. Comparison Table
```html
<section class="comparison">
  <h2>Why Teams Switch</h2>
  <table class="comparison-table">
    <thead>
      <tr>
        <th scope="col">Capability</th>
        <th scope="col">Manual / Scripts</th>
        <th scope="col">Web Scraper Pro</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Time for 500 products</td><td>~3 hours</td><td><strong>~4 minutes</strong></td></tr>
      <tr><td>Data structure</td><td>Inconsistent</td><td>Fixed 15-column schema</td></tr>
      <tr><td>Block handling</td><td>Manual retry</td><td>Auto-retry + browser fallback</td></tr>
      <tr><td>History / audit</td><td>None</td><td>Full run history (localStorage)</td></tr>
      <tr><td>Team sharing</td><td>File passing</td><td>Deployed URL + shared runs</td></tr>
      <tr><td>Scheduling</td><td>Cron + server</td><td>Vercel Cron (free tier)</td></tr>
    </tbody>
  </table>
</section>
```

### 5. CTA Section
```html
<section class="cta">
  <div class="cta-content">
    <h2>Ready to automate your product research?</h2>
    <p>Deploy in 2 minutes. First 100 runs free on Vercel.</p>
    <div class="cta-buttons">
      <a href="https://vercel.com/new/clone?repository-url=..." class="btn btn-primary btn-lg">
        <svg class="btn-icon" aria-hidden="true">...</svg>
        Deploy to Vercel Free
      </a>
      <a href="#local-setup" class="btn btn-secondary btn-lg">Run Locally</a>
      <a href="https://github.com/..." class="btn btn-ghost btn-lg">View Source</a>
    </div>
  </div>
</section>
```

---

## CSS Token Implementation (from Design System)

```css
:root {
  /* Colors */
  --color-primary: #0D9488;
  --color-on-primary: #000000;
  --color-secondary: #14B8A6;
  --color-on-secondary: #0F172A;
  --color-accent: #EA580C;
  --color-on-accent: #000000;
  --color-background: #F0FDFA;
  --color-foreground: #134E4A;
  --color-card: #FFFFFF;
  --color-card-foreground: #134E4A;
  --color-muted: #E8F1F4;
  --color-muted-foreground: #475569;
  --color-border: #99F6E4;
  --color-destructive: #DC2626;
  --color-on-destructive: #FFFFFF;
  --color-ring: #0D9488;

  /* Typography */
  --font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  --space-3xl: 64px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
  --shadow-xl: 0 20px 25px rgba(0,0,0,0.15);

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
}

/* Dark mode (auto) */
@media (prefers-color-scheme: dark) {
  :root {
    --color-background: #0F172A;
    --color-foreground: #F0FDFA;
    --color-card: #134E4A;
    --color-card-foreground: #F0FDFA;
    --color-muted: #1E293B;
    --color-muted-foreground: #94A3B8;
    --color-border: #0D9488;
  }
}

/* Base */
*, *::before, *::after { box-sizing: border-box; }
html { font-size: 16px; -webkit-font-smoothing: antialiased; }
body {
  font-family: var(--font-family);
  font-weight: var(--font-weight-normal);
  line-height: 1.6;
  color: var(--color-foreground);
  background: var(--color-background);
  margin: 0;
}

/* Focus visible */
:focus:not(:focus-visible) { outline: none; }
:focus-visible {
  outline: 2px solid var(--color-ring);
  outline-offset: 2px;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Button Component Variants

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: 12px 24px;
  font-family: inherit;
  font-size: 1rem;
  font-weight: var(--font-weight-semibold);
  border-radius: var(--radius-sm);
  border: none;
  cursor: pointer;
  transition: all var(--transition-normal);
  text-decoration: none;
  white-space: nowrap;
}

.btn:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-secondary {
  background: transparent;
  color: var(--color-foreground);
  border: 2px solid var(--color-primary);
}
.btn-secondary:hover:not(:disabled) {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.btn-ghost {
  background: transparent;
  color: var(--color-muted-foreground);
}
.btn-ghost:hover:not(:disabled) {
  background: var(--color-muted);
  color: var(--color-foreground);
}

.btn-lg { padding: 16px 32px; font-size: 1.125rem; }
.btn-sm { padding: 8px 16px; font-size: 0.875rem; }
.btn-icon { width: 20px; height: 20px; flex-shrink: 0; }
```

---

## Input / Textarea Component

```css
.input, .textarea {
  width: 100%;
  padding: 12px 16px;
  font-family: inherit;
  font-size: 1rem;
  color: var(--color-foreground);
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.input:focus, .textarea:focus {
  border-color: var(--color-primary);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 12%, transparent);
}
.textarea { min-height: 120px; resize: vertical; }
.input-error { border-color: var(--color-destructive); }
.input-error:focus { box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-destructive) 12%, transparent); }
```

---

## Card Component

```css
.card {
  background: var(--color-card);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
  transition: box-shadow var(--transition-normal), transform var(--transition-normal);
}
.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
.card-interactive { cursor: pointer; }
```

---

## Table Component (Results)

```css
.results-table-wrapper { overflow-x: auto; }
.results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.results-table th,
.results-table td {
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  border-bottom: 1px solid var(--color-border);
}
.results-table th {
  font-weight: var(--font-weight-semibold);
  color: var(--color-muted-foreground);
  background: var(--color-muted);
  position: sticky;
  top: 0;
  z-index: 1;
}
.results-table tr:hover td { background: var(--color-muted); }
.results-table .status-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: var(--font-weight-medium);
}
.status-success { background: #DCFCE7; color: #166534; }
.status-error { background: #FEE2E2; color: #991B1B; }
.status-loading { background: #FEF3C7; color: #92400E; }
```

---

## Progress Bar Component

```css
.progress-bar {
  height: 8px;
  background: var(--color-muted);
  border-radius: 9999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
  border-radius: 9999px;
  transition: width 300ms ease;
  width: 0%;
}
.progress-meta {
  display: flex;
  gap: var(--space-lg);
  margin-top: var(--space-sm);
  font-size: 0.875rem;
  color: var(--color-muted-foreground);
}
```

---

## Responsive Breakpoints

```css
/* Mobile first — 375px base */

/* Tablet: 768px */
@media (min-width: 768px) {
  .hero { grid-template-columns: 1fr 1fr; }
  .features { grid-template-columns: repeat(3, 1fr); }
  .demo-input { max-width: 700px; }
}

/* Desktop: 1024px */
@media (min-width: 1024px) {
  .hero-title { font-size: 3.5rem; }
  .demo { max-width: 1000px; margin: 0 auto; }
}

/* Large: 1440px */
@media (min-width: 1440px) {
  .container { max-width: 1280px; margin: 0 auto; padding: 0 var(--space-2xl); }
}
```

---

## Accessibility Checklist (Pre-Delivery)

- [ ] All interactive elements have `cursor: pointer`
- [ ] Focus states visible (2px ring, offset 2px)
- [ ] Color contrast ≥ 4.5:1 (verified in light & dark)
- [ ] ARIA labels on icon-only buttons
- [ ] `aria-live="polite"` on progress/logs
- [ ] `role="progressbar"` with `aria-valuenow` on progress
- [ ] Table headers with `scope="col"`
- [ ] Form labels associated (explicit `<label for>` or wrap)
- [ ] `prefers-reduced-motion` respected (transitions → 0.01ms)
- [ ] No horizontal scroll on 375px viewport
- [ ] Touch targets ≥ 44×44px on mobile
- [ ] SVG icons with `aria-hidden="true"` + adjacent text labels

---

## Implementation Priority

| Phase | Tasks | Effort |
|-------|-------|--------|
| **1. Foundation** | CSS tokens, base styles, font import, reset | 2h |
| **2. Components** | Buttons, inputs, cards, tables, progress, badges | 4h |
| **3. Layout** | Hero, feature grid, demo section, comparison, CTA | 3h |
| **4. Demo Logic** | Tab switching, file upload, SSE integration, results rendering | 6h |
| **5. Polish** | Dark mode, reduced motion, responsive, accessibility audit | 3h |
| **6. Deploy** | Vercel config, preview, production | 1h |

**Total: ~19 hours** for complete redesign from current UI.

---

## Success Metrics (Post-Launch)

| Metric | Target |
|--------|--------|
| Time to first successful run (new user) | < 3 minutes |
| Demo completion rate | > 40% |
| Vercel deploy clicks / unique visitors | > 5% |
| Return usage (7-day) | > 25% |
| Support tickets / 100 runs | < 2 |

---

## Appendix: Current vs. Redesigned

| Aspect | Current (`webapp/static/index.html`) | Redesigned |
|--------|--------------------------------------|------------|
| **Visual language** | Basic CSS, teal accent only | Full design system (tokens, spacing, shadows, radius) |
| **Typography** | System UI stack | Plus Jakarta Sans (300-700) |
| **Hero/value prop** | None — jumps straight to tool | Hero + feature breakdown + demo + comparison |
| **Demo placement** | Only feature | Center stage, interactive |
| **Progress UX** | Basic bar + log | Rich progress (rate, ETA, live table) |
| **Results table** | Horizontal scroll, all columns | Sticky headers, priority columns, badge status |
| **Exports** | Buttons at bottom | Prominent, disabled until data ready |
| **History** | localStorage panel | Integrated into cloud mode UX |
| **Dark mode** | Partial (CSS vars only) | Full token-based, auto + manual toggle |
| **Accessibility** | Minimal | Full WCAG 2.1 AA checklist |
| **Mobile** | Works but cramped | Mobile-first, touch-optimized |

---

*Generated from design-system/web-scraper-pro/MASTER.md • 2026-12-19*