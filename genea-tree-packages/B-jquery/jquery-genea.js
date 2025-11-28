/* UMD jquery-genea.js - minimal shim (insert full code from earlier) */
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>GeneaTree D3 Demo</title>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <link rel="stylesheet" href="styles.css" />
  <style>
    /* page layout */
    body { margin: 12px; background: linear-gradient(180deg,#071024,#071126); }
    #toolbar { display:flex; gap:8px; margin-bottom:8px; align-items:center; }
    #tree { width: 100%; max-width: 1200px; height: 700px; border-radius:8px; overflow:hidden; }
    button { padding:6px 10px; border-radius:6px; background:#1f8dd6; color:#fff; border:none; cursor:pointer; }
    input { padding:6px 8px; border-radius:6px; border:none; width:260px; }
  </style>
</head>
<body>
  <div id="toolbar">
    <button id="fit">Fit</button>
    <button id="export">Export SVG</button>
    <input id="search" placeholder="Rechercher nom..." />
  </div>

  <div id="tree"></div>

  <script type="module">
    import GeneaTree from 'd3-tree.js';
    import sample from 'demo-data.json' assert { type: 'json' };

    const tree = new GeneaTree('#tree', { width: 1200, height: 700 });
    tree.on('nodeClick', node => {
      // quick demo behavior
      console.log('node clicked', node);
      alert(`${node.firstName || ''} ${node.lastName || ''}`);
    });

    tree.setData(sample);

    document.getElementById('export').addEventListener('click', () => {
      const svg = tree.exportSVG();
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'family-tree.svg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    document.getElementById('fit').addEventListener('click', () => {
      // reset zoom to identity
      const svg = document.querySelector('#tree svg');
      svg.dispatchEvent(new CustomEvent('zoomReset'));
      // simpler: call D3 zoom identity
      const svgNode = d3.select('#tree svg');
      svgNode.transition().duration(300).call(tree.zoom.transform, d3.zoomIdentity);
    });

    // simple search: dim non-matching nodes
    document.getElementById('search').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (!q) {
        d3.selectAll('g.node').style('opacity', 1);
        return;
      }
      d3.selectAll('g.node').style('opacity', d => {
        const name = ((d.data.firstName||'') + ' ' + (d.data.lastName||'')).toLowerCase();
        return name.includes(q) ? 1 : 0.25;
      });
    });
  </script>
</body>
</html>