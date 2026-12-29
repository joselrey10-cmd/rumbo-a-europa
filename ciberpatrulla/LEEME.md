# Ciberpatrulla Pini (juego de ciberseguridad, 5.º y 6.º)

Juego propio de Rumbo a Europa (no es una copia de ningún otro juego). Lo guían Pini, la mascota del cole, y los personajes del plan lector del centro: Caramelo, Cartonio, Max y Frijolito.

## Repartido por paradas de Piensa (29-dic)

Cada parada abre solo su parte: `ciberpatrulla/index.html?parada=<slug>`. Así el alumnado no lo acaba en la primera parada.

| Parada | Trimestre | Destino en la hoja |
|---|---|---|
| Contraseñas Seguras (`contrasenas`) | 1.º | Piensa · Ciberpatrulla · SA1 Contraseñas |
| La Bandeja Trampa (`bandeja`) | 2.º | Piensa · Ciberpatrulla · SA2 Bandeja Trampa |
| Detectives de la Red (`detectives`) | 2.º | Piensa · Ciberpatrulla · SA2 Detectives |
| Escudo Digital (`escudo`) | 3.º | Piensa · Ciberpatrulla · SA3 Escudo Digital |
| Redes Sociales (`redes`) | 3.º | Piensa · Ciberpatrulla · SA3 Redes Sociales |

Sin `?parada=` sale un selector con las cinco (vista previa del profe). Con `&ac=1` se ve la versión con dibujos.

Cada parada tiene **3 niveles × 5 misiones**. Las misiones 1 a 3 están en `datos.js` y la 4 y la 5 en `misiones-extra.js`. Ninguna pregunta se repite entre paradas.

## Niveles y notas

- Techos: fácil, hasta 2,5; medio, hasta 4; difícil, hasta 5.
- Nota del indicador = aciertos ÷ preguntas de ese indicador en el nivel × techo. Vale el mejor nivel.
- Solo salen los indicadores de las misiones hechas.
- Dentro de una parada, cada nivel se abre al sellar las 5 misiones del anterior con 2,5 de media o más.
- Cada pregunta se contesta una vez y los fallos cuentan.
- En «ordena» vale cualquier orden razonable: solo cuentan los pasos buenos elegidos y las reglas `antes` (por ejemplo, guardar pruebas antes de bloquear).
- El trimestre va en el destino («SA<n>»), así que el Excel pone cada parada en su trimestre. El techo de Piensa no se aplica dos veces.
- Las notas de una parada no pisan las de otra, aunque compartan indicador.

## Adaptación curricular

Para el alumnado con «Adaptación curricular» marcada (o con `&ac=1` como vista previa):

- Cada parada tiene un nivel «Con dibujos» con 2 misiones (`ac` en `datos.js`), sin techo y con los indicadores de 5.º. El informe usa los textos de `INDICADORES_AC`.
- Lee sola la pregunta, las opciones y la respuesta (sin emojis), con botones grandes, emojis, pocas palabras y nada que escribir.
- Se entra desde la página fácil de Piensa (`piensa/facil.html`, botón «🎮 Jugar»).
- La vista previa con `&ac=1` sin una sesión adaptada no envía notas.

## Progreso

- `localStorage` «rumbo-ciber-v1» → `res[curso][parada][nivel][misión]`.
- Lo jugado con la versión anterior, de un solo juego, pasa solo a su parada: clave → Contraseñas, buzón → Bandeja, web y bulos → Detectives, datos y patio → Redes.
- Las notas enviadas se guardan por parada. «Mis notas» usa la clave `ciber-<curso>-<parada>|<indicador>`.

## Integración

- `index.html` carga `ciberpatrulla/datos.js` y `misiones-extra.js`.
- En `js/profe.js` hay una entrada voluntaria por parada (también en adaptación). Las mismas entradas se usan en `js/rincones.js` (Mis notas) y en `js/familias.js` (como «extra»).
- Las paradas de Piensa (`piensa/<slug>.html`, entrada «Juego Ciberpatrulla Pini» de `VIDS`) enlazan a su parte del juego.
