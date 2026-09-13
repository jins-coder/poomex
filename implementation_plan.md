# Implementation Plan: Garment Manufacturing ERP (Tailwind CSS + Velora)

Build an end-to-end Garment Manufacturing ERP web application from scratch using **Tailwind CSS** (for a modern, high-contrast, responsive enterprise UI) and **vel-engine.min.js** (for reactive state, signals, live telemetry, and zero-page-reload workflows).

---

## 1. Key Objectives & Architecture

- **Clean Slate**: Rebuild the ERP with a modern Tailwind design system, replacing all legacy template code.
- **Login / Logout & Role System**:
  - Interactive login modal/screen with preset persona credentials (**Plant GM**, **Production Supervisor**, **QC Manager**, **Warehouse Lead**, **Buyer / Client Viewer**).
  - Role-based permissions, active session badge, and instant Logout / Switch Persona capability.
- **Tailwind CSS Design System**:
  - Tailwind CSS + Google Fonts (**Plus Jakarta Sans** + **JetBrains Mono**).
  - Dark / Light mode toggle.
  - Responsive collapsible sidebar with active glow indicators, KPI stat cards with trend badges, modern tabular data grids, and slide-over/modal drawers for actions.
- **Complete 20 Garment ERP Modules**:
  1. **Executive MIS & Dashboard**: OEE (88.4%), live sewing throughput, production vs target, financial margins.
  2. **Product / Style Master**: Style catalogue (Crew Neck, Polo, Track Pant, Boxer) with CAD specs, yarn count, and variants.
  3. **Size & Colour Matrix**: CAD cut ratio (1:2:2:2:1) across S, M, L, XL, XXL in Jet Black, Optic White, Navy Blue.
  4. **Fabric Inventory (Roll-wise)**: 40 rolls ledger with lot/shade, GSM (180), width (72"), weight, length, shrinkage %, 4-Point QC score, QR tags.
  5. **Accessories & Trims Inventory**: Stock ledger for Coats threads, Damask labels, wash care tags, polybags, master cartons.
  6. **Purchase Management & GRN**: PO-2026-881 to Loyal Textile Mills, weight tolerance validation, electronic GRN sign-off.
  7. **BOM (Bill of Materials)**: Consumption engine per unit (0.24 kg fabric, rib, labels, packaging) and total run requirements.
  8. **Pre-Costing & Margins**: Detailed pre-cost sheet (Yarn, Dyeing, CM, Trims, Overhead, Net Margin ₹43/pc = 13.23%).
  9. **Sales / Buyer Orders**: Buyer Apex Retail India order SO-2026-1042 (10,000 units @ ₹325/pc = ₹32.5 Lakhs).
  10. **MRP Engine**: Shortage detection, yarn demand calculation, purchase requisition generator.
  11. **Production Planning**: Shift planning, machine allocation, line scheduling (Lines 1 to 4).
  12. **Cutting Department & CAD Lay**: Marker MK-TS-01 (86.4% efficiency), Table 01 spreader, plies calculation, cut simulation action (+400 pcs).
  13. **Bundle Management & QR Ticketing**: 20 printable bundle tickets (50 pcs/bundle) with QR codes, cut order link, and line feeding status.
  14. **Stitching / Sewing Floor Live Monitor**: 4 active lines with SAM (14.5 min), target vs actual, operator efficiency %, and **interactive Andon light alerts (Normal / Delay / Halt)**.
  15. **Job Work Management**: Screen printing DC-804 to Sri Balaji Prints, sent vs received tracking, rework/loss recording.
  16. **Finishing Management**: Thread suction trimming, boiler steam pressing, hangtag attachment, polybag sealing.
  17. **Multi-Stage Quality Control**: 4-Point fabric inspection, In-line roving audit (1.8% DHU), Final AQL 1.5 inspection (0 critical).
  18. **Packing Management**: 50 pcs/carton packing list, GS1-128 shipping container barcodes, interactive **Pack & Seal Next Carton** action.
  19. **Finished Goods (FG) Warehouse**: Bay FG-W1 pallet rack storage occupancy (Racks A01-C04).
  20. **Dispatch, Invoicing & E-Way Bill**: Commercial GST Invoice INV-2026-904, E-Way Bill 4410-2948-1023, Vehicle KA-01-E-9942 tracking.
- **End-to-End Workflow Wizard**: Interactive stepper demonstrating the complete 10,000 T-Shirt order lifecycle in 1 click.

---

## 2. Proposed Workspace Layout

```
e:\afterquery\shopify\utility\jbrowser\
├── index.html                  <-- Main Tailwind ERP Application (Login, Dashboard, All 20 Modules)
├── js/
│   ├── store.js                <-- Velora Reactive Store (Auth, Orders, Fabric, Sewing, MRP, Cartons)
│   └── app.js                  <-- Component Renderers & Interactive Event Handlers
├── assets/
│   ├── css/iconsax.css         <-- Embedded Base64 TTF Font (Zero CORS)
│   └── fonts/iconsax.ttf       <-- Local Font Binary
├── serve.js                    <-- Local Server
└── vel-engine.min.js           <-- Velora Reactive Primitives
```

---

## 3. User Review Required

> [!IMPORTANT]
> - All legacy Preskool/Kanakku files will be replaced with a single, unified, high-performance Tailwind CSS ERP application.
> - The application will feature a complete mock authentication system (Admin, Supervisor, QC Inspector, Buyer) with instant Login/Logout.
> - `vel-engine.min.js` will power all state transitions, live telemetry, and calculations.

---

## 4. Verification Plan

### Automated Verification
- Node syntax checks (`node -c js/store.js`, `node -c js/app.js`).
- Static server endpoint verification (`GET /`, `GET /js/store.js`, `GET /js/app.js`, `GET /vel-engine.min.js`).

### Manual Flow Verification
1. Open `http://127.0.0.1:5432/`.
2. Test Login with different personas (Plant GM, QC Inspector, Buyer).
3. Verify module switching across all 20 Garment ERP modules.
4. Test interactive actions:
   - Inwarding a new fabric roll (GRN).
   - Executing lay cutting and generating QR bundles.
   - Toggling Andon alerts on sewing lines (Normal/Delay/Halt).
   - Packing and sealing a new carton with GS1 barcode.
   - Generating a commercial GST invoice & E-Way Bill.
   - Testing Logout & Switch User.
