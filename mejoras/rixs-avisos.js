/* ======================================================================
   RIXS - avisos dentro de la pagina (reemplaza las ventanas emergentes)
   ----------------------------------------------------------------------
   Problema: los mensajes salian con alert(). En modo kiosco y en algunos
   navegadores esas ventanas se bloquean y el usuario no ve nada
   (ej. "Usuario o contrasena incorrectos").
   Como instalar: pegar este bloque AL FINAL de Web/assets/sp-layout.js
   y tambien en Login.html y Menu.html (no cargan sp-layout.js), o cargarlo
   con <script src="/Web/assets/rixs-avisos.js"></script>.
   confirm() NO se toca: sigue igual porque el codigo espera su respuesta.
   Necesita los estilos .rx-aviso de rixs-pro.css.
   ====================================================================== */
(function () {
  if (window.__rxAvisos) return;
  window.__rxAvisos = true;

  function pila() {
    var p = document.querySelector('.rx-aviso-pila');
    if (!p) {
      p = document.createElement('div');
      p.className = 'rx-aviso-pila';
      p.setAttribute('role', 'status');
      p.setAttribute('aria-live', 'assertive');
      (document.body || document.documentElement).appendChild(p);
    }
    return p;
  }

  function tipo(msg) {
    var t = msg.toLowerCase();
    if (/error|incorrect|no se pudo|fall|inv[aá]lid|demasiados|denegad|sin permiso/.test(t)) return 'error';
    if (/guardad|listo|correcto|registrad|enviad|actualizad|exito|éxito/.test(t)) return 'ok';
    return '';
  }

  window.rxAviso = function (mensaje, clase) {
    var msg = String(mensaje == null ? '' : mensaje);
    var el = document.createElement('div');
    el.className = 'rx-aviso ' + (clase || tipo(msg));
    var tx = document.createElement('div');
    tx.textContent = msg;
    tx.style.whiteSpace = 'pre-line';
    var cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar aviso');
    cerrar.innerHTML = '&times;';
    cerrar.onclick = function () { el.remove(); };
    el.appendChild(tx);
    el.appendChild(cerrar);
    pila().appendChild(el);
    var ms = Math.min(12000, 4000 + msg.length * 60);
    setTimeout(function () { if (el.isConnected) el.remove(); }, ms);
  };

  var nativo = window.alert;
  window.alert = function (m) {
    try { window.rxAviso(m); } catch (e) { nativo.call(window, m); }
  };
})();
