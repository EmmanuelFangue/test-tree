/* WebComponent stub - insert the code provided earlier */
// src/genea-element.js
// WebComponent wrapper around a GeneaTree implementation (D3-based or fallback).
// Exposes <genea-tree> element with property `.data` (hierarchical object).
// Methods: setData(obj), exportSVG().
// Emits custom events: nodeClick (detail = nodeData)

import GeneaTree from '../../A-d3/src/d3-tree.js'; // adjust import path to your build

class GeneaElement extends HTMLElement {
  constructor() {
    super();
    this._rootData = null;
    this._shadow = this.attachShadow({ mode: 'open' });
    this._container = document.createElement('div');
    this._container.style.width = this.getAttribute('width') || '100%';
    this._container.style.height = this.getAttribute('height') || '700px';
    this._container.style.display = 'block';
    this._shadow.appendChild(this._container);
    // optional styling
    const style = document.createElement('style');
    style.textContent = `
      :host { display:block; }
      .gt-toolbar { display:flex; gap:8px; margin-bottom:8px; }
    `;
    this._shadow.appendChild(style);
    this._initialized = false;
  }

  connectedCallback() {
    if (!this._initialized) this._init();
  }

  _init() {
    // initialize GeneaTree instance (D3 implementation expected)
    this._tree = new GeneaTree(this._container, {
      width: parseInt(this._container.style.width) || 1200,
      height: parseInt(this._container.style.height) || 700
    });
    // re-emit node clicks as DOM events
    this._tree.on('nodeClick', (nodeData) => {
      this.dispatchEvent(new CustomEvent('nodeClick', { detail: nodeData, bubbles: true }));
    });
    this._initialized = true;
    if (this._rootData) this.setData(this._rootData);
  }

  // property setter for data
  set data(obj) { this.setData(obj); }
  get data() { return this._rootData; }

  setData(obj) {
    this._rootData = obj;
    if (!this._initialized) this._init();
    this._tree.setData(obj);
  }

  exportSVG() {
    if (!this._initialized) return null;
    return this._tree.exportSVG();
  }

  // expose some methods to window for interop if desired
  focusNode(nodeId) {
    // optional: implement focusing logic by searching tree nodes and centering view
    // placeholder: dispatch event for app to handle
    this.dispatchEvent(new CustomEvent('focusNodeRequest', { detail: { nodeId } }));
  }
}

customElements.define('genea-tree', GeneaElement);
export default GeneaElement;