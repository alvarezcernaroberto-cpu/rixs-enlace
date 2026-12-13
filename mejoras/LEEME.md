# RIXS: mejoras de diseño (paquete 1)

Revisión del 12 de diciembre de 2026, hecha sobre el RIXS en vivo (63 pantallas, 8 módulos).

## Qué trae este paquete

| Archivo | Qué arregla | Dónde va |
|---|---|---|
| `rixs-pro.css` | Arreglos de diseño para **todas** las pantallas: encabezado liso sin fondo de ondas, los botones flotantes (menú y candado) ya no tapan contenido, tarjetas sin sombras pesadas, botones de la misma altura, foco visible con teclado, ícono de calendario visible en modo oscuro, pestañas sin barra de desplazamiento, encabezados de tabla fijos y más cómodo en celular | Pegarlo **al final** de `Web/assets/responsivo.css` |
| `rixs-avisos.js` | Cambia las ventanas emergentes (`alert`) por avisos dentro de la página, en rojo para errores y en verde para éxito. Hay unas 140 en el sistema; por ejemplo "Usuario o contraseña incorrectos" | Pegarlo **al final** de `Web/assets/sp-layout.js`, y en `Login.html` y `Menu.html` como `<script>` |
| `rixs-ajustes.js` | Textos en un solo idioma ("Work Orders" pasa a "Órdenes de trabajo", "Dashboard" a "Tablero", "Overview" a "Resumen", "Mantto." a "Mantenimiento") y tablas como tarjetas en celular | Pegarlo al final de `sp-layout.js`, después de `rixs-avisos.js` |

Las dos piezas usan los tokens que ya tiene `tema-controles.css` (`--rx-*`), así que respetan el modo claro y el oscuro.
**Siempre primero en el entorno de pruebas.** Para quitarlas, basta con borrar el bloque pegado.

## Vista previa hoy
Abre https://alvarezcernaroberto-cpu.github.io/rixs-enlace/mejoras/ y sigue los 3 pasos (favorito "Mejoras RIXS").

## Cómo probarlo (lunes)
1. Copia `rixs-pro.css` al final de `responsivo.css` y `rixs-avisos.js` al final de `sp-layout.js`, en la copia de pruebas.
2. Recarga con Ctrl+F5 y recorre: Menú, Mantenimiento › Órdenes, Picking, Calidad, Producción, Seguridad.
3. Prueba un login con una contraseña mal escrita: debe salir el aviso rojo arriba, sin ventana emergente.

## Pendientes que necesitan tocar cada pantalla (paquete 2)
Estos no se arreglan con una capa global, hay que entrar al código de cada pantalla:

**Deben corregirse**
- **Inglés y español mezclados:** "Work Orders", "Dashboard", "Overview", "Checklist", "Planner", "Mantto.". Hay que elegir un solo término por concepto (por ejemplo "Órdenes de trabajo", "Indicadores", "Resumen", "Lista de verificación").
- **Tablas anchas en celular** (Órdenes de trabajo, Picking, Inventario MRO): se desplazan de lado sin que se note. En celular, mostrar cada fila como tarjeta.
- **Seguridad › Panel:** "días sin incidente incapacitante" aparece sin número, solo con una raya. Si no hay registros debe decirlo ("Sin registros: captura el primer incidente").
- **Enlace intermitente:** durante la revisión el túnel dio error 1033 (Cloudflare) dos veces. Los usuarios ven una página de error en inglés.

**Conviene corregir**
- **Demasiados botones con el mismo peso:** Órdenes de trabajo tiene 10 juntos. Dejar uno principal ("Nueva orden") y mandar el resto a un menú "Más" o a pestañas.
- **Indicadores sin contexto:** el atraso de órdenes abiertas contra cerradas es el dato clave de Mantenimiento y pesa lo mismo que "0 críticas". Hay que destacar el atraso y compararlo contra una meta.
- **Colores de números sin significado** (Picking: naranja, azul, morado y verde). El color debe significar algo: rojo es problema, verde es bien y el resto neutro.
- **Filtros que ocupan una pantalla entera** antes de la tabla: juntarlos en una barra plegable.
- **Tarjeta dentro de tarjeta** (Mantenimiento, Calidad): dobles márgenes que desperdician espacio.
- **Login y pantalla de noticias:** el fondo de motor con red de puntos, la marca de agua cortada ("RIXS | HUTC") y la marca mezclada (HUTCHINSON vs RIXS). Las gráficas de los comunicados no se leen en celular.
- **"$0.00" donde no hay datos:** mostrar "Sin registrar".
- **Seguridad › Panel:** la tarjeta de perfil con foto grande y el nombre en mayúsculas ocupa media pantalla; no corresponde a un panel.

## Números de la revisión (código servido)
- 63 pantallas; todas cargan `tema-controles.css` y `responsivo.css` al final.
- Unas 140 ventanas `alert()` y 110 `confirm()`.
- Más de 1,000 estilos escritos dentro de las páginas y unos 1,900 colores fijos: por eso cada pantalla se ve un poco distinta. El paquete 2 los irá pasando a los tokens `--rx-*`.

## Qué no se revisó
Modo claro, uso con teclado, lector de pantalla, y las pantallas de Escaneo, Kiosco y Registro de dispositivos (usan la cámara o registran el equipo, así que no se abrieron).
