/*
  PINICRATCH · PISTAS DE LOS RETOS (23-dic-2026, pedido del profe: «como en Programa del 1.er trimestre»)
  ------------------------------------------------------------------------------------------------------
  Las usa pinicratch-entregar.js en el modo reto (?reto=B1…B6 de 6.º y P1…P4 de 5.º):
    · Al pulsar «🔍 Comprobar», si falta algo, sale un consejo para lo primero que falta.
    · Botón «💡 Pista» (x3) para la ruta que está haciendo (la primera sin completar):
        1) la idea · 2) los bloques que necesita y dónde están · 3) un guion de ejemplo casi completo
           (los huecos ¿…? los pone el alumno: es su proyecto).
    · A partir del 2.º «Comprobar» sin avanzar, el botón 💡 parpadea.
  Formato de un bloque del guion: [categoría, texto, sangría]. Categorías: ev (Eventos), mov (Movimiento),
  ap (Apariencia), son (Sonido), con (Control), sen (Sensores), var (Variables), mus (Música).
  Para cambiar una pista, edita su texto aquí; no hace falta tocar nada más.
*/
(function (raiz) {
  "use strict";
  const CAT = {
    ev: ["Eventos", "#ffbf00", "#000"], mov: ["Movimiento", "#4c97ff", "#fff"], ap: ["Apariencia", "#9966ff", "#fff"],
    son: ["Sonido", "#cf63cf", "#fff"], con: ["Control", "#ffab19", "#000"], sen: ["Sensores", "#5cb1d6", "#fff"],
    var: ["Variables", "#ff8c1a", "#fff"], mus: ["Música (extensión)", "#0fbd8c", "#fff"]
  };
  const VIDEO_BUCLE = { url: "https://www.youtube.com/watch?v=fwOgu-FVP3w", txt: "¿Qué es un bucle?" };
  const VIDEO_ALGORITMO = { url: "https://www.youtube.com/watch?v=9ImFVrOy-U4", txt: "¿Qué es un algoritmo?" };

  // Consejo corto para cada comprobación que falla (mismo orden que las rutas de pinicratch-rubricas.js).
  // PISTAS[reto][ruta] = { consejos: [uno por comprobación], idea, bloques: [[cat, texto]], guion: [[cat, texto, sangría]], video }
  const PISTAS = {
    /* ---------------- 6.º ---------------- */
    B1: [
      { consejos: ["Cada letra es un objeto distinto y necesita SU guion. Haz clic en la letra (abajo, en la lista de objetos) y arrastra «al hacer clic en este objeto».", "Dentro del guion de cada letra pon «sumar al efecto color 25».", "Añade también «girar ↻ 15 grados» (o más) en cada letra."],
        idea: "Cada letra tiene que saber qué hacer cuando la pulsas. Empieza con una letra, pruébala y luego copia su guion a las demás (arrástralo encima de la otra letra en la lista de objetos).",
        bloques: [["ev", "al hacer clic en este objeto"], ["ap", "sumar al efecto color 25"], ["mov", "girar ↻ 15 grados"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["ap", "sumar al efecto color ¿…?", 0], ["mov", "girar ↻ ¿…? grados", 0]], video: VIDEO_ALGORITMO },
      { consejos: ["En la pestaña Sonidos de cada letra elige un sonido y añade «iniciar sonido» a su guion.", "Usa «cambiar tamaño por 10» y después «esperar 0.2» y «cambiar tamaño por -10» para que crezca y vuelva."],
        idea: "Al pulsar la letra, que además suene y se haga grande un momento. Así parece que salta.",
        bloques: [["son", "iniciar sonido …"], ["ap", "cambiar tamaño por 10"], ["con", "esperar 0.2 segundos"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["son", "iniciar sonido ¿…?", 0], ["ap", "cambiar tamaño por 20", 0], ["con", "esperar 0.2 segundos", 0], ["ap", "cambiar tamaño por ¿…?", 0]] },
      { consejos: ["Empieza un guion con «al presionar tecla espacio».", "Debajo pon «deslizar en 1 segs a x: … y: …» para que la letra se mueva.", "Una de las letras dice «hola» en la lengua del país con «decir … durante 2 segundos»."],
        idea: "Con una tecla todas las letras se mueven a la vez. Cada letra necesita su propio guion con la misma tecla.",
        bloques: [["ev", "al presionar tecla espacio"], ["mov", "deslizar en 1 segs a x: y:"], ["ap", "decir ¡Ciao! durante 2 segundos"]],
        guion: [["ev", "al presionar tecla ¿…?", 0], ["mov", "deslizar en 1 segs a x: ¿…? y: ¿…?", 0], ["ap", "decir ¿hola en su lengua? durante 2 segundos", 0]] }
    ],
    B2: [
      { consejos: ["Pulsa «Elige un fondo» (abajo a la derecha) y escoge uno que recuerde a tu país.", "Haz un guion por flecha: «al presionar tecla flecha derecha» + «sumar a x 10». Repite con las otras flechas.", "Añade «siguiente disfraz» en los guiones de las flechas."],
        idea: "Un guion para cada flecha. La derecha suma a x, la izquierda resta a x, arriba suma a y, abajo resta a y.",
        bloques: [["ev", "al presionar tecla flecha derecha"], ["mov", "sumar a x 10"], ["mov", "sumar a y 10"], ["ap", "siguiente disfraz"]],
        guion: [["ev", "al presionar tecla flecha derecha", 0], ["mov", "sumar a x 10", 0], ["ap", "siguiente disfraz", 0], ["ev", "al presionar tecla flecha izquierda", 0], ["mov", "sumar a x ¿…?", 0], ["ap", "siguiente disfraz", 0]] },
      { consejos: ["Usa «deslizar en 2 segs a x: … y: …» para ir de la capital al monumento.", "Para que ande: «repetir 10» con «siguiente disfraz», «mover 10 pasos» y «esperar 0.1» dentro."],
        idea: "Andar es cambiar de disfraz muchas veces mientras te mueves: eso es un bucle.",
        bloques: [["mov", "deslizar en 2 segs a x: y:"], ["con", "repetir 10"], ["ap", "siguiente disfraz"], ["con", "esperar 0.1 segundos"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["mov", "ir a x: ¿capital? y: ¿…?", 0], ["con", "repetir ¿…?", 0], ["ap", "siguiente disfraz", 1], ["mov", "mover 10 pasos", 1], ["con", "esperar 0.1 segundos", 1], ["mov", "deslizar en 2 segs a x: ¿monumento? y: ¿…?", 0]], video: VIDEO_BUCLE },
      { consejos: ["Pon 3 bloques «decir … durante 2 segundos» con 3 datos de tu dossier.", "Después de hablar, que salga volando: «deslizar en 1 segs a x: 0 y: 200» o «repetir» con «sumar a y 10»."],
        idea: "Primero habla (3 datos, uno detrás de otro) y, al terminar, se va volando hacia arriba.",
        bloques: [["ap", "decir … durante 2 segundos"], ["mov", "deslizar en 1 segs a x: y:"], ["con", "repetir 20"], ["mov", "sumar a y 10"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["ap", "decir ¿dato 1? durante 2 segundos", 0], ["ap", "decir ¿dato 2? durante 2 segundos", 0], ["ap", "decir ¿dato 3? durante 2 segundos", 0], ["con", "repetir 20", 0], ["mov", "sumar a y 10", 1]] }
    ],
    B3: [
      { consejos: ["Los dos personajes necesitan hablar: cada uno con su «decir … durante 2 segundos».", "Necesitas 2 preguntas (reportero) y 2 respuestas (entrevistado): 4 bloques «decir» en total.", "Para que no hablen a la vez, el que contesta empieza con «esperar 2 segundos» antes de decir."],
        idea: "Es como una obra de teatro: mientras uno habla, el otro espera. Suma los segundos para saber cuánto esperar.",
        bloques: [["ap", "decir … durante 2 segundos"], ["con", "esperar 2 segundos"]],
        guion: [["ev", "al hacer clic en 🏁  (reportero)", 0], ["ap", "decir ¿pregunta 1? durante 2 segundos", 0], ["con", "esperar 2 segundos", 0], ["ap", "decir ¿pregunta 2? durante 2 segundos", 0], ["ev", "al hacer clic en 🏁  (entrevistado)", 0], ["con", "esperar 2 segundos", 0], ["ap", "decir ¿respuesta 1? durante 2 segundos", 0], ["con", "esperar ¿…? segundos", 0], ["ap", "decir ¿respuesta 2? durante 2 segundos", 0]] },
      { consejos: ["Añade 2 fondos (redacción y país) y usa «cambiar fondo a …».", "Pon un guion «al hacer clic en este objeto» en un personaje para que reaccione."],
        idea: "La entrevista empieza en la redacción y luego viaja al país: cambia el fondo en el momento justo.",
        bloques: [["ap", "cambiar fondo a …"], ["ev", "al hacer clic en este objeto"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["ap", "cambiar fondo a ¿redacción?", 0], ["con", "esperar ¿…? segundos", 0], ["ap", "cambiar fondo a ¿país?", 0], ["ev", "al hacer clic en este objeto", 0], ["ap", "decir ¡Hola! durante 2 segundos", 0]] },
      { consejos: ["El reportero usa «enviar pregunta y esperar» y el entrevistado «al recibir pregunta».", "Haz una segunda escena: cambia el fondo otra vez o usa «cuando el fondo cambie a …»."],
        idea: "Los mensajes son avisos: uno dice «¡ahora tú!» y el otro solo habla cuando lo recibe. Así no hace falta contar segundos.",
        bloques: [["ev", "enviar mensaje y esperar"], ["ev", "al recibir mensaje"], ["ev", "cuando el fondo cambie a …"]],
        guion: [["ev", "al hacer clic en 🏁  (reportero)", 0], ["ap", "decir ¿pregunta? durante 2 segundos", 0], ["ev", "enviar ¿pregunta1? y esperar", 0], ["ev", "al recibir ¿pregunta1?  (entrevistado)", 0], ["ap", "decir ¿respuesta? durante 2 segundos", 0], ["ev", "cuando el fondo cambie a ¿escena 2?", 0]] }
    ],
    B4: [
      { consejos: ["Pulsa «Añadir extensión» (abajo a la izquierda) → Música y usa «tocar tambor … durante 0.25 tiempos».", "Mete el tambor dentro de «repetir 8» para que sea un ritmo.", "Empieza el guion con un evento: «al hacer clic en este objeto» o «al presionar tecla»."],
        idea: "Un ritmo es el mismo golpe muchas veces: en lugar de copiar el bloque, mételo en un bucle.",
        bloques: [["ev", "al hacer clic en este objeto"], ["con", "repetir 8"], ["mus", "tocar tambor (1) caja durante 0.25 tiempos"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["con", "repetir ¿…?", 0], ["mus", "tocar tambor ¿…? durante 0.25 tiempos", 1], ["mus", "tocar tambor ¿…? durante 0.25 tiempos", 1]], video: VIDEO_BUCLE },
      { consejos: ["Usa 8 bloques «tocar nota … durante 0.5 tiempos» seguidos.", "Elige instrumento con «fijar instrumento a …» al principio.", "Que el instrumento se anime: «siguiente disfraz» o «cambiar tamaño»."],
        idea: "Una melodía es una secuencia de notas. Pulsa el número de la nota para ver el teclado y elegirla.",
        bloques: [["mus", "fijar instrumento a (1) Piano"], ["mus", "tocar nota 60 durante 0.5 tiempos"], ["ap", "siguiente disfraz"]],
        guion: [["ev", "al presionar tecla espacio", 0], ["mus", "fijar instrumento a ¿…?", 0], ["ap", "siguiente disfraz", 0], ["mus", "tocar nota 60 durante 0.5 tiempos", 0], ["mus", "tocar nota 62 durante 0.5 tiempos", 0], ["mus", "tocar nota ¿…? durante 0.5 tiempos", 0], ["mus", "… hasta 8 notas", 0]] },
      { consejos: ["El Himno empieza: mi mi fa sol sol fa mi re. En el teclado de la nota: mi = 64, fa = 65, sol = 67, re = 62."],
        idea: "Copia las notas de la tabla, en orden. Si suena raro, revisa la nota que falla y cambia solo esa.",
        bloques: [["mus", "tocar nota 64 durante 0.5 tiempos"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["mus", "tocar nota 64 (mi)", 0], ["mus", "tocar nota 64 (mi)", 0], ["mus", "tocar nota 65 (fa)", 0], ["mus", "tocar nota 67 (sol)", 0], ["mus", "tocar nota ¿…? (sol)", 0], ["mus", "tocar nota ¿…? (fa)", 0], ["mus", "tocar nota ¿…? (mi)", 0], ["mus", "tocar nota ¿…? (re)", 0]] }
    ],
    B5: [
      { consejos: ["Tu objeto empieza con «al recibir ir a …» y el mensaje se llama exactamente «ir a» + tu país (p. ej. «ir a Italia»).", "Dentro de ese guion pon «cambiar fondo a …» con el fondo de tu país.", "Tu objeto cuenta 3 datos con 3 bloques «decir … durante 2 segundos»."],
        idea: "Tu objeto está dormido hasta que llega su mensaje. Para probarlo solo, pon un botón provisional que envíe «ir a tu país».",
        bloques: [["ev", "al recibir ir a …"], ["ap", "cambiar fondo a …"], ["ap", "decir … durante 2 segundos"], ["ev", "enviar ir a … (para probar)"]],
        guion: [["ev", "al recibir ir a ¿tu país?", 0], ["ap", "cambiar fondo a ¿tu país?", 0], ["ap", "mostrar", 0], ["ap", "decir ¿dato 1? durante 2 segundos", 0], ["ap", "decir ¿dato 2? durante 2 segundos", 0], ["ap", "decir ¿dato sostenible? durante 2 segundos", 0]] },
      { consejos: ["Dentro de «al recibir ir a …», que tu guía se mueva: «deslizar», «mover» o «siguiente disfraz»."],
        idea: "Mientras habla, que se pasee: pon el movimiento entre un dato y otro.",
        bloques: [["mov", "deslizar en 1 segs a x: y:"], ["ap", "siguiente disfraz"]],
        guion: [["ev", "al recibir ir a ¿tu país?", 0], ["ap", "decir ¿dato 1? durante 2 segundos", 0], ["mov", "deslizar en 1 segs a x: ¿…? y: ¿…?", 0], ["ap", "siguiente disfraz", 0], ["ap", "decir ¿dato 2? durante 2 segundos", 0]] },
      { consejos: ["Al terminar de hablar, «enviar volver» para que el avión regrese.", "El dato sostenible aparece con un efecto: «mostrar» o «sumar al efecto desvanecer -10» dentro de un «repetir»."],
        idea: "Cierra tu escena avisando a los demás con el mensaje «volver».",
        bloques: [["ev", "enviar volver"], ["ap", "dar al efecto desvanecer el valor 100"], ["con", "repetir 10"], ["ap", "sumar al efecto desvanecer -10"]],
        guion: [["ap", "dar al efecto desvanecer el valor 100", 0], ["ap", "mostrar", 0], ["con", "repetir 10", 0], ["ap", "sumar al efecto desvanecer ¿…?", 1], ["ap", "decir ¿dato sostenible? durante 2 segundos", 0], ["ev", "enviar volver", 0]] }
    ],
    B6: [
      { consejos: ["Cada punto de país necesita «al hacer clic en este objeto».", "Al pulsar el punto, «enviar ir a …» con el nombre exacto del país.", "El avión, «al recibir ir a …», hace «deslizar en 2 segs a …» hasta el país."],
        idea: "El punto avisa (envía el mensaje) y el avión, al recibirlo, vuela. Cada uno hace su parte.",
        bloques: [["ev", "al hacer clic en este objeto"], ["ev", "enviar ir a …"], ["ev", "al recibir ir a …"], ["mov", "deslizar en 2 segs a x: y:"]],
        guion: [["ev", "al hacer clic en este objeto  (punto de Italia)", 0], ["ev", "enviar ir a Italia", 0], ["ev", "al recibir ir a Italia  (avión)", 0], ["mov", "deslizar en 2 segs a x: ¿…? y: ¿…?", 0]] },
      { consejos: ["El avión necesita «al recibir volver» con un «deslizar» hasta Mojados.", "Al pulsar la bandera verde, que suene la sintonía: «al hacer clic en 🏁» + «tocar sonido hasta que termine»."],
        idea: "Cuando un viajero termina envía «volver»: el avión lo escucha y regresa a casa.",
        bloques: [["ev", "al recibir volver"], ["mov", "deslizar en 2 segs a x: y:"], ["son", "tocar sonido … hasta que termine"]],
        guion: [["ev", "al recibir volver  (avión)", 0], ["mov", "deslizar en 2 segs a x: ¿Mojados? y: ¿…?", 0], ["ev", "al hacer clic en 🏁", 0], ["son", "tocar sonido ¿sintonía? hasta que termine", 0]] },
      { consejos: ["Usa «preguntar … y esperar» para hacer una pregunta del país.", "Crea una variable «puntos» y usa «si respuesta = … entonces» + «sumar a puntos 1»."],
        idea: "La respuesta del jugador se guarda en el bloque «respuesta». Compárala con la buena y, si acierta, suma un punto.",
        bloques: [["sen", "preguntar … y esperar"], ["con", "si … entonces"], ["sen", "respuesta"], ["var", "sumar a puntos 1"]],
        guion: [["ev", "al recibir volver", 0], ["sen", "preguntar ¿Capital de Italia? y esperar", 0], ["con", "si respuesta = ¿…? entonces", 0], ["var", "sumar a puntos 1", 1], ["ap", "decir ¡Correcto! durante 2 segundos", 1]] }
    ],
    /* ---------------- 5.º ---------------- */
    P1: [
      { consejos: ["Cada letra es un objeto distinto y necesita SU guion. Haz clic en la letra (abajo, en la lista de objetos) y arrastra «al hacer clic en este objeto» (Eventos, amarillo).", "Debajo pon «sumar al efecto color 25» (Apariencia, morado)."],
        idea: "Empieza con una letra: ponle su guion y pruébala pulsándola. Cuando funcione, arrastra el guion encima de las otras letras (en la lista de objetos) y se copia.",
        bloques: [["ev", "al hacer clic en este objeto"], ["ap", "sumar al efecto color 25"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["ap", "sumar al efecto color ¿…?", 0]], video: VIDEO_ALGORITMO },
      { consejos: ["Añade «girar ↻ 15 grados» (Movimiento, azul) o «cambiar tamaño por 10» (Apariencia) al guion de cada letra."],
        idea: "Al pulsar la letra, que además gire o crezca. Pruébalo y elige el número que más te guste.",
        bloques: [["mov", "girar ↻ 15 grados"], ["ap", "cambiar tamaño por 10"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["ap", "sumar al efecto color 25", 0], ["mov", "girar ↻ ¿…? grados", 0]] },
      { consejos: ["En cada letra, «iniciar sonido …» (Sonido, rosa). Puedes elegir sonidos en la pestaña Sonidos."],
        idea: "Que cada letra suene distinta: ¡tu país hace música!",
        bloques: [["son", "iniciar sonido …"]],
        guion: [["ev", "al hacer clic en este objeto", 0], ["ap", "sumar al efecto color 25", 0], ["mov", "girar ↻ 15 grados", 0], ["son", "iniciar sonido ¿…?", 0]] }
    ],
    P2: [
      { consejos: ["Pulsa «Elige un fondo» (abajo a la derecha) y escoge uno que recuerde al país.", "Arrastra «al hacer clic en 🏁» (Eventos) y debajo «decir … durante 2 segundos» (Apariencia)."],
        idea: "La bandera verde es el «¡empieza!» del proyecto. Lo que pongas debajo pasa al pulsarla.",
        bloques: [["ev", "al hacer clic en 🏁"], ["ap", "decir ¡Hola! durante 2 segundos"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["ap", "decir ¿Bonjour, Ciao, Hallo…? durante 2 segundos", 0]], video: VIDEO_ALGORITMO },
      { consejos: ["Haz un guion para cada flecha: «al presionar tecla flecha derecha» + «sumar a x 10». Al menos 2 flechas."],
        idea: "Derecha suma a x, izquierda resta a x (pon -10). Arriba y abajo cambian y.",
        bloques: [["ev", "al presionar tecla flecha derecha"], ["mov", "sumar a x 10"], ["mov", "sumar a y 10"]],
        guion: [["ev", "al presionar tecla flecha derecha", 0], ["mov", "sumar a x 10", 0], ["ev", "al presionar tecla flecha izquierda", 0], ["mov", "sumar a x ¿…?", 0]] },
      { consejos: ["Añade «siguiente disfraz» (Apariencia) en los guiones de las flechas."],
        idea: "Pini tiene varios disfraces: si cambia de disfraz al moverse, parece que anda.",
        bloques: [["ap", "siguiente disfraz"]],
        guion: [["ev", "al presionar tecla flecha derecha", 0], ["mov", "sumar a x 10", 0], ["ap", "siguiente disfraz", 0]] }
    ],
    P3: [
      { consejos: ["Arrastra «al hacer clic en 🏁», debajo «repetir 10» (Control, naranja) y DENTRO «girar ↻ 36 grados»."],
        idea: "En lugar de poner 10 veces «girar», mételo dentro de un «repetir». ¡Es un bucle! (10 × 36 = una vuelta entera).",
        bloques: [["ev", "al hacer clic en 🏁"], ["con", "repetir 10"], ["mov", "girar ↻ 36 grados"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["con", "repetir ¿…?", 0], ["mov", "girar ↻ ¿…? grados", 1]], video: VIDEO_BUCLE },
      { consejos: ["En 2 letras: «al hacer clic en 🏁» + «por siempre» y dentro «sumar al efecto color 5» y «esperar 0.1 segundos»."],
        idea: "«Por siempre» no para nunca (hasta que pulsas la señal roja de parar).",
        bloques: [["con", "por siempre"], ["ap", "sumar al efecto color 5"], ["con", "esperar 0.1 segundos"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["con", "por siempre", 0], ["ap", "sumar al efecto color ¿…?", 1], ["con", "esperar 0.1 segundos", 1]] },
      { consejos: ["«al presionar tecla espacio» + «repetir 2» y dentro «sumar a y 30», «esperar 0.2», «sumar a y -30»."],
        idea: "Saltar es subir y bajar. Lo que sube (+30) tiene que bajar lo mismo (-30).",
        bloques: [["ev", "al presionar tecla espacio"], ["con", "repetir 2"], ["mov", "sumar a y 30"], ["con", "esperar 0.2 segundos"]],
        guion: [["ev", "al presionar tecla espacio", 0], ["con", "repetir ¿…?", 0], ["mov", "sumar a y 30", 1], ["con", "esperar 0.2 segundos", 1], ["mov", "sumar a y ¿…?", 1]] }
    ],
    P4: [
      { consejos: ["Pulsa «Elige un fondo» y escoge un paisaje del país.", "«al hacer clic en 🏁» y debajo 2 bloques «decir … durante 2 segundos» con 2 cosas del país."],
        idea: "Piensa antes las 2 cosas que vas a contar (capital, comida, monumento…) y escríbelas bien.",
        bloques: [["ev", "al hacer clic en 🏁"], ["ap", "decir … durante 2 segundos"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["ap", "decir ¿cosa 1? durante 2 segundos", 0], ["ap", "decir ¿cosa 2? durante 2 segundos", 0]], video: VIDEO_ALGORITMO },
      { consejos: ["Usa «deslizar en 1 segs a x: … y: …» (Movimiento) para que el personaje se pasee."],
        idea: "Mueve el personaje con el ratón al sitio donde quieres que llegue: el bloque «deslizar» copia esas x e y.",
        bloques: [["mov", "ir a x: y:"], ["mov", "deslizar en 1 segs a x: y:"]],
        guion: [["ev", "al hacer clic en 🏁", 0], ["mov", "ir a x: ¿…? y: ¿…?", 0], ["ap", "decir ¿cosa 1? durante 2 segundos", 0], ["mov", "deslizar en 1 segs a x: ¿…? y: ¿…?", 0], ["ap", "decir ¿cosa 2? durante 2 segundos", 0]] },
      { consejos: ["Añade «iniciar sonido …» (Sonido).", "Añade un segundo fondo y usa «cambiar fondo a …» (Apariencia)."],
        idea: "Al final de la postal, suena algo y cambia el paisaje: ¡fin de la postal!",
        bloques: [["son", "iniciar sonido …"], ["ap", "cambiar fondo a …"]],
        guion: [["ap", "decir ¿cosa 2? durante 2 segundos", 0], ["son", "iniciar sonido ¿…?", 0], ["ap", "cambiar fondo a ¿otro paisaje?", 0]] }
    ]
  };

  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bloque = ([c, t, s]) => { const k = CAT[c] || CAT.con; return `<span class="pp-blq" style="background:${k[1]};color:${k[2]};margin-left:${(s || 0) * 22}px">${esc(t).replace(/¿…\?|¿[^?]*\?/g, (m) => `<em class="pp-hueco">${m}</em>`)}</span>`; };

  // Ruta que toca (primera sin completar) y primera comprobación que falla.
  function queFalta(r) {
    const k = r.rutas.findIndex((x) => !x.completa);
    if (k < 0) return null;
    return { ruta: k, item: r.rutas[k].items.findIndex((x) => !x.ok) };
  }
  // Consejo para el panel de «Comprobar».
  function consejo(reto, r) {
    const f = queFalta(r), P = PISTAS[reto];
    if (!f || !P || !P[f.ruta]) return "";
    const txt = (P[f.ruta].consejos || [])[f.item] || P[f.ruta].idea;
    return `<div class="pp-consejo"><b>🔎 Lo siguiente:</b> ${esc(r.rutas[f.ruta].items[f.item].texto)}.<br>${esc(txt)}</div>`;
  }
  // Pista de nivel 1-3 para la ruta que toca.
  function pista(reto, r, nivel) {
    const f = queFalta(r), P = PISTAS[reto];
    if (!f) return `<h3>¡Has completado las tres rutas! 🎉</h3><p>No te hacen falta pistas: entrégalo a tu profe.</p>`;
    const p = P && P[f.ruta]; if (!p) return "";
    const nom = r.rutas[f.ruta].nombre.toLowerCase();
    let h = `<h3>💡 Pista ${nivel} de 3 · ruta ${esc(nom)}</h3><p class="pp-idea">${esc(p.idea)}</p>`;
    if (nivel >= 2) h += `<p class="pp-tit">Los bloques que necesitas:</p><div class="pp-lista">${p.bloques.map((b) => `<div>${bloque(b)} <small>${esc((CAT[b[0]] || CAT.con)[0])}</small></div>`).join("")}</div>`;
    if (nivel >= 3) h += `<p class="pp-tit">Un guion de ejemplo (completa los huecos <em class="pp-hueco">¿…?</em> a tu manera):</p><div class="pp-guion">${p.guion.map((b) => `<div>${bloque(b)}</div>`).join("")}</div>`;
    if (p.video) h += `<p class="pp-video">📺 <a href="${p.video.url}" target="_blank" rel="noopener">Vídeo: ${esc(p.video.txt)}</a></p>`;
    h += nivel < 3 ? `<p class="pc-ayuda">¿Sigues atascado? Vuelve a pulsar «💡 Pista» para ver más.</p>` : `<p class="pc-ayuda">Es solo un ejemplo: tu proyecto puede ser distinto. Pulsa «🔍 Comprobar» para ver si ya está.</p>`;
    return h;
  }
  const api = { PISTAS, consejo, pista, queFalta };
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.PinicratchPistas = api;
})(typeof window !== "undefined" ? window : this);
