/*
  CIBERPATRULLA PINI · MISIONES 4 Y 5 DE CADA NIVEL (editable)
  Se cargan DESPUÉS de datos.js y se añaden al final de cada nivel de cada parada (pedido del profe, 29-dic: 5 misiones por nivel).
  Mismo formato que datos.js (atajos E, M, W, CL, I). Contenido propio; no repite preguntas de otras paradas.
*/
(function () {
  const { E, M, W, CL, I, SI_NO } = window.CIBER_ATAJOS;
  const EXTRA = {
    /* ------------------------------------------------ CONTRASEÑAS ------------------------------------------------ */
    contrasenas: {
      facil: [
        { id: "llavero", ciudad: "Sevilla", nombre: "El llavero de Pini", guia: "pini",
          intro: "Cada puerta de mi árbol tiene su llave. ¡Y cada cuenta, su contraseña!",
          items: [
            E("¿Cuántas contraseñas distintas conviene tener?", ["Una para todo", "Una distinta para cada cuenta importante", "Ninguna"], 1,
              "Si una llave se pierde, las demás puertas siguen cerradas."),
            CL("¿Buena o mala contraseña?", ["👍 Buena", "👎 Mala"],
              [["pinoLunaSalta7", 0], ["qwerty", 1], ["tuNombre2015", 1], ["cometa-Verde-19", 0]],
              "Las buenas mezclan palabras sin relación y números. Las malas son fáciles de adivinar."),
            E("¿Qué letras forman «qwerty»?", ["Las primeras teclas del teclado: es una contraseña muy mala", "Un nombre secreto", "Una palabra en inglés difícil"], 0,
              "Los tramposos prueban primero las teclas seguidas, como qwerty o 123456."),
            { t: "clave", txt: "Haz una contraseña para tu juego favorito: 2 palabras o más, un número y 10 caracteres o más.", reglas: { min: 10, palabras: 2, num: true } }
          ] },
        { id: "pantalla", ciudad: "Bilbao", nombre: "Pantalla bloqueada", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "Cuando me echo la siesta, cierro un ojo… ¡pero la tablet la bloqueo!",
          items: [
            E("Te levantas un momento del ordenador. ¿Qué haces?", ["Lo bloqueo (tecla Windows + L)", "Lo dejo abierto", "Desenchufo el ratón"], 0,
              "Bloquear la pantalla impide que otro use tu cuenta mientras no estás."),
            E("¿Para qué sirve el PIN o el patrón de la tablet?", ["Para que nadie entre sin permiso", "Para que cargue antes", "Para hacer fotos"], 0,
              "El bloqueo es la primera puerta de tus aparatos."),
            E("¿Qué PIN es peor?", ["1111", "8 2 6 3 (sin orden)"], 0,
              "Los números repetidos o seguidos son los primeros que se prueban.", I("4.1.1", "4.1.1")),
            E("Al terminar en la tablet del cole, ¿qué haces con tu cuenta de la app?", ["Salgo de mi cuenta", "La dejo abierta para el siguiente", "La borro"], 0,
              "Salir de tu cuenta protege tu trabajo.")
          ] }
      ],
      medio: [
        { id: "pistas", ciudad: "Salamanca", nombre: "Preguntas de seguridad", guia: "cartonio",
          intro: "Algunas webs te preguntan cosas para recuperar tu cuenta. ¡Cuidado con lo que respondes!",
          items: [
            E("Una web te pide una pregunta de seguridad: «¿Cómo se llama tu mascota?». Lo más seguro es…", ["Poner una respuesta que solo tú sepas y que no hayas publicado", "Poner el nombre que sale en todas tus fotos", "Dejarla en blanco"], 0,
              "Si has publicado el nombre de tu mascota, cualquiera puede adivinar la respuesta."),
            E("¿Por qué es mala idea contestar en redes «el nombre de tu primer cole»?", ["Porque es una pregunta de seguridad típica y ayudaría a robar tu cuenta", "Porque es aburrido", "No es mala idea"], 0,
              "Esos juegos de preguntas recogen pistas para entrar en cuentas."),
            { t: "clave", txt: "Contraseña para la plataforma de deberes: 3 palabras, mayúscula, número y símbolo; 12 caracteres o más.", reglas: { min: 12, palabras: 3, may: true, num: true, sim: true } },
            E("El navegador te avisa: «Esta contraseña ha aparecido en una filtración». ¿Qué haces?", ["La cambio con ayuda de un adulto", "Lo ignoro", "La uso en más sitios"], 0,
              "Si la contraseña se ha filtrado, ya no es secreta: hay que cambiarla.")
          ] },
        { id: "compartidos", ciudad: "Valladolid", nombre: "Aparatos compartidos", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "En casa compartimos el portátil. ¿Cómo cuidamos cada uno nuestra cuenta?",
          items: [
            E("En el portátil de casa, tu hermano y tú…", ["Usamos cada uno nuestra cuenta y cerramos sesión", "Usamos mi cuenta para todo", "Nos decimos las contraseñas"], 0,
              "Cada persona, su cuenta y su sesión."),
            E("Al acabar una videollamada de clase en un ordenador compartido…", ["Salgo de la llamada y cierro sesión", "Dejo la cámara puesta", "Cierro solo la tapa"], 0,
              "Así nadie entra en la clase con tu nombre."),
            E("El navegador ha guardado tu usuario en el ordenador de la biblioteca. ¿Qué haces?", ["Lo borro del navegador o aviso al bibliotecario", "Lo dejo, así es más rápido", "Pongo también la contraseña"], 0,
              "En aparatos públicos no deben quedar tus datos."),
            E("Tu tablet se ha perdido en el autobús. ¿Qué haces primero?", ["Lo cuento a mi familia para cerrar las sesiones y cambiar las contraseñas", "Espero a que aparezca", "Me compro otra y ya"], 0,
              "Con la tablet perdida, alguien podría entrar en tus cuentas abiertas.")
          ] }
      ],
      dificil: [
        { id: "gestor", ciudad: "Toledo", nombre: "El cofre de claves", guia: "cartonio",
          intro: "Mi último invento es un cofre de claves. ¿Sabes usarlo bien?",
          items: [
            E("¿Qué ventaja tiene un gestor de contraseñas?", ["Crea y recuerda contraseñas largas y distintas para cada sitio", "Las publica en internet", "Hace que no haga falta contraseña"], 0,
              "Solo tienes que recordar la clave maestra."),
            E("¿Qué pasa si alguien descubre la clave maestra del gestor?", ["Puede ver todas tus contraseñas: por eso tiene que ser la más fuerte y con doble verificación", "Nada", "Se borran solas"], 0,
              "La clave maestra es la llave del cofre: ¡a protegerla!"),
            E("Una contraseña de 4 letras se adivina en segundos. Una de 16 caracteres variados…", ["Tardaría muchísimos años", "También en segundos", "No se puede escribir"], 0,
              "Cada carácter más multiplica las combinaciones posibles."),
            { t: "clave", txt: "Clave maestra de experto: 4 palabras, mayúscula, número y símbolo; 16 caracteres o más.", reglas: { min: 16, palabras: 4, may: true, num: true, sim: true } }
          ] },
        { id: "alertas", ciudad: "Granada", nombre: "Alertas de acceso", guia: "frijolito", i5: "4.1.2", i6: "4.1.2",
          intro: "¡Miau! Me ha llegado una alerta. ¿Quién intenta entrar en la cuenta?",
          items: [
            E("Te llega: «Nuevo inicio de sesión en tu cuenta desde un ordenador desconocido» y no has sido tú. ¿Qué haces?", ["Lo cuento a un adulto, entro por la web oficial, cierro sesiones y cambio la contraseña", "Nada", "Contesto al correo con mi contraseña"], 0,
              "Hay que echar al intruso cuanto antes, siempre desde la web oficial."),
            E("¿Qué es «cerrar sesión en todos los dispositivos»?", ["Una opción que expulsa tu cuenta de todos los aparatos donde estaba abierta", "Apagar todos los ordenadores del cole", "Borrar la cuenta"], 0,
              "Muy útil si te dejaste la cuenta abierta en otro sitio."),
            E("Cada vez que entras, la app te pide un código nuevo del móvil de tu familia. Eso es…", ["Verificación en dos pasos", "Un error", "Publicidad"], 0,
              "Es el doble cerrojo de la cuenta.", I("4.1.1", "4.1.1")),
            E("¿Por qué no conviene entrar en tus cuentas con una wifi pública y abierta?", ["Porque otra persona de esa red podría espiar lo que envías", "Porque va lenta", "Porque gasta batería"], 0,
              "En redes abiertas, mejor no escribir contraseñas.")
          ] }
      ]
    },

    /* ------------------------------------------------ BANDEJA TRAMPA ------------------------------------------------ */
    bandeja: {
      facil: [
        { id: "remitentes", ciudad: "Cork", nombre: "¿Quién me escribe?", guia: "max",
          intro: "¡Guau! Lo primero es olfatear quién manda el mensaje.",
          items: [
            M("correo", "Ayuntamiento <cultura@aytopinar.es>", "Taller de cometas", "El sábado hay taller de cometas en la plaza. Entrada libre.", false, null,
              "Una información normal, sin pedir datos ni meter prisa: fiable."),
            M("sms", "Número desconocido", "", "¡Tu móvil ha ganado 1000 €! Contesta con el número de la tarjeta para cobrarlo.", true, ["rem", "premio", "datos"],
              "Premio imposible y te piden la tarjeta. ¡Trampa!"),
            E("¿Qué miras primero en un correo?", ["Quién lo manda", "El color de las letras", "Cuántos emojis tiene"], 0,
              "El remitente es la primera pista."),
            E("Un correo dice ser de tu cole pero viene de «cole-premios@gmail.xyz». ¿Te fías?", ["No: las direcciones del cole terminan en @educa.jcyl.es", "Sí, pone «cole»"], 0,
              "Que ponga «cole» no basta: mira la dirección entera.")
          ] },
        { id: "prisas", ciudad: "Glasgow", nombre: "Mensajes con prisa", guia: "pini",
          intro: "Las prisas son malas consejeras. ¡Respira y piensa!",
          items: [
            M("chat", "Desconocido", "", "¡¡RÁPIDO!! Pulsa este enlace en 1 minuto o perderás tu cuenta del juego 😱", true, ["rem", "enl", "prisa"],
              "Meter prisa es un truco para que no pienses."),
            M("correo", "Club de fútbol <club@escuelafutbolpinar.es>", "Horario de entrenamientos", "Este mes entrenamos martes y jueves a las 17:30.", false, null,
              "Un aviso normal sin enlaces raros: fiable."),
            E("Un mensaje te asusta y te pide hacer algo YA. ¿Qué haces?", ["Paro y se lo enseño a un adulto", "Lo hago corriendo", "Lo reenvío"], 0,
              "Cuando hay prisa, más motivo para parar."),
            E("¿Qué frase suena a trampa?", ["«Última oportunidad: solo quedan 2 minutos»", "«Mañana hay reunión a las 9»"], 0,
              "Las cuentas atrás falsas buscan que actúes sin pensar.")
          ] }
      ],
      medio: [
        { id: "enlaces", ciudad: "Cardiff", nombre: "Enlaces escondidos", guia: "max",
          intro: "El texto de un enlace puede decir una cosa y llevar a otra. ¡Olfato!",
          items: [
            E("Un enlace pone «educa.jcyl.es», pero al pasar el ratón por encima abajo sale «premios-gratis.top». ¿A dónde te lleva?", ["A premios-gratis.top", "A educa.jcyl.es"], 0,
              "Lo que manda es la dirección real que sale al pasar el ratón."),
            E("¿Cómo compruebas a dónde lleva un enlace sin pulsarlo?", ["Pasando el ratón por encima y mirando la dirección que aparece", "Pulsándolo dos veces", "No se puede"], 0,
              "En el móvil, se deja el dedo apretado para ver la dirección."),
            M("correo", "Banco Ardilla <avisos@banco-ardilla-seguro.click>", "Tu cuenta está bloqueada", "Pulsa en «Desbloquear» y escribe tus claves.", true, ["rem", "enl", "prisa", "datos"],
              "Ningún banco pide claves por correo. Remitente y enlace raros."),
            M("correo", "Profe de Música <musica@educa.jcyl.es>", "Partitura del villancico", "Os adjunto la partitura para ensayar en casa.", false, null,
              "Remitente del cole y algo de clase: fiable.", { adjunto: "partitura.pdf" })
          ] },
        { id: "adjuntos", ciudad: "Bergen", nombre: "Adjuntos peligrosos", guia: "cartonio", i5: "4.3.3",
          intro: "Antes de abrir una caja, miro la etiqueta. ¡Los archivos también tienen etiqueta!",
          items: [
            CL("¿Archivo normal o peligroso si llega de un desconocido?", ["📄 Normal", "☠️ Peligroso"],
              [["deberes.pdf de tu profe", 0], ["regalo.exe", 1], ["fotos.zip que no esperabas", 1], ["menu_comedor.pdf del cole", 0]],
              "Los .exe y los .zip inesperados pueden esconder virus."),
            E("¿Qué es la «extensión» de un archivo?", ["Las letras después del punto que dicen qué tipo de archivo es", "Lo largo que es", "Su color"], 0,
              ".pdf es un documento, .jpg una foto, .exe un programa."),
            E("Un archivo se llama «foto.jpg.exe». ¿Qué es en realidad?", ["Un programa disfrazado de foto", "Una foto"], 0,
              "Lo que cuenta es la ÚLTIMA extensión: .exe."),
            E("El antivirus avisa de que un adjunto es peligroso. ¿Qué haces?", ["No lo abro y aviso a un adulto", "Desactivo el antivirus", "Lo abro igualmente"], 0,
              "El antivirus es tu vigilante: hazle caso.")
          ] }
      ],
      dificil: [
        { id: "ingenieria", ciudad: "Gotemburgo", nombre: "Trucos de engaño", guia: "max",
          intro: "Los tramposos usan trucos de la mente: miedo, prisa, premios, autoridad. ¡Descúbrelos!",
          items: [
            CL("¿Qué truco usa el mensaje?", ["😱 Miedo o prisa", "🎁 Premio"],
              [["«Si no contestas hoy, borramos tu cuenta»", 0], ["«Has sido elegido para ganar un patinete»", 1], ["«Policía: paga la multa en 1 hora»", 0], ["«Te regalamos 3 meses de juegos gratis»", 1]],
              "Miedo y premios son los dos cebos favoritos."),
            E("¿Cómo se llama engañar a las personas (no a los ordenadores) para que den datos?", ["Ingeniería social", "Programación", "Netiqueta"], 0,
              "Engañan a la persona con trucos de la mente."),
            M("correo", "Dirección del cole <direccion@educa-jcyl.info>", "Documento importante", "Por orden de la directora, descarga y abre este archivo hoy mismo.", true, ["rem", "adj", "prisa"],
              "Usa la autoridad (la directora) y prisa. La dirección no es la del cole.", { adjunto: "documento.docm" }),
            E("Un mensaje parece de un adulto importante y te ordena algo raro. ¿Qué haces?", ["Lo compruebo con ese adulto en persona", "Obedezco rápido"], 0,
              "Comprobar por otro camino desmonta el engaño.")
          ] },
        { id: "cuarentena", ciudad: "Turku", nombre: "Cuarentena digital", guia: "cartonio", i5: "4.3.3",
          intro: "Si un virus entra, hay que actuar como un experto.",
          items: [
            { t: "ordena", txt: "Has abierto un archivo raro y el ordenador hace cosas extrañas. Elige los 3 pasos (sobra uno que NO se hace).",
              pasos: ["Aviso enseguida a un adulto", "Desconecto el ordenador de internet", "Pasamos el antivirus"], trampas: ["Lo escondo para que no se enteren"], antes: [],
              exp: "Avisar, desconectar y pasar el antivirus. Esconderlo empeora el problema." },
            E("¿Qué es el ransomware?", ["Un virus que bloquea tus archivos y pide dinero para devolverlos", "Un juego de carreras", "Un antivirus"], 0,
              "Por eso conviene tener copias de seguridad de lo importante."),
            E("¿Para qué sirve una copia de seguridad?", ["Para recuperar tus archivos si se pierden o los estropea un virus", "Para tener el doble de espacio", "Para nada"], 0,
              "Guardar copia en otro sitio es un escudo contra desastres."),
            E("¿De dónde es más seguro descargar apps?", ["De la tienda oficial y con permiso de un adulto", "De cualquier web que diga «gratis»"], 0,
              "Las apps de webs desconocidas pueden traer virus.")
          ] }
      ]
    },

    /* ------------------------------------------------ DETECTIVES ------------------------------------------------ */
    detectives: {
      facil: [
        { id: "buscador", ciudad: "Burdeos", nombre: "Buscar con lupa", guia: "frijolito", i5: "1.1.4",
          intro: "Busco en internet como busco ratones: ¡con paciencia y buen ojo!",
          items: [
            E("Buscas información sobre el lince ibérico. ¿Qué escribes en el buscador?", ["lince ibérico alimentación", "cosas", "hola qué tal"], 0,
              "Palabras clave concretas dan mejores resultados."),
            E("¿Cuál de estas webs es más fiable para un trabajo?", ["La web de un parque natural oficial", "Un comentario anónimo en un foro"], 0,
              "Las webs oficiales revisan lo que publican.", I("2.1.3", "1.1.3")),
            E("Te sale un resultado con la etiqueta «Anuncio». ¿Qué es?", ["Publicidad pagada", "La mejor respuesta"], 0,
              "Los anuncios no siempre tienen lo que buscas."),
            E("Abres una web y salen muchas ventanas que no paran. ¿Qué haces?", ["Cierro la pestaña y aviso a un adulto", "Pulso en todas"], 0,
              "Muchas ventanas que se abren solas son mala señal.", I("4.1.3", "4.1.3"))
          ] },
        { id: "fotos", ciudad: "Niza", nombre: "Fotos trucadas", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "Las fotos también pueden mentir. ¡Vamos a investigarlas!",
          items: [
            E("Ves una foto de una ardilla gigante del tamaño de un coche. ¿Qué piensas?", ["Que puede estar trucada; lo compruebo", "Que es real seguro"], 0,
              "Con programas de edición e IA se pueden inventar fotos."),
            CL("¿Real o seguramente trucada?", ["📷 Puede ser real", "🎭 Seguramente trucada"],
              [["Una foto del cole en el periódico local", 0], ["Un perro volando con alas", 1], ["Un famoso con seis dedos en una mano", 1], ["La foto de la excursión que hizo tu profe", 0]],
              "Lo imposible o con detalles raros suele estar trucado."),
            E("¿Quién puede ayudarte a saber si una foto es real?", ["Un adulto o una web de verificación", "Nadie"], 0,
              "Hay webs que se dedican a comprobar bulos."),
            E("¿Compartes una foto increíble sin comprobarla?", SI_NO, 1,
              "Primero se comprueba; si no, puedes estar difundiendo un bulo.")
          ] }
      ],
      medio: [
        { id: "fuentes", ciudad: "Nápoles", nombre: "Fuentes fiables", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "Un buen detective siempre pregunta: ¿quién lo dice?",
          items: [
            CL("¿Fuente fiable o dudosa?", ["✅ Fiable", "❓ Dudosa"],
              [["Web de un museo o de una universidad", 0], ["Vídeo de alguien que no dice de dónde saca los datos", 1], ["Enciclopedia con autores y fuentes", 0], ["Mensaje reenviado muchas veces", 1]],
              "Fiable = se sabe quién lo dice y en qué se basa."),
            E("¿Qué es contrastar una información?", ["Comprobarla en otras fuentes fiables", "Copiarla", "Ponerla en negrita"], 0,
              "Si varias fuentes serias coinciden, es más fiable."),
            E("Una noticia es de hace 5 años y la comparten como si fuera de hoy. ¿Qué pista te faltó mirar?", ["La fecha", "El color", "El tamaño de letra"], 0,
              "Noticias viejas compartidas como nuevas también engañan."),
            E("Para tu trabajo copias un texto de una web. ¿Qué haces?", ["Lo explico con mis palabras y digo de dónde lo saqué", "Lo copio y digo que es mío"], 0,
              "Citar la fuente es honesto y ayuda a comprobar.", I("1.1.4", "4.1.3"))
          ] },
        { id: "descargas", ciudad: "Milán", nombre: "Descargas seguras", guia: "frijolito",
          intro: "No todo lo que se descarga es seguro. ¡Ojo de gato!",
          items: [
            W("https://www.mozilla.org/es-ES/firefox/", true, "Firefox · Descarga oficial", "Descarga el navegador desde la web de quien lo hace.", true,
              "Web oficial del programa: es el sitio seguro para descargarlo."),
            W("http://firefox-gratis-descargas.ru/setup.exe", false, "Firefox GRATIS sin virus 100%", "Descarga rápida aquí.", false,
              "Una web que no es la oficial y sin candado: puede traer virus."),
            E("¿De dónde descargas un programa para el cole?", ["De la web oficial o la que diga el profe", "De la primera web que salga"], 0,
              "Las webs piratas suelen esconder virus."),
            E("Una web pide «Permitir notificaciones» para ver un vídeo. ¿Qué pulsas?", ["Bloquear", "Permitir"], 0,
              "Las notificaciones de webs raras suelen ser publicidad o trampas.", I("1.1.4", "4.1.3"))
          ] }
      ],
      dificil: [
        { id: "ia", ciudad: "Salónica", nombre: "Detectives de la IA", guia: "pini", i5: "2.1.3", i6: "1.1.3",
          intro: "La inteligencia artificial ayuda… pero también se equivoca. ¡Detectives, atentos!",
          items: [
            E("Le preguntas a una IA por un libro y te da un autor que no existe. ¿Cómo se llama eso?", ["Una «alucinación»: la IA se inventa datos", "Un virus", "Una cookie"], 0,
              "Por eso todo lo que dice una IA se comprueba."),
            E("¿Qué NO debes contar a un chat de IA?", ["Tus datos personales y contraseñas", "La pregunta de tu tarea"], 0,
              "Lo que escribes puede guardarse."),
            CL("¿Pista de vídeo hecho con IA?", ["🤖 Pista de IA", "🙂 Normal"],
              [["La boca no va a la vez que la voz", 0], ["Las manos tienen dedos de más", 0], ["Sale en la web oficial del cole con fecha", 1], ["La cara parpadea de forma rara", 0]],
              "Detalles raros en boca, manos o cara pueden delatar a la IA."),
            E("¿Qué es un «deepfake»?", ["Un vídeo o audio falso que imita a una persona real", "Un juego de buceo", "Una contraseña"], 0,
              "Se pueden hacer con IA y parecer muy reales.")
          ] },
        { id: "rastro", ciudad: "Varna", nombre: "El rastro del bulo", guia: "frijolito", i5: "2.1.3", i6: "1.1.3",
          intro: "Seguimos el rastro de un bulo hasta su origen. ¡Lupa y bigotes!",
          items: [
            { t: "ordena", txt: "Te llega una noticia sorprendente. Elige los 4 pasos del detective (sobran dos que NO se hacen).",
              pasos: ["Leo la noticia entera, no solo el titular", "Miro quién la publica y la fecha", "Busco si la cuentan otros medios serios", "Consulto una web de verificación o a un adulto"],
              trampas: ["La reenvío por si acaso", "Me fío porque tiene muchos «me gusta»"], antes: [],
              exp: "Leer, mirar la fuente, contrastar y verificar. Pueden ir en otro orden." },
            E("¿Qué es una web de verificación de datos?", ["Una web de periodistas que comprueban si los bulos son verdad", "Un antivirus", "Una red social"], 0,
              "Se dedican a desmontar bulos."),
            E("Una cuenta con un nombre muy parecido al de un periódico publica una noticia escandalosa. ¿Qué haces?", ["Compruebo si es la cuenta oficial (verificada y con ese nombre exacto)", "Me lo creo"], 0,
              "Las cuentas imitadoras copian nombres y logos."),
            W("https://www.e1periodico-noticias.top/ultima-hora", true, "ÚLTIMA HORA: cierran todos los parques", "Comparte antes de que lo borren.", false,
              "Nombre que imita a un periódico («e1» con un uno) y pide compartir: bulo.", I("4.1.3", "4.1.3"))
          ] }
      ]
    },

    /* ------------------------------------------------ ESCUDO DIGITAL ------------------------------------------------ */
    escudo: {
      facil: [
        { id: "amigos", ciudad: "Basilea", nombre: "Amigos de verdad", guia: "caramelo",
          intro: "En internet no todos son quien dicen ser. ¡Escudo arriba!",
          items: [
            E("Alguien que no conoces te escribe en un juego y dice que tiene tu edad. ¿Te lo crees?", ["Puede ser mentira: no le doy datos y aviso a un adulto", "Sí, seguro"], 0,
              "En internet cualquiera puede mentir sobre quién es."),
            E("Te pide una foto tuya. ¿Qué haces?", ["No se la mando y se lo cuento a un adulto", "Se la mando"], 0,
              "Las fotos no se mandan a desconocidos."),
            E("Te pide que sea un secreto entre los dos. ¿Qué haces?", ["Se lo cuento a un adulto: los secretos así son una alarma", "Lo guardo en secreto"], 0,
              "Si alguien te pide guardar secretos en internet, cuéntalo."),
            E("¿Quedarías con alguien que solo conoces de internet?", SI_NO, 1,
              "Nunca sin tu familia. Puede no ser quien dice.", I("4.2.3", "4.2.2"))
          ] },
        { id: "nombre", ciudad: "Lausana", nombre: "Mi nombre es mío", guia: "pini", i6: "4.1.3",
          intro: "Mi nombre, mi foto y mi voz son míos. ¡Que nadie los use!",
          items: [
            E("Ves un perfil con tu foto que tú no has hecho. ¿Qué haces?", ["Hago captura, lo cuento a un adulto y lo denunciamos", "Nada"], 0,
              "Alguien te está suplantando: se denuncia."),
            E("¿Qué es suplantar a alguien?", ["Hacerse pasar por esa persona", "Ayudarle con los deberes"], 0,
              "Suplantar a alguien hace daño y se puede denunciar."),
            E("Un compañero te pide usar tu cuenta del juego «solo un rato». ¿Qué haces?", ["No le dejo: es mi cuenta", "Le doy la contraseña"], 0,
              "Con tu cuenta podría hacer cosas en tu nombre.", I("4.2.3", "4.1.3")),
            E("¿Puedes hacer un perfil falso de un compañero «de broma»?", SI_NO, 1,
              "No es una broma: es suplantación y hace daño.")
          ] }
      ],
      medio: [
        { id: "grooming", ciudad: "Gdansk", nombre: "Señales de alarma", guia: "caramelo",
          intro: "Hay adultos que se hacen pasar por niños para engañar. ¡Conoce las señales!",
          items: [
            CL("¿Señal de alarma o mensaje normal?", ["🚨 Alarma", "🙂 Normal"],
              [["Te pide fotos y que no se lo digas a nadie", 0], ["Tu amigo del cole te pregunta por los deberes", 1], ["Te ofrece regalos a cambio de hablar en privado", 0], ["Te dice que quedéis sin tus padres", 0]],
              "Secretos, regalos, fotos y quedar a solas son señales de alarma."),
            E("¿Qué es el grooming?", ["Un adulto que engaña a un menor por internet para ganarse su confianza y hacerle daño", "Un juego de peluquería", "Un antivirus"], 0,
              "Si pasa algo así, se cuenta enseguida a un adulto. Nunca es culpa tuya."),
            E("Alguien te amenaza con contar algo si no haces lo que dice. ¿Qué haces?", ["Lo cuento a un adulto de confianza", "Hago lo que dice"], 0,
              "Pedir ayuda siempre es lo correcto."),
            E("¿A qué número gratuito puede llamar tu familia para pedir ayuda en ciberseguridad?", ["Al 017", "Al 123"], 0,
              "El 017 ayuda gratis y en secreto.")
          ] },
        { id: "permisos", ciudad: "Breslavia", nombre: "Permisos de las apps", guia: "cartonio", i6: "4.2.1",
          intro: "Algunas apps piden más de lo que necesitan. ¡Revisa los permisos!",
          items: [
            CL("Una app de linterna pide permisos. ¿Lo necesita?", ["✅ Lo necesita", "⛔ No lo necesita"],
              [["Usar la luz del flash", 0], ["Ver tus contactos", 1], ["Saber dónde estás", 1], ["Usar el micrófono", 1]],
              "Si una app pide permisos que no necesita, puede estar recogiendo tus datos."),
            E("¿Qué haces si una app pide permisos raros?", ["No los doy y lo consulto con mi familia", "Acepto todo rápido"], 0,
              "Los permisos se pueden negar."),
            E("¿Dónde se pueden revisar los permisos de las apps?", ["En los Ajustes del móvil o tablet", "En la tienda de ropa"], 0,
              "Ajustes → Aplicaciones → Permisos."),
            E("Un juego quiere acceder a tu cámara sin motivo. ¿Qué es lo más seguro?", ["Denegar el permiso", "Permitirlo siempre"], 0,
              "Solo das permisos que la app necesita de verdad.", I("4.2.3", "4.2.1"))
          ] }
      ],
      dificil: [
        { id: "sextorsion", ciudad: "Brno", nombre: "Chantajes en la red", guia: "caramelo",
          intro: "Este es un tema serio. Un experto sabe que pedir ayuda es de valientes.",
          items: [
            E("Alguien amenaza con publicar algo tuyo si no le mandas más fotos o dinero. ¿Qué haces?", ["No mando nada, guardo pruebas y lo cuento a un adulto", "Hago lo que pide para que pare"], 0,
              "Ceder nunca para el chantaje. Se denuncia."),
            E("¿De quién es la culpa cuando alguien te chantajea?", ["Del que chantajea, nunca tuya", "Tuya"], 0,
              "Nunca es culpa de la víctima. Contarlo es lo correcto."),
            { t: "ordena", txt: "Ante un chantaje por internet, elige los 4 pasos y su orden (sobran dos).",
              pasos: ["No contesto ni pago", "Guardo pruebas (capturas)", "Bloqueo y denuncio en la app", "Lo cuento a un adulto (y a la policía si hace falta)"],
              trampas: ["Le mando lo que pide", "Lo borro todo"], antes: [[1, 2]],
              exp: "Guardar pruebas ANTES de bloquear. Contarlo a un adulto vale en cualquier momento." },
            E("¿Quién puede ayudar además de tu familia?", ["El profesorado, el 017 y la policía", "Nadie"], 0,
              "Hay mucha gente preparada para ayudarte.", I("4.2.3", "4.2.2"))
          ] },
        { id: "reputacion", ciudad: "Bratislava", nombre: "Reputación digital", guia: "pini", i6: "4.2.1",
          intro: "Lo que dicen de ti en internet también es tu escudo.",
          items: [
            E("¿Qué es la reputación digital?", ["La imagen que los demás tienen de ti por lo que hay en internet", "Tu número de seguidores", "Tu contraseña"], 0,
              "Se construye con lo que publicas tú y lo que publican de ti."),
            E("Buscas tu nombre en internet y sale una foto tuya que no te gusta. ¿Qué haces?", ["Pido a quien la subió que la quite y, si no, lo cuento a un adulto", "Nada"], 0,
              "Tienes derecho a pedir que quiten tu imagen."),
            E("¿Qué es el «derecho al olvido»?", ["Pedir que se borren datos tuyos antiguos o que te perjudican", "Olvidar la contraseña"], 0,
              "Se puede pedir a buscadores y webs, con ayuda de un adulto."),
            CL("¿Mejora o empeora tu reputación digital?", ["👍 Mejora", "👎 Empeora"],
              [["Publicar un trabajo bonito del cole", 0], ["Insultar en un vídeo", 1], ["Ayudar a alguien en un foro", 0], ["Compartir bulos", 1]],
              "Lo que publicas habla de ti.", I("4.2.3", "4.2.2"))
          ] }
      ]
    },

    /* ------------------------------------------------ REDES SOCIALES ------------------------------------------------ */
    redes: {
      facil: [
        { id: "ubicacion", ciudad: "Rotterdam", nombre: "¿Dónde estoy?", guia: "caramelo",
          intro: "Mi casa es secreta. ¡No dejo pistas de dónde vivo!",
          items: [
            E("¿Compartes dónde estás ahora mismo en una red social?", SI_NO, 1,
              "Tu ubicación es un dato personal: no se comparte."),
            CL("¿Da pistas de dónde vives?", ["🔍 Da pistas", "🙂 No da pistas"],
              [["Foto con el nombre de tu calle", 0], ["Dibujo de un dragón", 1], ["Selfi con el uniforme del cole", 0], ["Foto de tu libro favorito", 1]],
              "Calles, uniformes y portales dan pistas."),
            E("Antes de subir una foto, miras…", ["Que no salgan datos (calle, cole, matrícula)", "Solo que salgas guapo"], 0,
              "Revisa el fondo de la foto."),
            E("Un juego te pide activar la ubicación. ¿Qué haces?", ["Pregunto a mi familia y, si no hace falta, no la activo", "La activo siempre"], 0,
              "Solo se activa si es necesario y con permiso.")
          ] },
        { id: "tiempo", ciudad: "Amberes", nombre: "Tiempo de pantalla", guia: "pini",
          intro: "Hasta las ardillas necesitamos descansar de las pantallas.",
          items: [
            E("Llevas mucho rato con el móvil y te duelen los ojos. ¿Qué haces?", ["Descanso y hago otra cosa", "Sigo un rato más"], 0,
              "Descansar es parte de usar bien la tecnología."),
            E("¿Por qué las redes y los vídeos «enganchan»?", ["Porque están pensados para que sigas mirando", "Por casualidad"], 0,
              "Saberlo te ayuda a decidir cuándo parar."),
            CL("¿Buen o mal hábito digital?", ["👍 Bueno", "👎 Malo"],
              [["Dejar el móvil fuera de la habitación por la noche", 0], ["Mirar vídeos mientras como", 1], ["Poner un horario de pantallas con mi familia", 0], ["Jugar hasta muy tarde", 1]],
              "Los buenos hábitos te ayudan a descansar y estar mejor."),
            E("¿Qué es mejor antes de dormir?", ["Leer un libro", "Ver vídeos hasta tarde"], 0,
              "La luz de las pantallas dificulta el sueño.", I("4.2.2", "4.2.1"))
          ] }
      ],
      medio: [
        { id: "comentarios", ciudad: "Brujas", nombre: "Comentarios con respeto", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
          intro: "Detrás de cada pantalla hay una persona. ¡Escribimos con respeto!",
          items: [
            CL("¿Comentario respetuoso o que hace daño?", ["🙂 Respetuoso", "😠 Hace daño"],
              [["«¡Qué bien te ha quedado el dibujo!»", 0], ["«Eres un pringado»", 1], ["«No estoy de acuerdo, pero respeto tu opinión»", 0], ["«Nadie te quiere aquí»", 1]],
              "Se puede no estar de acuerdo sin hacer daño."),
            E("Estás enfadado y quieres escribir algo feo. ¿Qué haces?", ["Espero a calmarme antes de escribir", "Lo escribo ya"], 0,
              "Lo escrito con enfado se queda y puede hacer daño."),
            E("¿Escribir TODO EN MAYÚSCULAS en un chat parece…?", ["Que gritas", "Que eres educado"], 0,
              "Es parte de la netiqueta: las mayúsculas suenan a gritos."),
            E("Alguien comenta algo feo en tu foto. ¿Qué haces?", ["No contesto, lo borro o bloqueo y lo cuento si se repite", "Le insulto"], 0,
              "Responder con insultos solo lo empeora.")
          ] },
        { id: "influencers", ciudad: "Mónaco", nombre: "Lo que se ve en las redes", guia: "pini", i6: "4.2.1",
          intro: "No todo lo que brilla en las redes es real.",
          items: [
            E("Un influencer recomienda un producto. ¿Qué debes saber?", ["Que a veces le pagan por anunciarlo", "Que siempre es lo mejor"], 0,
              "Muchas recomendaciones son publicidad."),
            E("Las fotos de las redes con filtros…", ["No siempre muestran cómo es la realidad", "Son siempre reales"], 0,
              "Los filtros cambian caras y lugares."),
            E("Ves que otros tienen muchos «me gusta» y tú no. ¿Qué piensas?", ["Que los «me gusta» no dicen lo que vale una persona", "Que valgo menos"], 0,
              "Tu valor no se mide en «me gusta»."),
            E("¿Qué significa «#publi» en una publicación?", ["Que es un anuncio pagado", "Que es un secreto"], 0,
              "Así se avisa de que es publicidad.", I("4.2.2", "4.2.1"))
          ] }
      ],
      dificil: [
        { id: "grupos", ciudad: "San Marino", nombre: "Grupos de chat", guia: "caramelo", i5: "4.2.3", i6: "4.2.2",
          intro: "Los grupos de chat pueden ser geniales… o un lío. ¡A gestionarlos con cabeza!",
          items: [
            E("Te añaden a un grupo donde no conoces a nadie. ¿Qué haces?", ["Salgo del grupo y lo cuento a mi familia", "Me quedo y doy mis datos"], 0,
              "En grupos de desconocidos puede haber de todo."),
            E("En el grupo de clase se ponen de acuerdo para no hablar a un compañero. ¿Qué haces?", ["No participo, apoyo al compañero y aviso a un adulto", "Me uno"], 0,
              "Dejar a alguien fuera a propósito es acoso."),
            E("Quieres compartir en el grupo una foto donde sale otro compañero. ¿Qué haces?", ["Le pido permiso antes", "La comparto sin preguntar"], 0,
              "Su imagen es suya.", I("4.2.3", "4.2.1")),
            E("¿Qué haces con los audios y capturas privadas que te mandan?", ["No los reenvío sin permiso", "Los paso a todos"], 0,
              "Lo privado sigue siendo privado.")
          ] },
        { id: "algoritmos", ciudad: "Palermo", nombre: "La burbuja de las redes", guia: "pini", i6: "4.2.1",
          intro: "Las redes nos enseñan siempre lo mismo… ¡salgamos de la burbuja!",
          items: [
            E("¿Por qué en tus redes salen siempre vídeos parecidos?", ["El algoritmo elige según lo que ya has visto", "Es casualidad"], 0,
              "El algoritmo aprende de lo que miras."),
            E("¿Qué es la «burbuja de filtros»?", ["Ver solo opiniones parecidas a las tuyas porque el algoritmo te las elige", "Un juego de jabón"], 0,
              "Conviene buscar otras fuentes y opiniones."),
            E("¿Qué datos recogen las redes de ti?", ["Lo que miras, cuánto tiempo, lo que te gusta y a quién sigues", "Ninguno"], 0,
              "Con esos datos te enseñan anuncios y contenidos.", I("4.2.2", "4.2.1")),
            CL("¿Te ayuda a usar las redes con cabeza?", ["👍 Me ayuda", "👎 No me ayuda"],
              [["Buscar información en varias fuentes", 0], ["Creerme todo lo que sale primero", 1], ["Poner límites de tiempo", 0], ["Seguir solo a cuentas que me dan la razón", 1]],
              "Variar las fuentes y poner límites te da el control.")
          ] }
      ]
    }
  };

  (window.CIBER_PARADAS || []).forEach((p) => {
    const ex = EXTRA[p.slug]; if (!ex) return;
    ["facil", "medio", "dificil"].forEach((n) => { if (ex[n]) p.niveles[n] = p.niveles[n].concat(ex[n]); });
  });
})();
