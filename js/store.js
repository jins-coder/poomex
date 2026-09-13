/**
 * Poomex Garment Manufacturing ERP — Reactive Store & Backend Sync
 * Poomex Clothing Company, Tirupur
 * Powered by vel-engine.min.js (Velora Primitives) & SQLite REST API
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
  const isDbLoading = signal(false);

  const CURRENCY_RATES = {
    INR: { symbol: "₹", rate: 1.0 },
    USD: { symbol: "$", rate: 0.012 },
    EUR: { symbol: "€", rate: 0.011 },
    GBP: { symbol: "£", rate: 0.0094 }
  };

  function formatMoney(amountINR) {
    const c = currency();
    const info = CURRENCY_RATES[c] || CURRENCY_RATES.INR;
    const val = (Number(amountINR) || 0) * info.rate;
    if (c === "INR") {
      return `${info.symbol}${(Number(amountINR) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    }
    return `${info.symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  // ════════════════════════════════════════════════════════
  // 2. REACTIVE SIGNALS (HYDRATED FROM SQLITE DATABASE)
  // ════════════════════════════════════════════════════════
  const salesOrder = signal({
    orderNo: "SO-2026-1042",
    buyer: "Apex Retail India Ltd",
    styleCode: "TS-101",
    styleName: "Classic Crew-Neck Men's T-Shirt",
    orderQty: 10000,
    unitPriceINR: 325.00,
    totalValueINR: 3250000.00,
    deliveryDate: "2026-10-15",
    incoterm: "FOB Tirupur / Nhava Sheva",
    status: "In Production",
    colorBreakdown: []
  });

  const sizeMatrix = signal([]);
  const styleMaster = signal([]);
  const styleBOM = signal([]);
  const costingData = signal({});
  const mrpRequirements = signal([]);

  const plantTelemetry = signal({
    targetPcs: 10000,
    cutPcs: 6400,
    printedPcs: 6100,
    sewnPcs: 5600,
    finishedPcs: 5200,
    packedCartons: 8,
    wastageKg: 42.5,
    oeePercent: 88.4,
    fabricIssuedKg: 1620.0,
    markerEff: 86.4
  });

  const fabricRolls = signal([]);
  const trimsInventory = signal([]);
  const bundleTickets = signal([]);
  const sewingLines = signal([]);
  const jobWorkDC = signal([]);
  const qcInspections = signal([]);
  const packedCartonsList = signal([]);
  const dispatchInvoices = signal([]);

  // ════════════════════════════════════════════════════════
  // 3. BACKEND SYNCHRONIZATION & API MUTATION METHODS
  // ════════════════════════════════════════════════════════

  function syncState(data) {
    if (!data) return;
    batch(() => {
      if (data.styles) styleMaster.set(data.styles);
      if (data.salesOrder) salesOrder.set(data.salesOrder);
      if (data.sizeMatrix) sizeMatrix.set(data.sizeMatrix);
      if (data.styleBOM) styleBOM.set(data.styleBOM);
      if (data.costingData) costingData.set(data.costingData);
      if (data.fabricRolls) fabricRolls.set(data.fabricRolls);
      if (data.trimsInventory) trimsInventory.set(data.trimsInventory);
      if (data.bundleTickets) bundleTickets.set(data.bundleTickets);
      if (data.sewingLines) sewingLines.set(data.sewingLines);
      if (data.jobWorkDC) jobWorkDC.set(data.jobWorkDC);
      if (data.qcInspections) qcInspections.set(data.qcInspections);
      if (data.packedCartonsList) packedCartonsList.set(data.packedCartonsList);
      if (data.dispatchInvoices) dispatchInvoices.set(data.dispatchInvoices);
      if (data.plantTelemetry) plantTelemetry.set(data.plantTelemetry);
      if (data.mrpRequirements) mrpRequirements.set(data.mrpRequirements);
    });
    // Invalidate vel-loader compiled cache so modules re-render with fresh data
    if (typeof window !== 'undefined' && window.Velora && window.Velora._compiledCache) {
      window.Velora._compiledCache.clear();
    }
    if (typeof window !== 'undefined' && typeof window.renderApp === 'function') {
      window.renderApp();
    }
  }

  async function fetchState() {
    try {
      isDbLoading.set(true);
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      if (json.success && json.state) {
        syncState(json.state);
      }
    } catch (err) {
      console.warn('[Store] API fetchState error, using current cache:', err);
    } finally {
      isDbLoading.set(false);
    }
  }

  async function apiCall(endpoint, method = 'POST', body = null) {
    try {
      const opts = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };
      if (body) opts.body = JSON.stringify(body);
      const res = await fetch(endpoint, opts);
      const json = await res.json();
      if (json.success && json.state) {
        syncState(json.state);
      }
      return json;
    } catch (err) {
      console.error(`[Store API Error: ${endpoint}]`, err);
      throw err;
    }
  }

  async function addStyle(styleData) {
    return apiCall('/api/styles', 'POST', styleData);
  }

  async function updateStyle(code, styleData) {
    return apiCall(`/api/styles/${encodeURIComponent(code)}`, 'PUT', styleData);
  }

  async function deleteStyle(code) {
    return apiCall(`/api/styles/${encodeURIComponent(code)}`, 'DELETE');
  }

  async function inwardFabricRoll(rollData) {
    // Auto-generate roll ID if not provided
    if (!rollData.id) {
      const existing = fabricRolls() || [];
      const nextNum = existing.length + 1;
      const pad = nextNum < 10 ? '0' + nextNum : '' + nextNum;
      rollData.id = `ROLL-FR-2026-40${pad}`;
    }
    // Map netKg => weightKg, compute lengthM
    if (rollData.netKg && !rollData.weightKg) {
      rollData.weightKg = rollData.netKg;
      rollData.lengthM = +(rollData.netKg * 3.32).toFixed(1);
    }
    return apiCall('/api/fabric/inward', 'POST', rollData);
  }

  async function updateFabricRoll(id, rollData) {
    // Map netKg => weightKg if used
    if (rollData.netKg && !rollData.weightKg) {
      rollData.weightKg = rollData.netKg;
      rollData.lengthM = +(rollData.netKg * 3.32).toFixed(1);
    }
    return apiCall(`/api/fabric/${encodeURIComponent(id)}`, 'PUT', rollData);
  }

  async function deleteFabricRoll(id) {
    return apiCall(`/api/fabric/${encodeURIComponent(id)}`, 'DELETE');
  }

  async function addTrim(trimData) {
    return apiCall('/api/trims', 'POST', trimData);
  }

  async function updateTrim(code, trimData) {
    return apiCall(`/api/trims/${encodeURIComponent(code)}`, 'PUT', trimData);
  }

  async function deleteTrim(code) {
    return apiCall(`/api/trims/${encodeURIComponent(code)}`, 'DELETE');
  }

  async function executeCuttingLay(layData) {
    return apiCall('/api/cutting/execute', 'POST', layData);
  }

  async function advanceBundleStage(bundleId) {
    return apiCall(`/api/bundles/${encodeURIComponent(bundleId)}/stage`, 'POST', {});
  }

  async function deleteBundle(bundleId) {
    return apiCall(`/api/bundles/${encodeURIComponent(bundleId)}`, 'DELETE');
  }

  async function setAndonStatus(lineId, andon) {
    return apiCall('/api/sewing/andon', 'POST', { lineId, andon });
  }

  async function updateSewingLine(lineId, lineData) {
    return apiCall(`/api/sewing/${encodeURIComponent(lineId)}`, 'PUT', lineData);
  }

  async function updateJobWork(dcNo, jobData) {
    return apiCall(`/api/jobwork/${encodeURIComponent(dcNo)}`, 'PUT', jobData);
  }

  async function deleteJobWork(dcNo) {
    return apiCall(`/api/jobwork/${encodeURIComponent(dcNo)}`, 'DELETE');
  }

  async function packCarton(cartonData) {
    return apiCall('/api/cartons/pack', 'POST', cartonData);
  }

  async function updateCarton(cartonNo, cartonData) {
    return apiCall(`/api/cartons/${encodeURIComponent(cartonNo)}`, 'PUT', cartonData);
  }

  async function deleteCarton(cartonNo) {
    return apiCall(`/api/cartons/${encodeURIComponent(cartonNo)}`, 'DELETE');
  }

  async function recordQCInspection(qcData) {
    return apiCall('/api/qc/inspect', 'POST', qcData);
  }

  async function deleteQCInspection(id) {
    return apiCall(`/api/qc/${encodeURIComponent(id)}`, 'DELETE');
  }

  async function generateInvoice(invoiceData) {
    return apiCall('/api/dispatch/invoice', 'POST', invoiceData);
  }

  async function deleteInvoice(invoiceNo) {
    return apiCall(`/api/dispatch/${encodeURIComponent(invoiceNo)}`, 'DELETE');
  }

  async function resetDatabase() {
    return apiCall('/api/reset-seed', 'POST', {});
  }

  // Initial fetch from SQLite
  if (typeof window !== 'undefined') {
    fetchState();
  }

  // Export Store to global window
  window.ERPStore = {
    // Signals
    isAuthenticated,
    currentUser,
    currentModule,
    themeMode,
    darkMode,
    currency,
    isDbLoading,
    salesOrder,
    sizeMatrix,
    styleMaster,
    styleBOM,
    costingData,
    mrpRequirements,
    plantTelemetry,
    fabricRolls,
    trimsInventory,
    bundleTickets,
    sewingLines,
    jobWorkDC,
    qcInspections,
    packedCartonsList,
    dispatchInvoices,
    PERSONAS,
    // Utilities & Auth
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
    },
    // Backend API Actions
    fetchState,
    syncState,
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

})(window);

