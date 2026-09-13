/**
 * Poomex Apparel ERP — Application Controller & Hydration System
 * Powered by Velora Primitives and Modular .vel Single File Components
 */

(function (window) {
  'use strict';

  const { effect, batch } = window.Velora || {
    effect: (fn) => fn(),
    batch: (fn) => fn()
  };

  const store = window.ERPStore;

  // ════════════════════════════════════════════════════════
  // 1. MODULE REGISTRY (20 MODULES IN 4 CATEGORIES)
  // ════════════════════════════════════════════════════════
  const MODULE_CATEGORIES = [
    {
      category: "Core MIS & Orders",
      modules: [
        { id: "dashboard", label: "Executive Dashboard", icon: "ti-layout-dashboard", color: "brand", title: "Executive MIS & Production Dashboard", subtitle: "Real-time plant throughput, OEE, active orders & telemetry" },
        { id: "orders", label: "Sales / Buyer Orders", icon: "ti-shopping-cart", color: "sky", title: "Sales / Buyer Order (SO-2026-1042)", subtitle: "Apex Retail India • 10,000 Pcs Crew-Neck T-Shirts @ ₹325/pc" },
        { id: "styles", label: "Product / Style Master", icon: "ti-shirt", color: "indigo", title: "Product / Style Master", subtitle: "Apparel styles catalogue, yarn count, fabric composition & SAM" },
        { id: "matrix", label: "Size & Colour Matrix", icon: "ti-grid-dots", color: "purple", title: "Size & Colour Matrix Breakdown", subtitle: "CAD ratio 1:2:2:2:1 (S, M, L, XL, XXL) across colourways" },
        { id: "bom", label: "BOM — Bill of Materials", icon: "ti-file-spreadsheet", color: "pink", title: "BOM — Bill of Materials", subtitle: "Consumption sheet per unit for single jersey, neck rib, threads & labels" },
        { id: "costing", label: "Pre-Costing & Margins", icon: "ti-calculator", color: "emerald", title: "Pre-Costing & Profitability Sheet", subtitle: "FOB Cost breakdown per garment & 13.23% net margin analysis" },
        { id: "mrp", label: "MRP — Material Planning", icon: "ti-cpu", color: "amber", title: "MRP — Material Requirement Planning", subtitle: "Calculated raw materials demand vs on-hand stock and shortage detection" }
      ]
    },
    {
      category: "Materials & Mill",
      modules: [
        { id: "fabric", label: "Fabric Roll Inventory (40)", icon: "ti-layers-intersect", color: "teal", title: "Roll-wise Fabric Master & Stock Ledger", subtitle: "40 Barcoded fabric rolls with lot/shade, GSM, shrinkage % & 4-Point QC" },
        { id: "trims", label: "Accessories & Trims", icon: "ti-paperclip", color: "cyan", title: "Trims & Accessories Inventory", subtitle: "Sewing threads, satin wash labels, brand tags, polybags & master cartons" },
        { id: "purchase", label: "Mill Purchase & GRN", icon: "ti-truck-delivery", color: "blue", title: "Purchase Orders & Mill Inward (GRN)", subtitle: "PO-2026-881 to Loyal Textile Mills with electronic weight validation" }
      ]
    },
    {
      category: "Plant & Production",
      modules: [
        { id: "planning", label: "Production Planning", icon: "ti-calendar-stats", color: "orange", title: "Production Planning & Scheduling", subtitle: "Machine allocation, shift scheduling & line assignment for SO-1042" },
        { id: "cutting", label: "Cutting & CAD Lay", icon: "ti-scissors", color: "amber", title: "Cutting Department & CAD Lay Planning", subtitle: "Marker MK-TS-01 (86.4% Eff), Table 01 Spreader & Plies simulation" },
        { id: "bundles", label: "Bundle QR Tracking", icon: "ti-qrcode", color: "lime", title: "Bundle Management & QR Tracking", subtitle: "50 pcs/bundle tickets with scannable QR codes for sewing floor feeding" },
        { id: "sewing", label: "Sewing Lines & Andon", icon: "ti-needle-thread", color: "emerald", title: "Stitching / Sewing Floor Live Monitor", subtitle: "4 active assembly lines, hourly throughput, operator efficiency & Andon alerts" },
        { id: "jobwork", label: "Job Work / Subcontract", icon: "ti-building-factory", color: "violet", title: "Job Work & External Subcontracting", subtitle: "Screen printing DC-804 to Sri Balaji Prints (Sent/Received verification)" }
      ]
    },
    {
      category: "Quality & Fulfillment",
      modules: [
        { id: "finishing", label: "Finishing & Pressing", icon: "ti-ironing-3", color: "fuchsia", title: "Finishing, Steam Ironing & Tagging", subtitle: "Thread suction trimming, steam pressing, hangtag attachment & folding" },
        { id: "qc", label: "Quality Control (AQL 1.5)", icon: "ti-shield-check", color: "teal", title: "Multi-Stage Quality Control & AQL 1.5", subtitle: "4-Point Fabric inspection, In-line roving audit & Final AQL 1.5 inspection" },
        { id: "packing", label: "Carton Packing & Labels", icon: "ti-box-seam", color: "amber", title: "Packing Management & Barcodes", subtitle: "50 garments/carton with GS1-128 compliant shipping marks" },
        { id: "warehouse", label: "Finished Goods Warehouse", icon: "ti-building-warehouse", color: "sky", title: "Finished Goods (FG) Warehouse Stock", subtitle: "Pallet rack occupancy in Bay FG-W1 (Racks A01 to C04)" },
        { id: "dispatch", label: "Dispatch & E-Way Bill", icon: "ti-truck", color: "indigo", title: "Dispatch, Invoicing & E-Way Bill", subtitle: "Commercial GST Invoice INV-2026-904 & E-Way Bill 4410-2948-1023" }
      ]
    }
  ];

  const MODULE_MAP = {};
  MODULE_CATEGORIES.forEach(cat => cat.modules.forEach(m => { MODULE_MAP[m.id] = m; }));

  // ════════════════════════════════════════════════════════
  // 2. SIDEBAR & PERSONA HYDRATION
  // ════════════════════════════════════════════════════════
  function renderSidebar() {
    const container = document.getElementById("sidebar-nav-container");
    if (!container) return;

    const currentMod = store.currentModule();
    let html = '';

    MODULE_CATEGORIES.forEach(cat => {
      html += `
        <div>
          <div class="px-3 pb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            ${cat.category}
          </div>
          <div class="space-y-1">
            ${cat.modules.map(m => {
              const isActive = m.id === currentMod;
              const activeClass = isActive
                ? "bg-brand-500/10 dark:bg-brand-600/20 text-brand-600 dark:text-brand-300 border border-brand-500/30 dark:border-brand-500/40 font-semibold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 font-medium";
              return `
                <button onclick="navigateTo('${m.id}')" data-module="${m.id}"
                  class="sidebar-link w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all whitespace-nowrap text-left ${activeClass}">
                  <i class="ti ${m.icon} text-base text-${m.color}-500 dark:text-${m.color}-400"></i>
                  <span>${m.label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  function renderPersonaPicker() {
    const container = document.getElementById("persona-picker-container");
    if (!container) return;
    container.innerHTML = store.PERSONAS.map(p => `
      <button onclick="handlePersonaLogin('${p.id}'); closeProfileDropdown();"
        class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white flex items-center justify-between">
        <span>${p.name}</span>
        <span class="text-[10px] text-brand-600 dark:text-brand-400 font-mono">${p.badge}</span>
      </button>
    `).join('');
  }

  // ════════════════════════════════════════════════════════
  // 3. MAIN REACTIVE RENDER CONTROLLER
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

    // Profile Hydration
    const user = store.currentUser();
    const userNameEl = document.getElementById("header-user-name");
    const userAvatarEl = document.getElementById("header-user-avatar");
    if (userNameEl) userNameEl.textContent = user.name.split(' ')[0] + ' ' + (user.name.split(' ')[1] ? user.name.split(' ')[1][0] + '.' : '');
    if (userAvatarEl) userAvatarEl.textContent = user.avatar;

    const dropNameEl = document.getElementById("dropdown-user-name");
    const dropRoleEl = document.getElementById("dropdown-user-role");
    const dropAvatarEl = document.getElementById("dropdown-user-avatar");
    if (dropNameEl) dropNameEl.textContent = user.name;
    if (dropRoleEl) dropRoleEl.textContent = user.role;
    if (dropAvatarEl) dropAvatarEl.textContent = user.avatar;

    // Header Telemetry & Order Status Hydration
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

    // Hydrate Sidebar & Notifications
    renderSidebar();
    renderPersonaPicker();
    renderDynamicNotifications();

    // Module Router
    const mod = store.currentModule();
    const meta = MODULE_MAP[mod] || MODULE_MAP.dashboard;
    if (pageTitle) pageTitle.textContent = meta.title;
    if (pageSubtitle) pageSubtitle.textContent = meta.subtitle;

    // Mount Modular .vel Single File Component
    if (container && window.Velora && typeof window.Velora.mountVel === 'function') {
      window.Velora.mountVel(`/modules/${mod}.vel`, container);
    }
  }

  // ════════════════════════════════════════════════════════
  // 4. TELEMETRY NOTIFICATIONS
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
      events.push({ title: "Fabric Batch Inwarded", desc: `${rolls.length} Fabric Rolls in Mill Ledger with 4-Point QC.`, meta: "Live • Warehouse Rack Bay", icon: "ti-layers-intersect", color: "emerald" });
    }
    if (lines.length > 0) {
      const bestLine = [...lines].sort((a, b) => (b.efficiency || 0) - (a.efficiency || 0))[0];
      events.push({ title: `Sewing Line ${bestLine.line || '01'} Active`, desc: `Line ${bestLine.line} running at ${bestLine.efficiency || 85}% efficiency (${bestLine.outputPcs || 140} pcs/hr).`, meta: "Floor Supervisor", icon: "ti-needle-thread", color: "indigo" });
    }
    if (jobs.length > 0) {
      const latestJob = jobs[jobs.length - 1];
      events.push({ title: `Subcontract DC: ${latestJob.dcNo || 'DC-804'}`, desc: `${latestJob.vendor || 'Job Worker'} (${latestJob.process || 'Processing'}).`, meta: "Subcontract Gate", icon: "ti-truck", color: "amber" });
    }
    if (qcs.length > 0) {
      const latestQc = qcs[qcs.length - 1];
      events.push({ title: `QC Stage: ${latestQc.stage || 'Final AQL'}`, desc: `${latestQc.samplePcs || 315} pcs sampled. Status: ${latestQc.result || 'Pass'}.`, meta: "QA Lead", icon: "ti-shield-check", color: "teal" });
    }
    if (cartons.length > 0) {
      events.push({ title: `FG Packing: ${cartons.length} Cartons Ready`, desc: `Carton barcodes generated for SO-2026-1042.`, meta: "Packing Store", icon: "ti-box-seam", color: "sky" });
    }

    if (badge) badge.textContent = `${events.length} Live Events`;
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
  // 5. LOGIN SCREEN
  // ════════════════════════════════════════════════════════
  function renderLoginScreen() {
    const authContainer = document.getElementById("auth-container");
    if (!authContainer) return;
    authContainer.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
        <div class="max-w-md w-full relative z-10">
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white font-extrabold text-2xl shadow-xl shadow-brand-500/25 mb-4">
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
                <button onclick="handlePersonaLogin('${p.id}')" class="w-full text-left p-3.5 rounded-2xl bg-slate-800/60 hover:bg-brand-950/60 border border-slate-700/60 hover:border-brand-500/50 transition-all flex items-center justify-between group">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-brand-600 text-white font-bold text-sm flex items-center justify-center transition-colors">
                      ${p.avatar}
                    </div>
                    <div>
                      <div class="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">${p.name}</div>
                      <div class="text-xs text-slate-400">${p.role}</div>
                    </div>
                  </div>
                  <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-700/80 text-slate-300 group-hover:bg-brand-500/20 group-hover:text-brand-300 transition-colors">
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
  // 6. GLOBAL ACTIONS & CRUD MODALS
  // ════════════════════════════════════════════════════════
  window.navigateTo = function (mod) {
    store.currentModule.set(mod);
    const sidebar = document.getElementById("sidebar-menu");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (window.innerWidth < 1024) {
      if (sidebar) sidebar.classList.add("hidden");
      if (backdrop) backdrop.classList.add("hidden");
    }
  };

  window.handlePersonaLogin = function (personaId) {
    store.loginAsPersona(personaId);
    showToast("Session Authenticated", `Logged in as ${store.currentUser().name} (${store.currentUser().role})`, "success");
  };

  window.handleLogout = function () {
    store.logout();
    showToast("Session Ended", "Logged out from Poomex ERP", "info");
  };

  window.switchCurrency = function (curr) {
    store.currency.set(curr);
    showToast("Currency Switched", `Active display currency: ${curr}`, "info");
  };

  window.cycleTheme = function () {
    const current = store.themeMode();
    const next = current === 'dark' ? 'light' : (current === 'light' ? 'grey' : 'dark');
    store.themeMode.set(next);
    if (typeof localStorage !== 'undefined') localStorage.setItem('poomex_theme', next);
    applyTheme(next);
  };

  function applyTheme(mode, showFeedback = true) {
    const html = document.documentElement;
    const icon = document.getElementById("theme-icon");
    html.classList.remove('dark', 'theme-grey');

    if (mode === 'dark') {
      html.classList.add('dark');
      if (icon) { icon.className = "ti ti-moon text-base text-indigo-400"; }
    } else if (mode === 'grey') {
      html.classList.add('theme-grey');
      if (icon) { icon.className = "ti ti-adjustments-alt text-base text-slate-300"; }
    } else {
      if (icon) { icon.className = "ti ti-sun text-base text-amber-500"; }
    }

    if (showFeedback) {
      showToast("Theme Mode", `Switched to ${mode.toUpperCase()} theme`, "info");
    }
  }

  window.showToast = function (title, message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const colors = {
      success: { bg: "bg-emerald-500/10 dark:bg-emerald-950/80 border-emerald-500/30 text-emerald-600 dark:text-emerald-400", icon: "ti-circle-check" },
      error: { bg: "bg-rose-500/10 dark:bg-rose-950/80 border-rose-500/30 text-rose-600 dark:text-rose-400", icon: "ti-alert-circle" },
      warning: { bg: "bg-amber-500/10 dark:bg-amber-950/80 border-amber-500/30 text-amber-600 dark:text-amber-400", icon: "ti-alert-triangle" },
      info: { bg: "bg-indigo-500/10 dark:bg-indigo-950/80 border-indigo-500/30 text-indigo-600 dark:text-indigo-400", icon: "ti-info-circle" }
    };
    const c = colors[type] || colors.info;

    const toast = document.createElement("div");
    toast.className = `p-3.5 rounded-2xl border backdrop-blur-xl shadow-xl flex items-start gap-3 transition-all duration-300 transform translate-y-2 opacity-0 pointer-events-auto bg-white/95 dark:bg-slate-900/95 ${c.bg}`;
    toast.innerHTML = `
      <i class="ti ${c.icon} text-lg mt-0.5 flex-shrink-0"></i>
      <div class="flex-1">
        <div class="font-bold text-xs text-slate-900 dark:text-white leading-tight">${title}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${message}</div>
      </div>
      <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm">
        <i class="ti ti-x"></i>
      </button>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => { toast.classList.remove("translate-y-2", "opacity-0"); });
    setTimeout(() => {
      toast.classList.add("translate-y-2", "opacity-0");
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  window.openModal = function (htmlContent) {
    const container = document.getElementById("erp-modal-container");
    if (!container) return;
    container.innerHTML = htmlContent;
    container.classList.remove("hidden");
  };

  window.closeModal = function () {
    const container = document.getElementById("erp-modal-container");
    if (!container) return;
    container.classList.add("hidden");
    container.innerHTML = "";
  };

  // ════════════════════════════════════════════════════════
  // 7. MODAL FORMS (FABRIC INWARD, STYLE CREATE/EDIT, TRIMS, CARTONS, QC, DISPATCH)
  // ════════════════════════════════════════════════════════
  window.openInwardModal = function () {
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-layers-intersect"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Inward Fabric Roll</h3><p class="text-xs text-slate-500 dark:text-slate-400">Electronic GRN & 4-Point QC Roll Tagging</p></div>
        </div>
        <form onsubmit="submitInwardRoll(event)" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lot / Shade *</label><input type="text" name="lot" required value="LOT-A4" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Color Shade *</label><select name="color" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"><option value="Jet Black">Jet Black</option><option value="Optic White">Optic White</option><option value="Navy Blue">Navy Blue</option><option value="Heather Grey">Heather Grey</option></select></div>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM</label><input type="number" name="gsm" value="180" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Width (in)</label><input type="number" name="width" value="62" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Net (kg) *</label><input type="number" step="0.1" name="netKg" required value="34.2" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          </div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Warehouse Bin / Rack</label><input type="text" name="location" value="Rack B-08" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-600/20">Save & Inward</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitInwardRoll = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.inwardFabricRoll({
        lot: form.lot.value.trim(),
        color: form.color.value,
        gsm: Number(form.gsm.value) || 180,
        width: Number(form.width.value) || 62,
        netKg: Number(form.netKg.value) || 30.0,
        location: form.location.value.trim() || 'Rack A-01'
      });
      closeModal();
      showToast("Fabric Inwarded", "Fabric roll saved to SQLite database", "success");
    } catch (err) {
      showToast("Inward Error", err.message, "error");
    }
  };

  window.openNewStyleModal = function () {
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-shirt"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Create New Style Master</h3><p class="text-xs text-slate-500 dark:text-slate-400">Garment SKU, SAM & Lead Time (SQLite)</p></div>
        </div>
        <form onsubmit="submitNewStyle(event)" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Code *</label><input type="text" name="code" required value="TS-102" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono uppercase"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Category</label><input type="text" name="category" value="Knitted Polo" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2"></div>
          </div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Name *</label><input type="text" name="name" required value="Men Pique Polo Shirt with Rib Collar" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2"></div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Composition</label><input type="text" name="fabric" value="100% Combed Cotton Honeycomb Pique" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2"></div>
          <div class="grid grid-cols-3 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM</label><input type="number" name="gsm" value="220" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">SAM (min)</label><input type="number" step="0.1" name="sam" value="18.5" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Lead Time</label><input type="text" name="leadTime" value="25 Days" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          </div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-md shadow-brand-600/20">Save Style Master</button>
          </div>
        </form>
      </div>
    `);
  };

  window.submitNewStyle = async function (e) {
    e.preventDefault();
    const form = e.target;
    try {
      await store.addStyle({
        code: form.code.value.trim().toUpperCase(),
        name: form.name.value.trim(),
        category: form.category.value.trim(),
        fabric: form.fabric.value.trim(),
        gsm: Number(form.gsm.value) || 180,
        sam: Number(form.sam.value) || 14.5,
        leadTime: form.leadTime.value.trim() || '21 Days'
      });
      closeModal();
      showToast("Style Master Created", `Style ${form.code.value} saved to database`, "success");
    } catch (err) {
      showToast("Create Error", err.message, "error");
    }
  };

  window.openEditStyleModal = function (code) {
    const s = store.styleMaster().find(x => x.code === code);
    if (!s) return;
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-edit"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Style: ${s.code}</h3><p class="text-xs text-slate-500 dark:text-slate-400">Update style specifications</p></div>
        </div>
        <form onsubmit="submitEditStyle(event, '${s.code}')" class="space-y-3.5 text-xs">
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Style Name *</label><input type="text" name="name" required value="${s.name}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2"></div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Fabric Composition</label><input type="text" name="fabric" value="${s.fabric}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2"></div>
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">GSM</label><input type="number" name="gsm" value="${s.gsm}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">SAM (min)</label><input type="number" step="0.1" name="sam" value="${s.sam}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          </div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/20">Update Style</button>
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
        fabric: form.fabric.value.trim(),
        gsm: Number(form.gsm.value) || 180,
        sam: Number(form.sam.value) || 14.5
      });
      closeModal();
      showToast("Style Updated", `Style ${code} updated in database`, "success");
    } catch (err) {
      showToast("Update Error", err.message, "error");
    }
  };

  window.deleteStyleItem = async function (code) {
    if (!confirm(`Are you sure you want to delete Style ${code}?`)) return;
    try {
      await store.deleteStyle(code);
      showToast("Style Deleted", `Style ${code} removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  window.openEditRollModal = function (rollId) {
    const r = store.fabricRolls().find(x => x.id === rollId || x.rollNo === rollId);
    if (!r) return;
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-edit"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Roll: ${r.rollNo}</h3><p class="text-xs text-slate-500 dark:text-slate-400">${r.color} (${r.lot})</p></div>
        </div>
        <form onsubmit="submitEditRoll(event, ${r.id || `'${r.rollNo}'`})" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Net Weight (kg) *</label><input type="number" step="0.1" name="netKg" required value="${r.netKg}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Warehouse Bin *</label><input type="text" name="location" required value="${r.location || 'Rack A-01'}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          </div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">4-Point QC Points (per 100 sq yd)</label><input type="number" name="qcPoints" value="${r.qcPoints || 12}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-600/20">Update Roll</button>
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
        netKg: Number(form.netKg.value),
        location: form.location.value.trim(),
        qcPoints: Number(form.qcPoints.value)
      });
      closeModal();
      showToast("Fabric Roll Updated", `Roll ${id} updated in database`, "success");
    } catch (err) {
      showToast("Update Error", err.message, "error");
    }
  };

  window.deleteRollItem = async function (id) {
    if (!confirm(`Are you sure you want to delete Fabric Roll #${id}?`)) return;
    try {
      await store.deleteFabricRoll(id);
      showToast("Roll Deleted", `Fabric roll removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  window.openEditTrimModal = function (code) {
    const t = store.trimsInventory().find(x => x.code === code);
    if (!t) return;
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-edit"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Trim: ${t.code}</h3><p class="text-xs text-slate-500 dark:text-slate-400">${t.item}</p></div>
        </div>
        <form onsubmit="submitEditTrim(event, '${t.code}')" class="space-y-3.5 text-xs">
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">In-Stock Quantity *</label><input type="number" name="stockQty" required value="${parseInt(String(t.inStock).replace(/,/g,'')) || 0}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md shadow-amber-600/20">Update Trim</button>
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
        stockQty: Number(form.stockQty.value)
      });
      closeModal();
      showToast("Trim Updated", `Trim item ${code} updated`, "success");
    } catch (err) {
      showToast("Update Error", err.message, "error");
    }
  };

  window.deleteTrimItem = async function (code) {
    if (!confirm(`Are you sure you want to delete Trim ${code}?`)) return;
    try {
      await store.deleteTrim(code);
      showToast("Trim Deleted", `Trim item ${code} removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  window.openEditCartonModal = function (cartonNo) {
    const c = store.packedCartonsList().find(x => x.cartonNo === cartonNo);
    if (!c) return;
    openModal(`
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button onclick="closeModal()" class="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white"><i class="ti ti-x text-lg"></i></button>
        <div class="flex items-center gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg"><i class="ti ti-box"></i></div>
          <div><h3 class="text-base font-bold text-slate-900 dark:text-white">Edit Carton: ${c.cartonNo}</h3><p class="text-xs text-slate-500 dark:text-slate-400">Update quantity or warehouse bin</p></div>
        </div>
        <form onsubmit="submitEditCarton(event, '${c.cartonNo}')" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Pieces Qty *</label><input type="number" name="qty" required value="${c.qty}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
            <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Gross Wt (kg) *</label><input type="number" step="0.1" name="grossWeightKg" required value="${c.grossWeightKg}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          </div>
          <div><label class="block text-slate-600 dark:text-slate-300 font-bold mb-1">Warehouse Bin *</label><input type="text" name="bin" required value="${c.bin}" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 font-mono"></div>
          <div class="pt-4 flex gap-3">
            <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" class="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md shadow-indigo-600/20">Update Carton</button>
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
      showToast("Carton Updated", `Carton ${cartonNo} updated in database`, "success");
    } catch (err) {
      showToast("Update Error", err.message, "error");
    }
  };

  window.deleteCartonItem = async function (cartonNo) {
    if (!confirm(`Are you sure you want to delete Carton ${cartonNo}?`)) return;
    try {
      await store.deleteCarton(cartonNo);
      showToast("Carton Deleted", `Carton ${cartonNo} removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  window.deleteQCItem = async function (id) {
    if (!confirm(`Are you sure you want to delete this QC record?`)) return;
    try {
      await store.deleteQCInspection(id);
      showToast("QC Record Deleted", `QC record removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  window.deleteInvoiceItem = async function (invoiceNo) {
    if (!confirm(`Are you sure you want to delete Invoice ${invoiceNo}?`)) return;
    try {
      await store.deleteInvoice(invoiceNo);
      showToast("Invoice Deleted", `Invoice ${invoiceNo} removed`, "info");
    } catch (err) {
      showToast("Delete Error", err.message, "error");
    }
  };

  // ════════════════════════════════════════════════════════
  // 8. REACTIVE EFFECT & LIFECYCLE INIT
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

  window.renderApp = renderApp;

})(window);
