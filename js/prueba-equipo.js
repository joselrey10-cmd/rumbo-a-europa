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
    // 21-dic: 10 más para mejorar el ambiente entre compañeros.
    ["💬", "Dile a un compañero algo que hace muy bien."],
    ["🫶", "Da las gracias a alguien de clase por algo que haya hecho por ti."],
    ["😊", "Siéntate un momento con alguien con quien casi no hablas y pregúntale qué tal está."],
    ["🧑‍🏫", "Ayuda a un compañero que esté atascado, sin darle la solución: solo pistas."],
    ["🌟", "Escribe en un papel una frase bonita para un compañero y dásela."],
    ["🤜", "Inventa con tu compañero de al lado un gesto de equipo y usadlo hoy al acabar cada reto."],
    ["😄", "Cuenta a tu mesa un chiste bueno (¡de los que no hacen daño a nadie!)."],
    ["🎤", "Presenta a un compañero al resto de tu mesa diciendo tres cosas buenas de él o ella."],
    ["🤲", "Pregunta a un compañero que lo esté pasando mal si necesita ayuda o compañía."],
    ["🏅", "Elige a alguien que se haya esforzado mucho hoy y pide un aplauso para él o ella."],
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
