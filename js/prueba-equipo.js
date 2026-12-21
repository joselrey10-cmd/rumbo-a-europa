/* Prueba en equipo (21-dic): al terminar los retos finales (última pantalla de cada aventura de Programa y
   último reto de cada modalidad de Robótica) ya no se enseña un código, sino una prueba para hacer en clase.
   Para cambiar las pruebas, edita la lista: cada línea es una prueba (emoji + texto). */
(function () {
  window.PRUEBAS_EQUIPO = window.PRUEBAS_EQUIPO || [
    ["🤗", "Dale un abrazo a un compañero o compañera que te haya ayudado."],
    ["💃", "Baila 10 segundos con un profesor o profesora."],
    ["🖐️", "Choca los cinco con tres compañeros de clase."],
    ["🤝", "Prepara con un compañero un saludo especial y enseñádselo al profe."],
    ["🎉", "Celebra el reto con tu equipo: ¡haced una ola entre todos!"],
    ["🗣️", "Explica a un compañero cómo has resuelto el último reto."],
    ["🌍", "Saluda a un compañero en el idioma de uno de los países que has visitado."],
    ["👏", "Pide a tu mesa un aplauso de 5 segundos para todo el equipo."],
    ["🕺", "Inventa con un compañero un paso de baile de la victoria."],
    ["🙌", "Busca a alguien que aún no haya terminado y anímale con una frase bonita."],
    // 21-dic: 10 más, divertidas y para mejorar el ambiente entre compañeros.
    ["🤖", "Haz de robot: un compañero te da órdenes («avanza 2, gira a la derecha») hasta llevarte a la mesa del profe."],
    ["🪞", "Juego del espejo: imita 10 segundos los gestos de un compañero... ¡sin reíros!"],
    ["📣", "Inventad en tu mesa un grito de equipo de 4 palabras y decidlo todos a la vez (¡bajito!)."],
    ["🐿️", "Celebra la victoria como lo haría Pini y que un compañero adivine qué estás haciendo."],
    ["😂", "Intenta hacer reír a un compañero en 10 segundos sin tocarle. Luego le toca a él o a ella."],
    ["🗿", "Tú y un compañero: posad como estatuas de campeones hasta que el profe os vea."],
    ["🦸", "Ponle a un compañero un nombre de superhéroe por algo que hace genial y díselo."],
    ["🐢", "Choca los cinco con alguien... ¡a cámara lenta y con efectos de sonido!"],
    ["📸", "Posad tú y un compañero como para la foto de pasaporte más rara de Europa."],
    ["🥇", "Entrega a un compañero una medalla imaginaria con un discurso de 10 segundos."],
  ];

  // Escoge una prueba al azar sin repetir la última que salió en este ordenador.
  function elegir() {
    const L = window.PRUEBAS_EQUIPO;
    let ult = -1;
    try { ult = Number(localStorage.getItem("rumbo-prueba-ultima")); } catch (e) {}
    let i = Math.floor(Math.random() * L.length);
    if (L.length > 1 && i === ult) i = (i + 1) % L.length;
    try { localStorage.setItem("rumbo-prueba-ultima", String(i)); } catch (e) {}
    return L[i];
  }

  // Devuelve el HTML de la tarjeta. «que» = lo que se ha terminado (p. ej. «la Aventura Occidental»).
  window.PruebaEquipo = {
    html(que) {
      const [emoji, texto] = elegir();
      return `<div class="codigo-desbloqueo prueba-equipo"><p>🏁 <b>¡Has terminado ${que}! Prueba en equipo</b></p>
        <div class="prueba-emoji" aria-hidden="true">${emoji}</div><strong class="prueba-texto">${texto}</strong>
        <p>Hazla ahora en clase y avisa a tu profe cuando la hayas hecho.</p></div>`;
    },
  };
})();
