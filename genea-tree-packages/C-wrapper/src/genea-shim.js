// src/genea-shim.js
// Build-time wrapper to expose genea-element as UMD global (for non-module pages)
import './genea-element.js';
window.GeneaElement = customElements.get('genea-tree');