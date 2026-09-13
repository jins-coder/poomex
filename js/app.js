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

    // Route to module
    switch (mod) {
      case "dashboard":
        if (pageTitle) pageTitle.textContent = "Executive MIS & Production Dashboard";
        if (pageSubtitle) pageSubtitle.textContent = "Real-time plant throughput, OEE, active orders & telemetry";
        container.innerHTML = getDashboardModule();
        break;
      case "styles":
        if (pageTitle) pageTitle.textContent = "Product / Style Master";
        if (pageSubtitle) pageSubtitle.textContent = "Apparel styles catalogue, yarn count, fabric composition & SAM";
        container.innerHTML = getStylesModule();
        break;
      case "matrix":
        if (pageTitle) pageTitle.textContent = "Size & Colour Matrix Breakdown";
        if (pageSubtitle) pageSubtitle.textContent = "CAD ratio 1:2:2:2:1 (S, M, L, XL, XXL) across colourways";
        container.innerHTML = getMatrixModule();
        break;
      case "fabric":
        if (pageTitle) pageTitle.textContent = "Roll-wise Fabric Master & Stock Ledger";
        if (pageSubtitle) pageSubtitle.textContent = "40 Barcoded fabric rolls with lot/shade, GSM, shrinkage % & 4-Point QC";
        container.innerHTML = getFabricModule();
        break;
      case "trims":
        if (pageTitle) pageTitle.textContent = "Trims & Accessories Inventory";
        if (pageSubtitle) pageSubtitle.textContent = "Sewing threads, satin wash labels, brand tags, polybags & master cartons";
        container.innerHTML = getTrimsModule();
        break;
      case "purchase":
        if (pageTitle) pageTitle.textContent = "Purchase Orders & Mill Inward (GRN)";
        if (pageSubtitle) pageSubtitle.textContent = "PO-2026-881 to Loyal Textile Mills with electronic weight validation";
        container.innerHTML = getPurchaseModule();
        break;
      case "bom":
        if (pageTitle) pageTitle.textContent = "BOM — Bill of Materials";
        if (pageSubtitle) pageSubtitle.textContent = "Consumption sheet per unit for single jersey, neck rib, threads & labels";
        container.innerHTML = getBOMModule();
        break;
      case "costing":
        if (pageTitle) pageTitle.textContent = "Pre-Costing & Profitability Sheet";
        if (pageSubtitle) pageSubtitle.textContent = "FOB Cost breakdown per garment & 13.23% net margin analysis";
        container.innerHTML = getCostingModule();
        break;
      case "orders":
        if (pageTitle) pageTitle.textContent = "Sales / Buyer Order (SO-2026-1042)";
        if (pageSubtitle) pageSubtitle.textContent = "Apex Retail India • 10,000 Pcs Crew-Neck T-Shirts @ ₹325/pc";
        container.innerHTML = getOrdersModule();
        break;
      case "mrp":
        if (pageTitle) pageTitle.textContent = "MRP — Material Requirement Planning";
        if (pageSubtitle) pageSubtitle.textContent = "Calculated raw materials demand vs on-hand stock and shortage detection";
        container.innerHTML = getMRPModule();
        break;
      case "planning":
        if (pageTitle) pageTitle.textContent = "Production Planning & Scheduling";
        if (pageSubtitle) pageSubtitle.textContent = "Machine allocation, shift scheduling & line assignment for SO-1042";
        container.innerHTML = getPlanningModule();
        break;
      case "cutting":
        if (pageTitle) pageTitle.textContent = "Cutting Department & CAD Lay Planning";
        if (pageSubtitle) pageSubtitle.textContent = "Marker MK-TS-01 (86.4% Eff), Table 01 Spreader & Plies simulation";
        container.innerHTML = getCuttingModule();
        break;
      case "bundles":
        if (pageTitle) pageTitle.textContent = "Bundle Management & QR Tracking";
        if (pageSubtitle) pageSubtitle.textContent = "50 pcs/bundle tickets with scannable QR codes for sewing floor feeding";
        container.innerHTML = getBundlesModule();
        break;
      case "sewing":
        if (pageTitle) pageTitle.textContent = "Stitching / Sewing Floor Live Monitor";
        if (pageSubtitle) pageSubtitle.textContent = "4 active assembly lines, hourly throughput, operator efficiency & Andon alerts";
        container.innerHTML = getSewingModule();
        break;
      case "jobwork":
        if (pageTitle) pageTitle.textContent = "Job Work & External Subcontracting";
        if (pageSubtitle) pageSubtitle.textContent = "Screen printing DC-804 to Sri Balaji Prints (Sent/Received verification)";
        container.innerHTML = getJobWorkModule();
        break;
      case "finishing":
        if (pageTitle) pageTitle.textContent = "Finishing, Steam Ironing & Tagging";
        if (pageSubtitle) pageSubtitle.textContent = "Thread suction trimming, steam pressing, hangtag attachment & folding";
        container.innerHTML = getFinishingModule();
        break;
      case "qc":
        if (pageTitle) pageTitle.textContent = "Multi-Stage Quality Control & AQL 1.5";
        if (pageSubtitle) pageSubtitle.textContent = "4-Point Fabric inspection, In-line roving audit & Final AQL 1.5 inspection";
        container.innerHTML = getQCModule();
        break;
      case "packing":
        if (pageTitle) pageTitle.textContent = "Packing Management & Barcodes";
        if (pageSubtitle) pageSubtitle.textContent = "50 garments/carton with GS1-128 compliant shipping marks";
        container.innerHTML = getPackingModule();
        break;
      case "warehouse":
        if (pageTitle) pageTitle.textContent = "Finished Goods (FG) Warehouse Stock";
        if (pageSubtitle) pageSubtitle.textContent = "Pallet rack occupancy in Bay FG-W1 (Racks A01 to C04)";
        container.innerHTML = getWarehouseModule();
        break;
      case "dispatch":
        if (pageTitle) pageTitle.textContent = "Dispatch, Invoicing & E-Way Bill";
        if (pageSubtitle) pageSubtitle.textContent = "Commercial GST Invoice INV-2026-904 & E-Way Bill 4410-2948-1023";
        container.innerHTML = getDispatchModule();
        break;
      default:
        container.innerHTML = getDashboardModule();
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
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-white">Garment Manufacturing Flow Pipeline</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">End-to-end tracking for 10,000 Crew Neck T-Shirts (SO-2026-1042)</p>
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
        <div class="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-bold text-slate-900 dark:text-white">Live Sewing Lines Status</h3>
            <button onclick="navigateTo('sewing')" class="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">Open Sewing Floor →</button>
          </div>
          <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th class="p-3">Line</th>
                  <th class="p-3">Supervisor</th>
                  <th class="p-3">Target</th>
                  <th class="p-3">Actual</th>
                  <th class="p-3">Efficiency</th>
                  <th class="p-3 text-center">Andon Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                ${store.sewingLines().map(l => `
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td class="p-3 font-bold text-slate-900 dark:text-white">${l.id}: ${l.name}</td>
                    <td class="p-3 text-slate-700 dark:text-slate-300">${l.supervisor}</td>
                    <td class="p-3 font-mono text-slate-700 dark:text-slate-300">${l.targetPerHour} /hr</td>
                    <td class="p-3 font-bold font-mono text-slate-900 dark:text-white">${l.currentPerHour} /hr</td>
                    <td class="p-3 text-emerald-600 dark:text-emerald-400 font-bold font-mono">${l.efficiency}</td>
                    <td class="p-3 text-center">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold whitespace-nowrap ${l.andon === 'green' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : l.andon === 'yellow' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'}">
                        <span class="w-2 h-2 rounded-full ${l.andon === 'green' ? 'bg-emerald-500' : l.andon === 'yellow' ? 'bg-amber-500 animate-pulse' : 'bg-rose-500 animate-ping'}"></span>
                        ${l.andon === 'green' ? 'Running' : l.andon === 'yellow' ? 'Slow' : 'Halted'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h3 class="text-sm font-bold text-slate-900 dark:text-white mb-3">Quick Factory Actions</h3>
          <div class="space-y-2.5">
            <button onclick="navigateTo('cutting')" class="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Execute Lay Cutting</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Marker MK-TS-01 • Table 01</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="openInwardModal()" class="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Inward Fabric Roll GRN</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Loyal Mills • 4-Point QC Check</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="packNextCarton()" class="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
              <div>
                <div class="text-xs font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">Pack & Barcode Next Carton</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">GS1 Shipping Label (50 pcs)</div>
              </div>
              <span class="text-brand-600 dark:text-brand-400 font-bold text-sm group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button onclick="navigateTo('dispatch')" class="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-left flex items-center justify-between group transition-all">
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
            <p class="text-xs text-slate-500 dark:text-slate-400">Garment styles catalogue, yarn count, fabric composition & SAM</p>
          </div>
          <button onclick="showToast('Style Master', 'Style revision TS-CREW-1042 is locked for active production order SO-2026-1042', 'info')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-sm transition-all">Add New Style</button>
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
                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ${s.status}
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
                <th class="p-3 border-r border-slate-200 dark:border-slate-800">Size</th>
                <th class="p-3 border-r border-slate-200 dark:border-slate-800">CAD Ratio</th>
                <th class="p-3 border-r border-slate-200 dark:border-slate-800">Jet Black (4,000)</th>
                <th class="p-3 border-r border-slate-200 dark:border-slate-800">Optic White (3,000)</th>
                <th class="p-3 border-r border-slate-200 dark:border-slate-800">Navy Blue (3,000)</th>
                <th class="p-3">Total Required</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${matrix.map(m => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3 font-bold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-slate-800/40 border-r border-slate-200 dark:border-slate-800">${m.size}</td>
                  <td class="p-3 border-r border-slate-200 dark:border-slate-800 font-bold text-slate-800 dark:text-slate-200">${m.ratio}</td>
                  <td class="p-3 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.black.toLocaleString()}</td>
                  <td class="p-3 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.white.toLocaleString()}</td>
                  <td class="p-3 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold">${m.navy.toLocaleString()}</td>
                  <td class="p-3 font-extrabold text-brand-600 dark:text-brand-400 bg-brand-500/5 dark:bg-brand-950/20">${m.total.toLocaleString()} Pcs</td>
                </tr>
              `).join('')}
              <tr class="bg-slate-100 dark:bg-slate-800/80 font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700">
                <td class="p-3 border-r border-slate-200 dark:border-slate-700 font-sans" colspan="2">TOTAL ORDER RUN</td>
                <td class="p-3 border-r border-slate-200 dark:border-slate-700">4,000</td>
                <td class="p-3 border-r border-slate-200 dark:border-slate-700">3,000</td>
                <td class="p-3 border-r border-slate-200 dark:border-slate-700">3,000</td>
                <td class="p-3 text-brand-600 dark:text-brand-400 font-extrabold text-sm">10,000 Pcs</td>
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
            <p class="text-xs text-slate-500 dark:text-slate-400">Lot tracking, GSM, width, shrinkage & 4-Point QC Scoring</p>
          </div>
          <button onclick="openInwardModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-sm flex items-center gap-1.5 self-start whitespace-nowrap transition-all">
            + Inward Fabric Roll GRN
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-mono font-bold text-[11px] tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3">Roll ID</th>
                <th class="p-3">Fabric Quality</th>
                <th class="p-3">Lot / Shade</th>
                <th class="p-3">Colour</th>
                <th class="p-3">GSM & Width</th>
                <th class="p-3">Weight</th>
                <th class="p-3">Length</th>
                <th class="p-3">Shrinkage</th>
                <th class="p-3">4-Point QC</th>
                <th class="p-3">Location</th>
                <th class="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium font-mono">
              ${rolls.map(r => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td class="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <button onclick="showRollQr('${r.id}')" class="text-brand-600 dark:text-brand-400 hover:text-brand-500"><i class="ti ti-qrcode text-sm"></i></button>
                    <span>${r.id}</span>
                    ${r.allocated ? '<span class="text-[9px] px-1.5 py-0.2 rounded bg-brand-500/10 text-brand-600 dark:text-brand-300 font-sans border border-brand-500/20">Issued</span>' : ''}
                  </td>
                  <td class="p-3 font-sans font-medium text-slate-700 dark:text-slate-300">${r.fabric}</td>
                  <td class="p-3 font-bold text-slate-900 dark:text-white">${r.lot}</td>
                  <td class="p-3 font-sans text-slate-700 dark:text-slate-300">${r.color}</td>
                  <td class="p-3 text-slate-900 dark:text-white">${r.gsm} GSM • ${r.width}"</td>
                  <td class="p-3 font-bold text-slate-900 dark:text-white">${r.weightKg} kg</td>
                  <td class="p-3 text-slate-900 dark:text-white">${r.lengthM} m</td>
                  <td class="p-3 text-slate-600 dark:text-slate-400">${r.shrinkage}</td>
                  <td class="p-3 font-sans">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${r.qcStatus === 'Passed' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'} whitespace-nowrap">
                      ${r.qcStatus} (${r.qcPoints} pts)
                    </span>
                  </td>
                  <td class="p-3 font-sans text-slate-700 dark:text-slate-300">${r.location}</td>
                  <td class="p-3 text-center">
                    <button onclick="showRollQr('${r.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-[11px] font-sans transition-all">View Tag</button>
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
          <button onclick="executeCut()" class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md shadow-brand-600/20 transition-all">
            ✂️ Execute Cut & Generate 8 Bundle Tickets (+400 Pcs)
          </button>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 class="text-base font-bold text-slate-900 dark:text-white mb-1">Cutting Room Telemetry</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Progress toward SO-2026-1042 target (10,000 pcs)</p>
          <div class="text-3xl font-extrabold font-mono text-brand-600 dark:text-brand-400 mb-2">${t.cutPcs.toLocaleString()} / 10,000 Pcs</div>
          <div class="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-4">
            <div class="h-full bg-brand-600" style="width:${Math.round((t.cutPcs/10000)*100)}%;"></div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center font-mono">
              <span class="text-slate-500 dark:text-slate-400 block font-sans">Fabric Issued</span><b class="text-slate-900 dark:text-white font-bold">1,620 kg</b>
            </div>
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-center font-mono">
              <span class="text-slate-500 dark:text-slate-400 block font-sans">Recorded Wastage</span><b class="text-amber-600 dark:text-amber-400 font-bold">${t.wastageKg} kg (2.6%)</b>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Module 13: Bundles
  function getBundlesModule() {
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Active QR Bundle Tickets</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">50 pcs/bundle linked to fabric roll and lay lot</p>
          </div>
          <button onclick="showToast('Thermal Printer', 'Printing 200 QR bundle tickets to Zebra ZT411...', 'success')" class="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
            Print Bundle Sheets
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          ${[1,2,3,4,5,6,7,8].map(i => `
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <div class="flex justify-between items-center mb-2">
                <span class="font-mono font-bold text-brand-600 dark:text-brand-400">BDL-TS-00${i}</span>
                <span class="px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 font-bold font-mono text-[10px]">Size ${i%2===0 ? 'L' : 'M'}</span>
              </div>
              <div class="py-2 my-2 border-y border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono">
                <span class="text-slate-600 dark:text-slate-400">Qty: <b class="text-slate-900 dark:text-white font-bold">50 Pcs</b></span>
                <span class="text-slate-600 dark:text-slate-400">Lot: <b class="text-slate-900 dark:text-white font-bold">LOT-A1</b></span>
              </div>
              <div class="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Lay 01</span>
                <span class="text-emerald-600 dark:text-emerald-400 font-bold">✓ Ready for Sewing</span>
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
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Click an Andon status button to test real-time shop-floor alert signaling</p>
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
    const jw = store.jobWorkDC()[0];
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
    return `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-xs">
          <h4 class="font-bold text-slate-900 dark:text-white mb-2 text-sm">1. Fabric 4-Point Check</h4>
          <div class="space-y-1.5 text-slate-700 dark:text-slate-300">
            <div>Threshold: <b class="text-slate-900 dark:text-white font-mono">&lt; 28 pts / 100 sq.yd</b></div>
            <div>Lot Pass Rate: <b class="text-emerald-600 dark:text-emerald-400 font-mono font-bold">97.5% (39/40 rolls)</b></div>
            <div>Quarantined: <b class="text-rose-600 dark:text-rose-400 font-mono font-bold">1 roll (Slub defect)</b></div>
          </div>
          <div class="mt-4 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-center whitespace-nowrap">✓ Stage Passed</div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-xs">
          <h4 class="font-bold text-slate-900 dark:text-white mb-2 text-sm">2. In-Line Sewing Audit</h4>
          <div class="space-y-1.5 text-slate-700 dark:text-slate-300">
            <div>Audit: <b class="text-slate-900 dark:text-white font-mono">7 Garments / Hour / Line</b></div>
            <div>DHU: <b class="text-emerald-600 dark:text-emerald-400 font-mono font-bold">1.8%</b></div>
            <div>Needle skip rework: <b class="text-slate-900 dark:text-white">Corrected</b></div>
          </div>
          <div class="mt-4 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-center whitespace-nowrap">✓ Stage Passed</div>
        </div>

        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-xs">
          <h4 class="font-bold text-slate-900 dark:text-white mb-2 text-sm">3. Final AQL 1.5 Inspection</h4>
          <div class="space-y-1.5 text-slate-700 dark:text-slate-300">
            <div>Standard: <b class="text-slate-900 dark:text-white font-mono">ISO 2859-1 Level II</b></div>
            <div>Sample Size: <b class="text-slate-900 dark:text-white font-mono">315 Pcs Inspected</b></div>
            <div>Defects: <b class="text-emerald-600 dark:text-emerald-400 font-mono font-bold">0 Crit / 2 Maj / 4 Min</b></div>
          </div>
          <div class="mt-4 p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center whitespace-nowrap shadow-md shadow-emerald-600/20 transition-all cursor-pointer" onclick="showToast('AQL Certificate', 'ISO 2859-1 Certificate downloaded for SO-2026-1042', 'success')">AQL 1.5 Certificate Issued</div>
        </div>
      </div>
    `;
  }

  // Module 18: Packing
  function getPackingModule() {
    const cartons = store.packedCartonsList();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Carton Packing & GS1 Barcodes</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">50 pcs/carton (Total 200 Cartons)</p>
          </div>
          <button onclick="packNextCarton()" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md shadow-brand-600/20 transition-all">
            + Pack & Seal Next Carton
          </button>
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table class="w-full text-left text-xs font-mono whitespace-nowrap">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase font-bold text-[11px] font-sans tracking-wider border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th class="p-3.5">Carton #</th>
                <th class="p-3.5">GS1 Barcode</th>
                <th class="p-3.5">Size & Colour</th>
                <th class="p-3.5">Qty</th>
                <th class="p-3.5">Gross Wt</th>
                <th class="p-3.5">Bin</th>
                <th class="p-3.5 text-center">Status</th>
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
    const o = store.salesOrder();
    return `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">Commercial GST Invoice & E-Way Bill</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Invoice: <b class="text-slate-700 dark:text-slate-300 font-mono">INV-2026-904</b> | GSTIN: 33AAAAA0000A1Z5</p>
          </div>
          <button onclick="showToast('Commercial Invoicing', 'Generating GST Invoice INV-2026-904 PDF and E-Way Bill receipt...', 'success')" class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-500 shadow-md shadow-brand-600/20 transition-all">
            Print Invoice & E-Way Bill
          </button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 text-xs font-medium">
          <div><span class="text-slate-500 dark:text-slate-400 block">Buyer Consignee</span><b class="text-slate-900 dark:text-white text-sm">${o.buyer}</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">E-Way Bill #</span><b class="font-mono text-brand-600 dark:text-brand-400 text-sm">4410-2948-1023</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Vehicle #</span><b class="font-mono text-slate-900 dark:text-white text-sm">KA-01-E-9942</b></div>
          <div><span class="text-slate-500 dark:text-slate-400 block">Total Invoice</span><b class="font-mono text-emerald-600 dark:text-emerald-400 font-extrabold text-base">₹34,12,500 (Incl 5% GST)</b></div>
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

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.remove("translate-y-4", "opacity-0");
      toast.classList.add("translate-y-0", "opacity-100");
    });

    // Auto dismiss after 4 seconds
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

  window.executeCut = function () {
    batch(() => {
      store.plantTelemetry.update(t => ({
        ...t,
        cutPcs: Math.min(10000, t.cutPcs + 400),
        wastageKg: +(t.wastageKg + 3.2).toFixed(1)
      }));
    });
    window.showToast("Cutting Executed", "+400 garments cut on Table 01. 8 Bundle QR tickets generated!", "success");
  };

  window.setAndon = function (lineId, status) {
    store.sewingLines.update(lines => lines.map(l => l.id === lineId ? { ...l, andon: status } : l));
    window.showToast("Andon Status Changed", `Line ${lineId} status updated to ${status.toUpperCase()}`, status === 'green' ? 'success' : status === 'yellow' ? 'warning' : 'error');
  };

  window.packNextCarton = function () {
    const list = store.packedCartonsList();
    const nextNum = list.length + 1;
    const newCtn = {
      cartonNo: `CTN-SO1042-0${nextNum < 10 ? '0' + nextNum : nextNum}`,
      size: nextNum % 3 === 0 ? "M" : nextNum % 3 === 1 ? "L" : "XL",
      color: nextNum % 2 === 0 ? "Black" : "White",
      qty: 50,
      grossWeightKg: 12.9,
      dimensions: "60 × 40 × 30 cm",
      status: "Packed & Sealed",
      barcode: `8901234001${nextNum < 10 ? '0' + nextNum : nextNum}`,
      bin: `FG-W1-A0${(nextNum % 4) + 1}`
    };

    batch(() => {
      store.packedCartonsList.update(l => [newCtn, ...l]);
      store.plantTelemetry.update(t => ({ ...t, packedCartons: t.packedCartons + 1 }));
    });
    window.showToast("Carton Packed & Sealed", `Carton ${newCtn.cartonNo} sealed with GS1 Barcode ${newCtn.barcode}`, "success");
  };

  window.showRollQr = function (rollId) {
    const roll = store.fabricRolls().find(r => r.id === rollId);
    if (!roll) return;
    window.showToast(`Roll Tag: ${roll.id}`, `${roll.fabric} • Lot ${roll.lot} • ${roll.weightKg} kg / ${roll.lengthM}m • QC: ${roll.qcStatus} (${roll.location})`, "info");
  };

  window.openInwardModal = function () {
    const nextId = `ROLL-${4020 + store.fabricRolls().length}`;
    const newRoll = {
      id: nextId,
      fabric: "100% Cotton Single Jersey",
      color: "Black",
      lot: "LOT-A3",
      gsm: 180,
      width: 72,
      weightKg: 25.0,
      lengthM: 83.0,
      shrinkage: "-2.0% × -1.8%",
      qcPoints: 12,
      qcStatus: "Passed",
      location: `Bay A-0${(store.fabricRolls().length % 8) + 1}`,
      allocated: false
    };

    store.fabricRolls.update(list => [newRoll, ...list]);
    window.showToast("Fabric Inward GRN Success", `Roll ${nextId} barcoded and stocked in ${newRoll.location}`, "success");
  };

  // ════════════════════════════════════════════════════════
  // 5. REACTIVE EFFECT SUBSCRIPTION & THEME INIT
  // ════════════════════════════════════════════════════════
  applyTheme(store.themeMode(), false);

  effect(() => {
    renderApp();
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(store.themeMode(), false);
    renderApp();
  });

})(window);
