# POOMEX Apparel ERP — Garment Manufacturing Operations & Workflow Guide

## Executive Overview
**POOMEX Apparel ERP** is an end-to-end Garment Manufacturing Cloud System engineered for knitwear, woven garments, and apparel export houses. Built with high-speed **Velora Reactive Signals** and a native **Persistent SQLite Database Engine**, it unifies all 20 operational departments into a synchronized real-time manufacturing workflow.

---

## Complete 20-Module Manufacturing Workflow Lifecycle

```mermaid
graph TD
    A[1. Styles & Tech Packs] --> B[2. BOM & Costing Master]
    B --> C[3. Purchase Orders & Matrix]
    C --> D[4. Fabric Procurement & Inward GRN]
    D --> E[5. Trims Ledger & Accessories]
    E --> F[6. CAD Marker & Lay Cutting]
    F --> G[7. QR Bundle Generation]
    G --> H[8. Subcontract / Job-Work Hub]
    H --> I[9. Live Sewing Lines & Andon]
    I --> J[10. Washing & Thread Finishing]
    J --> K[11. AQL 2.5 Quality Control]
    K --> L[12. Carton Packing & GS1 Barcodes]
    L --> M[13. GST Commercial Invoicing & E-Way Bill]
    M --> N[14. Container Loading & Dispatch]
```

---

## Departmental Modules & Operational Workflows

### 1. Style Master & Tech Pack Specifications (`#styles`)
- **Purpose**: Centralized digital tech-pack library for all apparel styles and garment silhouettes.
- **Key Actions**:
  - Click **"+ Add Style Master"** to open modal.
  - Specify Style Code (`HD-501`), Category (`Hoodies`, `T-Shirts`, `Track Pants`), Composition (`100% Combed Cotton Single Jersey 24s`), GSM (`200`), Standard Allowed Minutes (SAM: `16.5 mins`), and Lead Time.
  - Real-time persistence into SQLite `styles` database table.

### 2. Purchase Orders & Matrix (`#order-matrix`)
- **Purpose**: Buyer purchase orders broken down by Colorways and Size Matrices (XS to XXL).
- **Key Actions**:
  - Track order quantities, cut tolerance, shipped quantities, and fulfillment status across export buyers.

### 3. Apparel BOM & Costing Master (`#bom` & `#costing`)
- **Purpose**: Bill of Materials itemization and pre-costing analysis for production orders.
- **Key Metrics**:
  - Fabric consumption per garment (kg/dozen).
  - Trims costing: Sewing thread, YKK metal zippers, brand satin neck labels, polybags, hangtags.
  - CMT calculation (Cut, Make, Trim) + factory overheads + gross export margin percentage.

### 4. Fabric Rolls Inventory & 4-Point QC (`#fabric`)
- **Purpose**: Real-time warehouse ledger tracking individual fabric rolls with barcode tags and 4-point defect scoring.
- **Key Actions**:
  - Click **"+ Inward Fabric (GRN)"** to log mill delivery (Mill Name, Lot/Shade, Weight in kg, Length in meters, Width in inches, Location Rack).
  - Click **"View Tag"** or **QR icon** to inspect physical roll QR data.
  - Automatic penalty point calculation (`pointsPer100SqYd <= 20 = Passed`).

### 5. Trims & Accessories Ledger (`#trims`)
- **Purpose**: Stock control for buttons, elastic bands, heat transfer stickers, sewing threads, and packaging cartons.
- **Key Metrics**:
  - Reorder point warning triggers when stock drops below safety buffers.

### 6. CAD Marker & CNC Lay Cutting (`#cutting`)
- **Purpose**: Automatic Marker planning, ply spreading, and CNC knife cut execution.
- **Key Actions**:
  - Click **"Execute Lay Cutting"** modal to choose Marker ID, Plies, and Lay Length.
  - Click **"Quick 400 pcs Cut"** for automated lay execution.
  - Automatically deducts fabric roll stock and creates QR Bundle Tickets.

### 7. QR Bundle Ticket Tracking (`#bundles`)
- **Purpose**: Piece-rate bundle tracking across factory routing stages.
- **Key Actions**:
  - Click on any bundle card to open **"Advance Bundle Stage"** modal.
  - Advance bundle workflow: `Cutting Table` ➔ `Screen Printing` ➔ `Sewing Floor` ➔ `Washing & Curing` ➔ `Finished Packing`.
  - Simulate thermal label printing to Zebra ZT411 printers.

