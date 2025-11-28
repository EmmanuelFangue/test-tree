GeneaTree Blazor integration

1. Copy geneaInterop.js into wwwroot/js/geneaInterop.js
2. Ensure the genea-element bundle (genea-element.js) is served from wwwroot/lib/genea/genea-element.js
3. Include scripts in _Host.cshtml (Blazor Server) or index.html (WASM):
   <script src="~/js/geneaInterop.js"></script>
   <script type="module" src="~/lib/genea/genea-element.js"></script>

4. Use in a Razor page:
   await JS.InvokeVoidAsync("geneaInterop.create", "#treeHost", data, { dotNetRef: dotNetRef, callback: 'OnNodeClick' });

5. Listen server-side by creating DotNetObjectReference and providing a method marked [JSInvokable].