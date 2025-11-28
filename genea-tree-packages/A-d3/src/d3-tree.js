// d3-tree.js (insert the full ES6 D3 code provided earlier)
// src/d3-tree.js
// D3-based vertical family tree (Reingold–Tilford style), ES6 module
// Usage:
//   import GeneaTree from './d3-tree.js';
//   const tree = new GeneaTree('#container', options);
//   tree.setData(rootObject);
//   tree.on('nodeClick', node => ...);
//   tree.exportSVG() -> returns SVG string

import * as d3 from 'd3';

export default class GeneaTree {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) throw new Error('Container not found: ' + container);
    this.opts = Object.assign({
      width: 1200,
      height: 700,
      nodeWidth: 200,
      nodeHeight: 72,
      margin: { top: 20, right: 200, bottom: 20, left: 200 },
      duration: 350,
      collapseDepth: 1, // collapse below this depth on initial load
      onEdit: () => {},
      onDelete: () => {},
      onAncestors: () => {},
      onDescendants: () => {}
    }, options);

    this._events = {};
    this._idCounter = 0;
    this._initSVG();
  }

  _initSVG() {
    const { width, height } = this.opts;
    // clear container
    this.container.innerHTML = '';
    this.svg = d3.select(this.container)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('background', 'linear-gradient(180deg,#071024 0%, #071126 100%)')
      .style('border-radius', '8px');

    // defs (gradients, markers)
    const defs = this.svg.append('defs');
    const gradM = defs.append('linearGradient').attr('id', 'gradMale').attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '100%');
    gradM.append('stop').attr('offset', '0%').attr('stop-color', '#1f8dd6');
    gradM.append('stop').attr('offset', '100%').attr('stop-color', '#7ad6ff');
    const gradF = defs.append('linearGradient').attr('id', 'gradFemale').attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '100%');
    gradF.append('stop').attr('offset', '0%').attr('stop-color', '#ff7a59');
    gradF.append('stop').attr('offset', '100%').attr('stop-color', '#ffd6b3');

    this.g = this.svg.append('g').attr('class', 'g-root').attr('transform', `translate(${this.opts.margin.left},${this.opts.margin.top})`);

    // zoom/pan
    this.zoom = d3.zoom().scaleExtent([0.25, 2]).on('zoom', (e) => this.g.attr('transform', e.transform));
    this.svg.call(this.zoom);

    // tooltip element (HTML overlay)
    this._createTooltip();
  }

  _createTooltip() {
    // simple tooltip appended next to container
    const tip = document.createElement('div');
    tip.className = 'gt-tooltip';
    tip.style.position = 'absolute';
    tip.style.pointerEvents = 'none';
    tip.style.display = 'none';
    tip.style.padding = '6px 8px';
    tip.style.borderRadius = '6px';
    tip.style.background = 'rgba(10,14,20,0.9)';
    tip.style.color = '#fff';
    tip.style.fontSize = '12px';
    tip.style.boxShadow = '0 6px 18px rgba(2,6,23,0.6)';
    this.container.style.position = this.container.style.position || 'relative';
    this.container.appendChild(tip);
    this._tooltip = tip;
  }

  on(name, fn) { this._events[name] = fn; return this; }
  emit(name, ...args) { if (this._events[name]) this._events[name](...args); }

  setData(rootData) {
    // Accept hierarchical object (children[]) - if flat array given, user must convert
    this.root = d3.hierarchy(rootData, d => d.children);
    // ensure ids
    this.root.each(d => {
      if (!d.data.id) d.data.id = `node-${++this._idCounter}`;
    });
    // init positions
    this.root.x0 = this.opts.height / 2;
    this.root.y0 = 0;
    // collapse deeper nodes
    if (this.opts.collapseDepth >= 0) {
      this.root.each(d => {
        if (d.depth > this.opts.collapseDepth) {
          d._children = d.children;
          d.children = null;
        }
      });
    }
    this.update(this.root);
  }

  update(source) {
    const duration = this.opts.duration;
    const nodeWidth = this.opts.nodeWidth;
    const nodeHeight = this.opts.nodeHeight;

    const treeLayout = d3.tree().nodeSize([nodeHeight + 40, nodeWidth + 40]);
    treeLayout(this.root);

    const nodes = this.root.descendants();
    const links = this.root.links();

    // adjust svg group size if necessary (optional)
    const minX = d3.min(nodes, d => d.x) - 50;
    const maxX = d3.max(nodes, d => d.x) + 50;
    const minY = d3.min(nodes, d => d.y) - 50;
    const maxY = d3.max(nodes, d => d.y) + nodeWidth + 50;
    // optional: set viewbox (commented to keep zoom stable)
    // this.svg.attr('viewBox', `${minY} ${minX} ${maxY-minY} ${maxX-minX}`);

    // LINKS
    const link = this.g.selectAll('path.link').data(links, d => d.target.data.id);
    // exit
    link.exit().transition().duration(duration).attr('d', d => this._diagonal(source, source)).remove();
    // enter
    const linkEnter = link.enter().insert('path', 'g').attr('class', 'link').attr('d', d => this._diagonal(source, source))
      .style('fill', 'none')
      .style('stroke', 'rgba(255,255,255,0.12)')
      .style('stroke-width', 2);
    // update + merge
    linkEnter.merge(link).transition().duration(duration).attr('d', d => this._diagonal(d.source, d.target));

    // NODES
    const node = this.g.selectAll('g.node').data(nodes, d => d.data.id);

    // EXIT
    node.exit().transition().duration(duration).attr('transform', d => `translate(${source.y},${source.x})`).remove();

    // ENTER
    const nodeEnter = node.enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${source.y0},${source.x0})`)
      .style('cursor', 'pointer')
      .on('mouseover', (e, d) => this._showTooltip(e, d))
      .on('mousemove', (e, d) => this._moveTooltip(e))
      .on('mouseout', () => this._hideTooltip())
      .on('click', (e, d) => {
        e.stopPropagation();
        this._toggle(d);
        this.emit('nodeClick', d.data);
      });

    nodeEnter.append('rect')
      .attr('class', 'card')
      .attr('width', nodeWidth)
      .attr('height', nodeHeight)
      .attr('rx', 10)
      .attr('ry', 10)
      .style('fill', d => d.data.gender === 'M' ? 'url(#gradMale)' : 'url(#gradFemale)')
      .style('stroke', 'rgba(0,0,0,0.06)')
      .style('stroke-width', 0.6)
      .style('filter', 'drop-shadow(0 8px 20px rgba(2,6,23,0.6))');

    nodeEnter.append('text')
      .attr('class', 'name')
      .attr('x', 18)
      .attr('y', 22)
      .style('font-weight', 700)
      .style('fill', '#072034')
      .style('font-size', '13px')
      .text(d => `${d.data.firstName || ''} ${d.data.lastName || ''}`);

    nodeEnter.append('text')
      .attr('class', 'meta')
      .attr('x', 18)
      .attr('y', 42)
      .style('fill', '#0b1220')
      .style('font-size', '12px')
      .style('opacity', 0.8)
      .text(d => {
        const yb = d.data.birthDate ? new Date(d.data.birthDate).getFullYear() : '';
        const yd = d.data.deathDate ? (' – ' + new Date(d.data.deathDate).getFullYear()) : '';
        return `${yb}${yd}`;
      });

    // small expand/collapse marker
    nodeEnter.append('rect')
      .attr('x', nodeWidth - 36)
      .attr('y', 12)
      .attr('width', 28)
      .attr('height', 28)
      .attr('rx', 6)
      .attr('ry', 6)
      .style('fill', 'rgba(7,32,52,0.06)');

    nodeEnter.append('text')
      .attr('class', 'exp')
      .attr('x', nodeWidth - 22)
      .attr('y', 32)
      .style('font-size', '16px')
      .style('fill', '#0b1220')
      .text(d => (d.children || d._children) ? (d.children ? '−' : '+') : '');

    // UPDATE
    const nodeUpdate = nodeEnter.merge(node);
    nodeUpdate.transition().duration(duration).attr('transform', d => `translate(${d.y},${d.x})`);

    // store old positions for transitions
    nodes.forEach(d => { d.x0 = d.x; d.y0 = d.y; });
  }

  _diagonal(s, t) {
    // s and t are nodes with x,y
    // draw a smooth cubic bezier from bottom center of source to top center of target
    const sourceX = s.x;
    const sourceY = s.y + this.opts.nodeWidth;
    const targetX = t.x;
    const targetY = t.y;
    const midY = (sourceY + targetY) / 2;
    return `M ${sourceY} ${sourceX} C ${midY} ${sourceX}, ${midY} ${targetX}, ${targetY} ${targetX}`;
  }

  _toggle(d) {
    if (d.children) {
      d._children = d.children;
      d.children = null;
    } else {
      d.children = d._children;
      d._children = null;
    }
    this.update(d);
  }

  _showTooltip(e, d) {
    const tip = this._tooltip;
    tip.style.display = 'block';
    tip.innerHTML = `<strong>${d.data.firstName || ''} ${d.data.lastName || ''}</strong><div style="font-size:12px;color:#cbd5e1;">${d.data.notes || ''}</div>`;
    this._moveTooltip(e);
  }

  _moveTooltip(e) {
    const tip = this._tooltip;
    const rect = this.container.getBoundingClientRect();
    const left = e.clientX - rect.left + 12;
    const top = e.clientY - rect.top + 12;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  _hideTooltip() {
    this._tooltip.style.display = 'none';
  }

  exportSVG() {
    // Return full outer SVG string (including defs)
    const serializer = new XMLSerializer();
    return serializer.serializeToString(this.svg.node());
  }
}