/**
 * Velora Client-Side Single File Component (.vel) Loader & Compiler
 * Optimized for High-Performance, Flicker-Free, Silent Smooth Transitions
 * Poomex Garment Manufacturing ERP
 */

(function (window) {
  'use strict';

  window.Velora = window.Velora || {};
  const Velora = window.Velora;

  const componentCache = new Map();
  const compiledCache = new Map();
  let currentMountedUrl = null;

  /**
   * Parse a .vel Single File Component string into Template, Script, and Style parts
   */
  function parseVelSFC(sfcContent, componentId = 'vel-' + Math.random().toString(36).slice(2, 8)) {
    const templateMatch = sfcContent.match(/<template>([\s\S]*?)<\/template>/i);
    const scriptMatch = sfcContent.match(/<script(?:\s+lang=["'](?:js|javascript)["'])?>([\s\S]*?)<\/script>/i);
    const styleMatch = sfcContent.match(/<style(?:\s+scoped)?([\s\S]*?)<\/style>/i);

    const templateStr = templateMatch ? templateMatch[1].trim() : '';
    const scriptStr = scriptMatch ? scriptMatch[1].trim() : '';
    const styleStr = styleMatch ? styleMatch[0].replace(/<style(?:\s+scoped)?>|<\/style>/gi, '').trim() : '';

    return {
      id: componentId,
      template: templateStr,
      script: scriptStr,
      style: styleStr
    };
  }

  /**
   * Injects component CSS styles into document.head once
   */
  function injectComponentStyles(componentId, cssContent) {
    if (!cssContent || typeof document === 'undefined') return;
    const styleId = `vel-style-${componentId}`;
    if (document.getElementById(styleId)) return;

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.setAttribute('data-vel-component', componentId);
    styleEl.textContent = cssContent;
    document.head.appendChild(styleEl);
  }

  /**
   * Compiles and instantiates a .vel component
   */
  Velora.compileVelSFC = function (sfcContent, props = {}, name = 'AnonymousVelComponent') {
    const parsed = parseVelSFC(sfcContent, name.toLowerCase().replace(/[^a-z0-9_-]/g, '-'));

    // Inject CSS once
    if (parsed.style) {
      injectComponentStyles(parsed.id, parsed.style);
    }

    // Component Context
    const context = {
      props,
      store: window.ERPStore,
      Velora: window.Velora,
      signal: window.Velora?.signal || ((v) => { let _v = v; const s = () => _v; s.set = nv => { _v = nv; }; return s; }),
      computed: window.Velora?.computed || (fn => fn),
      effect: window.Velora?.effect || (fn => fn())
    };

    if (parsed.script) {
      try {
        const setupFn = new Function(
          'props',
          'store',
          'Velora',
          'signal',
          'computed',
          'effect',
          'context',
          `
          let exports = {};
          ${parsed.script}
          return typeof defaultExport !== 'undefined' ? defaultExport : (typeof setup === 'function' ? setup(props, context) : exports);
          `
        );
        const scriptExports = setupFn(
          props,
          window.ERPStore,
          window.Velora,
          context.signal,
          context.computed,
          context.effect,
          context
        ) || {};
        Object.assign(context, scriptExports);
      } catch (err) {
        console.error(`[Velora .vel Compiler] Error in <${name}> script:`, err);
      }
    }

    /**
     * Render the template by evaluating expressions with current reactive store signals
     */
    function renderHtml() {
      try {
        const store = window.ERPStore || {};
        const t = typeof store.plantTelemetry === 'function' ? store.plantTelemetry() : {};
        const telem = t;
        const o = typeof store.salesOrder === 'function' ? store.salesOrder() : {};
        const so = o;
        const styles = typeof store.styleMaster === 'function' ? store.styleMaster() : [];
        const s = styles;
        const rolls = typeof store.fabricRolls === 'function' ? store.fabricRolls() : [];
        const f = rolls;
        const trims = typeof store.trimsInventory === 'function' ? store.trimsInventory() : [];
        const tr = trims;
        const bundles = typeof store.bundleTickets === 'function' ? store.bundleTickets() : [];
        const b = bundles;
        const lines = typeof store.sewingLines === 'function' ? store.sewingLines() : [];
        const l = lines;
        const jobs = typeof store.jobWorkDC === 'function' ? store.jobWorkDC() : [];
        const j = jobs;
        const jw = (jobs && jobs[0]) || { dcNo: "DC-804", vendor: "Sri Balaji Prints", process: "Screen Printing (Chest Logo)", status: "In Transit", sentPcs: 600, receivedPcs: 600, reworkPcs: 4, vehicle: "TN-38-BZ-4419" };
        const qcs = typeof store.qcInspections === 'function' ? store.qcInspections() : [];
        const q = qcs;
        const inspections = qcs;
        const cartons = typeof store.packedCartonsList === 'function' ? store.packedCartonsList() : [];
        const c = cartons;
        const invoices = typeof store.dispatchInvoices === 'function' ? store.dispatchInvoices() : [];
        const inv = invoices;
        const mrp = typeof store.mrpRequirements === 'function' ? store.mrpRequirements() : [];
        const bom = typeof store.styleBOM === 'function' ? store.styleBOM() : [];
        const costing = typeof store.costingData === 'function' ? store.costingData() : {};
        const matrix = typeof store.sizeMatrix === 'function' ? store.sizeMatrix() : [];
        const m = matrix;

        const cutPct = Math.round(((t.cutPcs || 6400) / (t.targetPcs || 10000)) * 100);
        const sewnPct = Math.round(((t.sewnPcs || 5600) / (t.targetPcs || 10000)) * 100);
        const packPct = Math.round((((t.packedCartons || (cartons && cartons.length) || 8) * 50) / (t.targetPcs || 10000)) * 100);
        const formatMoney = store.formatMoney ? store.formatMoney.bind(store) : (v => `₹${v}`);

        // Dynamic template execution
        const templateFn = new Function(
          'store', 't', 'telem', 'o', 'so', 'styles', 's', 'rolls', 'f', 'trims', 'tr',
          'bundles', 'b', 'lines', 'l', 'jobs', 'j', 'jw', 'qcs', 'q', 'inspections',
          'cartons', 'c', 'invoices', 'inv', 'mrp', 'bom', 'costing', 'matrix', 'm',
          'cutPct', 'sewnPct', 'packPct', 'formatMoney', 'Velora', 'context',
          `try { return \`${parsed.template}\`; } catch(err) { console.error('[Velora SFC Error]', err); return '<div class=\"p-4 text-rose-500 font-mono\">Template Error: ' + err.message + '</div>'; }`
        );

        let html = templateFn(
          store, t, telem, o, so, styles, s, rolls, f, trims, tr,
          bundles, b, lines, l, jobs, j, jw, qcs, q, inspections,
          cartons, c, invoices, inv, mrp, bom, costing, matrix, m,
          cutPct, sewnPct, packPct, formatMoney, window.Velora, context
        );

        // Also interpolate {{ expr }} if any remain
        html = html.replace(/\{\{\s*([\s\S]*?)\s*\}\}/g, (_, expr) => {
          try {
            const evalFn = new Function('ctx', 'store', 'Velora', `
              with(ctx) {
                try {
                  const res = ${expr};
                  return (typeof res === 'function') ? res() : res;
                } catch(e) {
                  return '';
                }
              }
            `);
            const val = evalFn(context, window.ERPStore, window.Velora);
            return val !== undefined && val !== null ? val : '';
          } catch (e) {
            return '';
          }
        });

        return html;
      } catch (err) {
        console.error('[Velora SFC renderHtml Error]', err);
        return `<div class="p-4 text-rose-500 font-mono">Render Error: ${err.message}</div>`;
      }
    }

    return {
      name,
      id: parsed.id,
      context,
      renderHtml,
      mount(target, isSmooth = true) {
        const container = typeof target === 'string' ? document.querySelector(target) : target;
        if (!container) return;

        const newHtml = renderHtml();
        if (container.innerHTML !== newHtml) {
          if (isSmooth) {
            container.style.opacity = '0.92';
            requestAnimationFrame(() => {
              container.innerHTML = newHtml;
              bindDynamicEvents(container, context);
              container.style.opacity = '1';
            });
          } else {
            container.innerHTML = newHtml;
            bindDynamicEvents(container, context);
          }
        }
      }
    };
  };

  /**
   * Attach dynamic event listeners
   */
  function bindDynamicEvents(container, context) {
    if (!container) return;
    const actionElements = container.querySelectorAll('[data-vel-action]');
    actionElements.forEach(el => {
      const actionName = el.getAttribute('data-vel-action');
      if (typeof context[actionName] === 'function') {
        el.onclick = (e) => context[actionName](e, el);
      }
    });
  }

  /**
   * Fetches and compiles a .vel Single File Component with persistent in-memory caching
   */
  Velora.loadComponent = async function (url, props = {}) {
    if (compiledCache.has(url)) {
      return compiledCache.get(url);
    }
    if (componentCache.has(url)) {
      const cachedContent = componentCache.get(url);
      const name = url.split('/').pop().replace(/\.vel$/i, '');
      const comp = Velora.compileVelSFC(cachedContent, props, name);
      compiledCache.set(url, comp);
      return comp;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const sfcText = await res.text();
      componentCache.set(url, sfcText);
      const name = url.split('/').pop().replace(/\.vel$/i, '');
      const comp = Velora.compileVelSFC(sfcText, props, name);
      compiledCache.set(url, comp);
      return comp;
    } catch (err) {
      console.error(`[Velora] Failed to fetch .vel component from "${url}":`, err);
      throw err;
    }
  };

  /**
   * Synchronous check if component is cached
   */
  Velora.hasCached = function (url) {
    return compiledCache.has(url) || componentCache.has(url);
  };

  /**
   * Mounts a .vel file instantly with silent, smooth transition
   */
  Velora.mountVel = function (url, target, props = {}) {
    const container = typeof target === 'string' ? document.querySelector(target) : target;
    if (!container) return;

    // Fast synchronous path if already in memory
    if (compiledCache.has(url)) {
      const comp = compiledCache.get(url);
      currentMountedUrl = url;
      comp.mount(container, true);
      return comp;
    }

    if (componentCache.has(url)) {
      const cachedContent = componentCache.get(url);
      const name = url.split('/').pop().replace(/\.vel$/i, '');
      const comp = Velora.compileVelSFC(cachedContent, props, name);
      compiledCache.set(url, comp);
      currentMountedUrl = url;
      comp.mount(container, true);
      return comp;
    }

    // Asynchronous initial fetch
    Velora.loadComponent(url, props).then(comp => {
      currentMountedUrl = url;
      comp.mount(container, true);
    }).catch(err => {
      console.error(`[Velora] mountVel error for "${url}":`, err);
      if (container) {
        container.innerHTML = `<div class="p-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-500 text-xs font-mono">Failed to load module: ${url} (${err.message})</div>`;
      }
    });
  };

  /**
   * Preloads all modules into memory in background for zero-latency, flicker-free navigation
   */
  Velora.preloadModules = async function (moduleNames = []) {
    const promises = moduleNames.map(name => {
      const url = `/modules/${name}.vel`;
      return Velora.loadComponent(url).catch(() => null);
    });
    return Promise.all(promises);
  };

  // Register Custom Web Component: <vel-component src="..."></vel-component>
  if (typeof customElements !== 'undefined' && !customElements.get('vel-component')) {
    class VelComponentElement extends HTMLElement {
      async connectedCallback() {
        const src = this.getAttribute('src');
        if (!src) return;
        try {
          const comp = await Velora.loadComponent(src, {});
          comp.mount(this, false);
        } catch (e) {
          this.innerHTML = `<div class="p-2 text-xs text-rose-500 font-mono">Error loading ${src}: ${e.message}</div>`;
        }
      }
    }
    customElements.define('vel-component', VelComponentElement);
  }

  console.log('[Velora] High-Performance Flicker-Free .vel Module System Initialized.');

})(window);
