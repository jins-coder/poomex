# Poomex Garment Industry ERP — End-to-End Manufacturing Suite

A comprehensive, executive-grade ERP system prototype built for **Poomex**, covering the entire garment manufacturing lifecycle:
**Fabric Rolls Inventory → Style Master & BOM → Cutting & Bundle QR Tracking → Live Sewing Floor → Job Work → Quality Control → Carton Packing → GST E-Way Bill & Dispatch**.

Designed with a modern, high-contrast **Light Enterprise SaaS Aesthetic** (inspired by Stripe and Linear light design systems) and powered by fine-grained reactive primitives and **Tailwind CSS**.

---

## 🏭 End-to-End Scenario: The 10,000 T-Shirt Production Order

The prototype models the exact real-world scenario from the requirements:
- **Customer**: Lifestyle International Retail
- **Style**: `PMX-TSH-101` — Men Premium Crew Neck T-Shirt (100% Combed Cotton Single Jersey 180 GSM, 1x1 Neck Rib)
- **Order Volume**: **10,000 Pcs**
  - **Jet Black**: 4,000 Pcs (S: 600 | M: 1,200 | L: 1,200 | XL: 600 | XXL: 400)
  - **Optic White**: 3,000 Pcs (S: 450 | M: 900 | L: 900 | XL: 450 | XXL: 300)
  - **Navy Blue**: 3,000 Pcs (S: 450 | M: 900 | L: 900 | XL: 450 | XXL: 300)
- **Production Pipeline**:
  1. **Style Master & BOM**: Fabric (0.220 kg/pc), Rib collar (0.025 kg/pc), Sewing thread (120m), Care/Brand labels, Master polybag. Costing: ₹145 cost → ₹280 FOB price (48% gross margin).
  2. **Fabric Rolls Inventory**: Roll-wise tracking with Roll Number, Lot/Batch, GSM (180), Width (62"), Net KG, and Mill Supplier. 1-click **"Issue to Cutting"**.
  3. **Cutting & Marker Planning**: CAD marker efficiency (88.4%), 1:2:2:1 size ratio lay planning, 10,200 cut pieces (2% buffer), fabric consumption calculation (0.224 kg/pc), and **QR Bundle Generation** (50 pcs/bundle).
  4. **Live Sewing Floor (Lines 1 to 4)**: Hourly output tracking, daily target vs actual, line efficiency % (SMV benchmark), WIP bundles, and outside screen printing / embroidery job work tracking.
  5. **Finishing, QC & Carton Packing**: AQL 2.5 quality audit, rework tracking, carton packing lists (Carton #, Barcode, Size/Color matrix, Net/Gross weight).
  6. **Dispatch & E-Way Bill**: E-Way Bill generation, invoice authorization, transporter vehicle assignment, and GPS in-transit tracking.

---

## ⏱️ Developer Time Estimation & Project Roadmap

To build this ERP from this interactive prototype to a **full production-grade enterprise deployment** (with database, API backend, barcode scanner PWA, and user roles):

### 1. Development Timeline Overview

| Scenario | Estimated Duration | Description |
| :--- | :--- | :--- |
| **1 Solo Senior Full-Stack Developer** | **14 – 18 Weeks** (approx. 3.5 to 4.5 months) | Full development of Backend, Frontend, Database, Barcode APIs, and Testing. |
| **Small Agile Team (3 Members)**<br>• 1 Backend Developer<br>• 1 Frontend / PWA Developer<br>• 1 QA / DevOps Engineer | **8 – 10 Weeks** (approx. 2 to 2.5 months) | Recommended approach for commercial production rollout. |

---

### 2. Phase-by-Phase Milestone Breakdown

```
Phase 1: Architecture & Master Data (Weeks 1 - 3)
├── PostgreSQL schema: Styles, Fabrics, Accessories, Vendors, Buyers
├── Role-Based Access Control (Admin, Merchandiser, Cutting Master, Line Supervisor, QC, Dispatch)
└── Style Master & Dynamic BOM calculation engine

Phase 2: Fabric & Materials Inventory (Weeks 4 - 5)
├── Roll-wise barcode tagging (Roll #, GSM, Width, Shade/Lot, KG)
├── Inbound Purchase Orders & 1-click Material Receipt (GRN)
└── Fabric issuance to cutting & stock reconciliation

Phase 3: Cutting & Bundle Barcode Engine (Weeks 6 - 7)
├── Marker & Lay planning calculation (Size ratio 1:2:2:1, wastage %)
├── Automatic QR/Barcode bundle ticket PDF generator
└── Cut piece reconciliation & remnant fabric logging

Phase 4: Sewing Floor & Outside Job Work (Weeks 8 - 10)
├── Line allocation & hourly production tracker (Lines 1 to N)
├── Operator efficiency & SMV calculation
├── Outside Job Work module (Printing/Embroidery dispatch challan & return)
└── Live Shopfloor Management MIS Dashboard

Phase 5: Finishing, QC & Carton Packing (Weeks 11 - 13)
├── Inline & End-of-line Quality inspection (Defect classification & rework %)
├── Carton-wise packing list generator (Size/Colour matrix)
└── Finished Goods warehouse binning & inventory

Phase 6: Invoicing, Dispatch & GST Integration (Weeks 14 - 15)
├── Pick list, Packing slip & Commercial Tax Invoice
├── GST E-Way Bill API integration
└── Transporter vehicle tracking & proof of delivery (POD)

Phase 7: User Acceptance Testing & Deployment (Weeks 16 - 18)
├── Floor pilot test with handheld thermal barcode printers & 2D scanners
├── Performance tuning & load testing
└── Go-Live on Factory Server / Cloud (AWS/DigitalOcean)
```

---

## 🛠️ Recommended Technology Stack for Production

- **Frontend / Client**: React.js or Vue.js + Tailwind CSS (or Standalone Vanilla PWA for handheld barcode scanner tablets).
- **Backend API**: Node.js (NestJS / Express) or Python (FastAPI / Django REST Framework).
- **Database**: PostgreSQL (Relational integrity for BOM, Rolls, Orders) + Redis (Real-time hourly sewing line caching).
- **Barcode / QR Engine**: Thermal printer protocol (ZPL / ESC-POS) + Web camera / Bluetooth barcode scanner integration.
- **Hosting**: Docker on Linux VPS (Ubuntu) or AWS EC2 with local factory LAN failover.

---

## 🌐 Running the Prototype Locally

The local server is running on port 5432:
```bash
node serve.js
```
Open **[http://127.0.0.1:5432](http://127.0.0.1:5432)** or double-click `index.html` in your file explorer.
