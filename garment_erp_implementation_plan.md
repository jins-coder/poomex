# Garment Industry ERP Software — Implementation & Template Mapping Plan
**End-to-End Scenario: Fabric Inventory → Manufacturing → Finished Goods → Dispatch**  
**Template Framework**: Kanakku Admin Dashboard ([Live Reference](https://kanakku.dreamstechnologies.com/html/admin-dashboard-3.html))  
**Reactive Engine**: `vel-engine.min.js` (Signals, Computeds, Reactive State Graph)

---

## 1. Executive Overview & System Architecture

This document defines the complete technical and functional blueprint for building an integrated, end-to-end **Garment Manufacturing ERP System** utilizing the visual design system of **Kanakku Admin Dashboard 3** combined with the lightweight, zero-dependency reactive runtime **`vel-engine`**.

The system automates the complete lifecycle of apparel production—covering raw cotton/yarn, fabric rolls with GSM and lot tracking, CAD marker planning, bundle QR generation, live shopfloor sewing line tracking, job work challans, quality control, carton packing, finished goods inventory, GST e-way billing, and executive MIS dashboards.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               GARMENT ERP DATA FLOW                                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
 [Buyer Order: 10,000 Pcs] ──> [Style Master & BOM] ──> [MRP Calculation & Explosion]
                                                                  │
 ┌────────────────────────────────────────────────────────────────┴──────────────────────┐
 │ Raw Materials & Procurement                                                           │
 │  • Fabric Rolls Inventory (Roll No, Lot/Shade, GSM, Width, 4-Point QC)                │
 │  • Trims & Accessories (Threads, Labels, Buttons, Polybags, Cartons)                 │
 └────────────────────────────────┬──────────────────────────────────────────────────────┘
                                  ▼
 ┌───────────────────────────────────────────────────────────────────────────────────────┐
 │ Shopfloor Manufacturing Workflow                                                      │
 │  1. CAD Marker & Lay Planning ──> Fabric Issue & End-Bit Wastage                     │
 │  2. Cutting & Bundle Generation ──> QR/Barcode Bundle Tickets (Size + Colour)         │
 │  3. Sewing Line Tracking ──> Hourly Run-Rate, Operator Efficiency, Andon Alerts       │
 │  4. Job Work Management ──> Screen Print / Wash Challan Outward & Inward             │
 │  5. Finishing & 100% Quality ──> Thread Trimming, Ironing, Alteration & Rework Logs   │
 └────────────────────────────────┬──────────────────────────────────────────────────────┘
                                  ▼
 ┌───────────────────────────────────────────────────────────────────────────────────────┐
 │ Warehouse, Packing & Logistics                                                        │
 │  1. Carton Packing ──> Size/Colour Assortment, Tare/Gross Weight, Barcode Shipping    │
 │  2. Finished Goods Inventory ──> Warehouse Bins & Racks (FG-A01, FG-A02)             │
 │  3. Dispatch & Invoicing ──> GST Tax Invoice, E-Way Bill, Gate Pass, Vehicle Tracking │
 └────────────────────────────────┬──────────────────────────────────────────────────────┘
                                  ▼
            [Executive MIS & Production Analytics Command Center]
```

---

## 2. Template Live Pages Analysis & Mapping

The live **Kanakku** template provides 266 pre-built enterprise pages. We have audited the live template to select the exact page layouts that map directly to the 20 Garment ERP requirements:

| # | Garment ERP Requirement | Live Kanakku Page Template | Custom Garment ERP Route | Key UI Elements Reused |
|---|---|---|---|---|
| **1** | **Product / Style Master** | `products.html` | `styles.html` | Product table, variant badges, category pills, tech-pack modal |
| **2** | **Size & Colour Matrix** | `custom-fields.html` / `add-invoice.html` | `size-colour-matrix.html` | Dynamic 2D matrix grid, tabular numeric inputs, ratio calculator |
| **3** | **Fabric Inventory (Roll-wise)** | `inventory.html` | `fabric-rolls.html` | Stock cards, roll QR badge, GSM/width columns, shade lot filter |
| **4** | **Accessories Inventory** | `inventory.html` (tab 2) | `accessories-inventory.html` | Stock status, reorder thresholds, minimum lead-time badges |
| **5** | **Purchase & GRN Management** | `purchase-orders.html` & `purchases.html` | `purchase-grn.html` | Supplier PO table, inward GRN receipt, 4-point inspection modal |
| **6** | **BOM (Bill of Materials)** | `quotations.html` | `style-bom.html` | Fabric & trim consumption tables, wastage %, cost breakdown |
| **7** | **Costing & Pre-Cost Sheet** | `financial-overview-dashboard.html` | `costing-sheet.html` | Direct fabric, accessories, CM (cut-make), overhead, gross margin |
| **8** | **Sales / Buyer Order** | `sales-orders.html` | `sales-orders.html` | Buyer PO capture, order volume, target delivery date, progress bar |
| **9** | **MRP (Material Planning)** | `inventory-report.html` | `mrp-planning.html` | Net required vs available stock, shortage explosion, auto PO |
| **10** | **Production Planning** | `ticket-kanban.html` | `production-planning.html` | Kanban columns: Planned → Cutting → Sewing → Finishing → Packed |
| **11** | **Cutting & Lay Planning** | `data-tables.html` | `cutting-lay.html` | Lay length, plies, marker efficiency %, end-loss tracking |
| **12** | **Bundle QR Management** | `barcode-settings.html` | `bundle-tickets.html` | Printable QR bundle cards, component breakdown (Front/Back/Sleeve) |
| **13** | **Stitching / Sewing Monitor** | `admin-dashboard-3.html` | `sewing-lines.html` | Line-by-line hourly throughput, target vs actual, Andon lights |
| **14** | **Job Work Management** | `delivery-challans.html` | `job-work.html` | Outward/Inward challans, process types (Printing, Wash, Embroidery) |
| **15** | **Finishing Management** | `tables-basic.html` | `finishing.html` | Ironing, tagging, thread trimming logs, daily output counter |
| **16** | **Quality Control & Rework** | `audit-log.html` | `quality-inspection.html` | Defect categorization (oil stain, skipped stitch), DHU %, rework |
| **17** | **Carton Packing Management** | `add-delivery-challan.html` | `packing-cartons.html` | Carton barcode scanner, gross weight, packing list generator |
| **18** | **Finished Goods Inventory** | `stock-summary.html` | `fg-inventory.html` | Warehouse rack/bin allocation, style/color/size balance, reserve stock |
| **19** | **Dispatch & E-Way Bill** | `invoices.html` & `invoice-details.html` | `dispatch-shipping.html` | GST Tax Invoice, E-Way Bill 12-digit number, transporter vehicle |
| **20** | **Dashboard & MIS Analytics** | `admin-dashboard-3.html` & `sales-analytics.html` | `index.html` | ApexCharts production trend, KPI strip, efficiency gauges |

---

## 3. Detailed Specification for the 20 Core Modules

### Module 01: Product / Style Master
- **Objective**: Maintain core garment styles (Crew-Neck T-Shirt, Polo, Track Pants, Boxer Briefs, Hoodies) with technical specifications.
- **Fields**: `styleCode`, `styleName`, `category`, `season`, `fitType`, `fabricComposition`, `baseGSM`, `standardSMV` (Standard Minute Value), `targetCM`.
- **Kanakku Template Component**: Based on `products.html`. Includes photo thumbnails, category filters, and quick modal to create new styles.
- **`vel-engine` Signal**: `store.styles` — reactive list of styles with instant search filter.

### Module 02: Size & Colour Matrix
- **Objective**: Manage multi-dimensional assortment breakdowns across standard apparel sizes (XS, S, M, L, XL, 2XL, 3XL) and seasonal colourways.
- **Example Scenario (SO-2026-1042)**:
  - **Black**: S: 400 | M: 800 | L: 1,200 | XL: 1,000 | XXL: 600 = **4,000 pcs**
  - **White**: S: 300 | M: 600 | L: 900 | XL: 750 | XXL: 450 = **3,000 pcs**
  - **Navy**: S: 300 | M: 600 | L: 900 | XL: 750 | XXL: 450 = **3,000 pcs**
  - **Total Order**: **10,000 pcs**
- **Reactive Feature**: Real-time column and row total calculations as numbers are typed; validation against buyer PO master quantity.

### Module 03: Roll-Wise Fabric Inventory
- **Objective**: Inward and track every fabric roll individually by barcode/QR, mill source, weight, length, GSM, and shade lot.
- **Fields**: `rollNumber`, `fabricType`, `shadeLot`, `color`, `weightKg`, `lengthMtrs`, `measuredGSM`, `rollWidthInches`, `shrinkageLengthPct`, `shrinkageWidthPct`, `qcStatus` (Passed, Quarantine, Rejected), `warehouseBay`.
- **Kanakku Component**: `inventory.html` with pill badges for QC approval and barcode lookup.
- **`vel-engine` Signal**: `store.fabricRolls` — auto-aggregates available kg per lot.

### Module 04: Accessories & Trims Inventory
- **Objective**: Track consumption and stock of sewing threads, labels, buttons, zippers, drawstrings, polybags, and corrugated shipping cartons.
- **Fields**: `trimCode`, `itemDescription`, `unit` (Cones, Pcs, Gross, Meters), `currentStock`, `allocatedStock`, `freeStock`, `reorderLevel`, `unitRate`.
- **`vel-engine` Signal**: `store.accessories`.

### Module 05: Purchase Management & GRN
- **Objective**: Issue purchase orders to yarn mills, knitters, and trim vendors; generate Good Receipt Notes (GRN) upon gate delivery.
- **Workflow**: Purchase Request → Vendor RFQ → Approved PO → Gate Inward → Physical Weight Verification → 4-Point System Fabric Inspection → GRN Authorization.
- **Kanakku Component**: `purchase-orders.html` and `purchases.html`.

### Module 06: BOM (Bill of Materials) & Consumption Engine
- **Objective**: Compute exact consumption factors per dozen or per garment piece including planned cut wastage.
- **BOM Formula**:
  $$\text{Fabric Required (kg)} = \left( \frac{\text{Length (cm)} \times \text{Width (cm)} \times 2 \times \text{GSM}}{10,000,000} \right) \times (1 + \text{Wastage Allowance})$$
- **Example T-Shirt BOM**:
  - Main Fabric: 0.240 kg / pc (Single Jersey 180 GSM)
  - Neck Rib: 0.025 kg / pc (1x1 Rib 220 GSM)
  - Sewing Thread: 120 meters / pc
  - Main Woven Label: 1 pc
  - Wash Care Label: 1 pc
  - Individual Polybag: 1 pc
  - 5-Ply Master Carton: 1 box per 48 pcs

### Module 07: Costing & Pre-Order Margin Analysis
- **Objective**: Establish production feasibility before order confirmation.
- **Cost Elements**: Fabric Cost + Trims Cost + Cut & Make (CM) Labour + Washing/Printing Charges + Overhead Allowance + Export Freight.
- **Computed Metric**: `grossMarginPct` = $\frac{\text{FOB Price} - \text{Total Cost}}{\text{FOB Price}} \times 100$.

### Module 08: Sales / Buyer Order Management
- **Objective**: Central record of confirmed buyer orders with delivery schedules and payment terms.
- **Scenario Record**: `SO-2026-1042` • Buyer: *Apex Retail India* • Style: *Classic Crew-Neck T-Shirt* • Qty: *10,000 pcs* • Value: *₹19,90,000* • Delivery: *30-Sep-2026*.
- **Kanakku Component**: `sales-orders.html` with status pills: `Planned`, `In Cutting`, `In Sewing`, `Packed`, `Dispatched`.

### Module 09: MRP (Material Requirement Planning)
- **Objective**: Explode confirmed production quantities into net raw material requirements, compare against inventory, and flag procurement shortages.
- **Scenario Calculation**:
  - 10,000 T-Shirts @ 0.24 kg = **2,400 kg Fabric Required**
  - Available in Stock = **2,050 kg** (Across Black, White, Navy rolls)
  - Shortage Alert = **350 kg (7 Rolls) to be procured**.

### Module 10: Production Order & Planning
- **Objective**: Convert confirmed sales order into shopfloor Production Orders (PO); schedule lines, machines, and start/finish target milestones.
- **Kanakku Component**: Kanban board adapted from `ticket-kanban.html`.

### Module 11: Cutting & Lay Planning (Marker CAD)
- **Objective**: Record CAD marker efficiency, fabric roll issue, lay length, number of plies, and cut output.
- **Key Parameters**: `layLengthMeters`, `tableWidth`, `pliesCount`, `markerEfficiencyPct` (Target > 85%), `plannedCutPcs`, `actualCutPcs`, `endLossKg`.

### Module 12: Bundle Management & QR Barcoding
- **Objective**: Prevent mixing of dye lots and sizes during sewing.
- **Mechanism**: Every cut ply is bundled (typically 24 to 50 pcs per bundle). Each bundle receives a printed ticket with QR code containing:
  `[PO Number | Style | Colour | Size | Bundle No | Ply Range 001-050]`.
- **Kanakku Component**: `barcode-settings.html` printable sheet.

### Module 13: Live Stitching / Sewing Line Tracking
- **Objective**: Real-time hourly production output monitoring across 6 sewing lines.
- **Key Metrics**:
  - Target Hourly Output (e.g. 75 pcs/hr per line)
  - Actual Hourly Output (updated per bundle completion)
  - Line Efficiency: $\frac{\text{Actual Output} \times \text{SMV}}{\text{Operators} \times \text{Minutes Worked}} \times 100$
  - Live Andon Alerts: Needle break, machine breakdown, thread tension fault.
- **Kanakku Component**: `admin-dashboard-3.html` telemetry tables.

### Module 14: Job Work Management
- **Objective**: Manage outside factory services (Chest Screen Printing, Silicon Softener Wash, Computer Embroidery).
- **Control**: Delivery Challan outward with quantity and cut pieces; inward verification with rejection count and process charges.
- **Kanakku Component**: `delivery-challans.html`.

### Module 15: Finishing & Ironing Management
- **Objective**: Monitor thread sucking, steam press ironing, folded measurements, and barcode hang-tag attachment.

### Module 16: Quality Control (QC & Rejection)
- **Inspection Gates**:
  1. Fabric 4-Point Roll Inspection (Max 40 penalty points per 100 sq. yards)
  2. Cutting Lay & Pattern Check
  3. Inline Sewing Audit (7-0-7 AQL System)
  4. Endline 100% Checking
  5. Final AQL 2.5 Audit before carton sealing
- **Metrics**: First-Pass Yield (Target > 97%), Rejection %, Rework %.

### Module 17: Carton Packing Management
- **Objective**: Solid-size or assorted-size carton packing according to buyer's packing manual.
- **Scenario**: 48 pcs per carton = **208 Master Cartons**.
- **Carton Label**: Box barcode, gross weight, net weight, carton dimensions ($60 \times 40 \times 30\text{ cm}$).

### Module 18: Finished Goods Warehouse Inventory
- **Objective**: Stock holding of packed cartons organized by warehouse bay, rack, and pallet location.
- **Kanakku Component**: `inventory.html` / `stock-summary.html`.

### Module 19: Dispatch, Invoicing & E-Way Bill
- **Objective**: Cargo loading into container/truck, generation of GST Tax Invoice, E-Way Bill generation, Transporter LR copy, and security Gate Pass.
- **Kanakku Component**: `invoices.html` and `invoice-details.html`.

### Module 20: Executive MIS Dashboard & KPI Command Center
- **Objective**: Single-screen real-time intelligence for Plant General Manager and Directors.
- **Primary Visuals**:
  - Production vs Target 7-day Bar & Line Chart (ApexCharts)
  - Factory Capacity Utilization Donut Chart
  - Today's Output, OEE Efficiency, Pending Shipments, and Fabric Balance
  - Top Performing Sewing Line & Supervisor Spotlight Cards
  - Real-time Factory Floor Alerts and Recent Invoices/Shipments Tables.

---

## 4. End-to-End Workflow Scenario (PO: SO-2026-1042)

```mermaid
sequenceDiagram
    autonumber
    actor Buyer as Apex Retail India
    participant Merch as Merchandiser (Kanakku)
    participant Store as Fabric Warehouse
    participant Cut as Cutting Department
    participant Sew as Sewing Floor (Lines 1-6)
    participant QC as Quality Control
    participant Pack as Packing & Dispatch

    Buyer->>Merch: Issues Purchase Order (10,000 T-Shirts, ₹199/pc)
    Merch->>Merch: Enters SO-2026-1042 with Size/Color Matrix
    Merch->>Merch: Explodes BOM -> Calculates 2,400 kg Fabric Required
    Merch->>Store: Checks Fabric Roll Stock (2,050 kg available, 350 kg shortage)
    Store->>Merch: PO issued for shortage -> Fabric GRN received & inspected
    Store->>Cut: Issues Fabric Rolls (Lot A, 180 GSM Single Jersey)
    Cut->>Cut: Marker CAD Plan (86.4% efficiency) -> Cut 10,000 pcs
    Cut->>Cut: Generates 200 Bundle QR Tickets (50 pcs/bundle)
    Cut->>Sew: Allocates bundles to Sewing Lines 01 to 06
    Sew->>Sew: Line 01 runs Black, Line 03 White, Line 05 Navy
    Sew->>QC: Stitched garments passed to 100% QC table
    QC->>Pack: Passed garments (9,880 first-pass + 120 reworked)
    Pack->>Pack: Steam Ironing, Hang-tagging, Packed into 208 Cartons
    Pack->>Pack: Generates GST Tax Invoice (₹19,90,000) & E-Way Bill
    Pack->>Buyer: Truck KA-01-AK-4412 dispatched -> Gate Pass closed
```

---

## 5. Technical Implementation with `vel-engine`

All pages interactively share a central reactive state graph implemented via `vel-engine.min.js`:

```javascript
// Central Reactive State Store (js/store.js)
const ERPStore = {
  // Navigation & Active View
  activeModule: Velora.signal('dashboard'),
  
  // Master Data Signals
  styles: Velora.signal([...]),
  fabricRolls: Velora.signal([...]),
  salesOrders: Velora.signal([...]),
  sewingLines: Velora.signal([...]),
  cartons: Velora.signal([...]),
  dispatches: Velora.signal([...]),

  // Computed Production Metrics
  totalUnitsOrdered: Velora.computed(() => {
    return ERPStore.salesOrders().reduce((acc, so) => acc + so.totalQty, 0);
  }),

  sewingDailyActual: Velora.computed(() => {
    return ERPStore.sewingLines().reduce((acc, l) => acc + l.actual, 0);
  }),

  overallLineEfficiency: Velora.computed(() => {
    const lines = ERPStore.sewingLines();
    const sum = lines.reduce((acc, l) => acc + l.effPct, 0);
    return lines.length ? (sum / lines.length).toFixed(1) : 0;
  }),

  // State Mutators
  addFabricRoll: (newRoll) => {
    ERPStore.fabricRolls.update(list => [newRoll, ...list]);
  },
  
  updateLineOutput: (lineId, additionalPcs) => {
    ERPStore.sewingLines.update(lines => lines.map(line => {
      if (line.lineId === lineId) {
        const newActual = line.actual + additionalPcs;
        const newEff = ((newActual / line.target) * 100).toFixed(1);
        return { ...line, actual: newActual, effPct: parseFloat(newEff) };
      }
      return line;
    }));
  }
};
```

---

## 6. Execution & Delivery Roadmap

```
Phase 1: Foundation & Sidenav Navigation
  ├── Cloned Kanakku Admin Dashboard 3 layout (index.html)
  ├── Configure two-column sidebar with garment manufacturing menu items
  └── Embed local self-contained iconsax, Tabler, and FontAwesome font assets

Phase 2: Master Data & Inventory Modules
  ├── Product & Style Master (products.html -> styles.html)
  ├── Size & Colour Assortment Matrix (add-invoice.html -> size-colour-matrix.html)
  └── Roll-Wise Fabric Inventory with QR/Lot tracking (inventory.html -> fabric-rolls.html)

Phase 3: Planning, Cutting & Shopfloor Execution
  ├── Material Requirement Planning & BOM Calculator (mrp-planning.html)
  ├── Cutting Lay Sheet & Marker Efficiency Tracker (cutting-lay.html)
  ├── QR Bundle Ticket Generator (bundle-tickets.html)
  └── Real-time 6-Line Sewing Floor Monitor with Andon alerts (sewing-lines.html)

Phase 4: Warehouse, Logistics & Financial Invoicing
  ├── Carton Packing & Barcode Scanner (packing-cartons.html)
  ├── Finished Goods Inventory & Bin Allocation (fg-inventory.html)
  └── GST Tax Invoice & E-Way Bill Generator (dispatch-shipping.html)

Phase 5: Interactive Wiring with vel-engine
  ├── Wire ERPStore reactive signals across all views
  ├── Live ApexCharts update on line production changes
  └── Full walkthrough validation on local server (http://127.0.0.1:5432)
```
