/*
  PIENSA · VÍDEOS DENTRO DE LA APP (1-dic-2026, pedido del profe)
  ----------------------------------------------------------------
  Se carga al final de cada actividad de piensa/*.html. Cualquier enlace a un vídeo o lista de YouTube
  de la página se abre en un reproductor dentro de la propia actividad (youtube-nocookie.com, sin
  anuncios personalizados ni vídeos sugeridos de otros canales al final), sin salir a YouTube.
  - Debajo del reproductor queda «Ver en YouTube» por si el autor no deja insertar ese vídeo o la red
    del cole lo bloquea.
  - No toca la casilla «Lo he visto»: el alumno la sigue marcando él.
  - En modo «Editar» de los textos (js/textos.js) no se abre, para poder editar el botón.
  - Para desactivarlo: VIDEOS_EN_APP = false.
*/
(function () {
  "use strict";
  const VIDEOS_EN_APP = true;
  if (!VIDEOS_EN_APP) return;

  // Devuelve la dirección para insertar, o null si el enlace no es de YouTube.
  function embedDe(href) {
    let u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id = null, lista = u.searchParams.get("list");
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        const m = /^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/.exec(u.pathname);
        if (m) id = m[1];
        else if (u.pathname !== "/playlist") return null;
      }
    } else return null;
    if (id && !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    if (!id && !lista) return null;
    const p = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1", autoplay: "1" });
    const t = u.searchParams.get("t") || u.searchParams.get("start");
    if (t && /^\d+s?$/.test(t)) p.set("start", parseInt(t, 10));
    if (lista) p.set("list", lista);
    return "https://www.youtube-nocookie.com/embed/" + (id ? id : "videoseries") + "?" + p.toString();
  }

  const css = `
#pv-capa{position:fixed;inset:0;z-index:10000;background:rgba(10,16,40,.82);display:flex;align-items:center;justify-content:center;padding:16px}
#pv-capa[hidden]{display:none}
#pv-caja{width:min(960px,100%);max-height:100%;display:flex;flex-direction:column;gap:10px;background:#14225a;border-radius:16px;padding:12px;box-shadow:0 12px 40px rgba(0,0,0,.45);font:600 1rem/1.35 system-ui,sans-serif;color:#fff}
#pv-cab{display:flex;gap:10px;align-items:center}
#pv-tit{flex:1;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pv-cerrar{border:0;border-radius:999px;background:#fff;color:#14225a;font:800 1rem system-ui,sans-serif;padding:7px 14px;cursor:pointer}
#pv-marco{position:relative;width:100%;aspect-ratio:16/9;max-height:calc(100vh - 150px);background:#000;border-radius:10px;overflow:hidden}
#pv-marco iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#pv-pie{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:.86rem;opacity:.92}
#pv-pie a{color:#ffd54a;font-weight:800}
`;

  let capa, marco, tit, fuera, ultimoFoco;
  function montar() {
    if (capa) return;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    capa = document.createElement("div"); capa.id = "pv-capa"; capa.hidden = true;
    capa.setAttribute("role", "dialog"); capa.setAttribute("aria-modal", "true"); capa.setAttribute("aria-labelledby", "pv-tit");
    capa.innerHTML = '<div id="pv-caja"><div id="pv-cab"><span id="pv-tit"></span><button type="button" id="pv-cerrar">✕ Cerrar</button></div>' +
      '<div id="pv-marco"></div>' +
      '<div id="pv-pie"><span>¿No se ve el vídeo?</span><a id="pv-fuera" target="_blank" rel="noopener">Ver en YouTube ↗</a></div></div>';
    document.body.appendChild(capa);
    marco = capa.querySelector("#pv-marco"); tit = capa.querySelector("#pv-tit"); fuera = capa.querySelector("#pv-fuera");
    capa.querySelector("#pv-cerrar").addEventListener("click", cerrar);
    capa.addEventListener("click", (e) => { if (e.target === capa) cerrar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !capa.hidden) cerrar(); });
  }

  function abrir(enlace, embed) {
    montar();
    ultimoFoco = enlace;
    const tarjeta = enlace.closest(".vid");
    const h = tarjeta && tarjeta.querySelector("h3");
    const titulo = (h ? h.textContent : enlace.textContent || "Vídeo").trim();
    tit.textContent = "▶ " + titulo;
    fuera.href = enlace.href;
    marco.innerHTML = "";
    const f = document.createElement("iframe");
    f.src = embed; f.title = "Vídeo: " + titulo;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    marco.appendChild(f);
    capa.hidden = false;
    document.documentElement.style.overflow = "hidden";
    capa.querySelector("#pv-cerrar").focus();
  }

  function cerrar() {
    if (!capa) return;
    capa.hidden = true;
    marco.innerHTML = "";               // para el vídeo
    document.documentElement.style.overflow = "";
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  function enModoEditar() {
    const b = document.body;
    return !!(b && b.classList.contains("editando-textos"));
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.closest("#pv-capa") || enModoEditar()) return;
    const embed = embedDe(a.getAttribute("href"));
    if (!embed) return;
    e.preventDefault();
    abrir(a, embed);
  });
})();
