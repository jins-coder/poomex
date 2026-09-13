/**
 * Poomex Garment Manufacturing ERP — Reactive Store
 * Poomex Clothing Company, Tirupur
 * Powered by vel-engine.min.js (Velora Primitives)
 */

(function (window) {
  'use strict';

  const { signal, computed, effect, batch } = window.Velora || {
    signal: (v) => {
      let _v = v;
      const s = () => _v;
      s.set = (nv) => { _v = nv; if (s._sub) s._sub(_v); };
      s.update = (fn) => s.set(fn(_v));
      s.subscribe = (cb) => { s._sub = cb; cb(_v); };
      return s;
    },
    computed: (fn) => () => fn(),
    effect: (fn) => fn(),
    batch: (fn) => fn()
  };

  // ════════════════════════════════════════════════════════
  // 1. AUTHENTICATION & PERSONA STATE
  // ════════════════════════════════════════════════════════
  const PERSONAS = [
    { id: "gm", name: "Murugan M.", role: "Plant General Manager", email: "murugan.gm@poomex.com", badge: "Executive", avatar: "MM", access: "Full System Access" },
    { id: "supervisor", name: "Rajesh K.", role: "Floor Production Supervisor", email: "rajesh.prod@poomex.com", badge: "Shop Floor", avatar: "RK", access: "Cutting, Sewing & Bundles" },
    { id: "qc", name: "Priya S.", role: "Quality & AQL Manager", email: "priya.qc@poomex.com", badge: "Quality Head", avatar: "PS", access: "Fabric & AQL 1.5 Audits" },
    { id: "warehouse", name: "Suresh R.", role: "Warehouse & Dispatch Lead", email: "suresh.logistics@poomex.com", badge: "Logistics", avatar: "SR", access: "Cartons, FG & E-Way Bill" },
    { id: "buyer", name: "David Miller", role: "Apex Retail India (Buyer)", email: "david.m@apexretail.in", badge: "Buyer Client", avatar: "DM", access: "Order Status & AQL Reports" }
  ];

  const isAuthenticated = signal(true);
  const currentUser = signal(PERSONAS[0]); // Default to Plant GM
  const currentModule = signal("dashboard");
  const themeMode = signal(typeof localStorage !== 'undefined' ? (localStorage.getItem('poomex_theme') || 'dark') : 'dark');
  const darkMode = computed(() => themeMode() !== 'light');
  const currency = signal("INR"); // 'INR', 'USD', 'EUR', 'GBP'

  const CURRENCY_RATES = {
    INR: { symbol: "₹", rate: 1.0 },
    USD: { symbol: "$", rate: 0.012 },
    EUR: { symbol: "€", rate: 0.011 },
    GBP: { symbol: "£", rate: 0.0094 }
  };

  function formatMoney(amountINR) {
    const c = currency();
    const info = CURRENCY_RATES[c] || CURRENCY_RATES.INR;
    const val = amountINR * info.rate;
    if (c === "INR") {
      return `${info.symbol}${amountINR.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    }
    return `${info.symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  // ════════════════════════════════════════════════════════
  // 2. MASTER SALES ORDER (SO-2026-1042)
  // ════════════════════════════════════════════════════════
  const salesOrder = signal({
    orderNo: "SO-2026-1042",
    buyer: "Apex Retail India Ltd",
    buyerRef: "PO-APEX-IND-9942",
    styleCode: "TS-101",
    styleName: "Classic Crew-Neck Men's T-Shirt",
    season: "Autumn / Winter 2026",
    orderQty: 10000,
    unitPriceINR: 325.00,
    totalValueINR: 3250000.00,
    orderDate: "2026-08-20",
    deliveryDate: "2026-10-15",
    incoterm: "FOB Tirupur / Nhava Sheva",
    plant: "Tirupur Plant Unit 04",
    status: "In Production",
    colorBreakdown: [
      { color: "Jet Black", hex: "#18181b", qty: 4000, cutQty: 2600, sewnQty: 2200, packedQty: 2000 },
      { color: "Optic White", hex: "#f8fafc", qty: 3000, cutQty: 2000, sewnQty: 1800, packedQty: 1600 },
      { color: "Navy Blue", hex: "#1e3a8a", qty: 3000, cutQty: 1800, sewnQty: 1600, packedQty: 1400 }
    ]
  });

  // Size Matrix (1 : 2 : 2 : 2 : 1 Ratio)
  const sizeMatrix = signal([
    { size: "S", ratio: 1, black: 500, white: 375, navy: 375, total: 1250 },
    { size: "M", ratio: 2, black: 1000, white: 750, navy: 750, total: 2500 },
    { size: "L", ratio: 2, black: 1000, white: 750, navy: 750, total: 2500 },
    { size: "XL", ratio: 2, black: 1000, white: 750, navy: 750, total: 2500 },
    { size: "XXL", ratio: 1, black: 500, white: 375, navy: 375, total: 1250 }
  ]);

  // Product Style Master Catalogue
  const styleMaster = signal([
    { code: "TS-101", name: "Classic Crew-Neck T-Shirt", category: "T-Shirts", fabric: "100% Combed Cotton Single Jersey (30s)", gsm: 180, sam: 14.5, leadTime: "25 Days", status: "Active" },
    { code: "TP-202", name: "Men's Slim Terry Track Pant", category: "Track Pants", fabric: "80/20 Cotton Poly French Terry", gsm: 260, sam: 22.0, leadTime: "30 Days", status: "Sample Approved" },
    { code: "IN-303", name: "Premium Combed Trunk / Boxer", category: "Innerwear", fabric: "95/5 Cotton Spandex Jersey", gsm: 170, sam: 9.5, leadTime: "15 Days", status: "Active" },
    { code: "PO-404", name: "Pique Collar Polo Shirt", category: "Polo Shirts", fabric: "100% Cotton Honeycomb Pique", gsm: 220, sam: 18.0, leadTime: "28 Days", status: "Design Stage" }
  ]);

  // BOM Bill of Materials (TS-101)
  const styleBOM = signal([
    { category: "Fabric", item: "100% Combed Cotton Single Jersey (30s Yarn)", gsm: 180, cons: "0.240 kg / pc", reqQty: "2,400 kg", rateINR: 420.00, costPerPcINR: 100.80 },
    { category: "Fabric", item: "95/5 Cotton Spandex 1x1 Rib for Neck", gsm: 220, cons: "0.022 kg / pc", reqQty: "220 kg", rateINR: 490.00, costPerPcINR: 10.78 },
    { category: "Trims", item: "2-Ply Spun Polyester Sewing Thread (Coats)", gsm: "-", cons: "85 m / pc", reqQty: "850,000 m", rateINR: 0.08, costPerPcINR: 6.80 },
    { category: "Trims", item: "Woven Main Damask Neck Brand Label", gsm: "-", cons: "1 pc / pc", reqQty: "10,200 pcs", rateINR: 2.20, costPerPcINR: 2.20 },
    { category: "Trims", item: "Printed Satin Wash Care Label (Multi-lang)", gsm: "-", cons: "1 pc / pc", reqQty: "10,200 pcs", rateINR: 1.40, costPerPcINR: 1.40 },
    { category: "Trims", item: "Recycled Heavy GSM Paper Hangtag + Wax Cord", gsm: "350", cons: "1 pc / pc", reqQty: "10,200 pcs", rateINR: 3.80, costPerPcINR: 3.80 },
    { category: "Packaging", item: "Recyclable Self-Adhesive Polybag (Printed)", gsm: "-", cons: "1 pc / pc", reqQty: "10,100 pcs", rateINR: 2.10, costPerPcINR: 2.10 },
    { category: "Packaging", item: "5-Ply Master Corrugated Shipping Carton", gsm: "-", cons: "0.02 ctn / pc", reqQty: "200 ctns", rateINR: 75.00, costPerPcINR: 1.50 }
  ]);

  // Costing Sheet
  const costingData = signal({
    rawMaterialsINR: 129.38,
    dyeingBiowashINR: 32.50,
    screenPrintingINR: 18.00,
    cutAndMakeINR: 65.00,
    washingIroningINR: 14.50,
    testingComplianceINR: 4.20,
    plantOverheadsINR: 18.42,
    totalCostINR: 282.00,
    sellingPriceINR: 325.00,
    netMarginINR: 43.00,
    marginPercent: "13.23%"
  });

  // MRP Engine Calculations
  const mrpRequirements = signal([
    { material: "Single Jersey 180 GSM (Black)", needed: "960 kg", inStock: "1,120 kg", shortage: "0 kg", status: "Stock OK" },
    { material: "Single Jersey 180 GSM (White)", needed: "720 kg", inStock: "760 kg", shortage: "0 kg", status: "Stock OK" },
    { material: "Single Jersey 180 GSM (Navy)", needed: "720 kg", inStock: "760 kg", shortage: "0 kg", status: "Stock OK" },
    { material: "Spandex 1x1 Rib (Assorted)", needed: "220 kg", inStock: "240 kg", shortage: "0 kg", status: "Stock OK" },
    { material: "Damask Brand Labels", needed: "10,200 pcs", inStock: "12,500 pcs", shortage: "0 pcs", status: "Stock OK" },
    { material: "Master Shipper Cartons", needed: "200 ctns", inStock: "250 ctns", shortage: "0 ctns", status: "Stock OK" }
  ]);

  // Plant Live Telemetry
  const plantTelemetry = signal({
    targetPcs: 10000,
    cutPcs: 6400,
    printedPcs: 6100,
    sewnPcs: 5600,
    finishedPcs: 5200,
    packedCartons: 96, // 96 * 50 = 4,800 pcs
    dispatchedPcs: 0,
    oeePercent: 88.4,
    wastageKg: 42.8
  });

  // 40 Fabric Rolls
  const fabricRolls = signal([
    { id: "ROLL-4020", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A1", gsm: 180, width: 72, weightKg: 24.5, lengthM: 82.0, shrinkage: "-2.1% × -1.8%", qcPoints: 12, qcStatus: "Passed", location: "Bay A-01", allocated: true },
    { id: "ROLL-4021", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A1", gsm: 181, width: 72, weightKg: 25.0, lengthM: 83.5, shrinkage: "-2.0% × -1.9%", qcPoints: 14, qcStatus: "Passed", location: "Bay A-02", allocated: true },
    { id: "ROLL-4022", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A1", gsm: 179, width: 72, weightKg: 24.2, lengthM: 81.0, shrinkage: "-2.2% × -1.7%", qcPoints: 10, qcStatus: "Passed", location: "Bay A-03", allocated: true },
    { id: "ROLL-4023", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A1", gsm: 180, width: 72, weightKg: 24.8, lengthM: 82.8, shrinkage: "-2.1% × -1.8%", qcPoints: 16, qcStatus: "Passed", location: "Bay A-04", allocated: false },
    { id: "ROLL-4024", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A2", gsm: 182, width: 72, weightKg: 25.4, lengthM: 84.0, shrinkage: "-2.3% × -2.0%", qcPoints: 18, qcStatus: "Passed", location: "Bay A-05", allocated: false },
    { id: "ROLL-4025", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A2", gsm: 180, width: 72, weightKg: 24.6, lengthM: 82.2, shrinkage: "-2.1% × -1.8%", qcPoints: 11, qcStatus: "Passed", location: "Bay A-06", allocated: false },
    { id: "ROLL-4026", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A2", gsm: 178, width: 72, weightKg: 23.9, lengthM: 80.5, shrinkage: "-1.9% × -1.7%", qcPoints: 13, qcStatus: "Passed", location: "Bay A-07", allocated: false },
    { id: "ROLL-4027", fabric: "100% Cotton Single Jersey", color: "Black", lot: "LOT-A2", gsm: 180, width: 72, weightKg: 24.7, lengthM: 82.5, shrinkage: "-2.0% × -1.8%", qcPoints: 34, qcStatus: "Quarantine", location: "Hold Bay H-1", allocated: false },
    { id: "ROLL-4028", fabric: "100% Cotton Single Jersey", color: "White", lot: "LOT-B1", gsm: 180, width: 72, weightKg: 24.4, lengthM: 81.8, shrinkage: "-1.8% × -1.6%", qcPoints: 8,  qcStatus: "Passed", location: "Bay B-01", allocated: false },
    { id: "ROLL-4029", fabric: "100% Cotton Single Jersey", color: "White", lot: "LOT-B1", gsm: 182, width: 72, weightKg: 25.1, lengthM: 83.2, shrinkage: "-1.9% × -1.7%", qcPoints: 12, qcStatus: "Passed", location: "Bay B-02", allocated: false },
    { id: "ROLL-4030", fabric: "100% Cotton Single Jersey", color: "White", lot: "LOT-B1", gsm: 179, width: 72, weightKg: 24.0, lengthM: 80.9, shrinkage: "-1.8% × -1.5%", qcPoints: 9,  qcStatus: "Passed", location: "Bay B-03", allocated: false },
    { id: "ROLL-4031", fabric: "100% Cotton Single Jersey", color: "White", lot: "LOT-B1", gsm: 180, width: 72, weightKg: 24.7, lengthM: 82.6, shrinkage: "-1.9% × -1.6%", qcPoints: 14, qcStatus: "Passed", location: "Bay B-04", allocated: false },
    { id: "ROLL-4032", fabric: "100% Cotton Single Jersey", color: "White", lot: "LOT-B1", gsm: 181, width: 72, weightKg: 25.2, lengthM: 83.8, shrinkage: "-1.8% × -1.6%", qcPoints: 15, qcStatus: "Passed", location: "Bay B-05", allocated: false },
    { id: "ROLL-4033", fabric: "100% Cotton Single Jersey", color: "Navy",  lot: "LOT-C1", gsm: 180, width: 72, weightKg: 24.6, lengthM: 82.4, shrinkage: "-2.2% × -1.9%", qcPoints: 12, qcStatus: "Passed", location: "Bay C-01", allocated: false },
    { id: "ROLL-4034", fabric: "100% Cotton Single Jersey", color: "Navy",  lot: "LOT-C1", gsm: 181, width: 72, weightKg: 25.0, lengthM: 83.1, shrinkage: "-2.1% × -1.8%", qcPoints: 10, qcStatus: "Passed", location: "Bay C-02", allocated: false },
    { id: "ROLL-4035", fabric: "100% Cotton Single Jersey", color: "Navy",  lot: "LOT-C1", gsm: 179, width: 72, weightKg: 24.1, lengthM: 81.2, shrinkage: "-2.0% × -1.8%", qcPoints: 13, qcStatus: "Passed", location: "Bay C-03", allocated: false },
    { id: "ROLL-4036", fabric: "100% Cotton Single Jersey", color: "Navy",  lot: "LOT-C1", gsm: 180, width: 72, weightKg: 24.8, lengthM: 82.9, shrinkage: "-2.2% × -1.9%", qcPoints: 15, qcStatus: "Passed", location: "Bay C-04", allocated: false },
    { id: "ROLL-4037", fabric: "95/5 Cotton Spandex Rib",   color: "Black", lot: "LOT-A1-RIB", gsm: 220, width: 36, weightKg: 18.5, lengthM: 62.0, shrinkage: "-3.1% × -2.4%", qcPoints: 10, qcStatus: "Passed", location: "Bay R-01", allocated: false },
    { id: "ROLL-4038", fabric: "95/5 Cotton Spandex Rib",   color: "White", lot: "LOT-B1-RIB", gsm: 220, width: 36, weightKg: 18.2, lengthM: 61.2, shrinkage: "-2.8% × -2.1%", qcPoints: 8,  qcStatus: "Passed", location: "Bay R-02", allocated: false },
    { id: "ROLL-4039", fabric: "95/5 Cotton Spandex Rib",   color: "Navy",  lot: "LOT-C1-RIB", gsm: 220, width: 36, weightKg: 18.8, lengthM: 62.8, shrinkage: "-3.0% × -2.2%", qcPoints: 11, qcStatus: "Passed", location: "Bay R-03", allocated: false }
  ]);

  // Trims Inventory
  const trimsInventory = signal([
    { code: "TRM-TH-01", item: "Coats 2-Ply Spun Poly Thread (Black)", bin: "Bin T-01", reqQty: "350,000 m", inStock: "480,000 m", allocated: "350,000 m", avail: "130,000 m", status: "In Stock" },
    { code: "TRM-LBL-01", item: "Woven Main Neck Brand Label (Damask)", bin: "Bin L-04", reqQty: "10,200 pcs", inStock: "12,500 pcs", allocated: "10,200 pcs", avail: "2,300 pcs", status: "In Stock" },
    { code: "TRM-LBL-02", item: "Printed Satin Wash Care Label", bin: "Bin L-05", reqQty: "10,200 pcs", inStock: "11,000 pcs", allocated: "10,200 pcs", avail: "800 pcs", status: "In Stock" },
    { code: "PKG-PLY-01", item: "Self-Seal Polybag with Warning Notice", bin: "Bin P-12", reqQty: "10,100 pcs", inStock: "15,000 pcs", allocated: "10,100 pcs", avail: "4,900 pcs", status: "In Stock" },
    { code: "PKG-CTN-01", item: "5-Ply Master Shipper Carton (60x40x30)", bin: "Warehouse C-1", reqQty: "200 ctns", inStock: "250 ctns", allocated: "200 ctns", avail: "50 ctns", status: "In Stock" }
  ]);

  // 4 Sewing Lines
  const sewingLines = signal([
    { id: "Line-01", name: "Front & Back Assembly", supervisor: "Murugan M.", sam: 4.2, targetPerHour: 140, currentPerHour: 134, efficiency: "95.7%", operators: 18, andon: "green" },
    { id: "Line-02", name: "Sleeve Attach & Flatlock", supervisor: "Rajesh K.", sam: 3.8, targetPerHour: 150, currentPerHour: 142, efficiency: "94.6%", operators: 16, andon: "green" },
    { id: "Line-03", name: "Rib Collar & Neck Binding", supervisor: "Kavitha R.", sam: 3.5, targetPerHour: 160, currentPerHour: 132, efficiency: "82.5%", operators: 16, andon: "yellow", reason: "Rib tension calibration" },
    { id: "Line-04", name: "Bottom Hemming & Overlock", supervisor: "Senthil P.", sam: 3.0, targetPerHour: 180, currentPerHour: 172, efficiency: "95.5%", operators: 14, andon: "green" }
  ]);

  // Job Work DC
  const jobWorkDC = signal([
    { dcNo: "JW-DC-2026-804", vendor: "Sri Balaji Screen Prints (Tirupur)", process: "Chest Print (Discharge Plastisol)", sentQty: 6400, receivedQty: 6100, pendingQty: 300, rejectedQty: 8, status: "Active Partial Return", vehicle: "TN-39-BX-2201" }
  ]);

  // Packed Cartons
  const packedCartonsList = signal([
    { cartonNo: "CTN-SO1042-001", size: "M", color: "Black", qty: 50, grossWeightKg: 12.8, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400101", bin: "FG-W1-A01" },
    { cartonNo: "CTN-SO1042-002", size: "M", color: "Black", qty: 50, grossWeightKg: 12.8, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400102", bin: "FG-W1-A01" },
    { cartonNo: "CTN-SO1042-003", size: "L", color: "Black", qty: 50, grossWeightKg: 13.1, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400103", bin: "FG-W1-A02" },
    { cartonNo: "CTN-SO1042-004", size: "L", color: "Black", qty: 50, grossWeightKg: 13.1, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400104", bin: "FG-W1-A02" },
    { cartonNo: "CTN-SO1042-005", size: "XL", color: "Black", qty: 50, grossWeightKg: 13.4, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400105", bin: "FG-W1-A03" },
    { cartonNo: "CTN-SO1042-006", size: "M", color: "White", qty: 50, grossWeightKg: 12.7, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400106", bin: "FG-W1-B01" },
    { cartonNo: "CTN-SO1042-007", size: "L", color: "White", qty: 50, grossWeightKg: 13.0, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400107", bin: "FG-W1-B02" },
    { cartonNo: "CTN-SO1042-008", size: "M", color: "Navy", qty: 50, grossWeightKg: 12.8, dimensions: "60 × 40 × 30 cm", status: "Packed & Sealed", barcode: "890123400108", bin: "FG-W1-C01" }
  ]);

  // Export Store to global window
  window.ERPStore = {
    // Signals
    isAuthenticated,
    currentUser,
    currentModule,
    themeMode,
    darkMode,
    currency,
    salesOrder,
    sizeMatrix,
    styleMaster,
    styleBOM,
    costingData,
    mrpRequirements,
    plantTelemetry,
    fabricRolls,
    trimsInventory,
    sewingLines,
    jobWorkDC,
    packedCartonsList,
    PERSONAS,
    // Methods
    formatMoney,
    loginAsPersona: (personaId) => {
      const p = PERSONAS.find(x => x.id === personaId) || PERSONAS[0];
      batch(() => {
        currentUser.set(p);
        isAuthenticated.set(true);
      });
    },
    logout: () => {
      isAuthenticated.set(false);
    }
  };

})(window);
