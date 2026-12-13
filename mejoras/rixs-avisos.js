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
    if (/error|incorrect|no se pudo|no se pudieron|fall|inv[aá]lid|demasiados|denegad|sin permiso|bloque|no hay conexi|no coinciden|no se acepta|pesa m[aá]s|todav[ií]a no/.test(t)) return 'error';
    if (/guardad|listo|correctamente|registrad|enviad|actualizad|exito|éxito/.test(t)) return 'ok';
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

  /* Textos mas claros: que paso + como arreglarlo. Solo cambia mensajes exactos. */
  var TEXTOS = {
    'Ingresa usuario y contraseña.': 'Escribe tu nómina, correo o badge y tu contraseña.',
    'Usuario o contraseña incorrectos.': 'La nómina o la contraseña no coinciden. Revisa mayúsculas y números, o usa «¿Olvidaste tu contraseña?».',
    'Demasiados intentos fallidos. Intenta de nuevo en 15 minutos.': 'Bloqueamos el acceso por varios intentos fallidos. Espera 15 minutos e inténtalo otra vez.',
    'Error de conexión.': 'No hay conexión con RIXS. Revisa tu internet e inténtalo otra vez.',
    'Sin conexión con el servidor.': 'No hay conexión con RIXS. Revisa tu internet e inténtalo otra vez.',
    'Error de conexión con el servidor.': 'No hay conexión con RIXS. Revisa tu internet e inténtalo otra vez.',
    'El archivo pasa de 25 MB.': 'El archivo pesa más de 25 MB. Comprímelo o súbelo en partes.',
    'Solo PDF, JPG o PNG.': 'Ese tipo de archivo no se acepta. Sube un PDF, JPG o PNG.',
    'Solo se aceptan archivos PDF, JPG o PNG.': 'Ese tipo de archivo no se acepta. Sube un PDF, JPG o PNG.',
    'Guardado exitosamente': 'Cambios guardados.',
    'Eliminado exitosamente': 'Se eliminó correctamente.',
    'Listo.': 'Cambios guardados.',
    'Por favor ingresa un título o número de parte.': 'Escribe un título o un número de parte.',
    'Error al guardar el pasaporte.': 'No se pudo guardar el pasaporte. Inténtalo otra vez; si sigue fallando, avisa a sistemas.',
    'Error al eliminar el pasaporte.': 'No se pudo eliminar el pasaporte. Inténtalo otra vez; si sigue fallando, avisa a sistemas.',
    'No se guardó la noticia en el servidor.': 'No se pudo publicar el comunicado. Inténtalo otra vez.',
    'No se pudo eliminar la noticia.': 'No se pudo eliminar el comunicado. Inténtalo otra vez.',
    'Error al eliminar la noticia del servidor.': 'No se pudo eliminar el comunicado. Inténtalo otra vez.',
    'El servidor todavía no permite quitar imágenes: reinicia el servidor (app.py).': 'Por ahora no se puede quitar la imagen. Avisa a sistemas.',
    'Vista previa (pendiente de implementar)': 'La vista previa todavía no está disponible.'
  };
  function mejorar(m) {
    var s = String(m == null ? '' : m).trim();
    if (TEXTOS[s]) return TEXTOS[s];
    if (/^Error al guardar: /.test(s)) return 'No se pudieron guardar los cambios. ' + s.replace(/^Error al guardar: /, 'Detalle: ');
    if (/^Error al eliminar: /.test(s)) return 'No se pudo eliminar. ' + s.replace(/^Error al eliminar: /, 'Detalle: ');
    return s;
  }

  var nativo = window.alert;
  window.alert = function (m) {
    try { window.rxAviso(mejorar(m)); } catch (e) { nativo.call(window, m); }
  };
})();
