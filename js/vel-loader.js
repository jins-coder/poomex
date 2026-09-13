/**
 * Velora Client-Side Single File Component (.vel) Loader & Compiler
 * Enables native runtime loading of .vel components (Template + Script + Style) directly in the browser!
 * Poomex Garment Manufacturing ERP Architecture
 */

(function (window) {
  'use strict';

  window.Velora = window.Velora || {};
  const Velora = window.Velora;

  const componentCache = new Map();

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
   * Injects component CSS styles into document.head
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

    // Inject CSS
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
        const telem = typeof store.plantTelemetry === 'function' ? store.plantTelemetry() : {};
        const so = typeof store.salesOrder === 'function' ? store.salesOrder() : {};
        const styles = typeof store.styleMaster === 'function' ? store.styleMaster() : [];
        const rolls = typeof store.fabricRolls === 'function' ? store.fabricRolls() : [];
        const trims = typeof store.trimsInventory === 'function' ? store.trimsInventory() : [];
        const bundles = typeof store.bundleTickets === 'function' ? store.bundleTickets() : [];
        const lines = typeof store.sewingLines === 'function' ? store.sewingLines() : [];
        const jobs = typeof store.jobWorkDC === 'function' ? store.jobWorkDC() : [];
        const qcs = typeof store.qcInspections === 'function' ? store.qcInspections() : [];
        const cartons = typeof store.packedCartonsList === 'function' ? store.packedCartonsList() : [];
        const invoices = typeof store.dispatchInvoices === 'function' ? store.dispatchInvoices() : [];
        const mrp = typeof store.mrpRequirements === 'function' ? store.mrpRequirements() : [];
        const bom = typeof store.styleBOM === 'function' ? store.styleBOM() : [];
        const costing = typeof store.costingData === 'function' ? store.costingData() : {};
        const matrix = typeof store.sizeMatrix === 'function' ? store.sizeMatrix() : [];

        // Dynamic template execution
        const templateFn = new Function(
          'store', 'telem', 'so', 'styles', 'rolls', 'trims',
          'bundles', 'lines', 'jobs', 'qcs', 'cartons', 'invoices',
          'mrp', 'bom', 'costing', 'matrix', 'Velora', 'context',
          `try { return \`${parsed.template}\`; } catch(err) { console.error('[Velora SFC Error]', err); return '<div class=\"p-4 text-rose-500 font-mono\">Template Error: ' + err.message + '</div>'; }`
        );

        let html = templateFn(
          store, telem, so, styles, rolls, trims,
          bundles, lines, jobs, qcs, cartons, invoices,
          mrp, bom, costing, matrix, window.Velora, context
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
      mount(target) {
        const container = typeof target === 'string' ? document.querySelector(target) : target;
        if (!container) return;

        const updateView = () => {
          container.innerHTML = renderHtml();
          bindDynamicEvents(container, context);
        };

        if (typeof Velora.effect === 'function') {
          Velora.effect(updateView);
        } else {
          updateView();
        }
      }
    };
  };

  /**
   * Attach event listeners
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
   * Fetches and compiles a .vel Single File Component
   */
  Velora.loadComponent = async function (url, props = {}) {
    if (componentCache.has(url)) {
      const cachedContent = componentCache.get(url);
      const name = url.split('/').pop().replace(/\.vel$/i, '');
      return Velora.compileVelSFC(cachedContent, props, name);
    }

    try {
      const res = await fetch(url + (url.includes('?') ? '' : `?t=${Date.now()}`));
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const sfcText = await res.text();
      componentCache.set(url, sfcText);
      const name = url.split('/').pop().replace(/\.vel$/i, '');
      return Velora.compileVelSFC(sfcText, props, name);
    } catch (err) {
      console.error(`[Velora] Failed to fetch .vel component from "${url}":`, err);
      throw err;
    }
  };

  /**
   * Convenience helper to load and mount a .vel file in one step
   */
  Velora.mountVel = async function (url, target, props = {}) {
    try {
      const comp = await Velora.loadComponent(url, props);
      comp.mount(target);
      return comp;
    } catch (err) {
      console.error(`[Velora] mountVel error for "${url}":`, err);
      const container = typeof target === 'string' ? document.querySelector(target) : target;
      if (container) {
        container.innerHTML = `<div class="p-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-500 text-xs font-mono">Failed to load module: ${url} (${err.message})</div>`;
      }
    }
  };

  // Register Custom Web Component: <vel-component src="..."></vel-component>
  if (typeof customElements !== 'undefined' && !customElements.get('vel-component')) {
    class VelComponentElement extends HTMLElement {
      async connectedCallback() {
        const src = this.getAttribute('src');
        if (!src) return;
        try {
          const comp = await Velora.loadComponent(src, {});
          comp.mount(this);
        } catch (e) {
          this.innerHTML = `<div class="p-2 text-xs text-rose-500 font-mono">Error loading ${src}: ${e.message}</div>`;
        }
      }
    }
    customElements.define('vel-component', VelComponentElement);
  }

  console.log('[Velora] Native Client-Side .vel SFC Component Loader & Dynamic Module System Ready.');

})(window);