### 8. Live Sewing Lines & Andon Floor Management (`#sewing`)
- **Purpose**: Real-time assembly line balancing, hourly operator efficiency, and line delay alerting.
- **Key Actions**:
  - Instant Andon status buttons for each line:
    - **Normal (Green)**: Running on schedule (>90% target).
    - **Delay (Yellow)**: Machine downtime or yarn feeding delay (Operator assistance requested).
    - **Halt (Red)**: Line stopped due to severe quality defect or mechanical fault.

### 9. Subcontracting & Job-Work Hub (`#jobwork`)
- **Purpose**: Track outward and inward challans for external job-workers (Screen Printing, Computerized Embroidery, Bio-Polishing Wash).

### 10. Garment Washing & Thread Finishing (`#finishing`)
- **Purpose**: Post-sewing processing including industrial enzyme bio-washing, tumble drying, loose thread trimming, and steam pressing.

### 11. AQL 2.5 Quality Control Inspection (`#qc`)
- **Purpose**: Statistical quality audits at End-of-Line and Final Pre-Shipment based on ISO 2859-1 / AQL 2.5 standards.
- **Key Actions**:
  - Click **"+ Record QC Inspection"** modal.
  - Input sample size (e.g. 125 pcs), Minor Defects (e.g. 1), Major Defects (0), Critical Defects (0).
  - Status updates to `Passed` or `Rejected` with immediate email alerts to the Quality Head.

### 12. Carton Packing & GS1 Barcoding (`#packing`)
- **Purpose**: Final garment folding, silica gel insertion, polybagging, and 50-piece master carton packing.
- **Key Actions**:
  - Click **"+ Pack & Seal Carton"** modal.
  - Automatically assigns sequential carton numbers (e.g., `CTN-2026-004`), generates GS1 Code-128 shipping barcodes, and logs gross tare weight.

### 13. Dispatch, GST E-Way Bills & Gate Pass (`#dispatch`)
- **Purpose**: Logistics management, container stuffing, Indian GST E-Way Bill generation, and outbound truck clearance.
- **Key Actions**:
  - Click **"+ Generate Invoice & E-Way Bill"** modal.
  - Generates GST compliant invoice (e.g., `INV-2026-904`), logs buyer GSTIN, and registers truck transport vehicle registration number.

### 14. IoT Sewing Machine Fleet Maintenance (`#machines`)
- **Purpose**: Preventive maintenance scheduling, vibration telemetry, and needle breakage monitoring for Juki and Brother machine fleets.

### 15. Sampling Room & Proto Development (`#samples`)
- **Purpose**: Track Proto Samples, Fit Approvals, Size Sets, and Pre-Production (PP) golden samples.

### 16. Procurement & Mill Indents (`#procurement`)
- **Purpose**: Purchase requisitions for combed yarn, greige fabric, and organic reactive dyes.

### 17. Buyer Portal & Real-Time Tracking (`#buyer`)
- **Purpose**: Customer facing dashboard for global buyers (Inditex/Zara, H&M, Target) to monitor live order progress.

### 18. Factory Shift & System Settings (`#settings`)
- **Purpose**: Configure factory working hours, shift timings, multi-currency options (INR / USD / EUR), and perform factory data re-seeding.

---

## Role-Based Persona Switching
The application includes 5 pre-configured operator personas for instant testing:
1. **General Manager (Executive View)**: Full factory KPI cockpit, financial metrics, and executive dispatch authorization.
2. **Sewing Supervisor**: Real-time line balancing, operator targets, and line Andon controls.
3. **Quality Control Manager (AQL)**: Fabric 4-point inspection and final garment AQL audits.
4. **Warehouse / Store In-charge**: Fabric roll inventory (GRN), trims ledger, and carton packing.
5. **Buyer Representative**: Purchase order tracking, fit approvals, and shipment status.

---

## Data Architecture & Persistence
- **Storage**: Native SQLite (`data/poomex_erp.db`) managed through Node.js 24 `node:sqlite` `DatabaseSync`.
- **API Engine**: Fast REST API server in serve.js.
- **Client Reactivity**: Velora Signal Graph in vel-engine.min.js with zero virtual DOM overhead.
