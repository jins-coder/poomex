/**
 * POOMEX Garment ERP — Native SQLite Database Engine
 * Powered by Node.js 24 built-in `node:sqlite` (DatabaseSync)
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'poomex_erp.db');
let db = null;

function getDb() {
  if (!db) {
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS styles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      fabric TEXT NOT NULL,
      gsm INTEGER NOT NULL,
      sam REAL NOT NULL,
      lead_time TEXT NOT NULL,
      status TEXT DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT UNIQUE NOT NULL,
      buyer TEXT NOT NULL,
      style_code TEXT NOT NULL,
      style_name TEXT NOT NULL,
      order_qty INTEGER NOT NULL,
      unit_price_inr REAL NOT NULL,
      total_value_inr REAL NOT NULL,
      incoterm TEXT NOT NULL,
      delivery_date TEXT NOT NULL,
      status TEXT DEFAULT 'In Production',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_colors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT NOT NULL,
      color TEXT NOT NULL,
      hex TEXT NOT NULL,
      qty INTEGER NOT NULL,
      cut_qty INTEGER DEFAULT 0,
      sewn_qty INTEGER DEFAULT 0,
      packed_qty INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS size_matrix (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      size TEXT NOT NULL,
      ratio INTEGER NOT NULL,
      black INTEGER NOT NULL,
      white INTEGER NOT NULL,
      navy INTEGER NOT NULL,
      total INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bom_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      style_code TEXT NOT NULL,
      category TEXT NOT NULL,
      item TEXT NOT NULL,
      gsm TEXT NOT NULL,
      cons TEXT NOT NULL,
      req_qty TEXT NOT NULL,
      rate_inr REAL NOT NULL,
      cost_per_pc_inr REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS costing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      style_code TEXT UNIQUE NOT NULL,
      raw_materials_inr REAL NOT NULL,
      dyeing_biowash_inr REAL NOT NULL,
      cut_and_make_inr REAL NOT NULL,
      screen_printing_inr REAL NOT NULL,
      washing_ironing_inr REAL NOT NULL,
      plant_overheads_inr REAL NOT NULL,
      testing_compliance_inr REAL NOT NULL,
      total_cost_inr REAL NOT NULL,
      selling_price_inr REAL NOT NULL,
      net_margin_inr REAL NOT NULL,
      margin_percent TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS fabric_rolls (
      id TEXT PRIMARY KEY,
      fabric TEXT NOT NULL,
      color TEXT NOT NULL,
      lot TEXT NOT NULL,
      gsm INTEGER NOT NULL,
      width INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      length_m REAL NOT NULL,
      shrinkage TEXT NOT NULL,
      qc_points INTEGER NOT NULL,
      qc_status TEXT NOT NULL,
      location TEXT NOT NULL,
      allocated INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS trims_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      item TEXT NOT NULL,
      bin TEXT NOT NULL,
      req_qty TEXT NOT NULL,
      in_stock TEXT NOT NULL,
      allocated TEXT NOT NULL,
      avail TEXT NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cutting_telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      marker_code TEXT NOT NULL,
      table_no TEXT NOT NULL,
      efficiency_pct REAL NOT NULL,
      marker_length_m REAL NOT NULL,
      plies_per_lay INTEGER NOT NULL,
      cut_pcs INTEGER NOT NULL,
      target_pcs INTEGER NOT NULL,
      fabric_issued_kg REAL NOT NULL,
      wastage_kg REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bundle_tickets (
      id TEXT PRIMARY KEY,
      order_no TEXT NOT NULL,
      bundle_no INTEGER NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      lot TEXT NOT NULL,
      qty INTEGER NOT NULL,
      stage TEXT DEFAULT 'Cutting Completed',
      status TEXT DEFAULT 'Ready for Sewing',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sewing_lines (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      supervisor TEXT NOT NULL,
      sam REAL NOT NULL,
      target_per_hour INTEGER NOT NULL,
      current_per_hour INTEGER NOT NULL,
      efficiency TEXT NOT NULL,
      andon TEXT DEFAULT 'green'
    );

    CREATE TABLE IF NOT EXISTS job_work (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dc_no TEXT UNIQUE NOT NULL,
      vendor TEXT NOT NULL,
      process TEXT NOT NULL,
      sent_qty INTEGER NOT NULL,
      received_qty INTEGER NOT NULL,
      pending_qty INTEGER NOT NULL,
      rejected_qty INTEGER NOT NULL,
      vehicle TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS qc_inspections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stage TEXT NOT NULL,
      standard TEXT NOT NULL,
      sample_size INTEGER NOT NULL,
      defects_critical INTEGER NOT NULL,
      defects_major INTEGER NOT NULL,
      defects_minor INTEGER NOT NULL,
      pass_rate TEXT NOT NULL,
      cert_issued INTEGER DEFAULT 1,
      status TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS packed_cartons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      carton_no TEXT UNIQUE NOT NULL,
      order_no TEXT NOT NULL,
      barcode TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      qty INTEGER NOT NULL,
      gross_weight_kg REAL NOT NULL,
      dimensions TEXT NOT NULL,
      bin TEXT NOT NULL,
      status TEXT DEFAULT 'Packed & Sealed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS dispatch_invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_no TEXT UNIQUE NOT NULL,
      order_no TEXT NOT NULL,
      buyer TEXT NOT NULL,
      gstin TEXT NOT NULL,
      eway_bill_no TEXT NOT NULL,
      vehicle_no TEXT NOT NULL,
      total_amount_inr REAL NOT NULL,
      status TEXT DEFAULT 'Dispatched',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed baseline data if empty
  const countStyles = db.prepare('SELECT COUNT(*) as count FROM styles').get().count;
  if (countStyles === 0) {
    seedBaselineData();
  }
}

function seedBaselineData() {
  console.log('[DB] Seeding baseline POOMEX ERP dataset...');

  // 1. Styles
  const insertStyle = db.prepare(`
    INSERT INTO styles (code, name, category, fabric, gsm, sam, lead_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertStyle.run('TS-101', 'Classic Crew-Neck T-Shirt', 'T-Shirts', '100% Combed Cotton Single Jersey (30s)', 180, 14.5, '25 Days', 'Active');
  insertStyle.run('TP-202', "Men's Slim Terry Track Pant", 'Track Pants', '80/20 Cotton Poly French Terry', 260, 22.0, '30 Days', 'Sample Approved');
  insertStyle.run('IN-303', 'Premium Combed Trunk / Boxer', 'Innerwear', '95/5 Cotton Spandex Jersey', 170, 9.5, '15 Days', 'Active');
  insertStyle.run('PO-404', 'Pique Collar Polo Shirt', 'Polo Shirts', '100% Cotton Honeycomb Pique', 220, 18.0, '28 Days', 'Costing Phase');

  // 2. Orders
  const insertOrder = db.prepare(`
    INSERT INTO orders (order_no, buyer, style_code, style_name, order_qty, unit_price_inr, total_value_inr, incoterm, delivery_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOrder.run('SO-2026-1042', 'Apex Retail India Ltd', 'TS-101', "Classic Crew-Neck Men's T-Shirt", 10000, 325, 3250000, 'FOB Tirupur / Nhava Sheva', '2026-10-15', 'In Production');

  // 3. Order Colors Breakdown
  const insertColor = db.prepare(`
    INSERT INTO order_colors (order_no, color, hex, qty, cut_qty, sewn_qty, packed_qty)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertColor.run('SO-2026-1042', 'Jet Black', '#111827', 4000, 2600, 2200, 2000);
  insertColor.run('SO-2026-1042', 'Optic White', '#f8fafc', 3000, 2000, 1800, 1600);
  insertColor.run('SO-2026-1042', 'Navy Blue', '#1e3a8a', 3000, 1800, 1600, 1200);

  // 4. Size Matrix
  const insertMatrix = db.prepare(`
    INSERT INTO size_matrix (size, ratio, black, white, navy, total)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertMatrix.run('S', 1, 500, 375, 375, 1250);
  insertMatrix.run('M', 2, 1000, 750, 750, 2500);
  insertMatrix.run('L', 2, 1000, 750, 750, 2500);
  insertMatrix.run('XL', 2, 1000, 750, 750, 2500);
  insertMatrix.run('XXL', 1, 500, 375, 375, 1250);

  // 5. BOM Items
  const insertBOM = db.prepare(`
    INSERT INTO bom_items (style_code, category, item, gsm, cons, req_qty, rate_inr, cost_per_pc_inr)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertBOM.run('TS-101', 'Fabric', '100% Combed Cotton Single Jersey (30s Yarn)', '180', '0.240 kg', '2,400 kg', 420.0, 100.80);
  insertBOM.run('TS-101', 'Fabric', '95/5 Cotton Spandex 1x1 Rib for Neck', '220', '0.022 kg', '220 kg', 490.0, 10.78);
  insertBOM.run('TS-101', 'Trims', '2-Ply Spun Polyester Sewing Thread (Coats)', '-', '85 m', '850,000 m', 0.08, 6.80);
  insertBOM.run('TS-101', 'Trims', 'Woven Main Damask Neck Brand Label', '-', '1 pc', '10,200 pcs', 2.20, 2.20);
  insertBOM.run('TS-101', 'Trims', 'Printed Satin Wash Care Label (Multi-lang)', '-', '1 pc', '10,200 pcs', 1.40, 1.40);
  insertBOM.run('TS-101', 'Trims', 'Recycled Heavy GSM Paper Hangtag + Wax Cord', '350', '1 pc', '10,200 pcs', 3.80, 3.80);
  insertBOM.run('TS-101', 'Packaging', 'Recyclable Self-Adhesive Polybag (Printed)', '-', '1 pc', '10,100 pcs', 2.10, 2.10);
  insertBOM.run('TS-101', 'Packaging', '5-Ply Corrugated Export Master Carton', '-', '0.02 ctn', '204 ctns', 78.0, 1.56);

  // 6. Costing
  const insertCosting = db.prepare(`
    INSERT INTO costing (style_code, raw_materials_inr, dyeing_biowash_inr, cut_and_make_inr, screen_printing_inr, washing_ironing_inr, plant_overheads_inr, testing_compliance_inr, total_cost_inr, selling_price_inr, net_margin_inr, margin_percent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCosting.run('TS-101', 129.44, 32.50, 65.00, 18.00, 14.50, 15.00, 7.56, 282.00, 325.00, 43.00, '13.23%');

  // 7. Fabric Rolls (40 Rolls)
  const insertRoll = db.prepare(`
    INSERT INTO fabric_rolls (id, fabric, color, lot, gsm, width, weight_kg, length_m, shrinkage, qc_points, qc_status, location, allocated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 1; i <= 40; i++) {
    const pad = i < 10 ? '0' + i : '' + i;
    const color = i <= 16 ? 'Jet Black' : i <= 28 ? 'Optic White' : 'Navy Blue';
    const lot = i <= 16 ? 'LOT-A1' : i <= 28 ? 'LOT-B2' : 'LOT-C1';
    const weight = +(24.5 + ((i * 7) % 35) / 10).toFixed(1);
    const length = +(weight * 3.32).toFixed(1);
    const isQcPass = i !== 34; // 1 defect roll for realistic AQL audit
    const qcPoints = isQcPass ? (i % 18) + 4 : 32;
    const qcStatus = isQcPass ? 'Passed' : 'Defect Slub';
    const location = `Bay ${i <= 14 ? 'A' : i <= 28 ? 'B' : 'C'}-0${(i % 8) + 1}`;
    const allocated = i <= 24 ? 1 : 0;

    insertRoll.run(
      `ROLL-FR-2026-40${pad}`,
      '100% Cotton Single Jersey',
      color,
      lot,
      180,
      72,
      weight,
      length,
      '-2.4% × -1.9%',
      qcPoints,
      qcStatus,
      location,
      allocated
    );
  }

  // 8. Trims Inventory
  const insertTrim = db.prepare(`
    INSERT INTO trims_inventory (code, item, bin, req_qty, in_stock, allocated, avail, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertTrim.run('TRM-TH-01', 'Coats Epic 120s Black Thread', 'BIN-A12', '450 Cones', '600 Cones', '450 Cones', '150 Cones', 'Sufficient');
  insertTrim.run('TRM-TH-02', 'Coats Epic 120s White Thread', 'BIN-A13', '350 Cones', '400 Cones', '350 Cones', '50 Cones', 'Low Buffer');
  insertTrim.run('TRM-TH-03', 'Coats Epic 120s Navy Thread', 'BIN-A14', '350 Cones', '520 Cones', '350 Cones', '170 Cones', 'Sufficient');
  insertTrim.run('TRM-LBL-01', 'PX Satin Main Brand Label (Damask)', 'BIN-L04', '10,200 Pcs', '12,500 Pcs', '10,200 Pcs', '2,300 Pcs', 'Sufficient');
  insertTrim.run('TRM-LBL-02', 'Care & Composition Wash Label', 'BIN-L05', '10,200 Pcs', '11,000 Pcs', '10,200 Pcs', '800 Pcs', 'Sufficient');
  insertTrim.run('TRM-TAG-01', 'Apex Recycled Barcode Hangtag', 'BIN-T01', '10,200 Pcs', '10,200 Pcs', '10,200 Pcs', '0 Pcs', 'Exact Alloc');
  insertTrim.run('TRM-BAG-01', 'Self-Adhesive BOPP Garment Polybag', 'BIN-P09', '10,100 Pcs', '15,000 Pcs', '10,100 Pcs', '4,900 Pcs', 'Sufficient');
  insertTrim.run('TRM-CTN-01', '5-Ply Master Carton 60x40x30cm', 'BAY-C01', '204 Ctns', '250 Ctns', '204 Ctns', '46 Ctns', 'Sufficient');

  // 9. Cutting Telemetry
  const insertCut = db.prepare(`
    INSERT INTO cutting_telemetry (marker_code, table_no, efficiency_pct, marker_length_m, plies_per_lay, cut_pcs, target_pcs, fabric_issued_kg, wastage_kg)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCut.run('MK-TS-01', 'Table 01 (30m Spreader)', 86.4, 5.80, 50, 6400, 10000, 1620.0, 42.5);

  // 10. Bundle Tickets (16 Tickets)
  const insertBundle = db.prepare(`
    INSERT INTO bundle_tickets (id, order_no, bundle_no, size, color, lot, qty, stage, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  for (let i = 1; i <= 16; i++) {
    const pad = i < 10 ? '00' + i : '0' + i;
    const sz = sizes[(i - 1) % 5];
    const color = i <= 7 ? 'Jet Black' : i <= 12 ? 'Optic White' : 'Navy Blue';
    const stage = i <= 6 ? 'Sewing Floor Feeding' : i <= 12 ? 'Cut & Numbered' : 'Ready for Sewing';
    const status = i <= 6 ? 'In Sewing' : 'Ready';

    insertBundle.run(
      `BDL-TS-${pad}`,
      'SO-2026-1042',
      i,
      sz,
      color,
      'LOT-A1',
      50,
      stage,
      status
    );
  }

  // 11. Sewing Lines
  const insertSewing = db.prepare(`
    INSERT INTO sewing_lines (id, name, supervisor, sam, target_per_hour, current_per_hour, efficiency, andon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSewing.run('Line-01', 'Front & Back Body Assembly', 'Murugan M.', 4.2, 140, 134, '95.7%', 'green');
  insertSewing.run('Line-02', 'Sleeve Attach & Flatlock', 'Rajesh K.', 3.8, 150, 142, '94.6%', 'green');
  insertSewing.run('Line-03', 'Rib Collar Neck & Binding', 'Kavitha R.', 3.5, 160, 132, '82.5%', 'yellow');
  insertSewing.run('Line-04', 'Bottom Hemming & Overlock', 'Senthil P.', 3.0, 180, 172, '95.5%', 'green');

  // 12. Job Work
  const insertJob = db.prepare(`
    INSERT INTO job_work (dc_no, vendor, process, sent_qty, received_qty, pending_qty, rejected_qty, vehicle, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertJob.run('DC-804', 'Sri Balaji Screen Prints', 'Plastisol 3-Color Chest Print', 6400, 6100, 300, 12, 'TN-39-BK-4012 (Driver: Ramesh)', '95.3% Returned');

  // 13. QC Inspections
  const insertQC = db.prepare(`
    INSERT INTO qc_inspections (stage, standard, sample_size, defects_critical, defects_major, defects_minor, pass_rate, cert_issued, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertQC.run('Fabric 4-Point Check', 'ASTM D5430 (<28 pts)', 40, 0, 0, 1, '97.5%', 1, 'Passed');
  insertQC.run('In-Line Sewing Audit', '7 Garments/Hr/Line', 56, 0, 0, 1, '98.2%', 1, 'Passed');
  insertQC.run('Final AQL 1.5 Audit', 'ISO 2859-1 Level II', 315, 0, 2, 4, '98.1%', 1, 'Passed & Certified');

  // 14. Packed Cartons (8 initial cartons)
  const insertCarton = db.prepare(`
    INSERT INTO packed_cartons (carton_no, order_no, barcode, size, color, qty, gross_weight_kg, dimensions, bin, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (let i = 1; i <= 8; i++) {
    const pad = i < 10 ? '0' + i : '' + i;
    const sz = i % 3 === 0 ? 'M' : i % 3 === 1 ? 'L' : 'XL';
    const color = i <= 4 ? 'Jet Black' : 'Optic White';
    insertCarton.run(
      `CTN-SO1042-0${pad}`,
      'SO-2026-1042',
      `8901234001${pad}`,
      sz,
      color,
      50,
      12.9,
      '60 × 40 × 30 cm',
      `FG-W1-A0${i}`,
      'Packed & Sealed'
    );
  }

  // 15. Dispatch Invoices
  const insertInvoice = db.prepare(`
    INSERT INTO dispatch_invoices (invoice_no, order_no, buyer, gstin, eway_bill_no, vehicle_no, total_amount_inr, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertInvoice.run(
    'INV-2026-904',
    'SO-2026-1042',
    'Apex Retail India Ltd',
    '33AAAAA0000A1Z5',
    '4410-2948-1023',
    'KA-01-E-9942 (Driver: Suresh)',
    3412500.0,
    'E-Way Bill Active'
  );

  console.log('[DB] Seeding completed successfully.');
}

/**
 * Returns complete aggregated ERP state for initial hydration
 */
