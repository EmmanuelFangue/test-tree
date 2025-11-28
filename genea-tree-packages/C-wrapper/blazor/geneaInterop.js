/* geneaInterop.js - insert interop snippet provided earlier */
// blazor/geneaInterop.js
// Include this file in _Host.cshtml or index.html (Blazor Server / WASM).
// Provides simple functions for Blazor to create/use a genea-tree WebComponent.

window.geneaInterop = {
  // create a <genea-tree> inside selector (CSS selector) and set data
  create: function (selector, data, options) {
    const el = document.querySelector(selector);
    if (!el) {
      console.warn('geneaInterop.create: selector not found', selector);
      return null;
    }
    // if element is not a genea-tree, create one inside
    let treeEl;
    if (el.tagName.toLowerCase() === 'genea-tree') {
      treeEl = el;
    } else {
      // append genea-tree inside the container
      treeEl = document.createElement('genea-tree');
      treeEl.style.width = el.clientWidth ? el.clientWidth + 'px' : (options && options.width) || '100%';
      treeEl.style.height = (options && options.height) || '700px';
      el.appendChild(treeEl);
    }
    // set data
    try {
      treeEl.data = data;
    } catch (err) {
      // fallback for older builds: use setAttribute JSON string (avoid for large data)
      treeEl.setAttribute('data-tree', JSON.stringify(data));
    }
    // attach event forwarding to call .NET methods if requested
    if (options && options.dotNetRef) {
      treeEl.addEventListener('nodeClick', function (e) {
        try {
          options.dotNetRef.invokeMethodAsync(options.callback || 'OnNodeClick', e.detail);
        } catch (ex) {
          console.error('geneaInterop: dotnet invoke failed', ex);
        }
      });
    }
    return treeEl;
  },

  // setData on an existing genea-tree element (selector points to genea-tree element)
  setData: function (selector, data) {
    const el = document.querySelector(selector);
    if (!el) return null;
    el.data = data;
    return true;
  },

  // export SVG string (returns string)
  exportSVG: function (selector) {
    const el = document.querySelector(selector);
    if (!el) return null;
    try {
      return el.exportSVG();
    } catch (err) {
      console.warn('exportSVG failed', err);
      return null;
    }
  },

  // focus node request
  focusNode: function (selector, nodeId) {
    const el = document.querySelector(selector);
    if (!el) return false;
    if (typeof el.focusNode === 'function') {
      el.focusNode(nodeId);
      return true;
    }
    el.dispatchEvent(new CustomEvent('focusNodeRequest', { detail: { nodeId } }));
    return true;
  }
};