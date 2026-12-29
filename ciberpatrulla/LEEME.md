# Ciberpatrulla Pini (juego de ciberseguridad, 5.º y 6.º)

Juego propio del CEIP Tierra de Pinares para el rincón Piensa. Solo para alumnado.
Personajes: Pini (mascota del cole) y Caramelo, Cartonio, Max y Frijolito (plan lector del centro).

- Página: `ciberpatrulla/index.html` (de momento NO está enlazada desde la web principal).
- Contenido editable: `ciberpatrulla/datos.js` (preguntas, indicadores, techos, personajes).
- Motor: `ciberpatrulla/ciber.js` · estilos: `ciberpatrulla/ciber.css` (usa `css/estilo.css` de la app).

## Niveles y notas
3 niveles × 6 estaciones (contraseñas, mensajes trampa, webs, datos personales, ciberacoso, bulos).
Cada pregunta se contesta una vez; los fallos cuentan. En «ordena» vale cualquier orden razonable: solo cuentan los pasos buenos elegidos y las reglas `antes` (p. ej. guardar pruebas antes de bloquear).
Nota del indicador en un nivel = aciertos ÷ preguntas de ese indicador × techo
(fácil 2,5 · medio 4 · difícil 5). Vale el mejor nivel. El medio se abre al acabar el fácil
con media ≥ 2,5 sobre 5 (y el difícil igual con el medio): `NIVELES_EN_ORDEN` y `MEDIA_MINIMA`.

## Indicadores
| Estación | 5.º | 6.º |
|---|---|---|
| Caja fuerte de claves | 4.1.1 | 4.1.1 (cerrar sesión: 4.1.2) |
| Buzón de Max | 4.1.4 (virus y archivos peligrosos: 4.3.3) | 4.1.3 |
| Navegador vigía | 4.1.3 (cookies: 4.2.1) | 4.1.3 (cookies: 4.2.1) |
| Mochila de datos | 4.2.2 (fotos y chats de otros: 4.2.3) | 4.2.1 |
| Patio digital | 4.2.3 | 4.2.2 (fotos de otros: 4.2.1) |
| Cazabulos | 2.1.3 | 1.1.3 (datos e imágenes de IA: 1.1.2) |

## Para meterlo en la app
1. Poner `ENVIO: true` en `datos.js`: manda una fila por indicador a la hoja
   (destino «Piensa · Ciberpatrulla Pini», como `js/piensa-envio.js`; necesita la sesión del alumno).
2. Añadir el enlace en el rincón Piensa (o como parada en `window.PIENSA`).
3. Si se quiere el techo en el Excel, ya va aplicado en la nota que se envía.