function getFullState() {
  const database = getDb();
  
  const styles = database.prepare('SELECT * FROM styles ORDER BY id ASC').all();
  const orders = database.prepare('SELECT * FROM orders ORDER BY id ASC').all();
  const colors = database.prepare('SELECT * FROM order_colors ORDER BY id ASC').all();
  const matrix = database.prepare('SELECT * FROM size_matrix ORDER BY id ASC').all();
  const bom = database.prepare('SELECT * FROM bom_items ORDER BY id ASC').all();
  const costing = database.prepare('SELECT * FROM costing ORDER BY id ASC').get() || {};
  const fabricRolls = database.prepare('SELECT * FROM fabric_rolls ORDER BY id ASC').all();
  const trims = database.prepare('SELECT * FROM trims_inventory ORDER BY id ASC').all();
  const cutting = database.prepare('SELECT * FROM cutting_telemetry ORDER BY id DESC LIMIT 1').get() || {};
  const bundles = database.prepare('SELECT * FROM bundle_tickets ORDER BY id ASC').all();
  const sewingLines = database.prepare('SELECT * FROM sewing_lines ORDER BY id ASC').all();
  const jobWork = database.prepare('SELECT * FROM job_work ORDER BY id ASC').all();
  const qc = database.prepare('SELECT * FROM qc_inspections ORDER BY id ASC').all();
  const cartons = database.prepare('SELECT * FROM packed_cartons ORDER BY id DESC').all();
  const invoices = database.prepare('SELECT * FROM dispatch_invoices ORDER BY id DESC').all();

  // Aggregate telemetry
  const telemetry = {
    targetPcs: 10000,
    cutPcs: cutting.cut_pcs || 6400,
    printedPcs: (jobWork[0] && jobWork[0].received_qty) || 6100,
    sewnPcs: 5600,
    finishedPcs: 5200,
    packedCartons: cartons.length,
    wastageKg: cutting.wastage_kg || 42.5,
    oeePercent: 88.4,
    fabricIssuedKg: cutting.fabric_issued_kg || 1620.0,
    markerEff: cutting.efficiency_pct || 86.4
  };

  const salesOrder = orders[0] ? {
    orderNo: orders[0].order_no,
    buyer: orders[0].buyer,
    styleCode: orders[0].style_code,
    styleName: orders[0].style_name,
    orderQty: orders[0].order_qty,
    unitPriceINR: orders[0].unit_price_inr,
    totalValueINR: orders[0].total_value_inr,
    incoterm: orders[0].incoterm,
    deliveryDate: orders[0].delivery_date,
    status: orders[0].status,
    colorBreakdown: colors.map(c => ({
      color: c.color,
      hex: c.hex,
      qty: c.qty,
      cutQty: c.cut_qty,
      sewnQty: c.sewn_qty,
      packedQty: c.packed_qty
    }))
  } : {};

  // Build MRP requirements from fabric rolls and trims
  const mrpItems = [];
  // Fabric by color
  const colorGroups = {};
  fabricRolls.forEach(r => {
    if (!colorGroups[r.color]) colorGroups[r.color] = 0;
    colorGroups[r.color] += r.weight_kg;
  });
  const fabricNeeded = { 'Jet Black': 960, 'Optic White': 720, 'Navy Blue': 720 };
  Object.entries(fabricNeeded).forEach(([color, needed]) => {
    const inStock = colorGroups[color] || 0;
    const shortage = Math.max(0, needed - inStock);
    mrpItems.push({
      material: `Single Jersey 180 GSM (${color})`,
      needed: `${needed} kg`,
      inStock: `${Math.round(inStock).toLocaleString()} kg`,
      shortage: `${shortage} kg`,
      status: shortage > 0 ? 'Shortage' : 'Stock OK'
    });
  });
  // Trims
  trims.forEach(t => {
    mrpItems.push({
      material: t.item,
      needed: t.req_qty,
      inStock: t.in_stock,
      shortage: t.avail,
      status: t.status
    });
  });

  return {
    styles: styles.map(s => ({
      code: s.code,
      name: s.name,
      category: s.category,
      fabric: s.fabric,
      gsm: s.gsm,
      sam: s.sam,
      leadTime: s.lead_time,
      status: s.status
    })),
    salesOrder,
    sizeMatrix: matrix.map(m => ({
      size: m.size,
      ratio: m.ratio,
      black: m.black,
      white: m.white,
      navy: m.navy,
      total: m.total
    })),
    styleBOM: bom.map(b => ({
      category: b.category,
      item: b.item,
      gsm: b.gsm,
      cons: b.cons,
      reqQty: b.req_qty,
      rateINR: b.rate_inr,
      costPerPcINR: b.cost_per_pc_inr
    })),
    costingData: {
      rawMaterialsINR: costing.raw_materials_inr || 129.44,
      dyeingBiowashINR: costing.dyeing_biowash_inr || 32.50,
      cutAndMakeINR: costing.cut_and_make_inr || 65.00,
      screenPrintingINR: costing.screen_printing_inr || 18.00,
      washingIroningINR: costing.washing_ironing_inr || 14.50,
      plantOverheadsINR: costing.plant_overheads_inr || 15.00,
      testingComplianceINR: costing.testing_compliance_inr || 7.56,
      totalCostINR: costing.total_cost_inr || 282.00,
      sellingPriceINR: costing.selling_price_inr || 325.00,
      netMarginINR: costing.net_margin_inr || 43.00,
      marginPercent: costing.margin_percent || '13.23%'
    },
    fabricRolls: fabricRolls.map(r => ({
      id: r.id,
      fabric: r.fabric,
      color: r.color,
      lot: r.lot,
      gsm: r.gsm,
      width: r.width,
      weightKg: r.weight_kg,
      lengthM: r.length_m,
      shrinkage: r.shrinkage,
      qcPoints: r.qc_points,
      qcStatus: r.qc_status,
      location: r.location,
      allocated: Boolean(r.allocated)
    })),
    trimsInventory: trims.map(t => ({
      code: t.code,
      item: t.item,
      bin: t.bin,
      reqQty: t.req_qty,
      inStock: t.in_stock,
      allocated: t.allocated,
      avail: t.avail,
      status: t.status
    })),
    bundleTickets: bundles.map(b => ({
      id: b.id,
      orderNo: b.order_no,
      bundleNo: b.bundle_no,
      size: b.size,
      color: b.color,
      lot: b.lot,
      qty: b.qty,
      stage: b.stage,
      status: b.status
    })),
    sewingLines: sewingLines.map(l => ({
      id: l.id,
      name: l.name,
      supervisor: l.supervisor,
      sam: l.sam,
      targetPerHour: l.target_per_hour,
      currentPerHour: l.current_per_hour,
      efficiency: l.efficiency,
      andon: l.andon
    })),
    jobWorkDC: jobWork.map(j => ({
      dcNo: j.dc_no,
      vendor: j.vendor,
      process: j.process,
      sentQty: j.sent_qty,
      receivedQty: j.received_qty,
      pendingQty: j.pending_qty,
      rejectedQty: j.rejected_qty,
      vehicle: j.vehicle,
      status: j.status
    })),
    qcInspections: qc.map(q => ({
      stage: q.stage,
      standard: q.standard,
      sampleSize: q.sample_size,
      defectsCritical: q.defects_critical,
      defectsMajor: q.defects_major,
      defectsMinor: q.defects_minor,
      passRate: q.pass_rate,
      certIssued: Boolean(q.cert_issued),
      status: q.status
    })),
    packedCartonsList: cartons.map(c => ({
      cartonNo: c.carton_no,
      orderNo: c.order_no,
      barcode: c.barcode,
      size: c.size,
      color: c.color,
      qty: c.qty,
      grossWeightKg: c.gross_weight_kg,
      dimensions: c.dimensions,
      bin: c.bin,
      status: c.status
    })),
    dispatchInvoices: invoices.map(i => ({
      invoiceNo: i.invoice_no,
      orderNo: i.order_no,
      buyer: i.buyer,
      gstin: i.gstin,
      ewayBillNo: i.eway_bill_no,
      vehicleNo: i.vehicle_no,
      totalAmountINR: i.total_amount_inr,
      status: i.status
    })),
    plantTelemetry: telemetry,
    mrpRequirements: mrpItems
  };
}

