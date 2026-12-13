/* ======================================================================
   RIXS - ajustes de pantalla (paquete 2, parte global)
   3) Accesibilidad: liga etiquetas a sus campos y agrega autocompletado.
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

  /* ---------- 3. Accesibilidad de formularios (auditoria WCAG) ---------- */
  var nId = 0;
  function arreglarCampos(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    Array.prototype.forEach.call(raiz.querySelectorAll('input:not([type=hidden]), select, textarea'), function (c) {
      // autocompletado para usuario y contrasena (1.3.5)
      if (!c.getAttribute('autocomplete')) {
        if (c.type === 'password') c.setAttribute('autocomplete', 'current-password');
        else if (/usuario|user|nomina|correo|email/i.test(c.id + ' ' + c.name)) c.setAttribute('autocomplete', 'username');
      }
      // ligar la etiqueta visible al campo (1.3.1, 3.3.2)
      var tieneNombre = c.getAttribute('aria-label') || c.getAttribute('aria-labelledby') || c.closest('label') ||
        (c.id && document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(c.id) : c.id) + '"]'));
      if (tieneNombre) return;
      var cont = c.parentElement, lab = null;
      for (var i = 0; i < 3 && cont && !lab; i++) {
        lab = cont.querySelector('label:not([for])');
        if (lab && lab.contains(c)) lab = null;
        cont = cont.parentElement;
      }
      if (lab) {
        if (!c.id) c.id = 'rx-campo-' + (++nId);
        lab.setAttribute('for', c.id);
      } else if (c.placeholder) {
        c.setAttribute('aria-label', c.placeholder);
      }
    });
  }

  /* ---------- arranque y cambios en vivo ---------- */
  var pendiente = false, nuevos = [];
  function procesar() {
    pendiente = false;
    var lote = nuevos; nuevos = [];
    for (var i = 0; i < lote.length; i++) {
      recorrer(lote[i]);
      if (lote[i].nodeType === 1) { etiquetarTablas(lote[i].closest ? (lote[i].closest('table') || lote[i]) : lote[i]); arreglarCampos(lote[i]); }
    }
    arreglarTitulo();
  }
  function iniciar() {
    recorrer(document.body);
    etiquetarTablas(document.body);
    arreglarCampos(document.body);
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
