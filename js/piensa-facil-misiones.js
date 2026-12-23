/*
  PIENSA FÁCIL · MISIONES (13-dic, pedido del profe)
  Pantallas adaptadas (adaptación curricular) de la ITV, Contraseñas seguras y Cartero digital
  (y desde el 23-dic también La Bandeja Trampa, Netiqueta y Detectives de la Red),
  parecidas a las de la versión normal pero muy sencillas: todo se pulsa, nada se escribe,
  y cada texto se puede escuchar (🔊, speechSynthesis).

  Tipos de misión:
   - explora:  una escena (ordenador, escritorio, correo…). Primero se pulsa cada parte y se lee/escucha
               para qué sirve; después, un juego «¿Dónde está…?».
   - test:     preguntas con 2-3 respuestas con dibujo. Si hay «vista», va rellenando un correo.
   - candado:  fabricar una contraseña fuerte con piezas (sin teclado).
   - carpetas: explorador muy sencillo: crear carpetas, cortar, copiar y pegar (botones o Ctrl+X, Ctrl+C, Ctrl+V).
   - clasifica: tarjetas (correos, titulares) que se meten en una de dos cajas (Lo abro / Es trampa, Verdad / Mentira).

  Uso (piensa/facil.html):
    const M = MisionesAC.montar(slug, elemento, { leer, cambio });
    M.estado() / M.aplicar(o)  → para guardar el avance (js/piensa-progreso.js)
    M.todas() → true si están todas hechas · M.nota() → 1-5 (media de las misiones)
*/
(function () {
  "use strict";
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const notaDe = (ac, n) => (!n ? 5 : ac >= n ? 5 : ac >= n - 1 ? 4 : ac >= n / 2 ? 3 : ac > 0 ? 2 : 1);

  /* ---------------- Escenas ---------------- */
  const hot = (k, nombre, cuerpo) => `<g class="hot" data-k="${k}" tabindex="0" role="button" aria-label="${esc(nombre)}">${cuerpo}</g>`;
  const SVG_PC = `<svg class="ac-pc" viewBox="0 0 640 390" role="group" aria-label="Un ordenador de mesa">
    ${hot("altavoces", "Altavoces", `<rect x="92" y="120" width="58" height="112" rx="10" fill="#3b4256"/><circle cx="121" cy="150" r="12" fill="#1c2030"/><circle cx="121" cy="198" r="20" fill="#1c2030"/>
      <rect x="490" y="120" width="58" height="112" rx="10" fill="#3b4256"/><circle cx="519" cy="150" r="12" fill="#1c2030"/><circle cx="519" cy="198" r="20" fill="#1c2030"/>`)}
    ${hot("pantalla", "Pantalla", `<rect x="170" y="44" width="300" height="190" rx="10" fill="#2d3748"/><rect x="182" y="56" width="276" height="160" rx="4" fill="#5bb0e6"/>
      <path d="M182 190 l60-50 50 40 40-30 86 70 v-4 H182z" fill="#2a7a2a"/><circle cx="410" cy="90" r="16" fill="#ffcc00"/>
      <rect x="302" y="234" width="36" height="26" fill="#4a5568"/><rect x="258" y="258" width="124" height="12" rx="5" fill="#4a5568"/>`)}
    ${hot("camara", "Cámara", `<rect x="296" y="14" width="48" height="24" rx="11" fill="#222"/><circle cx="320" cy="26" r="7" fill="#4aa3ff"/><circle cx="320" cy="26" r="3" fill="#0b2a55"/>`)}
    ${hot("torre", "Torre", `<rect x="566" y="80" width="66" height="190" rx="8" fill="#525c70"/><rect x="576" y="96" width="46" height="8" rx="2" fill="#2d3445"/><rect x="576" y="112" width="46" height="8" rx="2" fill="#2d3445"/>
      <circle cx="599" cy="238" r="12" fill="#2d3445"/><path d="M599 230v8M593 234a8 8 0 1 0 12 0" fill="none" stroke="#7cf29a" stroke-width="2.5" stroke-linecap="round"/>`)}
    ${hot("teclado", "Teclado", `<rect x="150" y="292" width="310" height="76" rx="10" fill="#cbd5e0" stroke="#8a97ab" stroke-width="2"/>
      ${[0, 1, 2].map((f) => Array.from({ length: 12 }, (_, c) => `<rect x="${162 + c * 24}" y="${302 + f * 20}" width="19" height="15" rx="3" fill="#fff" stroke="#9aa6b8"/>`).join("")).join("")}
      <rect x="222" y="350" width="160" height="12" rx="3" fill="#fff" stroke="#9aa6b8"/>`)}
    ${hot("raton", "Ratón", `<ellipse cx="520" cy="330" rx="25" ry="36" fill="#cbd5e0" stroke="#8a97ab" stroke-width="2"/><path d="M520 294v26M495 322h50" stroke="#8a97ab" stroke-width="2"/><path d="M520 294 C 520 270, 470 280, 460 300" fill="none" stroke="#8a97ab" stroke-width="2"/>`)}
  </svg>`;

  const I = {
    inicio: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5" fill="#1f6feb"/><rect x="13" y="3" width="8" height="8" rx="1.5" fill="#1f6feb"/><rect x="3" y="13" width="8" height="8" rx="1.5" fill="#1f6feb"/><rect x="13" y="13" width="8" height="8" rx="1.5" fill="#1f6feb"/></svg>',
    buscar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/></svg>',
    explorador: '<svg viewBox="0 0 24 24"><path d="M2 6h8l2 2h10v11H2z" fill="#f4c542"/><path d="M2 10h20v9H2z" fill="#e0a92a"/></svg>',
    navegador: '<svg viewBox="0 0 24 24" fill="none" stroke="#1f6feb" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    word: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" fill="#2b5fb3"/><path d="M7 8l2 8 3-6 3 6 2-8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>',
    volumen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    bateria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4"/><rect x="4" y="9" width="10" height="6" fill="currentColor" stroke="none"/></svg>',
    papelera: '<svg viewBox="0 0 24 24"><path d="M4 6h16M9 6V4h6v2M6 6l1 15h10l1-15" fill="#cfd8e3" stroke="#567" stroke-width="1.6"/><path d="M10 10v8M14 10v8" stroke="#567" stroke-width="1.4"/></svg>',
    carpeta: '<svg viewBox="0 0 24 24"><path d="M2 5h8l2 2h10v12H2z" fill="#f4c542"/><path d="M2 9h20v10H2z" fill="#e7b53a"/></svg>'
  };
  const btnK = (k, nombre, dentro, cls) => `<span class="hot ${cls || ""}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(nombre)}">${dentro}</span>`;
  const ESCRITORIO = `<div class="ac-desk" role="group" aria-label="El escritorio del ordenador">
    <div class="ac-wall">
      ${btnK("papelera", "Papelera", I.papelera + "<span>Papelera</span>", "dic")}
      ${btnK("carpeta", "Carpeta Mis trabajos", I.carpeta + "<span>Mis trabajos</span>", "dic")}
      ${btnK("app", "Rumbo a Europa", '<img src="../img/pini.png" alt=""><span>Rumbo a Europa</span>', "dic")}
    </div>
    <div class="ac-bar">
      ${btnK("inicio", "Inicio", I.inicio, "tb")}${btnK("buscar", "Buscar", I.buscar, "tb")}${btnK("explorador", "Explorador de archivos", I.explorador, "tb")}${btnK("navegador", "Navegador", I.navegador, "tb")}${btnK("word", "Word", I.word, "tb")}
      <span class="sp"></span>
      ${btnK("wifi", "Wifi", I.wifi, "tb")}${btnK("volumen", "Volumen", I.volumen, "tb")}${btnK("bateria", "Batería", I.bateria, "tb")}${btnK("hora", "Fecha y hora", "<b>10:35</b><small>13/12/2026</small>", "tb reloj")}
    </div>
  </div>`;

  const CORREO = `<div class="ac-mail" role="group" aria-label="Un correo electrónico">
    <div class="ac-mail-top">✉️ Correo nuevo</div>
    ${btnK("para", "Para", "<b>Para:</b> mi.profe@educa.jcyl.es", "fila")}
    ${btnK("asunto", "Asunto", "<b>Asunto:</b> La excursión", "fila")}
    <div class="ac-mail-cuerpo">
      ${btnK("saludo", "Saludo", "Hola, profe:", "lin")}
      ${btnK("mensaje", "Mensaje", "¿Qué llevamos mañana a la excursión?", "lin")}
      ${btnK("despedida", "Despedida", "Un abrazo.", "lin")}
      ${btnK("firma", "Firma", "Pini 🐿️", "lin")}
    </div>
    <div class="ac-mail-pie">${btnK("adjuntar", "Adjuntar", "📎", "clip")}${btnK("enviar", "Enviar", "Enviar ➤", "env")}</div>
  </div>`;

  // 23-dic: escenas de Bandeja (correo trampa), Netiqueta (videollamada) y Detectives (navegador).
  const CORREO_TRAMPA = `<div class="ac-mail trampa" role="group" aria-label="Un correo trampa">
    <div class="ac-mail-top">📥 Bandeja de entrada · correo nuevo</div>
    ${btnK("de", "Quién lo envía", "<b>De:</b> premios-gratis@gana-ya.xyz", "fila")}
    ${btnK("asunto", "Asunto", "<b>Asunto:</b> ¡¡URGENTE!! Has ganado una tablet 🎁", "fila")}
    <div class="ac-mail-cuerpo">
      ${btnK("saludo", "Saludo", "Hola, usuario:", "lin")}
      ${btnK("prisa", "Prisa", "¡Corre! Solo tienes 10 minutos.", "lin")}
      ${btnK("datos", "Pide la contraseña", "Escribe aquí tu contraseña para recibir el premio.", "lin")}
      ${btnK("enlace", "Enlace", "👉 <u>PULSA AQUÍ</u>", "lin enlace")}
    </div>
    <div class="ac-mail-pie">${btnK("adjunto", "Archivo adjunto", "📎 premio.exe", "clip")}${btnK("aviso", "Avisar a un adulto", "🚩 Avisar", "env")}</div>
  </div>`;

  const VIDEOLLAMADA = `<div class="ac-call" role="group" aria-label="Una videollamada de clase">
    <div class="ac-call-top">🎥 Videollamada · Clase de 5.º</div>
    <div class="ac-call-caras">
      ${btnK("profe", "Mi profe", '<span class="cara">👩‍🏫</span><span>Profe</span>', "tile")}
      <span class="tile"><span class="cara">🦊</span><span>Zorro</span></span>
      <span class="tile"><span class="cara">🦉</span><span>Búho</span></span>
      <span class="tile yo"><span class="cara">🐿️</span><span>Yo</span></span>
    </div>
    <div class="ac-call-bar">
      ${btnK("micro", "Micrófono", "🎤", "cb")}${btnK("camara", "Cámara", "📷", "cb")}${btnK("mano", "Levantar la mano", "✋", "cb")}${btnK("chat", "Chat", "💬", "cb")}${btnK("reaccion", "Me gusta", "👍", "cb")}${btnK("colgar", "Colgar", "📞", "cb rojo")}
    </div>
  </div>`;

  const NAVEGADOR = `<div class="ac-nav" role="group" aria-label="Una página web en el navegador">
    <div class="ac-nav-tabs">${btnK("pestana", "Pestaña", "🐿️ Animales de Europa", "tab")}<span class="mas" aria-hidden="true">+</span></div>
    <div class="ac-nav-bar">
      ${btnK("atras", "Atrás", "⬅️", "nb")}${btnK("actualizar", "Actualizar", "🔄", "nb")}
      <span class="ac-nav-dir">${btnK("candado", "Candado", "🔒", "nb cand")}${btnK("direccion", "Dirección de la web", "https://animales-europa.es", "dir")}</span>
      ${btnK("descargar", "Descargar (Download)", "⬇️", "nb")}
    </div>
    <div class="ac-nav-cuerpo">
      ${btnK("noticia", "Contenido", "<b>🐿️ La ardilla roja</b><br>Vive en los bosques de Europa. Come piñas y nueces y guarda comida para el invierno.", "cont")}
      ${btnK("anuncio", "Anuncio trampa", "🎁 ¡HAS GANADO UN MÓVIL!<br><u>PULSA AQUÍ</u>", "ad")}
    </div>
  </div>`;

  /* ---------------- Misiones de cada parada ---------------- */
  const MIS = {
    itv: [
      { id: "partes", tipo: "explora", icono: "🖥️", titulo: "Las partes del ordenador", escena: SVG_PC,
        intro: "Pulsa cada parte del ordenador. Lee y escucha para qué sirve.",
        items: {
          pantalla: ["La pantalla", "Aquí vemos las letras, los dibujos y los vídeos."],
          camara: ["La cámara", "Sirve para hacer fotos y videollamadas. Nos ve."],
          altavoces: ["Los altavoces", "Por aquí sale el sonido y la música."],
          torre: ["La torre", "Es la caja del ordenador, su cerebro. Aquí está el botón de encender."],
          teclado: ["El teclado", "Sirve para escribir letras y números."],
          raton: ["El ratón", "Lo movemos para señalar y lo pulsamos para hacer clic."]
        },
        preguntas: [["teclado", "¿Con qué escribimos las letras?"], ["raton", "¿Con qué hacemos clic?"], ["altavoces", "¿Por dónde sale el sonido?"],
          ["pantalla", "¿Dónde vemos los dibujos y los vídeos?"], ["torre", "¿Dónde está el botón para encender?"], ["camara", "¿Qué parte nos ve en una videollamada?"]] },
      { id: "escritorio", tipo: "explora", icono: "🪟", titulo: "El escritorio y la barra de tareas", escena: ESCRITORIO,
        intro: "Arriba está el escritorio, con sus iconos. Abajo está la barra de tareas. Pulsa cada icono y escucha para qué sirve.",
        items: {
          papelera: ["La papelera", "Aquí van las cosas que borramos. Podemos sacarlas otra vez."],
          carpeta: ["Una carpeta", "Guarda mis trabajos ordenados, como en la mochila."],
          app: ["El icono de un programa", "Con dos clics se abre el programa. Este es Rumbo a Europa."],
          inicio: ["El botón de Inicio", "Abre el menú con todos los programas. También sirve para apagar el ordenador."],
          buscar: ["Buscar", "Escribo el nombre de algo y el ordenador lo encuentra."],
          explorador: ["El explorador de archivos", "La carpeta amarilla. Aquí veo todas mis carpetas y archivos."],
          navegador: ["El navegador", "Sirve para entrar en internet."],
          word: ["Word", "Sirve para escribir documentos."],
          wifi: ["El wifi", "Me dice si hay internet."],
          volumen: ["El volumen", "Sube o baja el sonido."],
          bateria: ["La batería", "Me dice si queda carga. Si queda poca, pongo el cargador."],
          hora: ["La fecha y la hora", "Me dice qué hora es y qué día es hoy."]
        },
        preguntas: [["volumen", "No se oye. ¿Dónde subes el sonido?"], ["navegador", "Quieres entrar en internet. ¿Qué pulsas?"], ["papelera", "¿Dónde van las cosas que borras?"],
          ["inicio", "Quieres apagar el ordenador. ¿Qué botón pulsas primero?"], ["explorador", "Quieres ver tus carpetas. ¿Qué pulsas en la barra?"], ["hora", "¿Dónde miras qué hora es?"],
          ["wifi", "¿Qué icono te dice si hay internet?"], ["bateria", "¿Qué icono te dice si queda carga?"]] },
      { id: "carpetas", tipo: "carpetas", icono: "📁", titulo: "Ordeno mis carpetas",
        intro: "Vamos a ordenar el ordenador. Sigue las tareas una a una. Puedes usar los botones de arriba o el teclado: Control C copia, Control X corta y Control V pega.",
        nombres: ["Fotos", "Lengua", "Música"],
        inicio: () => ({ n: "Este equipo", kids: [
          { n: "Escritorio", kids: [{ n: "perro.jpg", e: "🐶" }, { n: "dibujo.png", e: "🎨" }, { n: "cuento.docx", e: "📄" }] },
          { n: "Documentos", kids: [] },
          { n: "Imágenes", kids: [] }] }),
        tareas: [
          { t: "Crea una carpeta que se llame Fotos en Documentos.",
            pasos: ["Pulsa 📄 Documentos (a la izquierda).", "Pulsa 📁 Nueva carpeta.", "Elige el nombre Fotos."],
            ok: (h) => !!h.find(["Documentos", "Fotos"]) },
          { t: "Mueve el perro 🐶 a la carpeta Fotos.",
            pasos: ["Ve al 🖥️ Escritorio y pulsa el perro.", "Pulsa ✂️ Cortar (o Control X).", "Ve a Documentos y abre la carpeta Fotos.", "Pulsa 📋 Pegar (o Control V)."],
            ok: (h) => !!h.find(["Documentos", "Fotos", "perro.jpg"]) && !h.find(["Escritorio", "perro.jpg"]) },
          { t: "Copia el dibujo 🎨 en Imágenes. El dibujo se queda también en el Escritorio.",
            pasos: ["Ve al 🖥️ Escritorio y pulsa el dibujo.", "Pulsa 📄 Copiar (o Control C).", "Ve a 🖼️ Imágenes.", "Pulsa 📋 Pegar (o Control V)."],
            ok: (h) => !!h.find(["Imágenes", "dibujo.png"]) && !!h.find(["Escritorio", "dibujo.png"]) },
          { t: "Crea la carpeta Lengua en Documentos y mueve el cuento 📄 dentro.",
            pasos: ["En Documentos, pulsa 📁 Nueva carpeta y elige Lengua.", "Ve al Escritorio, pulsa el cuento y pulsa ✂️ Cortar (Control X).", "Abre Documentos › Lengua y pulsa 📋 Pegar (Control V)."],
            ok: (h) => !!h.find(["Documentos", "Lengua", "cuento.docx"]) && !h.find(["Escritorio", "cuento.docx"]) }
        ] },
      { id: "falla", tipo: "test", icono: "🔧", titulo: "Si algo falla",
        intro: "A veces el ordenador falla. ¿Qué hacemos? Elige la respuesta buena.",
        preguntas: [
          { q: "No se oye el vídeo. ¿Qué hago primero?", op: [["🔊", "Miro el volumen y lo subo", true], ["🔨", "Doy un golpe al ordenador", false]] },
          { q: "No hay internet.", op: [["📶", "Miro el wifi y aviso a mi profe", true], ["😡", "Me enfado y lo apago", false]] },
          { q: "El programa se ha quedado parado.", op: [["🙋", "Pido ayuda a mi profe", true], ["⌨️", "Aprieto muchas teclas a la vez", false]] },
          { q: "Queda poca batería.", op: [["🔌", "Pongo el cargador", true], ["💧", "Le echo agua", false]] }
        ] }
    ],

    contrasenas: [
      { id: "fuerte", tipo: "test", icono: "💪", titulo: "¿Cuál es más fuerte?",
        intro: "Una contraseña fuerte es larga y tiene mayúsculas, números y símbolos. Elige la más fuerte.",
        preguntas: [
          { q: "¿Qué contraseña es más fuerte?", op: [["🔒", "1234", false], ["🔒", "Pini-Sol-7!", true]] },
          { q: "¿Qué contraseña es más fuerte?", op: [["🔒", "Luna#Roja9", true], ["🔒", "pepe", false]] },
          { q: "¿Qué contraseña es más fuerte?", op: [["🔒", "Mi nombre", false], ["🔒", "Ardilla?Salta8", true]] },
          { q: "¿Qué contraseña es más fuerte?", op: [["🔒", "aaaaaa", false], ["🔒", "Bici!Verde5", true]] }
        ] },
      { id: "fabrica", tipo: "candado", icono: "🔐", titulo: "Fabrico una contraseña",
        intro: "Pulsa las piezas para hacer una contraseña fuerte. Necesita 8 letras o más, una mayúscula, un número y un símbolo. ¡Sin tu nombre!",
        piezas: [{ t: "sol" }, { t: "luna" }, { t: "Pini" }, { t: "ARDILLA" }, { t: "7" }, { t: "25" }, { t: "!" }, { t: "#" }, { t: "?" },
          { t: "Leo", ver: "😀 tu nombre", mal: "Tu nombre es fácil de adivinar." }, { t: "1234", mal: "1234 es muy fácil de adivinar." }] },
      { id: "quehago", tipo: "test", icono: "🤫", titulo: "¿Qué hago?",
        intro: "La contraseña es un secreto. ¿Qué hacemos en cada caso?",
        preguntas: [
          { q: "Un amigo te pide tu contraseña.", op: [["🤫", "No se la digo. Es secreta.", true], ["📢", "Se la digo.", false]] },
          { q: "Has terminado en el ordenador del cole.", op: [["🚪", "Pulso «Salir» y cierro la sesión", true], ["🏃", "Me voy y lo dejo abierto", false]] },
          { q: "¿Dónde escribo mi contraseña?", op: [["🔐", "Solo en la casilla para entrar", true], ["📝", "En un papel pegado en la pantalla", false]] },
          { q: "¿Quién puede saber mi contraseña?", op: [["👨‍👩‍👧", "Mi familia y mi profe", true], ["🌍", "Todo el mundo", false]] },
          { q: "Se me olvida la contraseña.", op: [["🙋", "Se lo digo a mi profe o a mi familia", true], ["🎲", "Pruebo muchas al azar", false]] }
        ] }
    ],

    cartero: [
      { id: "partes", tipo: "explora", icono: "✉️", titulo: "Las partes del correo", escena: CORREO,
        intro: "Este es un correo electrónico. Pulsa cada parte y escucha cómo se llama.",
        items: {
          para: ["Para", "Aquí va la dirección de la persona que recibe el correo."],
          asunto: ["El asunto", "Dice en pocas palabras de qué trata el correo."],
          saludo: ["El saludo", "Empezamos con «Hola»."],
          mensaje: ["El mensaje", "Lo que queremos contar o preguntar."],
          despedida: ["La despedida", "Terminamos con «Adiós» o «Un abrazo»."],
          firma: ["La firma", "Nuestro nombre, para que sepan quién escribe."],
          adjuntar: ["El clip", "Sirve para poner un archivo o una foto en el correo. Se llama adjuntar."],
          enviar: ["Enviar", "Manda el correo. En inglés pone «Send»."]
        },
        preguntas: [["asunto", "¿Dónde pone de qué trata el correo?"], ["saludo", "¿Dónde está el saludo?"], ["adjuntar", "¿Qué pulsas para poner una foto?"],
          ["enviar", "¿Qué pulsas para mandar el correo?"], ["para", "¿Dónde va la dirección de mi profe?"], ["despedida", "¿Dónde está la despedida?"], ["firma", "¿Dónde está el nombre de quien escribe?"]] },
      { id: "escribo", tipo: "test", icono: "📝", titulo: "Preparo un correo",
        intro: "Vamos a preparar un correo para tu profe. Elige la parte buena cada vez.",
        vista: "correo",
        preguntas: [
          { slot: "para", ver: "mi.profe@educa.jcyl.es", q: "¿A quién escribimos?", op: [["👩‍🏫", "A mi profe", true], ["❓", "A una persona que no conozco", false]] },
          { slot: "asunto", ver: "La excursión", q: "Elige el asunto.", op: [["🚌", "La excursión", true], ["🤪", "asdfg", false]] },
          { slot: "saludo", ver: "Hola, profe:", q: "¿Cómo empezamos?", op: [["👋", "Hola, profe:", true], ["😠", "¡EH, TÚ!", false]] },
          { slot: "mensaje", ver: "¿Qué llevamos mañana a la excursión?", q: "Elige el mensaje.", op: [["🎒", "¿Qué llevamos mañana a la excursión?", true], ["🤬", "Eres tonto.", false]] },
          { slot: "despedida", ver: "Un abrazo.", q: "¿Cómo terminamos?", op: [["🤗", "Un abrazo.", true], ["🔠", "ADIÓS!!!!!!", false]] },
          { slot: "firma", ver: "Pini 🐿️", q: "¿Cómo firmamos?", op: [["✍️", "Con mi nombre", true], ["🔑", "Con mi contraseña", false]] },
          { slot: "enviar", ver: "📨 ¡Enviado!", q: "¡Ya está! ¿Qué botón pulsamos?", op: [["➤", "Enviar (Send)", true], ["🗑️", "Descartar", false]] }
        ] },
      { id: "botones", tipo: "test", icono: "📎", titulo: "Botones e imágenes",
        intro: "Los botones del correo y las imágenes. Elige la respuesta buena.",
        preguntas: [
          { q: "«Send», en inglés, significa…", op: [["📨", "Enviar", true], ["🗑️", "Borrar", false], ["📎", "Adjuntar", false]] },
          { q: "«Reply», en inglés, significa…", op: [["↩️", "Responder", true], ["📨", "Enviar", false], ["🔍", "Buscar", false]] },
          { q: "¿Qué botón pones para meter una foto en el correo?", op: [["📎", "El clip", true], ["🗑️", "La papelera", false], ["⭐", "La estrella", false]] },
          { q: "Esta imagen tiene la licencia CC. ¿Puedo usarla?", op: [["✍️", "Sí, y escribo quién la hizo", true], ["🤫", "Sí, y digo que es mía", false]] },
          { q: "Te llega un correo de alguien que no conoces: «¡Has ganado un premio!»", op: [["🙋", "No lo abro y aviso a un adulto", true], ["👆", "Lo abro y pulso el premio", false]] }
        ] }
    ],

    /* 23-dic: 2.º trimestre */
    bandeja: [
      { id: "pistas", tipo: "explora", icono: "🔍", titulo: "Las pistas del correo trampa", escena: CORREO_TRAMPA,
        intro: "Este correo es una trampa. Pulsa cada parte y escucha la pista.",
        items: {
          de: ["Quién lo envía", "No conozco a esta persona. ¡Es una pista de trampa!"],
          asunto: ["El asunto", "Dice que he ganado un premio. Nadie regala tablets por correo."],
          saludo: ["El saludo", "No dice mi nombre. Quien me conoce, escribe mi nombre."],
          prisa: ["La prisa", "Me mete prisa para que no piense. ¡Cuidado!"],
          datos: ["Pide mi contraseña", "Nunca escribo mi contraseña en un correo."],
          enlace: ["El enlace", "No lo pulso. Me puede llevar a una web trampa."],
          adjunto: ["El archivo", "No lo abro. Puede tener un virus que estropea el ordenador."],
          aviso: ["Avisar", "Si un correo es raro, no contesto y aviso a un adulto."]
        },
        preguntas: [["de", "¿Dónde pone quién lo envía?"], ["datos", "¿Dónde te pide la contraseña?"], ["adjunto", "¿Qué archivo puede tener un virus?"],
          ["enlace", "¿Qué NO debes pulsar?"], ["prisa", "¿Dónde te mete prisa?"], ["asunto", "¿Dónde dice que has ganado un premio?"], ["aviso", "¿Qué pulsas al final?"]] },
      { id: "limpia", tipo: "clasifica", icono: "📥", titulo: "Limpio mi bandeja",
        intro: "Mira quién te escribe. Si lo conoces, lo abres. Si es raro, es una trampa: avisas a un adulto.",
        cajas: [["abro", "✅", "Lo abro"], ["aviso", "🚩", "Es trampa: aviso"]],
        items: [
          { d: "👩‍🏫", de: "Mi profe", t: "Deberes para el lunes", c: "abro", por: "Es de mi profe. Lo conozco." },
          { d: "💰", de: "gana-dinero@xyz.top", t: "¡¡Gana 1000 euros YA!!", c: "aviso", por: "No lo conozco y me promete dinero. Es trampa." },
          { d: "👨‍👩‍👧", de: "Mamá", t: "¿A qué hora sales del cole?", c: "abro", por: "Es de mi familia." },
          { d: "🔑", de: "banco-seguro@abc.xyz", t: "Escribe tu contraseña o se cierra tu cuenta", c: "aviso", por: "Pide mi contraseña. Nunca la doy." },
          { d: "📚", de: "Biblioteca del cole", t: "Ya puedes recoger tu libro", c: "abro", por: "Es de mi cole." },
          { d: "🎮", de: "juegos-gratis@ppp.zz", t: "Descarga el juego 📎 juego.exe", c: "aviso", por: "No lo conozco y trae un archivo. Puede tener un virus." },
          { d: "🧑‍🤝‍🧑", de: "Mi equipo de clase", t: "Mañana trabajamos en grupo", c: "abro", por: "Es de mis compañeros." },
          { d: "❓", de: "desconocido@foto.xx", t: "Mira esta foto 📎 foto.exe", c: "aviso", por: "No sé quién es. No abro su archivo." }
        ] },
      { id: "protejo", tipo: "test", icono: "🛡️", titulo: "Protejo mi ordenador",
        intro: "Los correos trampa pueden traer virus. ¿Qué hacemos? Elige la respuesta buena.",
        preguntas: [
          { q: "Un correo de alguien que no conoces trae un archivo.", op: [["🚫", "No lo abro y aviso a un adulto", true], ["📂", "Lo abro para ver qué es", false]] },
          { q: "Un virus del ordenador es…", op: [["🦠", "Un programa malo que estropea el ordenador", true], ["🤧", "Un resfriado del teclado", false], ["🎮", "Un juego divertido", false]] },
          { q: "¿Qué protege el ordenador de los virus?", op: [["🖨️", "La impresora", false], ["🛡️", "El antivirus", true]] },
          { q: "Sale una ventana: «Descarga este juego gratis».", op: [["🙋", "No lo descargo y pregunto a mi profe", true], ["⬇️", "Lo descargo", false]] },
          { q: "Un correo te pide tu contraseña.", op: [["⌨️", "La escribo", false], ["🤫", "Nunca la escribo y aviso", true]] }
        ] }
    ],

    netiqueta: [
      { id: "amable", tipo: "test", icono: "🙂", titulo: "¿Qué mensaje es amable?",
        intro: "En internet hablamos con respeto, como en clase. Elige el mensaje amable.",
        preguntas: [
          { q: "Quieres pedir un lápiz por el chat.", op: [["🙂", "Hola, ¿me dejas un lápiz, por favor?", true], ["🔠", "DAME UN LÁPIZ YA", false]] },
          { q: "Un compañero te ayuda.", op: [["😒", "Vale. Lo que sea.", false], ["🙏", "¡Gracias por ayudarme!", true]] },
          { q: "Entras en el chat de la clase.", op: [["👋", "¡Buenos días a todos!", true], ["😶", "No saludo.", false]] },
          { q: "Escribes en el blog sobre el dibujo de una compañera.", op: [["👎", "Es feo.", false], ["⭐", "¡Qué dibujo tan bonito! Me gustan los colores.", true]] },
          { q: "Un compañero se equivoca.", op: [["🤝", "No pasa nada, te ayudo.", true], ["😂", "¡Ja, ja, qué mal!", false]] },
          { q: "¿Por qué no escribimos TODO EN MAYÚSCULAS?", op: [["📢", "Porque parece que gritamos", true], ["🔤", "Porque no hay mayúsculas", false]] }
        ] },
      { id: "chat", tipo: "test", icono: "💬", titulo: "Escribo en el chat",
        intro: "Vamos a escribir a Pini en el chat de la clase. Elige la parte buena cada vez.",
        vista: "chat",
        preguntas: [
          { slot: "saludo", ver: "Hola, Pini 👋", q: "¿Cómo empiezo?", op: [["👋", "Hola, Pini", true], ["😠", "OYE TÚ", false]] },
          { slot: "mensaje", ver: "¿Me explicas la tarea de hoy?", q: "¿Qué le pregunto?", op: [["📝", "¿Me explicas la tarea de hoy?", true], ["🤬", "Qué rollo de tarea", false]] },
          { slot: "porfavor", ver: "Por favor 🙏", q: "¿Qué palabra mágica añado?", op: [["⚡", "¡Rápido!", false], ["🙏", "Por favor", true]] },
          { slot: "gracias", ver: "¡Muchas gracias! 😊", q: "¿Cómo termino?", op: [["😊", "¡Muchas gracias!", true], ["🙄", "Y date prisa", false]] },
          { slot: "enviar", ver: "✓ Enviado", q: "¿Qué hago antes de enviarlo?", op: [["🔠", "Lo pongo en MAYÚSCULAS", false], ["👀", "Lo leo otra vez y lo envío", true]] }
        ] },
      { id: "videollamada", tipo: "explora", icono: "🎥", titulo: "La videollamada de clase", escena: VIDEOLLAMADA,
        intro: "Esta es una videollamada de clase, como en Teams. Pulsa cada botón y escucha para qué sirve.",
        items: {
          profe: ["Mi profe", "Escucho a mi profe con atención."],
          micro: ["El micrófono", "Lo apago cuando no hablo. Así no se oye ruido."],
          camara: ["La cámara", "La enciendo para que me vean mi profe y mis compañeros."],
          mano: ["Levantar la mano", "Pido turno para hablar. Espero a que me den la palabra."],
          chat: ["El chat", "Escribo mensajes cortos y con respeto."],
          reaccion: ["Me gusta", "Digo «muy bien» sin interrumpir."],
          colgar: ["Colgar", "Salgo de la llamada cuando termina. Antes digo adiós."]
        },
        preguntas: [["mano", "Quieres hablar. ¿Qué pulsas?"], ["micro", "No estás hablando. ¿Qué apagas?"], ["chat", "¿Dónde escribes un mensaje?"],
          ["reaccion", "Quieres decir «muy bien» sin hablar. ¿Qué pulsas?"], ["camara", "¿Qué enciendes para que te vean?"], ["profe", "¿A quién escuchamos con atención?"],
          ["colgar", "La clase ha terminado y has dicho adiós. ¿Qué pulsas?"]] }
    ],

    detectives: [
      { id: "navegador", tipo: "explora", icono: "🌐", titulo: "El navegador", escena: NAVEGADOR,
        intro: "Esta es una página web. Pulsa cada parte del navegador y escucha para qué sirve.",
        items: {
          pestana: ["La pestaña", "Cada página abierta tiene una pestaña. Puedo tener varias."],
          atras: ["Atrás", "Vuelve a la página de antes."],
          actualizar: ["Actualizar", "Vuelve a cargar la página."],
          candado: ["El candado 🔒", "Si sale el candado y pone https, la web es más segura."],
          direccion: ["La dirección", "Es el nombre de la web. Si es raro, ¡cuidado!"],
          descargar: ["Descargar (Download)", "Baja un archivo al ordenador. Solo con permiso de mi profe."],
          noticia: ["El contenido", "Es lo que quiero leer: la información."],
          anuncio: ["Un anuncio trampa", "¡No lo pulso! Nadie regala móviles. Aviso a un adulto."]
        },
        preguntas: [["candado", "¿Dónde miras si la web es segura?"], ["anuncio", "¿Qué NO debes pulsar nunca?"], ["actualizar", "La página no se ve bien. ¿Qué botón la vuelve a cargar?"],
          ["atras", "¿Qué botón te lleva a la página de antes?"], ["noticia", "¿Dónde está la información que quieres leer?"], ["descargar", "¿Qué botón significa «Download»?"],
          ["direccion", "¿Dónde está el nombre de la web?"], ["pestana", "¿Dónde está la pestaña de la página?"]] },
      { id: "verdad", tipo: "clasifica", icono: "🕵️", titulo: "¿Verdad o mentira?",
        intro: "Lee cada titular como un detective. ¿Es verdad o es mentira? Si no lo sabes, pregunta a un adulto.",
        cajas: [["verdad", "✅", "Verdad"], ["mentira", "❌", "Mentira"]],
        fin: "Si no sé si algo es verdad, pregunto a un adulto y no lo reenvío.",
        items: [
          { d: "🐷", t: "¡Los cerdos vuelan por el cielo de Madrid!", c: "mentira", por: "Los cerdos no vuelan. Es mentira." },
          { d: "🗼", t: "París es la capital de Francia.", c: "verdad", por: "Es verdad. París está en Francia." },
          { d: "🍬", t: "Comer chuches todo el día te hace superfuerte.", c: "mentira", por: "Es mentira. Las chuches no nos hacen fuertes." },
          { d: "❄️", t: "En invierno hace más frío que en verano.", c: "verdad", por: "Es verdad." },
          { d: "🏫", t: "¡URGENTE! Cierran todos los colegios para siempre. ¡Pásalo!", c: "mentira", por: "Asusta y mete prisa. Es un bulo: no lo reenvío." },
          { d: "🐿️", t: "Las ardillas viven en los bosques.", c: "verdad", por: "Es verdad." },
          { d: "📱", t: "¡Pulsa aquí y tendrás un móvil gratis!", c: "mentira", por: "Es una trampa. Nadie regala móviles." },
          { d: "🇪🇺", t: "En Europa hay muchos países.", c: "verdad", por: "Es verdad." }
        ] },
      { id: "detective", tipo: "test", icono: "🔎", titulo: "Soy detective",
        intro: "Un buen detective piensa antes de pulsar o reenviar. Elige la respuesta buena.",
        preguntas: [
          { q: "Te llega: «¡Pásalo a todos! Mañana no hay cole».", op: [["🙋", "No lo reenvío y pregunto a un adulto", true], ["📤", "Lo mando a todos mis amigos", false]] },
          { q: "¿Qué web es más segura?", op: [["⚠️", "http://c0le-gratis.xyz", false], ["🔒", "🔒 https://www.cole.es", true]] },
          { q: "Una web sin candado te pide tu nombre y tu dirección.", op: [["🚫", "No escribo nada y aviso a un adulto", true], ["⌨️", "Lo escribo todo", false]] },
          { q: "¿Qué icono abre internet?", op: [["🗑️", "La papelera", false], ["🌐", "El navegador", true], ["📁", "Una carpeta", false]] },
          { q: "En una web sale «¡Has ganado un premio!».", op: [["✋", "No lo pulso", true], ["👆", "Lo pulso rápido", false]] },
          { q: "No sé si una noticia es verdad.", op: [["🤷", "Me la creo", false], ["🙋", "Pregunto a mi profe o a mi familia", true]] }
        ] }
    ]
  };

  /* ---------------- Motor ---------------- */
  function montar(slug, raiz, opt) {
    const LISTA = MIS[slug];
    if (!LISTA || !raiz) return null;
    const leer = opt.leer || (() => {});
    const cambio = () => { try { opt.cambio && opt.cambio(); } catch (e) {} };
    let est = { act: 0, m: {} };
    const S = (m) => (est.m[m.id] = est.m[m.id] || {});
    const timers = [];
    const luego = (fn, ms) => timers.push(setTimeout(fn, ms));
    const parar = () => { while (timers.length) clearTimeout(timers.pop()); };

    function pintar() {
      parar();
      const m = LISTA[est.act] || LISTA[0];
      raiz.innerHTML = `<div class="m-tabs" role="tablist">${LISTA.map((x, i) => `<button type="button" role="tab" class="m-tab ${i === est.act ? "on" : ""} ${S(x).hecho ? "hecho" : ""}" data-i="${i}" aria-selected="${i === est.act}">
          <span class="m-ico" aria-hidden="true">${S(x).hecho ? "✅" : x.icono}</span><span>${i + 1}. ${esc(x.titulo)}</span></button>`).join("")}</div>
        <div class="m-panel" id="m-panel"></div>`;
      raiz.querySelectorAll(".m-tab").forEach((b) => (b.onclick = () => { est.act = +b.dataset.i; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} pintar(); cambio(); }));
      const p = raiz.querySelector("#m-panel");
      p.innerHTML = `<p class="m-intro"><button type="button" class="mini m-oir" aria-label="Escuchar">🔊</button><span>${esc(m.intro)}</span></p><div class="m-cuerpo"></div>`;
      p.querySelector(".m-oir").onclick = () => leer(m.intro);
      const c = p.querySelector(".m-cuerpo");
      ({ explora, test, candado, carpetas, clasifica })[m.tipo](m, S(m), c);
    }
    function terminar(m, s, nota) {
      const antes = s.hecho;
      s.hecho = true; s.nota = Math.max(s.nota || 0, nota);
      cambio();
      return !antes;
    }
    function siguienteBtn() {
      const sig = LISTA.findIndex((x) => !S(x).hecho);
      return sig >= 0 ? `<button type="button" class="m-sig" data-sig="${sig}">➡️ Siguiente: ${esc(LISTA[sig].titulo)}</button>` : `<p class="fin">🎉 ¡Has hecho todas las misiones! Ahora, los vídeos.</p>`;
    }
    function engancharSig(c) { const b = c.querySelector(".m-sig"); if (b) b.onclick = () => { est.act = +b.dataset.sig; pintar(); cambio(); window.scrollTo({ top: raiz.getBoundingClientRect().top + scrollY - 10, behavior: "smooth" }); }; }

    /* ---- explora: ver y escuchar, luego «¿dónde está…?» ---- */
    function explora(m, s, c) {
      s.vistos = s.vistos || []; s.fase = s.fase || "ver"; s.q = s.q || 0; s.ac = s.ac || 0; s.f = s.f || 0;
      const keys = Object.keys(m.items), N = m.preguntas.length;
      c.innerHTML = `<div class="m-escena">${m.escena}</div><div class="m-info" aria-live="polite"></div>`;
      const info = c.querySelector(".m-info"), hots = [...c.querySelectorAll("[data-k]")];
      const marcar = () => hots.forEach((h) => h.classList.toggle("visto", s.fase === "ver" && s.vistos.includes(h.dataset.k)));
      function pantalla(extra) {
        marcar();
        if (s.fase === "ver") {
          const todos = keys.every((k) => s.vistos.includes(k));
          info.innerHTML = (extra || `<p class="m-cuenta">👆 Pulsa una parte.</p>`) +
            `<p class="m-cuenta">Has descubierto <b>${s.vistos.length} de ${keys.length}</b>.</p>` +
            (todos ? `<button type="button" class="m-go">🎯 ¡Ya lo sé! A jugar</button>` : "");
          const g = info.querySelector(".m-go"); if (g) g.onclick = () => { s.fase = "juego"; s.q = 0; s.ac = 0; s.f = 0; cambio(); pantalla(); };
        } else if (s.fase === "juego") {
          const [k, txt] = m.preguntas[s.q];
          info.innerHTML = `<p class="m-cuenta">Pregunta ${s.q + 1} de ${N}</p><p class="m-preg"><button type="button" class="mini m-oir2" aria-label="Escuchar">🔊</button>${esc(txt)}</p>` +
            `<p class="m-res" aria-live="polite">${extra || "👆 Púlsalo en el dibujo."}</p>`;
          info.querySelector(".m-oir2").onclick = () => leer(txt);
          if (!extra) leer(txt);
          if (s.f >= 2) hots.filter((h) => h.dataset.k === k).forEach((h) => h.classList.add("pista"));
        } else {
          info.innerHTML = `<div class="puntos" aria-label="${s.ac} de ${N} a la primera">${"⭐".repeat(s.ac)}${"☆".repeat(N - s.ac)}</div>
            <p class="fin">¡Misión superada! ${s.ac} de ${N} a la primera.</p><div class="botones"><button type="button" class="m-otra">🔁 Jugar otra vez</button></div>${siguienteBtn()}`;
          info.querySelector(".m-otra").onclick = () => { s.fase = "juego"; s.q = 0; s.ac = 0; s.f = 0; pantalla(); };
          engancharSig(info);
        }
      }
      let espera = false;
      function pulsar(h) {
        const k = h.dataset.k, it = m.items[k];
        if (s.fase === "ver" || s.fase === "fin") {
          hots.forEach((x) => x.classList.toggle("lit", x.dataset.k === k));
          if (s.fase === "fin") { leer(it[0] + ". " + it[1]); return; }
          if (!s.vistos.includes(k)) { s.vistos.push(k); cambio(); }
          pantalla(`<div class="m-carta"><p class="m-nombre">${esc(it[0])}</p><p class="m-para">${esc(it[1])}</p><button type="button" class="mini m-oir3">🔊 Escuchar</button></div>`);
          info.querySelector(".m-oir3").onclick = () => leer(it[0] + ". " + it[1]);
          leer(it[0] + ". " + it[1]);
          return;
        }
        if (espera) return;
        const want = m.preguntas[s.q][0];
        if (k === want) {
          espera = true;
          if (!s.f) s.ac++;
          hots.forEach((x) => x.classList.remove("lit", "pista", "nope"));
          h.classList.add("good");
          const t = "¡Muy bien! " + m.items[want][0] + ".";
          pantalla("😊 " + esc(t)); leer(t);
          luego(() => {
            espera = false; h.classList.remove("good"); s.q++; s.f = 0;
            if (s.q >= N) { s.fase = "fin"; terminar(m, s, notaDe(s.ac, N)); pintarTabs(); leer(`¡Misión superada! ${s.ac} de ${N} a la primera.`); }
            cambio(); pantalla("");
          }, 1700);
        } else {
          s.f++;
          h.classList.add("nope"); luego(() => h.classList.remove("nope"), 900);
          const t = "No. Eso es " + it[0].toLowerCase() + ". Prueba otra vez.";
          pantalla("🤔 " + esc(t)); leer(t);
        }
      }
      hots.forEach((h) => {
        h.addEventListener("click", () => pulsar(h));
        h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pulsar(h); } });
      });
      pantalla();
    }
    // Repinta solo las pestañas (para poner el ✅ sin perder la escena).
    function pintarTabs() {
      raiz.querySelectorAll(".m-tab").forEach((b) => { const x = LISTA[+b.dataset.i]; b.classList.toggle("hecho", !!S(x).hecho); b.querySelector(".m-ico").textContent = S(x).hecho ? "✅" : x.icono; });
    }

    /* ---- test: preguntas con dibujos (y correo que se va rellenando) ---- */
    function test(m, s, c) {
      s.q = s.q || 0; s.ac = s.ac || 0; s.f = s.f || 0;
      const N = m.preguntas.length;
      const vista = () => {
        const val = (slot) => { const i = m.preguntas.findIndex((p) => p.slot === slot); return i >= 0 && (s.fin || i < s.q) ? esc(m.preguntas[i].ver) : '<span class="hueco">…</span>'; };
        // 23-dic: mensaje de chat que se va escribiendo (Netiqueta).
        if (m.vista === "chat") return `<div class="ac-chat"><div class="ac-chat-top">💬 Chat de la clase · Pini 🐿️</div>
          <div class="ac-chat-cuerpo"><div class="burbuja">${["saludo", "mensaje", "porfavor", "gracias"].map((k) => `<div class="lin">${val(k)}</div>`).join("")}</div>
          <div class="estado">${s.fin ? "✓ Enviado" : "Escribiendo…"}</div></div></div>`;
        if (m.vista !== "correo") return "";
        return `<div class="ac-mail mini-mail"><div class="ac-mail-top">✉️ Mi correo</div><div class="fila"><b>Para:</b> ${val("para")}</div><div class="fila"><b>Asunto:</b> ${val("asunto")}</div>
          <div class="ac-mail-cuerpo"><div class="lin">${val("saludo")}</div><div class="lin">${val("mensaje")}</div><div class="lin">${val("despedida")}</div><div class="lin">${val("firma")}</div></div>
          <div class="ac-mail-pie"><span class="clip">📎</span><span class="env">${s.fin ? "📨 ¡Enviado!" : "Enviar ➤"}</span></div></div>`;
      };
      if (s.fin) {
        c.innerHTML = vista() + `<div class="puntos" aria-label="${s.ac} de ${N} a la primera">${"⭐".repeat(s.ac)}${"☆".repeat(N - s.ac)}</div>
          <p class="fin">¡Misión superada! ${s.ac} de ${N} a la primera.</p><div class="botones"><button type="button" class="m-otra">🔁 Jugar otra vez</button></div>${siguienteBtn()}`;
        c.querySelector(".m-otra").onclick = () => { s.fin = false; s.q = 0; s.ac = 0; s.f = 0; test(m, s, c); };
        engancharSig(c);
        return;
      }
      const p = m.preguntas[s.q];
      // Orden de las respuestas cambiado según la pregunta (la buena no siempre está en el mismo sitio).
      const orden = p.op.map((_, i) => i); for (let k = 0; k < s.q % p.op.length; k++) orden.push(orden.shift());
      const todo = p.q + " " + orden.map((i) => p.op[i][1]).join(". ");
      c.innerHTML = vista() + `<p class="m-cuenta">Pregunta ${s.q + 1} de ${N}</p>
        <p class="m-preg"><button type="button" class="mini m-oir2" aria-label="Escuchar la pregunta">🔊</button>${esc(p.q)}</p>
        <div class="m-ops">${orden.map((i) => `<button type="button" class="m-op" data-i="${i}"><span class="m-dib" aria-hidden="true">${p.op[i][0]}</span><span>${esc(p.op[i][1])}</span></button>`).join("")}</div>
        <p class="m-res" aria-live="polite"></p>`;
      c.querySelector(".m-oir2").onclick = () => leer(todo);
      leer(todo);
      const res = c.querySelector(".m-res");
      let espera = false;
      c.querySelectorAll(".m-op").forEach((b) => (b.onclick = () => {
        if (espera) return;
        const ok = p.op[+b.dataset.i][2];
        if (ok) {
          espera = true; if (!s.f) s.ac++;
          b.classList.add("good"); res.textContent = "😊 ¡Muy bien!"; leer("¡Muy bien!");
          luego(() => {
            s.q++; s.f = 0;
            if (s.q >= N) { s.fin = true; terminar(m, s, notaDe(s.ac, N)); pintarTabs(); leer(`¡Misión superada! ${s.ac} de ${N} a la primera.`); }
            cambio(); test(m, s, c);
          }, 1500);
        } else {
          s.f++; b.classList.add("nope"); b.disabled = true;
          res.textContent = "🤔 No. Prueba otra vez."; leer("No. Prueba otra vez.");
        }
      }));
    }

    /* ---- clasifica (23-dic): cada tarjeta a su caja (Lo abro / Es trampa, Verdad / Mentira) ---- */
    function clasifica(m, s, c) {
      s.q = s.q || 0; s.ac = s.ac || 0; s.f = s.f || 0; s.r = s.r || [];
      const N = m.items.length;
      const cajas = () => `<div class="m-cajas">${m.cajas.map(([k, d, t]) => `<div class="m-caja" data-c="${k}"><p class="m-caja-tit"><span aria-hidden="true">${d}</span> ${esc(t)}</p>
        <div class="m-caja-dentro">${s.r.map((ci, i) => ci === k ? `<span class="m-mini" title="${esc(m.items[i].t)}">${m.items[i].d}</span>` : "").join("")}</div></div>`).join("")}</div>`;
      if (s.fin) {
        c.innerHTML = cajas() + `<div class="puntos" aria-label="${s.ac} de ${N} a la primera">${"⭐".repeat(s.ac)}${"☆".repeat(N - s.ac)}</div>
          <p class="fin">¡Misión superada! ${s.ac} de ${N} a la primera.</p>${m.fin ? `<p class="m-res">💡 ${esc(m.fin)}</p>` : ""}
          <div class="botones"><button type="button" class="m-otra">🔁 Jugar otra vez</button></div>${siguienteBtn()}`;
        c.querySelector(".m-otra").onclick = () => { s.fin = false; s.q = 0; s.ac = 0; s.f = 0; s.r = []; cambio(); clasifica(m, s, c); };
        engancharSig(c);
        return;
      }
      const it = m.items[s.q];
      const texto = (it.de ? "De: " + it.de + ". " : "") + it.t;
      const todo = texto + ". " + m.cajas.map((x) => x[2]).join(", o ") + ".";
      c.innerHTML = `<p class="m-cuenta">Tarjeta ${s.q + 1} de ${N}</p>
        <div class="m-tarjeta">${it.de ? `<div class="m-tarjeta-de">✉️ <b>De:</b> ${esc(it.de)}</div>` : ""}
          <div class="m-tarjeta-cuerpo"><span class="m-dib" aria-hidden="true">${it.d}</span><span>${esc(it.t)}</span></div>
          <button type="button" class="mini m-oir2" aria-label="Escuchar">🔊</button></div>
        <div class="m-ops">${m.cajas.map(([k, d, t]) => `<button type="button" class="m-op m-meter" data-c="${k}"><span class="m-dib" aria-hidden="true">${d}</span><span>${esc(t)}</span></button>`).join("")}</div>
        <p class="m-res" aria-live="polite"></p>` + cajas();
      c.querySelector(".m-oir2").onclick = () => leer(todo);
      leer(todo);
      const res = c.querySelector(".m-res");
      let espera = false;
      c.querySelectorAll(".m-meter").forEach((b) => (b.onclick = () => {
        if (espera) return;
        if (b.dataset.c === it.c) {
          espera = true; if (!s.f) s.ac++;
          b.classList.add("good"); const t = "¡Muy bien! " + (it.por || ""); res.textContent = "😊 " + t; leer(t);
          luego(() => {
            s.r[s.q] = it.c; s.q++; s.f = 0;
            if (s.q >= N) { s.fin = true; terminar(m, s, notaDe(s.ac, N)); pintarTabs(); leer(`¡Misión superada! ${s.ac} de ${N} a la primera.`); }
            cambio(); clasifica(m, s, c);
          }, 2200);
        } else {
          s.f++; b.classList.add("nope"); b.disabled = true;
          res.textContent = "🤔 No. Piénsalo otra vez."; leer("No. Piénsalo otra vez.");
        }
      }));
    }

    /* ---- candado: contraseña con piezas ---- */
    function candado(m, s, c) {
      s.p = s.p || [];
      const txt = s.p.map((i) => m.piezas[i].t).join("");
      const malas = s.p.map((i) => m.piezas[i]).filter((x) => x.mal);
      const R = [["8 letras o más", txt.length >= 8], ["Una MAYÚSCULA", /[A-ZÁÉÍÓÚÑ]/.test(txt)], ["Un número", /\d/.test(txt)], ["Un símbolo ( ! # ? )", /[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñ]/.test(txt)]];
      const n = R.filter((r) => r[1]).length, fuerte = n === 4 && !malas.length;
      const nivel = malas.length ? ["😟", "Peligro", "mal"] : [["🐌", "Muy débil", "mal"], ["🐌", "Muy débil", "mal"], ["🐢", "Débil", "medio"], ["🐕", "Casi", "medio"], ["🦁", "¡Fuerte!", "bien"]][n];
      c.innerHTML = `<div class="m-pass" aria-live="polite"><span class="m-pass-txt">${txt ? esc(txt) : '<span class="hueco">pulsa las piezas…</span>'}</span></div>
        <div class="m-fuerza ${nivel[2]}"><span class="m-dib" aria-hidden="true">${nivel[0]}</span><b>${nivel[1]}</b><span class="barra"><i style="width:${malas.length ? 10 : n * 25}%"></i></span></div>
        <ul class="m-reglas">${R.map((r) => `<li class="${r[1] ? "si" : ""}">${r[1] ? "✅" : "⬜"} ${r[0]}</li>`).join("")}<li class="${malas.length ? "no" : "si"}">${malas.length ? "❌" : "✅"} Sin mi nombre ni 1234</li></ul>
        ${malas.length ? `<p class="m-res no">⚠️ ${esc(malas[0].mal)} Quítalo.</p>` : ""}
        <div class="m-piezas">${m.piezas.map((x, i) => `<button type="button" class="m-pieza" data-i="${i}" ${s.p.length >= 6 || fuerte ? "disabled" : ""}>${esc(x.ver || x.t)}</button>`).join("")}</div>
        <div class="botones"><button type="button" class="m-quitar" ${!s.p.length ? "disabled" : ""}>⌫ Quitar la última</button><button type="button" class="m-borrar">🔄 Empezar otra vez</button></div>
        <div class="m-fin"></div>`;
      c.querySelectorAll(".m-pieza").forEach((b) => (b.onclick = () => {
        const x = m.piezas[+b.dataset.i]; s.p.push(+b.dataset.i); cambio(); candado(m, s, c);
        leer(x.mal ? x.mal : (x.ver || x.t));
      }));
      c.querySelector(".m-quitar").onclick = () => { s.p.pop(); cambio(); candado(m, s, c); };
      c.querySelector(".m-borrar").onclick = () => { s.p = []; s.dicho = false; cambio(); candado(m, s, c); };
      if (fuerte) {
        const nueva = terminar(m, s, 5); pintarTabs();
        const f = c.querySelector(".m-fin");
        f.innerHTML = `<p class="fin">🦁 ¡Contraseña fuerte! Recuerda: es un secreto 🤫. No se la digas a nadie.</p>${siguienteBtn()}`;
        engancharSig(f);
        if (nueva || !s.dicho) { s.dicho = true; leer("¡Contraseña fuerte! Recuerda: es un secreto. No se la digas a nadie."); }
      } else if (s.p.length && !malas.length) {
        const falta = R.find((r) => !r[1]);
        if (falta) c.querySelector(".m-fin").innerHTML = `<p class="m-res">Te falta: <b>${esc(falta[0])}</b></p>`;
      }
    }

    /* ---- carpetas: explorador sencillo con Ctrl+C, Ctrl+X y Ctrl+V ---- */
    function carpetas(m, s, c) {
      if (!s.fs) { s.fs = m.inicio(); s.cwd = ["Documentos"]; s.sel = null; s.clip = null; s.t = []; }
      const nodo = (ruta) => { let d = s.fs; for (const n of ruta) { d = (d.kids || []).find((k) => k.n === n); if (!d) return null; } return d; };
      const H = { find: nodo };
      const esDir = (n) => !!n.kids;
      const cur = () => nodo(s.cwd) || (s.cwd = ["Documentos"], nodo(s.cwd));
      const ico = (n) => esDir(n) ? I.carpeta : `<span class="m-emo">${n.e || "📄"}</span>`;
      const LADO = { Escritorio: "🖥️", Documentos: "📄", "Imágenes": "🖼️" };
      let modal = false;

      function revisar() {
        m.tareas.forEach((t, i) => { if (!s.t[i] && t.ok(H)) s.t[i] = true; });
        if (m.tareas.every((t, i) => s.t[i]) && !s.hecho) { terminar(m, s, 5); pintarTabs(); leer("¡Muy bien! Has ordenado todas las carpetas."); }
      }
      function decir(t) { const st = c.querySelector(".m-estado"); if (st) st.textContent = t; leer(t); }
      function pintarC(msg) {
        const here = cur();
        const items = here.kids.slice().sort((a, b) => (esDir(b) - esDir(a)) || a.n.localeCompare(b.n));
        const actual = m.tareas.findIndex((t, i) => !s.t[i]);
        const ta = actual >= 0 ? m.tareas[actual] : null;
        c.innerHTML = `<div class="m-tarea">${ta ? `<p class="m-preg"><button type="button" class="mini m-oirt" aria-label="Escuchar la tarea">🔊</button>Tarea ${actual + 1} de ${m.tareas.length}: ${esc(ta.t)}</p>
            <ol class="m-pasos">${ta.pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>` : `<p class="fin">🎉 ¡Has hecho las ${m.tareas.length} tareas! Tus carpetas están en orden.</p>${siguienteBtn()}`}
            <ul class="m-hechas">${m.tareas.map((t, i) => `<li class="${s.t[i] ? "si" : ""}">${s.t[i] ? "✅" : "⬜"} ${i + 1}</li>`).join("")}</ul></div>
          <div class="ac-explo" tabindex="0" aria-label="Explorador de archivos. Usa Control C, Control X y Control V.">
            <div class="ac-explo-top">📁 Explorador de archivos</div>
            <div class="ac-cinta">
              <button type="button" data-a="nueva">📁 Nueva carpeta</button>
              <button type="button" data-a="abrir" ${s.sel && here.kids.find((k) => k.n === s.sel && esDir(k)) ? "" : "disabled"}>📂 Abrir</button>
              <button type="button" data-a="cortar" ${s.sel ? "" : "disabled"}>✂️ Cortar <kbd>Ctrl</kbd>+<kbd>X</kbd></button>
              <button type="button" data-a="copiar" ${s.sel ? "" : "disabled"}>📄 Copiar <kbd>Ctrl</kbd>+<kbd>C</kbd></button>
              <button type="button" data-a="pegar" ${s.clip ? "" : "disabled"}>📋 Pegar <kbd>Ctrl</kbd>+<kbd>V</kbd></button>
            </div>
            <div class="ac-ruta"><button type="button" data-a="subir" ${s.cwd.length > 1 ? "" : "disabled"} aria-label="Volver atrás">⬆️</button> ${s.cwd.map((n) => esc(n)).join(" › ")}</div>
            <div class="ac-explo-cuerpo">
              <div class="ac-lado">${s.fs.kids.map((k) => `<button type="button" data-ir="${esc(k.n)}" class="${s.cwd[0] === k.n ? "on" : ""}"><span aria-hidden="true">${LADO[k.n] || "📁"}</span> ${esc(k.n)}</button>`).join("")}</div>
              <div class="ac-items">${items.length ? items.map((k) => `<button type="button" class="ac-item ${s.sel === k.n ? "sel" : ""} ${s.clip && s.clip.mode === "cut" && s.clip.n === k.n && s.clip.from.join("/") === s.cwd.join("/") ? "cortado" : ""}" data-n="${esc(k.n)}">${ico(k)}<span>${esc(k.n)}</span></button>`).join("") : '<p class="vacia">Esta carpeta está vacía.</p>'}</div>
            </div>
            <p class="m-estado" aria-live="polite">${esc(msg || (s.clip ? `En el portapapeles: ${s.clip.n} (${s.clip.mode === "cut" ? "cortado" : "copiado"}).` : "Pulsa un archivo o una carpeta para elegirlo."))}</p>
          </div>
          <div class="botones"><button type="button" class="m-reset">🔄 Empezar de nuevo</button></div>
          <div class="m-modal" hidden></div>`;
        const o = c.querySelector(".m-oirt"); if (o) o.onclick = () => leer(ta.t + " " + ta.pasos.join(" "));
        c.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => accion(b.dataset.a)));
        c.querySelectorAll("[data-ir]").forEach((b) => (b.onclick = () => { s.cwd = [b.dataset.ir]; s.sel = null; cambio(); pintarC(); leer(b.dataset.ir); }));
        c.querySelectorAll(".ac-item").forEach((b) => (b.onclick = () => {
          const n = here.kids.find((k) => k.n === b.dataset.n); if (!n) return;
          if (s.sel === n.n && esDir(n)) return accion("abrir");   // segunda pulsación en una carpeta = abrir
          s.sel = n.n; cambio(); pintarC(esDir(n) ? `Has elegido la carpeta ${n.n}. Pulsa otra vez para abrirla.` : `Has elegido ${n.n}.`);
          leer(esDir(n) ? `Carpeta ${n.n}. Pulsa otra vez para abrirla.` : n.n.replace(/\.\w+$/, ""));
        }));
        c.querySelector(".m-reset").onclick = () => { s.fs = null; carpetas(m, s, c); cambio(); };
        engancharSig(c);
      }
      function accion(a) {
        const here = cur();
        if (a === "subir") { if (s.cwd.length > 1) { s.cwd.pop(); s.sel = null; } }
        else if (a === "abrir") {
          const n = here.kids.find((k) => k.n === s.sel);
          if (!n || !esDir(n)) return decir("Primero pulsa una carpeta.");
          s.cwd.push(n.n); s.sel = null; cambio(); pintarC(`Estás dentro de la carpeta ${n.n}.`); leer(`Estás dentro de la carpeta ${n.n}.`); return;
        }
        else if (a === "nueva") return nombrar();
        else if (a === "cortar" || a === "copiar") {
          if (!s.sel) return decir("Primero pulsa un archivo o una carpeta.");
          s.clip = { n: s.sel, from: s.cwd.slice(), mode: a === "cortar" ? "cut" : "copy" };
          cambio();
          const t = `Has ${a === "cortar" ? "cortado" : "copiado"} ${s.sel.replace(/\.\w+$/, "")}. Ahora ve a la carpeta donde lo quieres y pulsa Pegar, o Control V.`;
          pintarC(t); leer(t); return;
        }
        else if (a === "pegar") {
          if (!s.clip) return decir("Primero corta o copia algo.");
          const src = nodo(s.clip.from), n = src && src.kids.find((k) => k.n === s.clip.n);
          if (!n) { s.clip = null; pintarC(); return decir("Ya no está. Corta o copia otra vez."); }
          if (esDir(n) && s.cwd.join("/").startsWith(s.clip.from.concat(n.n).join("/"))) return decir("No puedes pegar una carpeta dentro de ella misma.");
          if (s.clip.mode === "cut") {
            if (src === here) return decir("Ya está en esta carpeta. Ve a otra carpeta para pegar.");
            if (here.kids.some((k) => k.n === n.n)) return decir("Aquí ya hay uno con ese nombre.");
            src.kids.splice(src.kids.indexOf(n), 1); here.kids.push(n); s.sel = n.n; s.clip = null;
          } else {
            const copia = JSON.parse(JSON.stringify(n));
            if (here.kids.some((k) => k.n === copia.n)) copia.n = copia.n.replace(/(\.\w+)?$/, (x) => " - copia" + x);
            here.kids.push(copia); s.sel = copia.n;
          }
          revisar(); cambio();
          const t = `¡Pegado! ${s.sel.replace(/\.\w+$/, "")} está ahora en ${s.cwd[s.cwd.length - 1]}.`;
          pintarC(t); leer(t); return;
        }
        revisar(); cambio(); pintarC();
      }
      function nombrar() {
        const md = c.querySelector(".m-modal"), here = cur();
        modal = true; md.hidden = false;
        md.innerHTML = `<div class="m-dialogo" role="dialog" aria-label="Nombre de la carpeta"><p class="m-preg">📁 ¿Qué nombre le ponemos a la carpeta nueva?</p>
          <div class="m-ops">${m.nombres.map((n) => `<button type="button" class="m-op" data-n="${esc(n)}"><span class="m-dib" aria-hidden="true">📁</span><span>${esc(n)}</span></button>`).join("")}</div>
          <div class="botones"><button type="button" class="m-cancel">✖ Cancelar</button></div></div>`;
        leer("¿Qué nombre le ponemos a la carpeta nueva? " + m.nombres.join(", "));
        const cerrar = () => { modal = false; md.hidden = true; md.innerHTML = ""; };
        md.querySelector(".m-cancel").onclick = () => { cerrar(); };
        md.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
          const n = b.dataset.n; cerrar();
          if (here.kids.some((k) => k.n === n)) return decir(`Aquí ya hay una carpeta ${n}.`);
          here.kids.push({ n, kids: [] }); s.sel = n; revisar(); cambio();
          const t = `Has creado la carpeta ${n} en ${s.cwd[s.cwd.length - 1]}.`; pintarC(t); leer(t);
        }));
      }
      // Teclado: Ctrl+C, Ctrl+X, Ctrl+V (y Cmd en Mac), Intro = abrir, Retroceso = volver.
      if (onTeclas) document.removeEventListener("keydown", onTeclas);
      onTeclas = (e) => {
        if (!c.isConnected || modal) return;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
        const k = (e.key || "").toLowerCase();
        if (e.ctrlKey || e.metaKey) {
          const a = { c: "copiar", x: "cortar", v: "pegar" }[k];
          if (a) { e.preventDefault(); accion(a); setTimeout(() => { const ex = c.querySelector(".ac-explo"); if (ex) ex.focus({ preventScroll: true }); }, 0); }
        } else if (k === "enter" && e.target.closest && e.target.closest(".ac-explo") && !e.target.closest("button")) { e.preventDefault(); accion("abrir"); }
        else if (k === "backspace" && e.target.closest && e.target.closest(".ac-explo")) { e.preventDefault(); accion("subir"); }
      };
      document.addEventListener("keydown", onTeclas);
      revisar();
      pintarC();
    }
    let onTeclas = null;

    pintar();
    return {
      estado: () => JSON.parse(JSON.stringify(est)),
      aplicar: (o) => { if (o && o.m) { est = { act: Math.min(+o.act || 0, LISTA.length - 1), m: o.m }; pintar(); } },
      todas: () => LISTA.every((x) => S(x).hecho),
      faltan: () => LISTA.filter((x) => !S(x).hecho).map((x) => x.titulo),
      nota: () => Math.round(LISTA.reduce((a, x) => a + (S(x).nota || 0), 0) / LISTA.length)
    };
  }

  window.MisionesAC = { tiene: (slug) => !!MIS[slug], montar, MIS };
})();
