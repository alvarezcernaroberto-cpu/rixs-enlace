/* ======================================================================
   RIXS - ajustes de pantalla (paquete 2, parte global)
   1) Textos en un solo idioma: cambia los letreros en ingles que quedaron
      mezclados ("Work Orders", "Dashboard", "Overview", "Mantto.").
   2) Tablas en celular: debajo de 600 px cada fila se muestra como tarjeta,
      con el nombre de la columna junto a cada dato.
   Como instalar: pegar al final de Web/assets/sp-layout.js (despues de
   rixs-avisos.js). Los estilos .rx-tabla-tarjetas estan en rixs-pro.css.
   ====================================================================== */
(function () {
  if (window.__rxAjustes) return;
  window.__rxAjustes = true;

  /* ---------- 1. Textos ---------- */
  var CAMBIOS = [
    [/\bVer Work Orders\b/g, 'Ver órdenes de trabajo'],
    [/\bTotal Work Orders\b/g, 'Total de órdenes'],
    [/\bWork Orders\b/g, 'Órdenes de trabajo'],
    [/\bWork Order\b/g, 'Orden de trabajo'],
    [/\bOverview\b/g, 'Resumen'],
    [/\bDashboards\b/g, 'Tableros'],
    [/\bDashboard\b/g, 'Tablero'],
    [/\bMantto\./g, 'Mantenimiento']
  ];
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1 };

  function arreglarTexto(nodo) {
    var t = nodo.nodeValue, n = t;
    for (var i = 0; i < CAMBIOS.length; i++) n = n.replace(CAMBIOS[i][0], CAMBIOS[i][1]);
    if (n !== t) nodo.nodeValue = n;
  }
  function recorrer(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { arreglarTexto(raiz); return; }
    if (raiz.nodeType !== 1 || SALTAR[raiz.tagName] || raiz.isContentEditable) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function (x) {
        var p = x.parentNode;
        return p && !SALTAR[p.tagName] && !p.isContentEditable ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var x; while ((x = w.nextNode())) arreglarTexto(x);
  }
  function arreglarTitulo() {
    var t = document.title, n = t;
    for (var i = 0; i < CAMBIOS.length; i++) n = n.replace(CAMBIOS[i][0], CAMBIOS[i][1]);
    if (n !== t) document.title = n;
  }

  /* ---------- 2. Tablas como tarjetas en celular ---------- */
  function etiquetarTabla(tabla) {
    var ths = tabla.querySelectorAll('thead th');
    if (!ths.length) return;
    var nombres = Array.prototype.map.call(ths, function (th) { return (th.textContent || '').trim(); });
    tabla.classList.add('rx-tabla-tarjetas');
    Array.prototype.forEach.call(tabla.querySelectorAll('tbody tr'), function (tr) {
      var col = 0;
      Array.prototype.forEach.call(tr.children, function (td) {
        if (!td.hasAttribute('data-rx-col') && nombres[col]) td.setAttribute('data-rx-col', nombres[col]);
        col += td.colSpan || 1;
      });
    });
  }
  function etiquetarTablas(raiz) {
    var lista = (raiz && raiz.querySelectorAll) ? raiz.querySelectorAll('table') : [];
    if (raiz && raiz.tagName === 'TABLE') etiquetarTabla(raiz);
    Array.prototype.forEach.call(lista, etiquetarTabla);
  }

  /* ---------- arranque y cambios en vivo ---------- */
  var pendiente = false, nuevos = [];
  function procesar() {
    pendiente = false;
    var lote = nuevos; nuevos = [];
    for (var i = 0; i < lote.length; i++) {
      recorrer(lote[i]);
      if (lote[i].nodeType === 1) etiquetarTablas(lote[i].closest ? (lote[i].closest('table') || lote[i]) : lote[i]);
    }
    arreglarTitulo();
  }
  function iniciar() {
    recorrer(document.body);
    etiquetarTablas(document.body);
    arreglarTitulo();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') nuevos.push(m.target);
        for (var j = 0; j < m.addedNodes.length; j++) nuevos.push(m.addedNodes[j]);
      }
      if (!pendiente && nuevos.length) { pendiente = true; requestAnimationFrame(procesar); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