// ── CRUD MUTATION METHODS ──

function addStyle(data) {
  const database = getDb();
  const stmt = database.prepare(`
    INSERT INTO styles (code, name, category, fabric, gsm, sam, lead_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    data.code,
    data.name,
    data.category || 'T-Shirts',
    data.fabric || '100% Combed Cotton Single Jersey',
    Number(data.gsm) || 180,
    Number(data.sam) || 14.5,
    data.leadTime || '25 Days',
    data.status || 'Active'
  );
  return getFullState();
}

function inwardFabricRoll(data) {
  const database = getDb();
  const stmt = database.prepare(`
    INSERT INTO fabric_rolls (id, fabric, color, lot, gsm, width, weight_kg, length_m, shrinkage, qc_points, qc_status, location, allocated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    data.id,
    data.fabric || '100% Cotton Single Jersey',
    data.color || 'Jet Black',
    data.lot || 'LOT-A4',
    Number(data.gsm) || 180,
    Number(data.width) || 72,
    Number(data.weightKg) || 25.0,
    Number(data.lengthM) || 82.5,
    data.shrinkage || '-2.0% × -1.8%',
    Number(data.qcPoints) || 8,
    data.qcStatus || 'Passed',
    data.location || 'Bay A-04',
    data.allocated ? 1 : 0
  );
  return getFullState();
}

function executeCuttingLay(data) {
  const database = getDb();
  const additionalCut = Number(data.plies || 50) * 8; // e.g. 400 pcs
  
  database.exec('BEGIN TRANSACTION;');
  try {
    const cutRow = database.prepare('SELECT * FROM cutting_telemetry ORDER BY id DESC LIMIT 1').get();
    const newCutPcs = Math.min(10000, (cutRow.cut_pcs || 6400) + additionalCut);
    const newWastage = +((cutRow.wastage_kg || 42.5) + 3.2).toFixed(1);
    const newFabricIssued = +((cutRow.fabric_issued_kg || 1620.0) + 98.4).toFixed(1);

    database.prepare(`
      UPDATE cutting_telemetry 
      SET cut_pcs = ?, wastage_kg = ?, fabric_issued_kg = ?
      WHERE id = ?
    `).run(newCutPcs, newWastage, newFabricIssued, cutRow.id);

    // Generate 8 new bundle tickets
    const currentBundleCount = database.prepare('SELECT COUNT(*) as count FROM bundle_tickets').get().count;
    const insertBundle = database.prepare(`
      INSERT INTO bundle_tickets (id, order_no, bundle_no, size, color, lot, qty, stage, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
    for (let i = 1; i <= 8; i++) {
      const bNum = currentBundleCount + i;
      const pad = bNum < 10 ? '00' + bNum : bNum < 100 ? '0' + bNum : '' + bNum;
      insertBundle.run(
        `BDL-TS-${pad}`,
        'SO-2026-1042',
        bNum,
        sizes[(bNum - 1) % 5],
        'Jet Black',
        'LOT-A1',
        50,
        'Cutting Completed',
        'Ready for Sewing'
      );
    }

    database.exec('COMMIT;');
  } catch (err) {
    database.exec('ROLLBACK;');
    throw err;
  }

  return getFullState();
}

function advanceBundleStage(bundleId) {
  const database = getDb();
  const bundle = database.prepare('SELECT * FROM bundle_tickets WHERE id = ?').get(bundleId);
  if (!bundle) return getFullState();

  let nextStage = 'Sewing Floor Feeding';
  let nextStatus = 'In Sewing';

  if (bundle.stage === 'Cutting Completed') {
    nextStage = 'Sewing Floor Feeding';
    nextStatus = 'In Sewing';
  } else if (bundle.stage === 'Sewing Floor Feeding') {
    nextStage = 'Assembly Done';
    nextStatus = 'In Finishing';
  } else if (bundle.stage === 'Assembly Done') {
    nextStage = 'Finishing & Pressing';
    nextStatus = 'In QC Audit';
  } else {
    nextStage = 'AQL 1.5 Passed';
    nextStatus = 'Ready for Packing';
  }

  database.prepare(`
    UPDATE bundle_tickets SET stage = ?, status = ? WHERE id = ?
  `).run(nextStage, nextStatus, bundleId);

  return getFullState();
}

function setAndonStatus(lineId, andon) {
  const database = getDb();
  database.prepare('UPDATE sewing_lines SET andon = ? WHERE id = ?').run(andon, lineId);
  return getFullState();
}

function packCarton(data) {
  const database = getDb();
  const cartons = database.prepare('SELECT COUNT(*) as count FROM packed_cartons').get().count;
  const nextNum = cartons + 1;
  const pad = nextNum < 10 ? '0' + nextNum : '' + nextNum;

  const cartonNo = data.cartonNo || `CTN-SO1042-0${pad}`;
  const barcode = data.barcode || `8901234001${pad}`;
  const size = data.size || (nextNum % 3 === 0 ? 'M' : nextNum % 3 === 1 ? 'L' : 'XL');
  const color = data.color || (nextNum % 2 === 0 ? 'Jet Black' : 'Optic White');
  const qty = Number(data.qty) || 50;
  const grossWeightKg = Number(data.grossWeightKg) || 12.9;
  const bin = data.bin || `FG-W1-A0${(nextNum % 8) + 1}`;

  database.prepare(`
    INSERT INTO packed_cartons (carton_no, order_no, barcode, size, color, qty, gross_weight_kg, dimensions, bin, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    cartonNo,
    'SO-2026-1042',
    barcode,
    size,
    color,
    qty,
    grossWeightKg,
    '60 × 40 × 30 cm',
    bin,
    'Packed & Sealed'
  );

  return getFullState();
}

function recordQCInspection(data) {
  const database = getDb();
  database.prepare(`
    INSERT INTO qc_inspections (stage, standard, sample_size, defects_critical, defects_major, defects_minor, pass_rate, cert_issued, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.stage || 'Final AQL 1.5 Audit',
    data.standard || 'ISO 2859-1 Level II',
    Number(data.sampleSize) || 315,
    Number(data.defectsCritical) || 0,
    Number(data.defectsMajor) || 1,
    Number(data.defectsMinor) || 3,
    data.passRate || '98.7%',
    data.certIssued ? 1 : 1,
    data.status || 'Passed & Certified'
  );
  return getFullState();
}

function generateInvoice(data) {
  const database = getDb();
  const count = database.prepare('SELECT COUNT(*) as count FROM dispatch_invoices').get().count;
  const nextNum = 905 + count;
  const invoiceNo = data.invoiceNo || `INV-2026-${nextNum}`;
  const ewayBill = data.ewayBill || `4410-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
  const vehicle = data.vehicle || 'TN-39-AA-8841 (Driver: Murugesan)';
  const amount = Number(data.totalAmountINR) || 3412500.0;

  database.prepare(`
    INSERT INTO dispatch_invoices (invoice_no, order_no, buyer, gstin, eway_bill_no, vehicle_no, total_amount_inr, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    invoiceNo,
    'SO-2026-1042',
    'Apex Retail India Ltd',
    '33AAAAA0000A1Z5',
    ewayBill,
    vehicle,
    amount,
    'E-Way Bill Generated & Dispatched'
  );

  return getFullState();
}

// ── UPDATE & DELETE CRUD MUTATIONS ──

function updateStyle(code, data) {
  const database = getDb();
  database.prepare(`
    UPDATE styles SET
      name = COALESCE(?, name),
      category = COALESCE(?, category),
      fabric = COALESCE(?, fabric),
      gsm = COALESCE(?, gsm),
      sam = COALESCE(?, sam),
      lead_time = COALESCE(?, lead_time),
      status = COALESCE(?, status)
    WHERE code = ?
  `).run(
    data.name !== undefined ? data.name : null,
    data.category !== undefined ? data.category : null,
    data.fabric !== undefined ? data.fabric : null,
    data.gsm !== undefined ? Number(data.gsm) : null,
    data.sam !== undefined ? Number(data.sam) : null,
    data.leadTime !== undefined ? data.leadTime : (data.lead_time !== undefined ? data.lead_time : null),
    data.status !== undefined ? data.status : null,
    code
  );
  return getFullState();
}

function deleteStyle(code) {
  const database = getDb();
  database.prepare('DELETE FROM styles WHERE code = ?').run(code);
  return getFullState();
}

function updateFabricRoll(id, data) {
  const database = getDb();
  database.prepare(`
    UPDATE fabric_rolls SET
      fabric = COALESCE(?, fabric),
      lot = COALESCE(?, lot),
      color = COALESCE(?, color),
      weight_kg = COALESCE(?, weight_kg),
      length_m = COALESCE(?, length_m),
      width = COALESCE(?, width),
      location = COALESCE(?, location),
      qc_status = COALESCE(?, qc_status),
      qc_points = COALESCE(?, qc_points)
    WHERE id = ?
  `).run(
    data.fabric !== undefined ? data.fabric : null,
    data.lot !== undefined ? data.lot : null,
    data.color !== undefined ? data.color : null,
    data.weightKg !== undefined ? Number(data.weightKg) : (data.weight_kg !== undefined ? Number(data.weight_kg) : null),
    data.lengthM !== undefined ? Number(data.lengthM) : (data.length_m !== undefined ? Number(data.length_m) : null),
    data.width !== undefined ? Number(data.width) : (data.widthIn !== undefined ? Number(data.widthIn) : null),
    data.location !== undefined ? data.location : null,
    data.qcStatus !== undefined ? data.qcStatus : (data.qc_status !== undefined ? data.qc_status : null),
    data.qcPoints !== undefined ? Number(data.qcPoints) : (data.pointsPer100SqYd !== undefined ? Number(data.pointsPer100SqYd) : null),
    id
  );
  return getFullState();
}

function deleteFabricRoll(id) {
  const database = getDb();
  database.prepare('DELETE FROM fabric_rolls WHERE id = ?').run(id);
  return getFullState();
}

function addTrim(data) {
  const database = getDb();
  const stmt = database.prepare(`
    INSERT INTO trims_inventory (code, item, bin, req_qty, in_stock, allocated, avail, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const stockQty = Number(data.stockQty) || 0;
  const allocQty = Number(data.allocatedQty) || 0;
  const availQty = Math.max(0, stockQty - allocQty);
  stmt.run(
    data.code,
    data.item || 'New Trim Item',
    data.bin || 'BIN-A01',
    data.reqQty || `${stockQty.toLocaleString()} Pcs`,
    `${stockQty.toLocaleString()} Pcs`,
    `${allocQty.toLocaleString()} Pcs`,
    `${availQty.toLocaleString()} Pcs`,
    availQty > 5000 ? 'Sufficient' : availQty > 0 ? 'Low Stock' : 'Stock Depleted'
  );
  return getFullState();
}

function updateTrim(code, data) {
  const database = getDb();
  const current = database.prepare('SELECT * FROM trims_inventory WHERE code = ?').get(code);
  if (!current) return getFullState();

  const stockNum = data.stockQty !== undefined ? Number(data.stockQty) : parseInt(current.in_stock.replace(/,/g,'')) || 0;
  const allocNum = data.allocatedQty !== undefined ? Number(data.allocatedQty) : parseInt(current.allocated.replace(/,/g,'')) || 0;
  const availNum = Math.max(0, stockNum - allocNum);

  database.prepare(`
    UPDATE trims_inventory SET
      item = COALESCE(?, item),
      bin = COALESCE(?, bin),
      in_stock = ?,
      allocated = ?,
      avail = ?,
      status = ?
    WHERE code = ?
  `).run(
    data.item !== undefined ? data.item : null,
    data.bin !== undefined ? data.bin : null,
    `${stockNum.toLocaleString()} pcs`,
    `${allocNum.toLocaleString()} pcs`,
    `${availNum.toLocaleString()} pcs`,
    availNum > 5000 ? 'Stock OK' : availNum > 0 ? 'Low Stock Warning' : 'Stock Depleted',
    code
  );
  return getFullState();
}

function deleteTrim(code) {
  const database = getDb();
  database.prepare('DELETE FROM trims_inventory WHERE code = ?').run(code);
  return getFullState();
}

function updateCarton(cartonNo, data) {
  const database = getDb();
  database.prepare(`
    UPDATE packed_cartons SET
      qty = COALESCE(?, qty),
      gross_weight_kg = COALESCE(?, gross_weight_kg),
      bin = COALESCE(?, bin),
      status = COALESCE(?, status)
    WHERE carton_no = ?
  `).run(
    data.qty !== undefined ? Number(data.qty) : null,
    data.grossWeightKg !== undefined ? Number(data.grossWeightKg) : (data.gross_weight_kg !== undefined ? Number(data.gross_weight_kg) : null),
    data.bin !== undefined ? data.bin : null,
    data.status !== undefined ? data.status : null,
    cartonNo
  );
  return getFullState();
}

function deleteCarton(cartonNo) {
  const database = getDb();
  database.prepare('DELETE FROM packed_cartons WHERE carton_no = ?').run(cartonNo);
  return getFullState();
}

function deleteBundle(id) {
  const database = getDb();
  database.prepare('DELETE FROM bundle_tickets WHERE id = ?').run(id);
  return getFullState();
}

function updateSewingLine(id, data) {
  const database = getDb();
  database.prepare(`
    UPDATE sewing_lines SET
      supervisor = COALESCE(?, supervisor),
      sam = COALESCE(?, sam),
      target_per_hour = COALESCE(?, target_per_hour),
      current_per_hour = COALESCE(?, current_per_hour),
      efficiency = COALESCE(?, efficiency),
      andon = COALESCE(?, andon)
    WHERE id = ?
  `).run(
    data.supervisor !== undefined ? data.supervisor : null,
    data.sam !== undefined ? Number(data.sam) : null,
    data.targetPerHour !== undefined ? Number(data.targetPerHour) : (data.target_per_hour !== undefined ? Number(data.target_per_hour) : null),
    data.currentPerHour !== undefined ? Number(data.currentPerHour) : (data.current_per_hour !== undefined ? Number(data.current_per_hour) : null),
    data.efficiency !== undefined ? data.efficiency : null,
    data.andon !== undefined ? data.andon : null,
    id
  );
  return getFullState();
}

function updateJobWork(dcNo, data) {
  const database = getDb();
  database.prepare(`
    UPDATE job_work SET
      received_qty = COALESCE(?, received_qty),
      pending_qty = COALESCE(?, pending_qty),
      rejected_qty = COALESCE(?, rejected_qty),
      status = COALESCE(?, status)
    WHERE dc_no = ?
  `).run(
    data.receivedQty !== undefined ? Number(data.receivedQty) : (data.received_qty !== undefined ? Number(data.received_qty) : null),
    data.pendingQty !== undefined ? Number(data.pendingQty) : (data.pending_qty !== undefined ? Number(data.pending_qty) : null),
    data.rejectedQty !== undefined ? Number(data.rejectedQty) : (data.rejected_qty !== undefined ? Number(data.rejected_qty) : null),
    data.status !== undefined ? data.status : null,
    dcNo
  );
  return getFullState();
}

function deleteJobWork(dcNo) {
  const database = getDb();
  database.prepare('DELETE FROM job_work WHERE dc_no = ?').run(dcNo);
  return getFullState();
}

function deleteQCInspection(id) {
  const database = getDb();
  database.prepare('DELETE FROM qc_inspections WHERE id = ?').run(id);
  return getFullState();
}

function deleteInvoice(invoiceNo) {
  const database = getDb();
  database.prepare('DELETE FROM dispatch_invoices WHERE invoice_no = ?').run(invoiceNo);
  return getFullState();
}

function resetDatabase() {
  const database = getDb();
  database.exec(`
    DROP TABLE IF EXISTS styles;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS order_colors;
    DROP TABLE IF EXISTS size_matrix;
    DROP TABLE IF EXISTS bom_items;
    DROP TABLE IF EXISTS costing;
    DROP TABLE IF EXISTS fabric_rolls;
    DROP TABLE IF EXISTS trims_inventory;
    DROP TABLE IF EXISTS cutting_telemetry;
    DROP TABLE IF EXISTS bundle_tickets;
    DROP TABLE IF EXISTS sewing_lines;
    DROP TABLE IF EXISTS job_work;
    DROP TABLE IF EXISTS qc_inspections;
    DROP TABLE IF EXISTS packed_cartons;
    DROP TABLE IF EXISTS dispatch_invoices;
  `);
  initSchema();
  return getFullState();
}

module.exports = {
  getDb,
  getFullState,
  addStyle,
  updateStyle,
  deleteStyle,
  inwardFabricRoll,
  updateFabricRoll,
  deleteFabricRoll,
  addTrim,
  updateTrim,
  deleteTrim,
  executeCuttingLay,
  advanceBundleStage,
  deleteBundle,
  setAndonStatus,
  updateSewingLine,
  updateJobWork,
  deleteJobWork,
  packCarton,
  updateCarton,
  deleteCarton,
  recordQCInspection,
  deleteQCInspection,
  generateInvoice,
  deleteInvoice,
  resetDatabase
};
