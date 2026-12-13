/*
  PROGRAMA · SOLUCIONES PARA LAS PISTAS (13-dic-2026, pedido del profe)
  ---------------------------------------------------------------------
  Un programa que resuelve cada pantalla con 3 estrellas (bloques ≤ reto), comprobado con un simulador igual que juego.js.
  Lo usa el botón «💡 Pista» de js/juego.js (pista 2 = el programa con huecos, pista 3 = el programa entero).
  Si se cambia el mapa de una pantalla, juego.js comprueba la solución antes de enseñarla: si ya no sirve,
  enseña solo el camino calculado (sin Repetir ni Si).
  Formato de los bloques: como EditorBloques.leer(): {t:"avanzar"|"izq"|"der"|"saltar"|"atras"},
  {t:"repetir", n, cuerpo:[…]}, {t:"si", cond:"salto"|"camino"|"izq"|"der", cuerpo:[…], sino:[…]}, {t:"hasta", cuerpo:[…]}.
*/
window.SOLUCIONES_PROG = {
  // 30 pantallas (aventuras Occidental, Norte y Este), por orden
  normal: {
    "Madrid": [{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"}],
    "Lisboa": [{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"izq"},{"t":"avanzar"}],
    "París": [{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"}],
    "Roma": [{"t":"avanzar"},{"t":"saltar"},{"t":"avanzar"},{"t":"saltar"},{"t":"avanzar"}],
    "Berlín": [{"t":"repetir","n":9,"cuerpo":[{"t":"avanzar"}]}],
    "Ámsterdam": [{"t":"avanzar"},{"t":"repetir","n":3,"cuerpo":[{"t":"saltar"}]},{"t":"avanzar"}],
    "Bruselas": [{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"izq"}]}],
    "Londres": [{"t":"repetir","n":4,"cuerpo":[{"t":"saltar"},{"t":"der"},{"t":"avanzar"},{"t":"izq"}]}],
    "Zúrich": [{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"saltar"},{"t":"izq"}]}],
    "Luxemburgo": [{"t":"repetir","n":2,"cuerpo":[{"t":"avanzar"},{"t":"saltar"}]},{"t":"der"},{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"}]},{"t":"der"},{"t":"saltar"},{"t":"saltar"}],
    "Dublín": [{"t":"avanzar"},{"t":"avanzar"},{"t":"repetir","n":2,"cuerpo":[{"t":"der"},{"t":"repetir","n":4,"cuerpo":[{"t":"avanzar"}]}]}],
    "Copenhague": [{"t":"repetir","n":4,"cuerpo":[{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"izq"}]}],
    "Estocolmo": [{"t":"repetir","n":4,"cuerpo":[{"t":"avanzar"},{"t":"saltar"},{"t":"avanzar"},{"t":"der"}]}],
    "Oslo": [{"t":"repetir","n":3,"cuerpo":[{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"}]},{"t":"der"}]}],
    "Helsinki": [{"t":"repetir","n":2,"cuerpo":[{"t":"saltar"},{"t":"saltar"},{"t":"repetir","n":2,"cuerpo":[{"t":"avanzar"},{"t":"der"}]}]}],
    "Reikiavik": [{"t":"repetir","n":4,"cuerpo":[{"t":"avanzar"},{"t":"avanzar"},{"t":"saltar"},{"t":"avanzar"},{"t":"der"}]}],
    "Tallin": [{"t":"repetir","n":3,"cuerpo":[{"t":"saltar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"izq"}]}],
    "Riga": [{"t":"avanzar"},{"t":"avanzar"},{"t":"repetir","n":2,"cuerpo":[{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"},{"t":"avanzar"},{"t":"der"}]},{"t":"repetir","n":2,"cuerpo":[{"t":"avanzar"},{"t":"izq"},{"t":"avanzar"}]}]}],
    "Vilna": [{"t":"repetir","n":3,"cuerpo":[{"t":"avanzar"},{"t":"repetir","n":2,"cuerpo":[{"t":"izq"},{"t":"avanzar"},{"t":"izq"}]},{"t":"saltar"}]}],
    "Edimburgo": [{"t":"repetir","n":2,"cuerpo":[{"t":"repetir","n":2,"cuerpo":[{"t":"avanzar"},{"t":"avanzar"},{"t":"izq"}]},{"t":"repetir","n":2,"cuerpo":[{"t":"avanzar"},{"t":"avanzar"},{"t":"der"}]}]}],
    "Praga": [{"t":"hasta","cuerpo":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}],"sino":[{"t":"avanzar"}]}]}],
    "Viena": [{"t":"hasta","cuerpo":[{"t":"avanzar"},{"t":"si","cond":"der","cuerpo":[{"t":"der"}]}]}],
    "Varsovia": [{"t":"hasta","cuerpo":[{"t":"si","cond":"der","cuerpo":[{"t":"der"},{"t":"avanzar"}],"sino":[{"t":"izq"}]}]}],
    "Budapest": [{"t":"hasta","cuerpo":[{"t":"avanzar"},{"t":"saltar"},{"t":"si","cond":"camino","cuerpo":[{"t":"avanzar"}]},{"t":"der"}]}],
    "Bucarest": [{"t":"hasta","cuerpo":[{"t":"avanzar"},{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}],"sino":[{"t":"der"}]},{"t":"si","cond":"izq","cuerpo":[{"t":"izq"}]}]}],
    "Bratislava": [{"t":"hasta","cuerpo":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}]},{"t":"si","cond":"der","cuerpo":[{"t":"der"},{"t":"avanzar"}],"sino":[{"t":"izq"}]}]}],
    "Liubliana": [{"t":"hasta","cuerpo":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}]},{"t":"si","cond":"der","cuerpo":[{"t":"der"},{"t":"avanzar"}],"sino":[{"t":"izq"}]}]}],
    "Zagreb": [{"t":"hasta","cuerpo":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}]},{"t":"si","cond":"der","cuerpo":[{"t":"der"},{"t":"avanzar"}],"sino":[{"t":"izq"}]}]}],
    "Sofía": [{"t":"hasta","cuerpo":[{"t":"si","cond":"izq","cuerpo":[{"t":"izq"},{"t":"avanzar"}],"sino":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}],"sino":[{"t":"der"}]}]}]}],
    "Belgrado": [{"t":"hasta","cuerpo":[{"t":"si","cond":"der","cuerpo":[{"t":"der"},{"t":"avanzar"}],"sino":[{"t":"si","cond":"salto","cuerpo":[{"t":"saltar"}],"sino":[{"t":"izq"}]}]}]}],
  },
  // Adaptación curricular (10 pantallas con flechas)
  ac: {
    "Madrid": [{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"}],
    "Lisboa": [{"t":"atras"},{"t":"atras"},{"t":"atras"}],
    "París": [{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"}],
    "Roma": [{"t":"avanzar"},{"t":"saltar"},{"t":"avanzar"}],
    "Berlín": [{"t":"avanzar"},{"t":"avanzar"},{"t":"izq"},{"t":"avanzar"},{"t":"avanzar"}],
    "Ámsterdam": [{"t":"avanzar"},{"t":"saltar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"}],
    "Bruselas": [{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"}],
    "Londres": [{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"izq"},{"t":"avanzar"},{"t":"avanzar"}],
    "Zúrich": [{"t":"avanzar"},{"t":"saltar"},{"t":"izq"},{"t":"avanzar"},{"t":"avanzar"}],
    "Luxemburgo": [{"t":"avanzar"},{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"avanzar"},{"t":"avanzar"},{"t":"der"},{"t":"saltar"}],
  }
};
