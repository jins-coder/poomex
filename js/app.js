/**
 * Texora Garment Manufacturing ERP — Tailwind Component Renderers & Interactions
 * Powered by vel-engine.min.js (Velora Primitives)
 */

(function (window) {
  'use strict';

  const { effect, batch } = window.Velora || {
    effect: (fn) => fn(),
    batch: (fn) => fn()
  };

  const store = window.ERPStore;

  // ════════════════════════════════════════════════════════
  // 1. MAIN APPLICATION RENDER CONTROLLER
  // ════════════════════════════════════════════════════════
  function renderApp() {
    const authOverlay = document.getElementById("auth-view");
    const appShell = document.getElementById("app-shell");
    const container = document.getElementById("erp-viewport");
    const pageTitle = document.getElementById("page-title");
    const pageSubtitle = document.getElementById("page-subtitle");

    if (!store.isAuthenticated()) {
      if (authOverlay) authOverlay.classList.remove("hidden");
      if (appShell) appShell.classList.add("hidden");
      renderLoginScreen();
      return;
    }

    if (authOverlay) authOverlay.classList.add("hidden");
    if (appShell) appShell.classList.remove("hidden");

    // Update User Profile in Header & Dropdown
    const user = store.currentUser();
    const userNameEl = document.getElementById("header-user-name");
    const userRoleEl = document.getElementById("header-user-role");
    const userAvatarEl = document.getElementById("header-user-avatar");
    if (userNameEl) userNameEl.textContent = user.name.split(' ')[0] + ' ' + (user.name.split(' ')[1] ? user.name.split(' ')[1][0] + '.' : '');
    if (userRoleEl) userRoleEl.textContent = user.role;
    if (userAvatarEl) userAvatarEl.textContent = user.avatar;

    const dropNameEl = document.getElementById("dropdown-user-name");
    const dropRoleEl = document.getElementById("dropdown-user-role");
    const dropAvatarEl = document.getElementById("dropdown-user-avatar");
    if (dropNameEl) dropNameEl.textContent = user.name;
    if (dropRoleEl) dropRoleEl.textContent = user.role;
    if (dropAvatarEl) dropAvatarEl.textContent = user.avatar;

    // Dynamically update Active Order & Telemetry in Top Nav
    const so = store.salesOrder();
    const orderNoEl = document.getElementById("header-order-no");
    const orderDescEl = document.getElementById("header-order-desc");
    if (orderNoEl) orderNoEl.textContent = so.orderNo || "SO-2026-1042";
    if (orderDescEl) orderDescEl.textContent = `• ${(so.orderQty || 10000).toLocaleString()} ${so.styleName ? so.styleName.split(' ')[0] : "T-Shirts"}`;

    const telem = store.plantTelemetry();
    const oeeEl = document.getElementById("header-oee-val");
    const aqlEl = document.getElementById("header-aql-val");
    if (oeeEl) oeeEl.textContent = `${telem.oeePercent || 88.4}%`;
    if (aqlEl) {
      const qcs = store.qcInspections() || [];
      const passCount = qcs.filter(q => q.result === 'Pass' || q.result === 'PASS').length;
      aqlEl.textContent = qcs.length > 0 ? `AQL 1.5 (${passCount}/${qcs.length} Pass)` : "AQL 1.5 Pass";
    }

    const liveDateEl = document.getElementById("header-live-date");
    if (liveDateEl) {
      const now = new Date();
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      liveDateEl.textContent = `${String(now.getDate()).padStart(2, '0')}-${months[now.getMonth()]}-${now.getFullYear()}`;
    }

    // Render Dynamic Live Notifications
    renderDynamicNotifications();

    // Update active state in sidebar nav items
    const mod = store.currentModule();
    document.querySelectorAll(".sidebar-link").forEach(btn => {
      const target = btn.getAttribute("data-module");
      if (target === mod) {
        btn.className = "sidebar-link active flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-brand-500/10 dark:bg-brand-600/20 text-brand-600 dark:text-brand-300 border border-brand-500/30 dark:border-brand-500/40 shadow-sm transition-all whitespace-nowrap";
      } else {
        btn.className = "sidebar-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 transition-all whitespace-nowrap";
      }
    });

    if (!container) return;

    // ════════════════════════════════════════════════════════
    // DYNAMIC .VEL SINGLE FILE COMPONENT (SFC) MODULE ROUTER
    // ════════════════════════════════════════════════════════
    const MODULE_META = {
      dashboard: { title: "Executive MIS & Production Dashboard", subtitle: "Real-time plant throughput, OEE, active orders & telemetry" },
      styles: { title: "Product / Style Master", subtitle: "Apparel styles catalogue, yarn count, fabric composition & SAM" },
      matrix: { title: "Size & Colour Matrix Breakdown", subtitle: "CAD ratio 1:2:2:2:1 (S, M, L, XL, XXL) across colourways" },
      fabric: { title: "Roll-wise Fabric Master & Stock Ledger", subtitle: "40 Barcoded fabric rolls with lot/shade, GSM, shrinkage % & 4-Point QC" },
      trims: { title: "Trims & Accessories Inventory", subtitle: "Sewing threads, satin wash labels, brand tags, polybags & master cartons" },
      purchase: { title: "Purchase Orders & Mill Inward (GRN)", subtitle: "PO-2026-881 to Loyal Textile Mills with electronic weight validation" },
      bom: { title: "BOM — Bill of Materials", subtitle: "Consumption sheet per unit for single jersey, neck rib, threads & labels" },
      costing: { title: "Pre-Costing & Profitability Sheet", subtitle: "FOB Cost breakdown per garment & 13.23% net margin analysis" },
      orders: { title: "Sales / Buyer Order (SO-2026-1042)", subtitle: "Apex Retail India • 10,000 Pcs Crew-Neck T-Shirts @ ₹325/pc" },
      mrp: { title: "MRP — Material Requirement Planning", subtitle: "Calculated raw materials demand vs on-hand stock and shortage detection" },
      planning: { title: "Production Planning & Scheduling", subtitle: "Machine allocation, shift scheduling & line assignment for SO-1042" },
      cutting: { title: "Cutting Department & CAD Lay Planning", subtitle: "Marker MK-TS-01 (86.4% Eff), Table 01 Spreader & Plies simulation" },
      bundles: { title: "Bundle Management & QR Tracking", subtitle: "50 pcs/bundle tickets with scannable QR codes for sewing floor feeding" },
      sewing: { title: "Stitching / Sewing Floor Live Monitor", subtitle: "4 active assembly lines, hourly throughput, operator efficiency & Andon alerts" },
      jobwork: { title: "Job Work & External Subcontracting", subtitle: "Screen printing DC-804 to Sri Balaji Prints (Sent/Received verification)" },
      finishing: { title: "Finishing, Steam Ironing & Tagging", subtitle: "Thread suction trimming, steam pressing, hangtag attachment & folding" },
      qc: { title: "Multi-Stage Quality Control & AQL 1.5", subtitle: "4-Point Fabric inspection, In-line roving audit & Final AQL 1.5 inspection" },
      packing: { title: "Packing Management & Barcodes", subtitle: "50 garments/carton with GS1-128 compliant shipping marks" },
      warehouse: { title: "Finished Goods (FG) Warehouse Stock", subtitle: "Pallet rack occupancy in Bay FG-W1 (Racks A01 to C04)" },
      dispatch: { title: "Dispatch, Invoicing & E-Way Bill", subtitle: "Commercial GST Invoice INV-2026-904 & E-Way Bill 4410-2948-1023" }
    };

    const meta = MODULE_META[mod] || MODULE_META.dashboard;
    if (pageTitle) pageTitle.textContent = meta.title;
    if (pageSubtitle) pageSubtitle.textContent = meta.subtitle;

    // Load and mount .vel Single File Component from /modules/ folder
    if (window.Velora && typeof window.Velora.mountVel === 'function') {
      window.Velora.mountVel(`/modules/${mod}.vel`, container);
    }
  }

  // ════════════════════════════════════════════════════════
  // 2. LOGIN / AUTHENTICATION SCREEN
  // ════════════════════════════════════════════════════════
  function renderLoginScreen() {
    const authContainer = document.getElementById("auth-container");
    if (!authContainer) return;

    authContainer.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
        <!-- Ambient background glows -->
        <div class="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div class="max-w-md w-full relative z-10">
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white font-extrabold text-2xl shadow-xl shadow-indigo-500/25 mb-4">
              PX
            </div>
            <h1 class="text-2xl font-extrabold text-white tracking-tight">Poomex Apparel ERP</h1>
            <p class="text-sm text-slate-400 mt-1">Poomex Clothing Co. • Enterprise Garment Platform</p>
          </div>

          <div class="bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 class="text-base font-bold text-slate-200 mb-1">Select Persona to Login</h2>
            <p class="text-xs text-slate-400 mb-5">Choose a role to test role-based workflows and permissions.</p>

            <div class="space-y-2.5 mb-6">
              ${store.PERSONAS.map(p => `
                <button onclick="handlePersonaLogin('${p.id}')" class="w-full text-left p-3.5 rounded-2xl bg-slate-800/60 hover:bg-indigo-950/60 border border-slate-700/60 hover:border-indigo-500/50 transition-all flex items-center justify-between group">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-indigo-600 text-white font-bold text-sm flex items-center justify-center transition-colors">
                      ${p.avatar}
                    </div>
                    <div>
                      <div class="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">${p.name}</div>
                      <div class="text-xs text-slate-400">${p.role}</div>
                    </div>
                  </div>
                  <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-700/80 text-slate-300 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 transition-colors">
                    ${p.badge}
                  </span>
                </button>
              `).join('')}
            </div>

            <div class="pt-4 border-t border-slate-800 text-center">
              <span class="text-xs text-slate-500">Tirupur Plant Unit 04 • Reactive Engine Active</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ════════════════════════════════════════════════════════
  // 3. MODULE RENDERERS (20 MODULES)
  // ════════════════════════════════════════════════════════

  // Module 1: Executive MIS Dashboard
  function getDashboardModule() {
    const t = store.plantTelemetry();
    const o = store.salesOrder();
    const cutPct = Math.round((t.cutPcs / t.targetPcs) * 100);
    const sewnPct = Math.round((t.sewnPcs / t.targetPcs) * 100);
    const packPct = Math.round(((t.packedCartons * 50) / t.targetPcs) * 100);

    return `
      <!-- 4 Compact & Catchy KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-6">
        
        <!-- KPI 1: Active Order -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-brand-500/40 transition-all flex flex-col justify-between">
          <div class="flex items-center justify-between mb-2.5">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/25 flex items-center justify-center">
                <i class="ti ti-receipt-2 text-base"></i>
              </div>
              <div>
                <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Active Buyer Order</span>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Running
            </span>
          </div>
          <div class="text-xl font-extrabold text-slate-900 dark:text-white font-mono tracking-wide mb-2">${o.orderNo}</div>
          <div class="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span class="truncate max-w-[140px] font-medium text-slate-700 dark:text-slate-300">${o.buyer}</span>
            <span class="font-bold text-slate-900 dark:text-white font-mono">${store.formatMoney(o.totalValueINR)}</span>
          </div>
        </div>

        <!-- KPI 2: Fabric Inventory -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-teal-500/40 transition-all flex flex-col justify-between">
          <div class="flex items-center justify-between mb-2.5">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/25 flex items-center justify-center">
                <i class="ti ti-layers-intersect text-base"></i>
              </div>
              <div>
                <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Fabric Inward Stock</span>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 whitespace-nowrap">
              Passed QC
            </span>
          </div>
          <div class="text-xl font-extrabold text-teal-600 dark:text-teal-400 font-mono tracking-wide mb-2">${store.fabricRolls().length} <span class="text-sm font-normal text-slate-500 dark:text-slate-400">Rolls</span></div>
          <div class="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span class="text-slate-700 dark:text-slate-300">Single Jersey 180 GSM</span>
            <span class="font-bold text-slate-900 dark:text-white font-mono">2,640 kg</span>
          </div>
        </div>

        <!-- KPI 3: Sewing Output & OEE -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-indigo-500/40 transition-all flex flex-col justify-between">
          <div class="flex items-center justify-between mb-2.5">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25 flex items-center justify-center">
                <i class="ti ti-needle-thread text-base"></i>
              </div>
              <div>
                <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Sewing Floor Output</span>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 whitespace-nowrap">
              ${sewnPct}% Done
            </span>
          </div>
          <div class="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono tracking-wide mb-2">${t.sewnPcs.toLocaleString()} <span class="text-sm font-normal text-slate-500 dark:text-slate-400">/ 10K Pcs</span></div>
          <div class="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span class="text-slate-700 dark:text-slate-300">4 Conveyor Lines</span>
            <span class="font-bold text-emerald-600 dark:text-emerald-400 font-mono">OEE: ${t.oeePercent}%</span>
          </div>
        </div>

        <!-- KPI 4: Carton Packing -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between">
          <div class="flex items-center justify-between mb-2.5">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center justify-center">
                <i class="ti ti-box-seam text-base"></i>
              </div>
              <div>
                <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Cartons Sealed (FG)</span>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 whitespace-nowrap">
              ${t.packedCartons}/200 Ctns
            </span>
          </div>
          <div class="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono tracking-wide mb-2">${(t.packedCartons * 50).toLocaleString()} <span class="text-sm font-normal text-slate-500 dark:text-slate-400">Pcs</span></div>
          <div class="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span class="text-slate-700 dark:text-slate-300">50 pcs/carton</span>
            <span class="font-bold text-slate-900 dark:text-white font-mono">Bay FG-W1</span>
          </div>
        </div>

      </div>

      <!-- 8-Stage Garment Manufacturing Pipeline -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Garment Manufacturing Flow Pipeline</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">End-to-end tracking for 10,000 Crew Neck T-Shirts (SO-2026-1042)</p>
          </div>
          <span class="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-brand-600 text-white shadow-sm">Delivery: 15-Oct-2026</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5">
          <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
            <div class="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mx-auto mb-2">✓</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">1. Fabric Inward</div>
            <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold font-mono mt-0.5">40 Rolls (Pass)</div>
          </div>

          <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
            <div class="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mx-auto mb-2">✓</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">2. CAD Lay</div>
            <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold font-mono mt-0.5">86.4% Efficiency</div>
          </div>

          <div class="p-3 rounded-xl bg-brand-500/10 border border-brand-500/30 text-center shadow-sm">
            <div class="w-6 h-6 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center mx-auto mb-2">3</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">3. Cutting</div>
            <div class="text-[11px] text-brand-600 dark:text-brand-400 font-semibold font-mono mt-0.5">${t.cutPcs} Pcs (64%)</div>
          </div>

          <div class="p-3 rounded-xl bg-brand-500/10 border border-brand-500/30 text-center shadow-sm">
            <div class="w-6 h-6 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center mx-auto mb-2">4</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">4. Job Work</div>
            <div class="text-[11px] text-brand-600 dark:text-brand-400 font-semibold font-mono mt-0.5">${t.printedPcs} Pcs</div>
          </div>

          <div class="p-3 rounded-xl bg-brand-500/10 border border-brand-500/30 text-center shadow-sm">
            <div class="w-6 h-6 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center mx-auto mb-2">5</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">5. Sewing</div>
            <div class="text-[11px] text-brand-600 dark:text-brand-400 font-semibold font-mono mt-0.5">${t.sewnPcs} Pcs (56%)</div>
          </div>

          <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center">
            <div class="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center mx-auto mb-2">6</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">6. Finishing</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">${t.finishedPcs} Pcs</div>
          </div>

          <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center">
            <div class="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center mx-auto mb-2">7</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">7. Packing</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">${t.packedCartons} Ctns</div>
          </div>

          <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-center">
            <div class="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center mx-auto mb-2">8</div>
            <div class="text-xs font-bold text-slate-900 dark:text-slate-100">8. Dispatch</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">FG Gate</div>
          </div>
        </div>
      </div>

      <!-- Live Sewing Floor Summary & Actions -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div class="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-white">Live Sewing Lines Status</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">4 conveyor lines real-time output & andon alerts</p>
            </div>
            <button onclick="navigateTo('sewing')" class="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">Open Sewing Floor →</button>
          </div>
          <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th class="p-3.5">Line</th>
                  <th class="p-3.5">Supervisor</th>
                  <th class="p-3.5">Target</th>
                  <th class="p-3.5">Actual</th>
                  <th class="p-3.5">Efficiency</th>
                  <th class="p-3.5 text-center">Andon Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                ${store.sewingLines().map(l => `
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="p-3.5 font-bold text-slate-900 dark:text-white">${l.id}: ${l.name}</td>
                    <td class="p-3.5 text-slate-700 dark:text-slate-300">${l.supervisor}</td>
                    <td class="p-3.5 font-mono text-slate-700 dark:text-slate-300">${l.targetPerHour} /hr</td>
                    <td class="p-3.5 font-bold font-mono text-slate-900 dark:text-white">${l.currentPerHour} /hr</td>
                    <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold font-mono">${l.efficiency}</td>
                    <td class="p-3.5 text-center">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold whitespace-nowrap ${l.andon === 'green' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : l.andon === 'yellow' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'}">
                        <span class="w-1.5 h-1.5 rounded-full ${l.andon === 'green' ? 'bg-emerald-500' : l.andon === 'yellow' ? 'bg-amber-500 animate-pulse' : 'bg-rose-500 animate-ping'}"></span>
                        ${l.andon === 'green' ? 'Running' : l.andon === 'yellow' ? 'Slow' : 'Halted'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 class="text-base font-bold text-slate-900 dark:text-white mb-3">Quick Factory Actions</h3>
          <div class="space-y-2.5">
            <button onclick="navigateTo('cutting')" class="w-full p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Execute Lay Cutting</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Marker MK-TS-01 • Table 01</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="openInwardModal()" class="w-full p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Inward Fabric Roll GRN</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Loyal Mills • 4-Point QC Check</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="openPackCartonModal()" class="w-full p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Pack & Barcode Next Carton</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">GS1 Shipping Label (50 pcs)</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="navigateTo('dispatch')" class="w-full p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Commercial Invoice & E-Way Bill</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">INV-2026-904 • Dispatch Truck</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Module 2: Style Master
  function getStylesModule() {
    const styles = store.styleMaster();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Style Catalogue Master</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Garment styles catalogue, yarn count, fabric composition & SAM (Persistent SQLite)</p>
          </div>
          <button onclick="openNewStyleModal()" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-sm transition-all flex items-center gap-1.5">
            <i class="ti ti-plus text-xs"></i> Add New Style
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">
              <tr>
                <th class="p-3.5">Style Code</th>
                <th class="p-3.5">Style Name</th>
                <th class="p-3.5">Category</th>
                <th class="p-3.5">Fabric Composition</th>
                <th class="p-3.5">GSM</th>
                <th class="p-3.5">SAM (min)</th>
                <th class="p-3.5">Lead Time</th>
                <th class="p-3.5 text-center">Status</th>
                <th class="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium whitespace-nowrap">
              ${styles.map(s => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold font-mono text-brand-600 dark:text-brand-400">${s.code}</td>
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${s.name}</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${s.category}</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${s.fabric}</td>
                  <td class="p-3.5 font-mono font-bold text-slate-900 dark:text-white">${s.gsm}</td>
                  <td class="p-3.5 font-mono font-bold text-slate-900 dark:text-white">${s.sam}</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${s.leadTime}</td>
                  <td class="p-3.5 text-center">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ${s.status}
                    </span>
                  </td>
                  <td class="p-3.5 text-center">
                    <div class="flex items-center justify-center gap-1.5">
                      <button onclick="openEditStyleModal('${s.code}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-edit"></i> Edit</button>
                      <button onclick="deleteStyleItem('${s.code}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-trash"></i> Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 3: Size & Colour Matrix
  function getMatrixModule() {
    const matrix = store.sizeMatrix();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Cutting Matrix Ratio (1 : 2 : 2 : 2 : 1)</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Total Order Qty: 10,000 Pcs across Jet Black (4,000), Optic White (3,000), Navy Blue (3,000)</p>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-center text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5 border-r border-slate-200 dark:border-slate-800">Size</th>
                <th class="p-3.5 border-r border-slate-200 dark:border-slate-800">CAD Ratio</th>
                <th class="p-3.5 border-r border-slate-200 dark:border-slate-800">Jet Black (4,000)</th>
                <th class="p-3.5 border-r border-slate-200 dark:border-slate-800">Optic White (3,000)</th>
                <th class="p-3.5 border-r border-slate-200 dark:border-slate-800">Navy Blue (3,000)</th>
                <th class="p-3.5">Total Required</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${matrix.map(m => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-slate-800/40 border-r border-slate-200 dark:border-slate-800">${m.size}</td>
                  <td class="p-3.5 border-r border-slate-200 dark:border-slate-800 font-bold text-slate-800 dark:text-slate-200">${m.ratio}</td>
                  <td class="p-3.5 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.black.toLocaleString()}</td>
                  <td class="p-3.5 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.white.toLocaleString()}</td>
                  <td class="p-3.5 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.navy.toLocaleString()}</td>
                  <td class="p-3.5 font-extrabold text-brand-600 dark:text-brand-400 bg-brand-500/5 dark:bg-brand-950/20">${m.total.toLocaleString()} Pcs</td>
                </tr>
              `).join('')}
              <tr class="bg-slate-100 dark:bg-slate-800/80 font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700">
                <td class="p-3.5 border-r border-slate-200 dark:border-slate-700 font-sans" colspan="2">TOTAL ORDER RUN</td>
                <td class="p-3.5 border-r border-slate-200 dark:border-slate-700">4,000</td>
                <td class="p-3.5 border-r border-slate-200 dark:border-slate-700">3,000</td>
                <td class="p-3.5 border-r border-slate-200 dark:border-slate-700">3,000</td>
                <td class="p-3.5 text-brand-600 dark:text-brand-400 font-extrabold text-sm">10,000 Pcs</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 4: Fabric Inventory
  function getFabricModule() {
    const rolls = store.fabricRolls();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Roll-wise Fabric Master & Stock Ledger</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Lot tracking, GSM, width, shrinkage & 4-Point QC Scoring</p>
          </div>
          <button onclick="openInwardModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-sm flex items-center gap-1.5 self-start whitespace-nowrap transition-all">
            + Inward Fabric Roll GRN
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5">Roll ID</th>
                <th class="p-3.5">Fabric Quality</th>
                <th class="p-3.5">Lot / Shade</th>
                <th class="p-3.5">Colour</th>
                <th class="p-3.5">GSM & Width</th>
                <th class="p-3.5">Weight</th>
                <th class="p-3.5">Length</th>
                <th class="p-3.5">Shrinkage</th>
                <th class="p-3.5">4-Point QC</th>
                <th class="p-3.5">Location</th>
                <th class="p-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${rolls.map(r => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <button onclick="showRollQr('${r.id}')" class="text-brand-600 dark:text-brand-400 hover:text-brand-500"><i class="ti ti-qrcode text-sm"></i></button>
                    <span>${r.id}</span>
                    ${r.allocated ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300 font-mono font-bold border border-brand-500/20">Issued</span>' : ''}
                  </td>
                  <td class="p-3.5 font-sans font-medium text-slate-700 dark:text-slate-300">${r.fabric}</td>
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${r.lot}</td>
                  <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">${r.color}</td>
                  <td class="p-3.5 text-slate-900 dark:text-white">${r.gsm} GSM • ${r.width}"</td>
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${r.weightKg} kg</td>
                  <td class="p-3.5 text-slate-900 dark:text-white">${r.lengthM} m</td>
                  <td class="p-3.5 text-slate-600 dark:text-slate-400">${r.shrinkage}</td>
                  <td class="p-3.5 font-sans">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${r.qcStatus === 'Passed' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'} whitespace-nowrap">
                      <span class="w-1.5 h-1.5 rounded-full ${r.qcStatus === 'Passed' ? 'bg-emerald-500' : 'bg-rose-500'}"></span>
                      ${r.qcStatus} (${r.qcPoints} pts)
                    </span>
                  </td>
                  <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">${r.location}</td>
                  <td class="p-3.5 text-center font-sans">
                    <div class="flex items-center justify-center gap-1.5">
                      <button onclick="showRollQr('${r.id}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-all" title="View Tag">Tag</button>
                      <button onclick="openEditRollModal('${r.id}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-all" title="Edit Roll"><i class="ti ti-edit"></i></button>
                      <button onclick="deleteRollItem('${r.id}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-semibold text-xs transition-all" title="Delete Roll"><i class="ti ti-trash"></i></button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 5: Trims Inventory
  function getTrimsModule() {
    const trims = store.trimsInventory();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Trims & Accessories Bin Stock Ledger</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Sewing threads, satin wash labels, brand tags, polybags & master cartons</p>
          </div>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5">Trim Code</th>
                <th class="p-3.5">Item Description</th>
                <th class="p-3.5">Bin Location</th>
                <th class="p-3.5 text-right">Required</th>
                <th class="p-3.5 text-right">In Stock</th>
                <th class="p-3.5 text-right">Allocated</th>
                <th class="p-3.5 text-right">Available</th>
                <th class="p-3.5 text-center">Status</th>
                <th class="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${trims.map(t => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold text-brand-600 dark:text-brand-400">${t.code}</td>
                  <td class="p-3.5 font-sans font-bold text-slate-900 dark:text-white">${t.item}</td>
                  <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">${t.bin}</td>
                  <td class="p-3.5 text-right text-slate-700 dark:text-slate-300">${t.reqQty}</td>
                  <td class="p-3.5 text-right font-bold text-slate-900 dark:text-white">${t.inStock}</td>
                  <td class="p-3.5 text-right text-slate-600 dark:text-slate-400">${t.allocated}</td>
                  <td class="p-3.5 text-right font-bold text-emerald-600 dark:text-emerald-400">${t.avail}</td>
                  <td class="p-3.5 text-center font-sans">
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      ${t.status}
                    </span>
                  </td>
                  <td class="p-3.5 text-center font-sans">
                    <div class="flex items-center justify-center gap-1.5">
                      <button onclick="openEditTrimModal('${t.code}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-edit"></i> Edit</button>
                      <button onclick="deleteTrimItem('${t.code}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-trash"></i></button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 6: Purchase & GRN
  function getPurchaseModule() {
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Purchase Order PO-2026-881 (Loyal Textile Mills Ltd)</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Knitted Fabric Supply & Electronic Goods Receipt Note</p>
          </div>
          <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> GRN Approved
          </span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 mb-4 text-xs font-medium">
          <div><span class="text-slate-500 dark:text-slate-400 block">Invoice #</span><b class="text-slate-900 dark:text-white font-mono text-sm">LTM-INV-9942</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Mill Weight</span><b class="text-slate-900 dark:text-white font-mono text-sm">2,510.5 kg</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Actual Inward Weight</span><b class="text-emerald-600 dark:text-emerald-400 font-mono text-sm">2,504.8 kg (-0.2%)</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Payment Terms</span><b class="text-slate-900 dark:text-white text-sm">LC 60 Days</b></div>
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-400">40 individual rolls received, barcoded, inspected, and allocated to warehouse bays A, B, and C.</p>
      </div>
    `;
  }

  // Module 7: BOM (Bill of Materials)
  function getBOMModule() {
    const bom = store.styleBOM();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">TS-101 Bill of Materials & Consumption</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Standard consumption per garment and total 10,000 unit run</p>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3">Category</th>
                <th class="p-3">Item Specification</th>
                <th class="p-3">GSM</th>
                <th class="p-3">Consumption</th>
                <th class="p-3">Total Req (10k pcs)</th>
                <th class="p-3">Unit Rate</th>
                <th class="p-3">Cost / Pc</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              ${bom.map(b => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3"><span class="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold font-mono text-[11px]">${b.category}</span></td>
                  <td class="p-3 font-bold text-slate-900 dark:text-white">${b.item}</td>
                  <td class="p-3 font-mono text-slate-700 dark:text-slate-300">${b.gsm}</td>
                  <td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${b.cons}</td>
                  <td class="p-3 font-mono font-bold text-brand-600 dark:text-brand-400">${b.reqQty}</td>
                  <td class="p-3 font-mono text-slate-900 dark:text-white">${store.formatMoney(b.rateINR)}</td>
                  <td class="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">${store.formatMoney(b.costPerPcINR)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 8: Costing
  function getCostingModule() {
    const c = store.costingData();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Pre-Costing & Profitability Sheet</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Per garment breakdown vs buyer FOB price</p>
          </div>
          <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
            Net Margin: ${c.marginPercent} (${store.formatMoney(c.netMarginINR)}/pc)
          </span>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3">Cost Component</th>
                <th class="p-3">Details</th>
                <th class="p-3 font-mono">Cost / Pc</th>
                <th class="p-3">% of Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Raw Material (Fabric + Rib)</td><td class="p-3 text-slate-600 dark:text-slate-400">Single Jersey 180 GSM + 1x1 Rib</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.rawMaterialsINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">45.8%</td></tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Dyeing & Biowash</td><td class="p-3 text-slate-600 dark:text-slate-400">Reactive Soft Flow</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.dyeingBiowashINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">11.5%</td></tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Cut & Make (CM Labor)</td><td class="p-3 text-slate-600 dark:text-slate-400">Lines 1 to 4 (SAM 14.5 min)</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.cutAndMakeINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">23.0%</td></tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Screen Printing</td><td class="p-3 text-slate-600 dark:text-slate-400">Chest Print (Plastisol 3-Color)</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.screenPrintingINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">6.4%</td></tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Washing & Finishing</td><td class="p-3 text-slate-600 dark:text-slate-400">Steam Ironing + Polybag Tagging</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.washingIroningINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">5.1%</td></tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"><td class="p-3 font-bold text-slate-900 dark:text-white">Plant Overheads & Testing</td><td class="p-3 text-slate-600 dark:text-slate-400">AQL Lab + Electricity + Admin</td><td class="p-3 font-mono font-bold text-slate-900 dark:text-white">${store.formatMoney(c.plantOverheadsINR + c.testingComplianceINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">8.2%</td></tr>
              <tr class="bg-slate-100 dark:bg-slate-800/80 font-bold border-t border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"><td class="p-3" colspan="2">TOTAL MANUFACTURING COST</td><td class="p-3 font-mono text-rose-600 dark:text-rose-400">${store.formatMoney(c.totalCostINR)}</td><td class="p-3 font-mono text-slate-600 dark:text-slate-400">100.0%</td></tr>
              <tr class="bg-emerald-500/10 font-extrabold text-emerald-800 dark:text-emerald-300 border-t border-emerald-500/30"><td class="p-3" colspan="2">BUYER SELLING PRICE (FOB)</td><td class="p-3 font-mono text-slate-900 dark:text-white">${store.formatMoney(c.sellingPriceINR)}</td><td class="p-3 font-mono text-emerald-600 dark:text-emerald-400">NET MARGIN: +${store.formatMoney(c.netMarginINR)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 9: Orders
  function getOrdersModule() {
    const o = store.salesOrder();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">${o.orderNo} — ${o.styleName}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Buyer: <b class="text-slate-700 dark:text-slate-300">${o.buyer}</b> | Incoterm: ${o.incoterm}</p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 whitespace-nowrap">
            <span class="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse"></span> ${o.status}
          </span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 mb-6 text-xs font-medium">
          <div><span class="text-slate-500 dark:text-slate-400 block">Total Quantity</span><b class="text-slate-900 dark:text-white font-mono text-base font-extrabold">${o.orderQty.toLocaleString()} Pcs</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Unit Price (FOB)</span><b class="text-slate-900 dark:text-white font-mono text-base font-extrabold">${store.formatMoney(o.unitPriceINR)}</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Total Value</span><b class="text-brand-600 dark:text-brand-400 font-mono text-base font-extrabold">${store.formatMoney(o.totalValueINR)}</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Target Delivery</span><b class="text-amber-600 dark:text-amber-400 font-mono text-base font-extrabold">${o.deliveryDate}</b></div>
        </div>

        <h4 class="text-sm font-bold text-slate-900 dark:text-white mb-3">Colour Breakdown & Completion Status</h4>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3">Colour</th>
                <th class="p-3 text-right">Order Qty</th>
                <th class="p-3 text-right">Cut Pcs</th>
                <th class="p-3 text-right">Sewn Pcs</th>
                <th class="p-3 text-right">Packed Cartons</th>
                <th class="p-3">Progress</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${o.colorBreakdown.map(c => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3 font-sans font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                    <span class="w-3 h-3 rounded-full border border-slate-400 dark:border-slate-600" style="background:${c.hex};"></span>
                    ${c.color}
                  </td>
                  <td class="p-3 text-right font-bold text-slate-900 dark:text-white">${c.qty.toLocaleString()}</td>
                  <td class="p-3 text-right text-slate-700 dark:text-slate-300">${c.cutQty.toLocaleString()}</td>
                  <td class="p-3 text-right text-slate-700 dark:text-slate-300">${c.sewnQty.toLocaleString()}</td>
                  <td class="p-3 text-right font-bold text-amber-600 dark:text-amber-400">${c.packedQty.toLocaleString()}</td>
                  <td class="p-3 font-sans">
                    <div class="flex items-center gap-2">
                      <div class="w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div class="h-full bg-brand-600" style="width:${Math.round((c.packedQty/c.qty)*100)}%;"></div>
                      </div>
                      <span class="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">${Math.round((c.packedQty/c.qty)*100)}%</span>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 10: MRP
  function getMRPModule() {
    const mrp = store.mrpRequirements();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">MRP — Material Requirement Planning Engine</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Automatic shortage identification based on TS-101 BOM and production orders</p>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3">Material</th>
                <th class="p-3 text-right">Required</th>
                <th class="p-3 text-right">Stock in Hand</th>
                <th class="p-3 text-right">Shortage</th>
                <th class="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${mrp.map(m => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3 font-sans font-bold text-slate-900 dark:text-white">${m.material}</td>
                  <td class="p-3 text-right text-slate-700 dark:text-slate-300">${m.needed}</td>
                  <td class="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400">${m.inStock}</td>
                  <td class="p-3 text-right text-slate-600 dark:text-slate-400">${m.shortage}</td>
                  <td class="p-3 text-center font-sans">
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      ${m.status}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 11: Production Planning & Scheduling
  function getPlanningModule() {
    return `
      <!-- Top 4 Planning KPIs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Daily Plant Target</span>
            <span class="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"><i class="ti ti-target text-base"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">2,600 <span class="text-sm font-normal text-slate-500 dark:text-slate-400">Pcs/day</span></div>
          <div class="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center justify-between">
            <span>650 Pcs / Line (4 Lines)</span>
            <span class="text-emerald-600 dark:text-emerald-400 font-semibold font-mono">68% Met Today</span>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Takt Time & SAM</span>
            <span class="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400"><i class="ti ti-clock-play text-base"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-sky-600 dark:text-sky-400 font-mono">42.5s <span class="text-sm font-normal text-slate-500 dark:text-slate-400">/ Garment</span></div>
          <div class="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center justify-between">
            <span>Style SAM: 14.5 Mins</span>
            <span class="text-slate-700 dark:text-slate-300 font-medium font-mono">Pitch: 18.2s</span>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Operators</span>
            <span class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><i class="ti ti-users text-base"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">64 <span class="text-sm font-normal text-slate-500 dark:text-slate-400">Operators</span></div>
          <div class="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center justify-between">
            <span>4 Floor Supervisors</span>
            <span class="text-emerald-600 dark:text-emerald-400 font-semibold font-mono">97.2% Attendance</span>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Delivery Milestone</span>
            <span class="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400"><i class="ti ti-calendar-event text-base"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">15-Oct <span class="text-sm font-normal text-slate-500 dark:text-slate-400">2026</span></div>
          <div class="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center justify-between">
            <span>SO-2026-1042 (10K Pcs)</span>
            <span class="text-emerald-600 dark:text-emerald-400 font-bold">On Track</span>
          </div>
        </div>
      </div>

      <!-- Shift Schedule & Timeline Breakdown -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Shop Floor Shift Breakdown & Working Hours</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">2 Working Shifts • 8.5 Hours active production with automated changeover buffers</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">Shift 1 Active (08:00 - 16:30)</span>
          </div>
        </div>

        <!-- Visual Timeline Gantt Bar -->
        <div class="space-y-3 mb-6">
          <div class="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
            <span>08:00 AM (Start)</span>
            <span>10:30 AM (Tea)</span>
            <span>01:00 PM (Lunch)</span>
            <span>04:30 PM (Shift End)</span>
          </div>
          <div class="h-6 w-full rounded-xl bg-slate-200 dark:bg-slate-800 overflow-hidden flex text-[10px] font-bold text-white text-center leading-6">
            <div class="w-[8%] bg-slate-600 dark:bg-slate-700 text-slate-200 border-r border-slate-900" title="08:00-08:30: Setup & Spreader Loading">Setup</div>
            <div class="w-[28%] bg-brand-600 border-r border-slate-900" title="08:30-10:30: Batch 01 Assembly (700 Pcs)">Batch 01 (700 Pcs)</div>
            <div class="w-[5%] bg-amber-500 text-slate-950 border-r border-slate-900" title="10:30-10:45: Tea Break">Tea</div>
            <div class="w-[30%] bg-indigo-600 border-r border-slate-900" title="10:45-13:00: Batch 02 High-Speed Assembly (900 Pcs)">Batch 02 (900 Pcs)</div>
            <div class="w-[7%] bg-amber-500 text-slate-950 border-r border-slate-900" title="13:00-13:30: Lunch Break">Lunch</div>
            <div class="w-[22%] bg-emerald-600" title="13:30-16:30: Final Run & QC Audit (1,000 Pcs)">Batch 03 & QC (1,000 Pcs)</div>
          </div>
        </div>

        <!-- 4 Line Allocation Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-brand-600 dark:text-brand-400 font-mono">LINE 01</span>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">95.7% Eff</span>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 dark:text-white">Front & Back Body Assembly</div>
              <div class="text-[11px] text-slate-600 dark:text-slate-400">Supervisor: Murugan M.</div>
            </div>
            <div class="pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
              <div class="flex justify-between"><span>Manpower:</span><b class="text-slate-900 dark:text-slate-200 font-mono">18 Operators</b></div>
              <div class="flex justify-between"><span>Machines:</span><b class="text-slate-900 dark:text-slate-200 font-mono">14 Single Needle + 4 Overlock</b></div>
              <div class="flex justify-between"><span>Target Run:</span><b class="text-slate-900 dark:text-slate-200 font-mono">140 pcs/hr (650/day)</b></div>
            </div>
          </div>

          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-sky-600 dark:text-sky-400 font-mono">LINE 02</span>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">94.6% Eff</span>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 dark:text-white">Sleeve Attach & Flatlock</div>
              <div class="text-[11px] text-slate-600 dark:text-slate-400">Supervisor: Rajesh K.</div>
            </div>
            <div class="pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
              <div class="flex justify-between"><span>Manpower:</span><b class="text-slate-900 dark:text-slate-200 font-mono">16 Operators</b></div>
              <div class="flex justify-between"><span>Machines:</span><b class="text-slate-900 dark:text-slate-200 font-mono">10 Flatlock + 6 Overlock</b></div>
              <div class="flex justify-between"><span>Target Run:</span><b class="text-slate-900 dark:text-slate-200 font-mono">150 pcs/hr (650/day)</b></div>
            </div>
          </div>

          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">LINE 03</span>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">82.5% Eff</span>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 dark:text-white">Rib Collar Neck & Binding</div>
              <div class="text-[11px] text-slate-600 dark:text-slate-400">Supervisor: Kavitha R.</div>
            </div>
            <div class="pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
              <div class="flex justify-between"><span>Manpower:</span><b class="text-slate-900 dark:text-slate-200 font-mono">16 Operators</b></div>
              <div class="flex justify-between"><span>Machines:</span><b class="text-slate-900 dark:text-slate-200 font-mono">8 Kansai Flatlock + 8 Lockstitch</b></div>
              <div class="flex justify-between"><span>Target Run:</span><b class="text-slate-900 dark:text-slate-200 font-mono">160 pcs/hr (650/day)</b></div>
            </div>
          </div>

          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">LINE 04</span>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">95.5% Eff</span>
            </div>
            <div>
              <div class="text-xs font-bold text-slate-900 dark:text-white">Bottom Hemming & Overlock</div>
              <div class="text-[11px] text-slate-600 dark:text-slate-400">Supervisor: Senthil P.</div>
            </div>
            <div class="pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
              <div class="flex justify-between"><span>Manpower:</span><b class="text-slate-900 dark:text-slate-200 font-mono">14 Operators</b></div>
              <div class="flex justify-between"><span>Machines:</span><b class="text-slate-900 dark:text-slate-200 font-mono">8 Yamato 3-Needle + 6 Overlock</b></div>
              <div class="flex justify-between"><span>Target Run:</span><b class="text-slate-900 dark:text-slate-200 font-mono">180 pcs/hr (650/day)</b></div>
            </div>
          </div>

        </div>
      </div>

      <!-- Machine Fleet Status & Preventive Maintenance -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Sewing Machine Fleet & Preventive Maintenance</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">56 Active Industrial Sewing Stations • IoT sensor telemetry</p>
          </div>
          <button onclick="showToast('Maintenance', 'Fleet diagnostics running: All 56 machines operational with 0 vibration faults.', 'success')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all">
            Run Fleet Diagnostics
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5">Machine Model</th>
                <th class="p-3.5">Type & Operation</th>
                <th class="p-3.5">Assigned Units</th>
                <th class="p-3.5">Lubrication Level</th>
                <th class="p-3.5">Needle Check</th>
                <th class="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td class="p-3.5 font-bold text-brand-600 dark:text-brand-400">JUKI DDL-9000C</td>
                <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">Direct-Drive High Speed Lockstitch</td>
                <td class="p-3.5 font-bold text-slate-900 dark:text-white">22 Units</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-semibold font-sans">98% Normal</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-sans">Organ DBx1 #11 (Passed)</td>
                <td class="p-3.5 text-center font-sans"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Running</span></td>
              </tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td class="p-3.5 font-bold text-sky-600 dark:text-sky-400">YAMATO VG-2700</td>
                <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">3-Needle Cylinder-Bed Interlock / Flatlock</td>
                <td class="p-3.5 font-bold text-slate-900 dark:text-white">16 Units</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-semibold font-sans">95% Normal</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-sans">Schmetz UY128GAS (Passed)</td>
                <td class="p-3.5 text-center font-sans"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Running</span></td>
              </tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td class="p-3.5 font-bold text-teal-600 dark:text-teal-400">PEGASUS EXT-5200</td>
                <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">4-Thread High Speed Variable Top Feed Overedger</td>
                <td class="p-3.5 font-bold text-slate-900 dark:text-white">12 Units</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-semibold font-sans">92% Normal</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-sans">Groz-Beckert DCx27 (Passed)</td>
                <td class="p-3.5 text-center font-sans"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Running</span></td>
              </tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td class="p-3.5 font-bold text-amber-600 dark:text-amber-400">KANSAI SPECIAL W-8103</td>
                <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">Rib Collar Attaching & Tape Binding Machine</td>
                <td class="p-3.5 font-bold text-slate-900 dark:text-white">6 Units</td>
                <td class="p-3.5 text-amber-600 dark:text-amber-400 font-semibold font-sans">84% Due in 3d</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-sans">Organ UY118GS (Passed)</td>
                <td class="p-3.5 text-center font-sans"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Running</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 12: Cutting Management
  function getCuttingModule() {
    const t = store.plantTelemetry();
    return `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">CAD Lay Planning & Marker Execution</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Marker MK-TS-01 • Lay Table 01 (30m Auto Spreader)</p>
          <div class="space-y-3 text-xs mb-4">
            <div class="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <span class="text-slate-600 dark:text-slate-400">Marker Efficiency:</span><b class="font-mono font-bold text-emerald-600 dark:text-emerald-400">86.4%</b>
            </div>
            <div class="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <span class="text-slate-600 dark:text-slate-400">Marker Length:</span><b class="font-mono font-bold text-slate-900 dark:text-white">5.80 meters</b>
            </div>
            <div class="flex justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <span class="text-slate-600 dark:text-slate-400">Plies per Lay:</span><b class="font-mono font-bold text-slate-900 dark:text-white">50 Plies (8 pcs/ply = 400 pcs)</b>
            </div>
          </div>
          <div class="flex gap-2">
            <button onclick="openExecuteCutModal()" class="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md shadow-brand-600/20 transition-all flex items-center justify-center gap-2">
              <i class="ti ti-scissors text-base"></i> Execute Cut Lay & Generate Bundles
            </button>
            <button onclick="executeCutQuick()" class="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 transition-all" title="Quick 400 pcs Cut">
              Quick +400
            </button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Cutting Room Telemetry</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Live SQLite progress toward SO-2026-1042 target (10,000 pcs)</p>
          <div class="text-3xl font-extrabold font-mono text-brand-600 dark:text-brand-400 mb-2">${(t.cutPcs || 6400).toLocaleString()} / 10,000 Pcs</div>
          <div class="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-4">
            <div class="h-full bg-brand-600" style="width:${Math.min(100, Math.round(((t.cutPcs || 6400)/10000)*100))}%;"></div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center font-mono">
              <span class="text-slate-500 dark:text-slate-400 block font-sans">Fabric Issued</span><b class="text-slate-900 dark:text-white font-bold">${t.fabricIssuedKg || 1620.0} kg</b>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center font-mono">
              <span class="text-slate-500 dark:text-slate-400 block font-sans">Recorded Wastage</span><b class="text-amber-600 dark:text-amber-400 font-bold">${t.wastageKg || 42.5} kg</b>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Module 13: Bundles
  function getBundlesModule() {
    const bundles = store.bundleTickets();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Active QR Bundle Tickets (${bundles.length} Tickets)</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">50 pcs/bundle linked to fabric roll and lay lot • Click any ticket to advance stage</p>
          </div>
          <button onclick="showToast('Thermal Printer', 'Printing ${bundles.length} QR bundle tickets to Zebra ZT411...', 'success')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5 self-start sm:self-auto">
            <i class="ti ti-printer text-xs"></i> Print Bundle Sheets
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 max-h-[600px] overflow-y-auto p-1">
          ${bundles.map(b => `
            <div onclick="openAdvanceBundleModal('${b.id}')" class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-brand-500/50 hover:bg-brand-500/5 transition-all cursor-pointer text-xs group">
              <div class="flex justify-between items-center mb-2">
                <span class="font-mono font-bold text-brand-600 dark:text-brand-400 group-hover:text-brand-500">${b.id}</span>
                <span class="px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 font-bold font-mono text-[10px]">Size ${b.size}</span>
              </div>
              <div class="py-2 my-2 border-y border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono">
                <span class="text-slate-600 dark:text-slate-400">Qty: <b class="text-slate-900 dark:text-white font-bold">${b.qty} Pcs</b></span>
                <span class="text-slate-600 dark:text-slate-400">Color: <b class="text-slate-900 dark:text-white font-bold">${b.color}</b></span>
              </div>
              <div class="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                <span class="truncate max-w-[110px] font-mono">${b.stage}</span>
                <span class="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <span>${b.status}</span>
                  <i class="ti ti-chevron-right text-xs group-hover:translate-x-0.5 transition-transform"></i>
                </span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Module 14: Sewing Floor
  function getSewingModule() {
    const lines = store.sewingLines();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Sewing Lines Live Monitor & Andon Alerts</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Click an Andon status button to trigger persistent SQLite andon status updates</p>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5">Line</th>
                <th class="p-3.5">Assembly Operation</th>
                <th class="p-3.5">Supervisor</th>
                <th class="p-3.5">SAM</th>
                <th class="p-3.5">Target</th>
                <th class="p-3.5">Actual Output</th>
                <th class="p-3.5">Efficiency</th>
                <th class="p-3.5 text-center">Andon Control</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              ${lines.map(l => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white font-mono">${l.id}</td>
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${l.name}</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${l.supervisor}</td>
                  <td class="p-3.5 font-mono text-slate-700 dark:text-slate-300">${l.sam} min</td>
                  <td class="p-3.5 font-mono text-slate-700 dark:text-slate-300">${l.targetPerHour} pcs</td>
                  <td class="p-3.5 font-mono font-bold text-slate-900 dark:text-white">${l.currentPerHour} pcs</td>
                  <td class="p-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">${l.efficiency}</td>
                  <td class="p-3.5 text-center">
                    <div class="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] shadow-sm">
                      <button onclick="setAndon('${l.id}', 'green')" class="px-2.5 py-1 transition-colors ${l.andon==='green' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}">Normal</button>
                      <button onclick="setAndon('${l.id}', 'yellow')" class="px-2.5 py-1 transition-colors ${l.andon==='yellow' ? 'bg-amber-500 text-white font-bold' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}">Delay</button>
                      <button onclick="setAndon('${l.id}', 'red')" class="px-2.5 py-1 transition-colors ${l.andon==='red' ? 'bg-rose-600 text-white font-bold' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}">Halt</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 15: Job Work
  function getJobWorkModule() {
    const list = store.jobWorkDC();
    const jw = list[0] || { dcNo: "DC-804", vendor: "Sri Balaji Screen Prints", process: "Plastisol 3-Color Chest Print", sentQty: 6400, receivedQty: 6100, pendingQty: 300, rejectedQty: 12, vehicle: "TN-39-BK-4012", status: "95.3% Returned" };
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">${jw.dcNo} — ${jw.vendor}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Process: <b class="text-slate-700 dark:text-slate-300">${jw.process}</b></p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse"></span> ${jw.status}</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 mb-4 text-xs font-mono font-medium">
          <div><span class="text-slate-500 dark:text-slate-400 font-sans block">Sent Qty</span><b class="text-base text-slate-900 dark:text-white font-bold">${jw.sentQty.toLocaleString()} Pcs</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 font-sans block">Received Back</span><b class="text-base text-emerald-600 dark:text-emerald-400 font-bold">${jw.receivedQty.toLocaleString()} Pcs</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 font-sans block">Pending at Vendor</span><b class="text-base text-amber-600 dark:text-amber-400 font-bold">${jw.pendingQty.toLocaleString()} Pcs</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 font-sans block">Rejections</span><b class="text-base text-rose-600 dark:text-rose-400 font-bold">${jw.rejectedQty} Pcs</b></div>
        </div>
        <div class="text-xs text-slate-600 dark:text-slate-400">Vehicle Ref: <b class="text-slate-800 dark:text-slate-200 font-mono">${jw.vehicle}</b> • Print rub fastness grade: <span class="text-emerald-600 dark:text-emerald-400 font-bold font-mono">4.5/5.0 Passed</span>.</div>
      </div>
    `;
  }

  // Module 16: Finishing
  function getFinishingModule() {
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Finishing, Steam Pressing & Tagging</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Suction thread trimming, steam pressing, hangtag attachment & polybag sealing</p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center font-mono text-xs">
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"><span class="font-sans text-slate-500 dark:text-slate-400 block">Thread Trim</span><b class="text-lg text-slate-900 dark:text-white font-bold">5,800 Pcs</b></div>
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"><span class="font-sans text-slate-500 dark:text-slate-400 block">Steam Press</span><b class="text-lg text-slate-900 dark:text-white font-bold">5,400 Pcs</b></div>
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"><span class="font-sans text-slate-500 dark:text-slate-400 block">Hangtagging</span><b class="text-lg text-slate-900 dark:text-white font-bold">5,200 Pcs</b></div>
          <div class="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><span class="font-sans block text-emerald-600 dark:text-emerald-400 font-semibold">Polybag Sealed</span><b class="text-lg text-emerald-600 dark:text-emerald-400 font-bold">5,200 Pcs</b></div>
        </div>
      </div>
    `;
  }

  // Module 17: QC
  function getQCModule() {
    const inspections = store.qcInspections();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Multi-Stage Quality Control & AQL 1.5 Inspections</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">4-Point fabric inspection, In-line roving audit & Final AQL 1.5 audit</p>
          </div>
          <button onclick="openQCModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5 self-start sm:self-auto">
            <i class="ti ti-plus text-xs"></i> Record AQL 1.5 Inspection
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          ${inspections.map((q, idx) => `
            <div class="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-xs flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <h4 class="font-bold text-slate-900 dark:text-white text-sm">${q.stage}</h4>
                  <span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">${q.passRate || '98%'}</span>
                </div>
                <div class="space-y-1.5 text-slate-700 dark:text-slate-300">
                  <div>Standard: <b class="text-slate-900 dark:text-white font-mono">${q.standard}</b></div>
                  <div>Sample Size: <b class="text-slate-900 dark:text-white font-mono">${q.sampleSize} Pcs</b></div>
                  <div>Defects: <b class="text-emerald-600 dark:text-emerald-400 font-mono font-bold">${q.defectsCritical} Crit / ${q.defectsMajor} Maj / ${q.defectsMinor} Min</b></div>
                </div>
              </div>
              <div class="mt-4 flex items-center justify-between gap-2">
                <div class="flex-1 p-2 rounded-xl bg-emerald-600 text-white font-bold text-center whitespace-nowrap shadow-sm">
                  ✓ ${q.status}
                </div>
                <button onclick="deleteQCItem(${q.id || (idx + 1)})" class="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800" title="Delete Inspection"><i class="ti ti-trash"></i></button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Module 18: Packing
  function getPackingModule() {
    const cartons = store.packedCartonsList();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Carton Packing & GS1 Barcodes (${cartons.length} Sealed Cartons)</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">50 pcs/carton (Total 200 Cartons Required) • Real SQLite Ledger</p>
          </div>
          <button onclick="openPackCartonModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5 self-start sm:self-auto">
            <i class="ti ti-box text-xs"></i> Pack & Seal New Carton
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 max-h-[550px]">
          <table class="w-full text-left text-xs font-mono whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-bold text-[11px] font-sans tracking-wider border-b border-slate-200 dark:border-slate-700 sticky top-0">
              <tr>
                <th class="p-3.5">Carton #</th>
                <th class="p-3.5">GS1 Barcode</th>
                <th class="p-3.5">Size & Colour</th>
                <th class="p-3.5">Qty</th>
                <th class="p-3.5">Gross Wt</th>
                <th class="p-3.5">Warehouse Bin</th>
                <th class="p-3.5 text-center">Status</th>
                <th class="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              ${cartons.map(c => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${c.cartonNo}</td>
                  <td class="p-3.5 text-brand-600 dark:text-brand-400 font-bold">${c.barcode}</td>
                  <td class="p-3.5 font-sans text-slate-700 dark:text-slate-300">${c.color} • Size <b class="text-slate-900 dark:text-white font-bold">${c.size}</b></td>
                  <td class="p-3.5 font-bold text-slate-900 dark:text-white">${c.qty} Pcs</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${c.grossWeightKg} kg</td>
                  <td class="p-3.5 text-slate-700 dark:text-slate-300">${c.bin}</td>
                  <td class="p-3.5 text-center font-sans">
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      ${c.status}
                    </span>
                  </td>
                  <td class="p-3.5 text-center font-sans">
                    <div class="flex items-center justify-center gap-1.5">
                      <button onclick="openEditCartonModal('${c.cartonNo}')" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-edit"></i> Edit</button>
                      <button onclick="deleteCartonItem('${c.cartonNo}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-semibold text-xs transition-all flex items-center gap-1"><i class="ti ti-trash"></i></button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Module 19: Warehouse
  function getWarehouseModule() {
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Finished Goods Warehouse (Bay FG-W1)</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-6">Pallet Racks A01 to C04 Storage Occupancy</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div class="flex justify-between font-bold mb-2 text-slate-900 dark:text-white font-mono"><span>Rack A: Jet Black</span><span>40 / 80 Cartons</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-slate-900 dark:bg-slate-300" style="width:50%;"></div></div>
          </div>
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div class="flex justify-between font-bold mb-2 text-slate-900 dark:text-white font-mono"><span>Rack B: Optic White</span><span>32 / 60 Cartons</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-sky-500" style="width:53%;"></div></div>
          </div>
          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div class="flex justify-between font-bold mb-2 text-slate-900 dark:text-white font-mono"><span>Rack C: Navy Blue</span><span>24 / 60 Cartons</span></div>
            <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-brand-600" style="width:40%;"></div></div>
          </div>
        </div>
      </div>
    `;
  }

  // Module 20: Dispatch & E-Way Bill
  function getDispatchModule() {
    const invoices = store.dispatchInvoices();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Commercial GST Invoices & E-Way Bills</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Electronic export GST invoicing & active logistics transport tracking</p>
          </div>
          <button onclick="openInvoiceModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5 self-start sm:self-auto">
            <i class="ti ti-file-invoice text-xs"></i> + Generate GST Invoice
          </button>
        </div>

        <div class="space-y-4">
          ${invoices.map(inv => `
            <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-700/80">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 flex items-center justify-center font-bold">
                    <i class="ti ti-receipt text-base"></i>
                  </div>
                  <div>
                    <span class="text-base font-extrabold font-mono text-brand-600 dark:text-brand-400">${inv.invoiceNo}</span>
                    <span class="text-xs text-slate-500 dark:text-slate-400 ml-2">• SO-2026-1042</span>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ${inv.status}
                  </span>
                  <button onclick="deleteInvoiceItem('${inv.invoiceNo}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-semibold" title="Delete Invoice"><i class="ti ti-trash"></i></button>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div><span class="text-slate-500 dark:text-slate-400 block">Buyer Consignee</span><b class="text-slate-900 dark:text-white font-semibold">${inv.buyer}</b></div>
                <div><span class="text-slate-500 dark:text-slate-400 block">E-Way Bill #</span><b class="font-mono text-brand-600 dark:text-brand-400">${inv.ewayBillNo}</b></div>
                <div><span class="text-slate-500 dark:text-slate-400 block">Transport Vehicle</span><b class="font-mono text-slate-900 dark:text-white">${inv.vehicleNo}</b></div>
                <div><span class="text-slate-500 dark:text-slate-400 block">Total Invoice Value</span><b class="font-mono text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">${store.formatMoney(inv.totalAmountINR)}</b></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ════════════════════════════════════════════════════════
  // 4. EVENT HANDLERS & VELORA STATE MUTATIONS
  // ════════════════════════════════════════════════════════
  window.navigateTo = function (modName) {
    store.currentModule.set(modName);
    const sidebar = document.getElementById("sidebar-menu");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (window.innerWidth < 1024) {
      if (sidebar && !sidebar.classList.contains("hidden")) sidebar.classList.add("hidden");
      if (backdrop && !backdrop.classList.contains("hidden")) backdrop.classList.add("hidden");
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.handlePersonaLogin = function (personaId) {
    store.loginAsPersona(personaId);
  };

  window.handleLogout = function () {
    window.closeProfileDropdown();
    store.logout();
  };

  window.toggleProfileDropdown = function (e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById("profile-dropdown-menu");
    if (menu) menu.classList.toggle("hidden");
  };

  window.closeProfileDropdown = function () {
    const menu = document.getElementById("profile-dropdown-menu");
    if (menu) menu.classList.add("hidden");
  };

  document.addEventListener("click", (e) => {
    const profBtn = document.getElementById("profile-dropdown-btn");
    const profMenu = document.getElementById("profile-dropdown-menu");
    if (profMenu && !profMenu.contains(e.target) && profBtn && !profBtn.contains(e.target)) {
      profMenu.classList.add("hidden");
    }
    const notifBtn = document.getElementById("notif-dropdown-btn");
    const notifMenu = document.getElementById("notif-dropdown-menu");
    if (notifMenu && !notifMenu.contains(e.target) && notifBtn && !notifBtn.contains(e.target)) {
      notifMenu.classList.add("hidden");
    }
  });

  // ════════════════════════════════════════════════════════
  // 5. TOAST NOTIFICATION SYSTEM (Non-blocking & Modern)
  // ════════════════════════════════════════════════════════
  window.showToast = function (title, message, type = 'success') {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const id = 'toast-' + Date.now();
    const icons = {
      success: '<i class="ti ti-circle-check text-emerald-400 text-lg"></i>',
      info: '<i class="ti ti-info-circle text-sky-400 text-lg"></i>',
      warning: '<i class="ti ti-alert-triangle text-amber-400 text-lg"></i>',
      error: '<i class="ti ti-alert-circle text-rose-400 text-lg"></i>'
    };
    const borders = {
      success: 'border-emerald-500/30',
      info: 'border-sky-500/30',
      warning: 'border-amber-500/30',
      error: 'border-rose-500/30'
    };

    const toast = document.createElement("div");
    toast.id = id;
    toast.className = `pointer-events-auto p-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl border ${borders[type] || 'border-slate-800'} shadow-2xl flex items-start gap-3 transform transition-all duration-300 translate-y-4 opacity-0`;
    toast.innerHTML = `
      <div class="flex-shrink-0 mt-0.5">${icons[type] || icons.info}</div>
      <div class="flex-1 overflow-hidden">
        <div class="text-xs font-bold text-white tracking-wide">${title}</div>
        <div class="text-[11px] text-slate-300 mt-0.5 leading-snug">${message}</div>
      </div>
      <button onclick="document.getElementById('${id}').remove()" class="text-slate-500 hover:text-white text-sm -mr-1">
        <i class="ti ti-x"></i>
      </button>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove("translate-y-4", "opacity-0");
      toast.classList.add("translate-y-0", "opacity-100");
    });

    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add("opacity-0", "translate-y-2");
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  };

  window.switchCurrency = function (c) {
    store.currency.set(c);
    window.showToast("Currency Updated", `Display currency switched to ${c}`, "info");
  };

  window.cycleTheme = function () {
    const current = store.themeMode();
    let next = 'light';
    if (current === 'dark') next = 'light';
    else if (current === 'light') next = 'grey';
    else next = 'dark';

    store.themeMode.set(next);
    applyTheme(next, true);
  };

  window.setTheme = function (theme) {
    store.themeMode.set(theme);
    applyTheme(theme, true);
  };

  window.toggleDarkMode = function () {
    window.cycleTheme();
  };

  function applyTheme(theme, notify = false) {
    const html = document.documentElement;
    html.classList.remove('dark', 'light', 'theme-grey');
    
    if (theme === 'dark') {
      html.classList.add('dark');
    } else if (theme === 'grey') {
      html.classList.add('dark', 'theme-grey');
    } else {
      html.classList.add('light');
    }
    
    try {
      localStorage.setItem('poomex_theme', theme);
    } catch (e) {}

    updateThemeIcon(theme);
    
    if (notify) {
      const labels = {
        dark: 'Dark Mode (Obsidian Deep Slate)',
        light: 'Light Mode (Clean Crisp Studio)',
        grey: 'Grey Mode (Industrial Slate Palette)'
      };
      window.showToast("Theme Switched", labels[theme] || theme, "info");
    }
  }

  function updateThemeIcon(theme) {
    const icon = document.getElementById("theme-icon");
    const btn = document.getElementById("theme-toggle-btn");
    if (!icon) return;
    if (theme === 'dark') {
      icon.className = "ti ti-moon text-base text-indigo-400";
      if (btn) btn.title = "Current: Dark Theme (Click for Light Mode)";
    } else if (theme === 'grey') {
      icon.className = "ti ti-palette text-base text-cyan-400";
      if (btn) btn.title = "Current: Grey/Slate Theme (Click for Dark Mode)";
    } else {
      icon.className = "ti ti-sun text-base text-amber-500";
      if (btn) btn.title = "Current: Light Theme (Click for Grey/Slate Mode)";
    }
  }

  // ════════════════════════════════════════════════════════
  // 6. MODAL DIALOG CONTROLLERS & WORKFLOW FORMS
  // ════════════════════════════════════════════════════════

  window.closeModal = function () {
    const container = document.getElementById("erp-modal-container");
    if (!container) return;
    container.classList.add("hidden");
    container.innerHTML = "";
  };

  window.openModal = function (htmlContent) {
    const container = document.getElementById("erp-modal-container");
    if (!container) return;
    container.innerHTML = htmlContent;
    container.classList.remove("hidden");
  };

  // Modal 1: Add New Style
  window.openNewStyleModal = function () {
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-hanger"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Create Apparel Style Master</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Save new style specification to SQLite database</p>
          </div>
        </div>

        <form id="style-form" onsubmit="submitNewStyle(event)" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Code *</label>
              <input type="text" name="code" required value="HD-50${store.styleMaster().length + 1}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Category *</label>
              <select name="category" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="T-Shirts">T-Shirts</option>
                <option value="Track Pants">Track Pants</option>
                <option value="Hoodies">Hoodies / Fleece</option>
                <option value="Polo Shirts">Polo Shirts</option>
                <option value="Innerwear">Innerwear / Boxers</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Description / Name *</label>
            <input type="text" name="name" required placeholder="e.g. Heavyweight Fleece Pullover Hoodie" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
          </div>

          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Composition *</label>
            <input type="text" name="fabric" required value="100% Combed Cotton Single Jersey (24s)" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM *</label>
              <input type="number" name="gsm" required value="200" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">SAM (mins) *</label>
              <input type="number" step="0.1" name="sam" required value="16.5" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lead Time *</label>
              <input type="text" name="leadTime" required value="28 Days" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Save Style</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitNewStyle = async function (e) {
    e.preventDefault();
    const form = e.target;
    const formData = {
      code: form.code.value.trim(),
      category: form.category.value,
      name: form.name.value.trim(),
      fabric: form.fabric.value.trim(),
      gsm: Number(form.gsm.value),
      sam: Number(form.sam.value),
      leadTime: form.leadTime.value.trim(),
      status: 'Active'
    };

    try {
      await store.addStyle(formData);
      closeModal();
      window.showToast("Style Created", `Style ${formData.code} added to persistent SQLite catalogue`, "success");
    } catch (err) {
      window.showToast("Save Error", err.message, "error");
    }
  };

  // Modal 2: Inward Fabric Roll GRN
  window.openInwardModal = function () {
    const nextNum = store.fabricRolls().length + 1;
    const pad = nextNum < 10 ? '0' + nextNum : '' + nextNum;
    const rollId = `ROLL-FR-2026-40${pad}`;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-layers-intersect"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Fabric Roll Inward (GRN)</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Mill Inward & 4-Point QC Tagging</p>
          </div>
        </div>

        <form id="inward-form" onsubmit="submitInwardRoll(event)" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Roll Tag ID *</label>
              <input type="text" name="id" required value="${rollId}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lot / Shade *</label>
              <input type="text" name="lot" required value="LOT-A4" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Quality *</label>
              <input type="text" name="fabric" required value="100% Cotton Single Jersey" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Colour *</label>
              <select name="color" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="Jet Black">Jet Black</option>
                <option value="Optic White">Optic White</option>
                <option value="Navy Blue">Navy Blue</option>
                <option value="Maroon Red">Maroon Red</option>
                <option value="Olive Green">Olive Green</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM *</label>
              <input type="number" name="gsm" required value="180" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Width (in) *</label>
              <input type="number" name="width" required value="72" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Weight (kg) *</label>
              <input type="number" step="0.1" name="weightKg" required value="25.5" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Length (m) *</label>
              <input type="number" step="0.1" name="lengthM" required value="84.6" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Warehouse Bay *</label>
              <input type="text" name="location" required value="Bay A-0${(nextNum % 8) + 1}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Submit Inward GRN</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitInwardRoll = async function (e) {
    e.preventDefault();
    const form = e.target;
    const formData = {
      id: form.id.value.trim(),
      lot: form.lot.value.trim(),
      fabric: form.fabric.value.trim(),
      color: form.color.value,
      gsm: Number(form.gsm.value),
      width: Number(form.width.value),
      weightKg: Number(form.weightKg.value),
      lengthM: Number(form.lengthM.value),
      location: form.location.value.trim(),
      shrinkage: "-2.0% × -1.8%",
      qcPoints: 10,
      qcStatus: "Passed",
      allocated: false
    };

    try {
      await store.inwardFabricRoll(formData);
      closeModal();
      window.showToast("Roll Inwarded", `Roll ${formData.id} stored in ${formData.location}`, "success");
    } catch (err) {
      window.showToast("Inward Error", err.message, "error");
    }
  };

  // Modal 3: Execute Cutting Lay
  window.openExecuteCutModal = function () {
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-scissors"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Execute Spreader Lay Cutting</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">CNC Auto-Cutter Spreading & Bundle QR Generation</p>
          </div>
        </div>

        <form id="cut-form" onsubmit="submitExecuteCut(event)" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">CAD Marker Code</label>
            <input type="text" name="markerCode" readonly value="MK-TS-01 (86.4% Efficiency • 5.80m)" class="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Spreader Table *</label>
              <select name="tableNo" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="Table 01 (30m Spreader)">Table 01 (30m Spreader)</option>
                <option value="Table 02 (20m Spreader)">Table 02 (20m Spreader)</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Plies per Lay *</label>
              <input type="number" name="plies" required value="50" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-700 dark:text-brand-300 space-y-1">
            <div class="font-bold flex items-center gap-1.5"><i class="ti ti-info-circle"></i> Production Yield:</div>
            <div>50 Plies × 8 Garments / Ply = <b class="font-mono">400 Finished Cut Garments</b></div>
            <div>8 Scannable Bundle Tickets (50 pcs each) will be saved to SQLite.</div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Execute Cut Lay</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitExecuteCut = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.executeCuttingLay({
        tableNo: form.tableNo.value,
        plies: Number(form.plies.value)
      });
      closeModal();
      window.showToast("Cutting Lay Executed", "+400 garments cut & 8 new QR bundle tickets created", "success");
    } catch (err) {
      window.showToast("Cut Error", err.message, "error");
    }
  };

  window.executeCutQuick = async function () {
    try {
      await store.executeCuttingLay({ tableNo: 'Table 01 (30m Spreader)', plies: 50 });
      window.showToast("Cutting Executed", "+400 garments cut & 8 bundle tickets created", "success");
    } catch (err) {
      window.showToast("Cut Error", err.message, "error");
    }
  };

  // Modal 4: Advance Bundle Stage
  window.openAdvanceBundleModal = function (bundleId) {
    const bundle = store.bundleTickets().find(b => b.id === bundleId);
    if (!bundle) return;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-xs">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-qrcode"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">${bundle.id}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">QR Bundle Shop-Floor Tracking</p>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2 mb-4 font-mono">
          <div class="flex justify-between"><span class="font-sans text-slate-500 dark:text-slate-400">Order No:</span><b class="text-slate-900 dark:text-white font-bold">${bundle.orderNo}</b></div>
          <div class="flex justify-between"><span class="font-sans text-slate-500 dark:text-slate-400">Size & Colour:</span><b class="text-slate-900 dark:text-white font-bold font-sans">${bundle.color} • Size ${bundle.size}</b></div>
          <div class="flex justify-between"><span class="font-sans text-slate-500 dark:text-slate-400">Quantity:</span><b class="text-brand-600 dark:text-brand-400 font-bold">${bundle.qty} Pcs</b></div>
          <div class="flex justify-between"><span class="font-sans text-slate-500 dark:text-slate-400">Current Stage:</span><b class="text-emerald-600 dark:text-emerald-400 font-bold font-sans">${bundle.stage}</b></div>
          <div class="flex justify-between"><span class="font-sans text-slate-500 dark:text-slate-400">Floor Status:</span><b class="text-amber-600 dark:text-amber-400 font-bold font-sans">${bundle.status}</b></div>
        </div>

        <div class="pt-2 flex gap-3">
          <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Close</button>
          <button type="button" onclick="submitAdvanceBundle('${bundle.id}')" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Advance Next Stage →</button>
        </div>
      </div>
    `);
  };

  window.submitAdvanceBundle = async function (bundleId) {
    try {
      await store.advanceBundleStage(bundleId);
      closeModal();
      window.showToast("Bundle Stage Advanced", `Bundle ${bundleId} advanced to next manufacturing stage`, "success");
    } catch (err) {
      window.showToast("Bundle Error", err.message, "error");
    }
  };

  // Modal 5: Pack & Seal Carton
  window.openPackCartonModal = function () {
  window.packNextCarton = window.openPackCartonModal;
    const list = store.packedCartonsList();
    const nextNum = list.length + 1;
    const pad = nextNum < 10 ? '0' + nextNum : '' + nextNum;
    const cartonNo = `CTN-SO1042-0${pad}`;
    const barcode = `8901234001${pad}`;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-xs">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-box"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Pack & Seal Export Carton</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">GS1-128 Shipping Label & FG Pallet Allocation</p>
          </div>
        </div>

        <form id="carton-form" onsubmit="submitPackCarton(event)" class="space-y-3.5">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Carton No *</label>
              <input type="text" name="cartonNo" required value="${cartonNo}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GS1 Barcode *</label>
              <input type="text" name="barcode" required value="${barcode}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Size *</label>
              <select name="size" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="S">S</option>
                <option value="M" selected>M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Colour *</label>
              <select name="color" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="Jet Black" selected>Jet Black</option>
                <option value="Optic White">Optic White</option>
                <option value="Navy Blue">Navy Blue</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Qty (Pcs) *</label>
              <input type="number" name="qty" required value="50" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Gross Wt (kg) *</label>
              <input type="number" step="0.1" name="grossWeightKg" required value="12.9" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">FG Warehouse Bin *</label>
              <input type="text" name="bin" required value="FG-W1-A0${(nextNum % 8) + 1}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Seal & Register Carton</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitPackCarton = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.packCarton({
        cartonNo: form.cartonNo.value.trim(),
        barcode: form.barcode.value.trim(),
        size: form.size.value,
        color: form.color.value,
        qty: Number(form.qty.value),
        grossWeightKg: Number(form.grossWeightKg.value),
        bin: form.bin.value.trim()
      });
      closeModal();
      window.showToast("Carton Packed & Sealed", `Carton ${form.cartonNo.value} saved with GS1 Barcode ${form.barcode.value}`, "success");
    } catch (err) {
      window.showToast("Carton Error", err.message, "error");
    }
  };

  // Modal 6: QC Inspection
  window.openQCModal = function () {
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-xs">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-shield-check"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Record AQL 1.5 Quality Audit</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Multi-stage Defect Logging & Certificate Generation</p>
          </div>
        </div>

        <form id="qc-form" onsubmit="submitQCInspection(event)" class="space-y-3.5">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Inspection Stage *</label>
              <select name="stage" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="Final AQL 1.5 Audit" selected>Final AQL 1.5 Audit</option>
                <option value="In-Line Sewing Audit">In-Line Sewing Audit</option>
                <option value="Fabric 4-Point Check">Fabric 4-Point Check</option>
                <option value="Finishing & Packing Check">Finishing & Packing Check</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Sampling Standard *</label>
              <input type="text" name="standard" required value="ISO 2859-1 Level II" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2.5">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Sample Size</label>
              <input type="number" name="sampleSize" required value="315" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Critical</label>
              <input type="number" name="defectsCritical" required value="0" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Major</label>
              <input type="number" name="defectsMajor" required value="1" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Minor</label>
              <input type="number" name="defectsMinor" required value="2" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-2.5 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/20 transition-all">Issue & Sign QC Certificate</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitQCInspection = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.recordQCInspection({
        stage: form.stage.value,
        standard: form.standard.value.trim(),
        sampleSize: Number(form.sampleSize.value),
        defectsCritical: Number(form.defectsCritical.value),
        defectsMajor: Number(form.defectsMajor.value),
        defectsMinor: Number(form.defectsMinor.value),
        passRate: '98.9%',
        certIssued: true,
        status: 'Passed & Certified'
      });
      closeModal();
      window.showToast("QC Inspection Logged", "Audit results saved and AQL 1.5 certificate issued", "success");
    } catch (err) {
      window.showToast("QC Error", err.message, "error");
    }
  };

  // Modal 7: Generate GST Commercial Invoice
  window.openInvoiceModal = function () {
    const count = store.dispatchInvoices().length;
    const invNo = `INV-2026-${905 + count}`;
    const ewayNo = `4410-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-xs">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-file-invoice"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Commercial GST Invoice & E-Way Bill</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Generate Statutory Dispatch Documentation</p>
          </div>
        </div>

        <form id="invoice-form" onsubmit="submitInvoice(event)" class="space-y-3.5">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Invoice No *</label>
              <input type="text" name="invoiceNo" required value="${invNo}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">E-Way Bill # *</label>
              <input type="text" name="ewayBill" required value="${ewayNo}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Buyer Consignee *</label>
              <input type="text" name="buyer" required value="Apex Retail India Ltd" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Buyer GSTIN *</label>
              <input type="text" name="gstin" required value="33AAAAA0000A1Z5" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Transport Vehicle *</label>
              <input type="text" name="vehicle" required value="TN-39-AA-8841 (Driver: Murugesan)" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Invoice Value (INR) *</label>
              <input type="number" name="amount" required value="3412500" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Create Invoice & E-Way Bill</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitInvoice = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.generateInvoice({
        invoiceNo: form.invoiceNo.value.trim(),
        ewayBill: form.ewayBill.value.trim(),
        buyer: form.buyer.value.trim(),
        gstin: form.gstin.value.trim(),
        vehicle: form.vehicle.value.trim(),
        totalAmountINR: Number(form.amount.value)
      });
      closeModal();
      window.showToast("Invoice Generated", `GST Invoice ${form.invoiceNo.value} & E-Way Bill generated`, "success");
    } catch (err) {
      window.showToast("Invoice Error", err.message, "error");
    }
  };

  window.setAndon = async function (lineId, status) {
    try {
      await store.setAndonStatus(lineId, status);
      window.showToast("Andon Status Changed", `Line ${lineId} status updated to ${status.toUpperCase()}`, status === 'green' ? 'success' : status === 'yellow' ? 'warning' : 'error');
    } catch (err) {
      window.showToast("Andon Error", err.message, "error");
    }
  };

  window.showRollQr = function (rollId) {
    const roll = store.fabricRolls().find(r => r.id === rollId);
    if (!roll) return;
    window.showToast(`Roll Tag: ${roll.id}`, `${roll.fabric} • Lot ${roll.lot} • ${roll.weightKg} kg / ${roll.lengthM}m • QC: ${roll.qcStatus} (${roll.location})`, "info");
  };

  // ════════════════════════════════════════════════════════
  // 7. EDIT & DELETE MODAL CONTROLLERS & WORKFLOW FORMS
  // ════════════════════════════════════════════════════════

  // Edit Style Modal
  window.openEditStyleModal = function (code) {
    const s = store.styleMaster().find(x => x.code === code);
    if (!s) return;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-edit"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Style Master: ${s.code}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Update style specification in SQLite database</p>
          </div>
        </div>

        <form onsubmit="submitEditStyle(event, '${s.code}')" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Code</label>
              <input type="text" value="${s.code}" disabled class="w-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-500 font-mono">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Category *</label>
              <select name="category" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="T-Shirts" ${s.category === 'T-Shirts' ? 'selected' : ''}>T-Shirts</option>
                <option value="Track Pants" ${s.category === 'Track Pants' ? 'selected' : ''}>Track Pants</option>
                <option value="Hoodies" ${s.category.includes('Hoodie') ? 'selected' : ''}>Hoodies / Fleece</option>
                <option value="Polo Shirts" ${s.category === 'Polo Shirts' ? 'selected' : ''}>Polo Shirts</option>
                <option value="Innerwear" ${s.category === 'Innerwear' ? 'selected' : ''}>Innerwear / Boxers</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Description / Name *</label>
            <input type="text" name="name" required value="${s.name}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
          </div>

          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Composition *</label>
            <input type="text" name="fabric" required value="${s.fabric}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM *</label>
              <input type="number" name="gsm" required value="${s.gsm}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">SAM (mins) *</label>
              <input type="number" step="0.1" name="sam" required value="${s.sam}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lead Time *</label>
              <input type="text" name="leadTime" required value="${s.leadTime}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Update Style</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitEditStyle = async function (e, code) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.updateStyle(code, {
        name: form.name.value.trim(),
        category: form.category.value,
        fabric: form.fabric.value.trim(),
        gsm: Number(form.gsm.value),
        sam: Number(form.sam.value),
        leadTime: form.leadTime.value.trim()
      });
      closeModal();
      window.showToast("Style Updated", `Style ${code} updated successfully`, "success");
    } catch (err) {
      window.showToast("Update Error", err.message, "error");
    }
  };

  window.deleteStyleItem = async function (code) {
    if (!confirm(`Are you sure you want to delete Style ${code}?`)) return;
    try {
      await store.deleteStyle(code);
      window.showToast("Style Deleted", `Style ${code} removed from catalogue`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  // Edit Fabric Roll Modal
  window.openEditRollModal = function (id) {
    const r = store.fabricRolls().find(x => x.id === id);
    if (!r) return;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-edit"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Fabric Roll: ${r.id}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Update roll weight, location & QC status</p>
          </div>
        </div>

        <form onsubmit="submitEditRoll(event, '${r.id}')" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Quality *</label>
              <input type="text" name="fabric" required value="${r.fabric}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lot / Shade *</label>
              <input type="text" name="lot" required value="${r.lot}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Colour *</label>
              <input type="text" name="color" required value="${r.color}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Location Rack *</label>
              <input type="text" name="location" required value="${r.location}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Weight (kg) *</label>
              <input type="number" step="0.1" name="weightKg" required value="${r.weightKg}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Length (m) *</label>
              <input type="number" step="0.1" name="lengthM" required value="${r.lengthM}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">QC Status *</label>
              <select name="qcStatus" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
                <option value="Passed" ${r.qcStatus === 'Passed' ? 'selected' : ''}>Passed</option>
                <option value="Rejected" ${r.qcStatus === 'Rejected' ? 'selected' : ''}>Rejected</option>
                <option value="Pending" ${r.qcStatus === 'Pending' ? 'selected' : ''}>Pending</option>
              </select>
            </div>
          </div>

          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-600/20 transition-all">Update Roll</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitEditRoll = async function (e, id) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.updateFabricRoll(id, {
        fabric: form.fabric.value.trim(),
        lot: form.lot.value.trim(),
        color: form.color.value.trim(),
        location: form.location.value.trim(),
        weightKg: Number(form.weightKg.value),
        lengthM: Number(form.lengthM.value),
        qcStatus: form.qcStatus.value
      });
      closeModal();
      window.showToast("Roll Updated", `Fabric Roll ${id} updated in database`, "success");
    } catch (err) {
      window.showToast("Update Error", err.message, "error");
    }
  };

  window.deleteRollItem = async function (id) {
    if (!confirm(`Are you sure you want to delete Fabric Roll ${id}?`)) return;
    try {
      await store.deleteFabricRoll(id);
      window.showToast("Roll Deleted", `Fabric Roll ${id} removed from inventory`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  // Edit Trim Modal
  window.openEditTrimModal = function (code) {
    const t = store.trimsInventory().find(x => x.code === code);
    if (!t) return;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-edit"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Trim: ${t.code}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">${t.item}</p>
          </div>
        </div>

        <form onsubmit="submitEditTrim(event, '${t.code}')" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">In-Stock Quantity *</label>
            <input type="number" name="stockQty" required value="${parseInt(String(t.inStock).replace(/,/g,'')) || 0}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
          </div>
          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Allocated Quantity *</label>
            <input type="number" name="allocatedQty" required value="${parseInt(String(t.allocated).replace(/,/g,'')) || 0}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
          </div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md shadow-amber-600/20 transition-all">Update Trim</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitEditTrim = async function (e, code) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.updateTrim(code, {
        stockQty: Number(form.stockQty.value),
        allocatedQty: Number(form.allocatedQty.value)
      });
      closeModal();
      window.showToast("Trim Updated", `Trim item ${code} inventory updated`, "success");
    } catch (err) {
      window.showToast("Update Error", err.message, "error");
    }
  };

  window.deleteTrimItem = async function (code) {
    if (!confirm(`Are you sure you want to delete Trim ${code}?`)) return;
    try {
      await store.deleteTrim(code);
      window.showToast("Trim Deleted", `Trim item ${code} removed`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  // Edit Carton Modal
  window.openEditCartonModal = function (cartonNo) {
    const c = store.packedCartonsList().find(x => x.cartonNo === cartonNo);
    if (!c) return;

    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white">
          <i class="ti ti-x text-lg"></i>
        </button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg">
            <i class="ti ti-box"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Carton: ${c.cartonNo}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Update quantity, weight or warehouse bin</p>
          </div>
        </div>

        <form onsubmit="submitEditCarton(event, '${c.cartonNo}')" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Pieces Qty *</label>
              <input type="number" name="qty" required value="${c.qty}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
            <div>
              <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Gross Wt (kg) *</label>
              <input type="number" step="0.1" name="grossWeightKg" required value="${c.grossWeightKg}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
            </div>
          </div>
          <div>
            <label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Warehouse Bin *</label>
            <input type="text" name="bin" required value="${c.bin}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand-500">
          </div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20 transition-all">Update Carton</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitEditCarton = async function (e, cartonNo) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.updateCarton(cartonNo, {
        qty: Number(form.qty.value),
        grossWeightKg: Number(form.grossWeightKg.value),
        bin: form.bin.value.trim()
      });
      closeModal();
      window.showToast("Carton Updated", `Carton ${cartonNo} updated in database`, "success");
    } catch (err) {
      window.showToast("Update Error", err.message, "error");
    }
  };

  window.deleteCartonItem = async function (cartonNo) {
    if (!confirm(`Are you sure you want to delete Carton ${cartonNo}?`)) return;
    try {
      await store.deleteCarton(cartonNo);
      window.showToast("Carton Deleted", `Carton ${cartonNo} removed`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  window.deleteQCItem = async function (id) {
    if (!confirm(`Are you sure you want to delete this QC Inspection record?`)) return;
    try {
      await store.deleteQCInspection(id);
      window.showToast("QC Record Deleted", `QC Inspection record removed`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  window.deleteInvoiceItem = async function (invoiceNo) {
    if (!confirm(`Are you sure you want to delete Invoice ${invoiceNo}?`)) return;
    try {
      await store.deleteInvoice(invoiceNo);
      window.showToast("Invoice Deleted", `Invoice ${invoiceNo} removed`, "info");
    } catch (err) {
      window.showToast("Delete Error", err.message, "error");
    }
  };

  // ════════════════════════════════════════════════════════
  // 7.5 DYNAMIC TELEMETRY NOTIFICATIONS
  // ════════════════════════════════════════════════════════
  function renderDynamicNotifications() {
    const notifContainer = document.getElementById("notif-events-container");
    const badge = document.getElementById("notif-count-badge");
    if (!notifContainer) return;

    const rolls = store.fabricRolls() || [];
    const lines = store.sewingLines() || [];
    const jobs = store.jobWorkDC() || [];
    const qcs = store.qcInspections() || [];
    const cartons = store.packedCartonsList() || [];

    const events = [];

    if (rolls.length > 0) {
      events.push({
        title: "Fabric Batch Inwarded",
        desc: `${rolls.length} Fabric Rolls in Mill Ledger with 4-Point QC verification.`,
        meta: "Live • Warehouse Rack Bay",
        icon: "ti-layers-intersect",
        color: "emerald"
      });
    }

    if (lines.length > 0) {
      const bestLine = [...lines].sort((a, b) => (b.efficiency || 0) - (a.efficiency || 0))[0];
      events.push({
        title: `Sewing Line ${bestLine.line || '01'} Active`,
        desc: `Line ${bestLine.line} operating at ${bestLine.efficiency || 85}% target efficiency (${bestLine.outputPcs || 140} pcs/hr).`,
        meta: "Shopfloor Supervisor",
        icon: "ti-needle-thread",
        color: "indigo"
      });
    }

    if (jobs.length > 0) {
      const latestJob = jobs[jobs.length - 1];
      events.push({
        title: `Subcontract DC: ${latestJob.dcNo || 'DC-804'}`,
        desc: `${latestJob.vendor || 'Job Worker'} handling ${latestJob.process || 'Processing'} (${latestJob.sentPcs || 600} pcs).`,
        meta: "Subcontract Gate",
        icon: "ti-truck",
        color: "amber"
      });
    }

    if (qcs.length > 0) {
      const latestQc = qcs[qcs.length - 1];
      events.push({
        title: `QC Stage: ${latestQc.stage || 'Final AQL'}`,
        desc: `${latestQc.samplePcs || 315} pcs sampled. Status: ${latestQc.result || 'Pass'} (${latestQc.criticalDefects || 0} critical defects).`,
        meta: "QA Lead",
        icon: "ti-shield-check",
        color: "teal"
      });
    }

    if (cartons.length > 0) {
      events.push({
        title: `FG Packing: ${cartons.length} Cartons Ready`,
        desc: `Carton barcodes generated for dispatch shipment SO-2026-1042.`,
        meta: "Packing & FG Store",
        icon: "ti-box-seam",
        color: "sky"
      });
    }

    if (badge) {
      badge.textContent = `${events.length} Live Events`;
    }

    notifContainer.innerHTML = events.map(ev => `
      <div class="py-2.5 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 p-2 rounded-xl transition-colors">
        <div class="w-7 h-7 rounded-lg bg-${ev.color}-500/10 text-${ev.color}-600 dark:text-${ev.color}-400 border border-${ev.color}-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <i class="ti ${ev.icon} text-sm"></i>
        </div>
        <div class="flex-1">
          <div class="font-semibold text-slate-900 dark:text-slate-200">${ev.title}</div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${ev.desc}</div>
          <div class="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1">${ev.meta}</div>
        </div>
      </div>
    `).join('');
  }

  // ════════════════════════════════════════════════════════
  // 8. REACTIVE EFFECT SUBSCRIPTION & THEME INIT
  // ════════════════════════════════════════════════════════
  applyTheme(store.themeMode(), false);

  effect(() => {
    renderApp();
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(store.themeMode(), false);
    renderApp();

    if (typeof Velora !== 'undefined') {
      if (typeof Velora.unmountDebugger === 'function') Velora.unmountDebugger();
      if (typeof Velora.disableDebugger === 'function') Velora.disableDebugger();

      // Preload all 20 modules into memory for zero-latency, flicker-free navigation
      if (typeof Velora.preloadModules === 'function') {
        Velora.preloadModules([
          'dashboard', 'styles', 'matrix', 'fabric', 'trims', 'purchase',
          'bom', 'costing', 'orders', 'mrp', 'planning', 'cutting',
          'bundles', 'sewing', 'jobwork', 'finishing', 'qc', 'packing',
          'warehouse', 'dispatch'
        ]);
      }
    }
  });

})(window);
