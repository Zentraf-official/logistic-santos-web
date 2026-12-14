/* ═══════════════════════════════════════════════════════════════════════
   Logistic Santos Transport · comportamiento
   Reescrito entero el 01.12.2026. Sin restos de versiones anteriores.
   Sin librerías, sin fuentes externas, sin código de terceros.
   ═══════════════════════════════════════════════════════════════════════ */

const CONFIG = {
  // PENDIENTE DEL CLIENTE: número internacional sin espacios (+41791234567).
  // Mientras esté vacío, los botones llevan a la página de contacto.
  whatsapp: "41791267338",   // +41 79 126 73 38
  telefono: "+41791267338",   // el mismo número: +41 79 126 73 38
  // el mensaje va en el idioma de la página (ver mensajeWhatsApp)
  mensaje: "Hola, me gustaría pedir presupuesto para una mudanza.",
};

/* El texto que sale ya escrito en WhatsApp, en el idioma de la página.
   Así un cliente alemán no recibe el mensaje en español. */
const MENSAJES = {
  es: "Hola, me gustaría pedir presupuesto para una mudanza.",
  de: "Hallo, ich möchte gerne eine Offerte für einen Umzug anfragen.",
  en: "Hello, I would like to request a quote for a move.",
  it: "Buongiorno, vorrei chiedere un preventivo per un trasloco.",
};

function mensajeWhatsApp() {
  const idioma = (document.documentElement.lang || "de").slice(0, 2).toLowerCase();
  return MENSAJES[idioma] || MENSAJES.de;
}

/* ─────────────────────────── enlaces de contacto ────────────────────── */
function contacto() {
  const wa = CONFIG.whatsapp
    ? "https://wa.me/" + CONFIG.whatsapp.replace(/\D/g, "") +
      "?text=" + encodeURIComponent(mensajeWhatsApp())
    : "contacto.html";

  document.querySelectorAll("[data-wa]").forEach((el) => {
    el.href = wa;
    if (CONFIG.whatsapp) { el.target = "_blank"; el.rel = "noopener"; }
  });
  document.querySelectorAll("[data-tel]").forEach((el) => {
    el.href = CONFIG.telefono ? "tel:" + CONFIG.telefono : "contacto.html";
  });
}

/* ─────────────────────────── transición entre páginas ───────────────── */
/* La cortina antigua (.cortina) queda desactivada: la navegación la lleva
   ahora la transición SVG (componente 8). Se deja la función vacía para no
   romper el arranque, pero NO intercepta clics: si lo hiciera, competiría
   con la transición SVG y veríamos dos animaciones a la vez. */
function transicion() {
  document.body.classList.remove("entrando", "saliendo");
}

/* ─────────────────────────── cabecera y menú ────────────────────────── */
function cabecera() {
  const cab = document.querySelector(".cab");
  const boton = document.getElementById("menu");
  const nav = document.querySelector(".cab__nav");
  if (!cab) return;

  // ── la cabecera se esconde al bajar y vuelve al subir ──
  // Copiado de la referencia: transform translateY(-100%) en 0,35 s.
  let ultimo = window.scrollY;
  let oculta = false;

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    cab.classList.toggle("solida", y > 40);

    const bajando = y > ultimo + 4;
    const subiendo = y < ultimo - 4;

    if (y < 120) {
      if (oculta) { cab.classList.remove("oculta"); oculta = false; }
    } else if (bajando && !oculta) {
      cab.classList.add("oculta"); oculta = true;
    } else if (subiendo && oculta) {
      cab.classList.remove("oculta"); oculta = false;
    }
    ultimo = y;
  }, { passive: true });

  if (boton && nav) {
    boton.addEventListener("click", () => {
      const abierto = nav.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
      document.body.classList.toggle("menu-abierto", abierto);
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("abierto");
        document.body.classList.remove("menu-abierto");
        boton.setAttribute("aria-expanded", "false");
      })
    );
  }
}

/* ─────────────────────────── aparición por bloques ──────────────────── */
function revelar() {
  const objetivos = document.querySelectorAll(
    ".sec__cab, .lista li, .tres article, .hueco, .banda > *, .pie__cols > div"
  );
  objetivos.forEach((el) => el.classList.add("rv"));

  if (!("IntersectionObserver" in window)) {
    objetivos.forEach((el) => el.classList.add("in"));
    return;
  }
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
  objetivos.forEach((el) => obs.observe(el));
}

/* ─────────────────────────── el titular por palabras ────────────────── */
function palabraAPalabra() {
  const titulos = document.querySelectorAll(".sec__t");
  titulos.forEach((t) => {
    if (t.querySelector(".palabra")) return;
    const trozos = t.innerHTML.split(/(<br\s*\/?>)/i);
    t.innerHTML = trozos.map((trozo) =>
      /^<br/i.test(trozo) ? trozo
        : trozo.replace(/(\S+)/g, '<span class="palabra"><span>$1</span></span>')
    ).join("");
    t.querySelectorAll(".palabra > span").forEach((s, i) => {
      s.style.transitionDelay = (i * 0.055).toFixed(3) + "s";
    });
  });

  if (!("IntersectionObserver" in window)) {
    titulos.forEach((t) => t.classList.add("entrado"));
    return;
  }
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("entrado"); obs.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  titulos.forEach((t) => obs.observe(t));
}

/* ═══════════════════════════ LA PORTADA ══════════════════════════════
   Portada negra. Al bajar, cada
   línea del titular sube y se esconde detrás de su máscara. No hay motor
   de terceros: es una opacidad y tres desplazamientos.
   ═══════════════════════════════════════════════════════════════════════ */
function portada() {
  const seccion = document.getElementById("inicio");
  if (!seccion) return;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const reducidoMov = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const suave = (v, a, b) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const envoltorio = document.getElementById("inicio-wrap") || seccion;

  function calcular() {
    // el progreso se mide sobre el recorrido del envoltorio (2,5 pantallas),
    // igual que su .home-hero-wrap de 2250 px
    const recorrido = Math.max(1, envoltorio.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -envoltorio.getBoundingClientRect().top / recorrido));

    // regla de seguridad (08.12.2026): si el héroe está a la vista, la clase
    // «fuera» NO puede quedarse puesta. Antes, al subir, el texto no volvía.
    const arriba = envoltorio.getBoundingClientRect().top > -80;
    seccion.classList.toggle("fuera", !arriba && p > 0.38);
  }

  calcular();
  if (!reducido) window.addEventListener("scroll", calcular, { passive: true });
  window.addEventListener("resize", calcular);
  // al volver con el botón atrás, al recuperar foco o al girar el móvil
  window.addEventListener("pageshow", calcular);
  window.addEventListener("focus", calcular);
  document.addEventListener("visibilitychange", calcular);
}



/* La transición entre páginas la hace ahora el NAVEGADOR (componente 9):
   API View Transitions + @view-transition en el CSS.
   No se intercepta ningún enlace: la navegación es nativa. */
function transicionSVG() {}

/* ═══════════════════════ SCROLL SUAVE (3.1) ═══════════════════════════
   La rueda no salta: se acumula el destino y el scroll real se interpola hacia
   él en cada fotograma. Se usa el scroll NATIVO (window.scrollTo), no transform,
   para que el héroe pegado siga funcionando.
   ═══════════════════════════════════════════════════════════════════════ */
function scrollSuave() {
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const grueso = window.matchMedia("(hover: none)").matches;
  if (reducido || grueso) return;              // móvil y reduced-motion: scroll normal

  let destino = window.scrollY;
  let actual = window.scrollY;
  let activo = false;

  const maximo = () => document.documentElement.scrollHeight - window.innerHeight;

  window.addEventListener("wheel", (ev) => {
    // si el puntero está sobre un elemento con scroll propio, no lo secuestramos
    if (ev.target.closest(".sin-scroll-suave")) return;
    ev.preventDefault();
    destino = Math.min(maximo(), Math.max(0, destino + ev.deltaY * 1.05));
    if (!activo) { activo = true; requestAnimationFrame(paso); }
  }, { passive: false });

  // el teclado, la barra y los enlaces internos siguen siendo nativos
  window.addEventListener("keydown", (ev) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(ev.key)) {
      setTimeout(() => { destino = actual = window.scrollY; }, 0);
    }
  });

  function paso() {
    const d = destino - actual;
    if (Math.abs(d) < 0.4) {
      actual = destino;
      window.scrollTo(0, actual);
      activo = false;
      return;
    }
    actual += d * 0.22;   // más ágil: antes 0,115
    window.scrollTo(0, actual);
    requestAnimationFrame(paso);
  }

  // si algo externo mueve el scroll (ancla, barra), sincronizamos
  window.addEventListener("scroll", () => {
    if (!activo) { destino = actual = window.scrollY; }
  }, { passive: true });
}

/* ═══════════════════════ ENTRADA EN CADA CARGA (2.2) ══════════════════
   La portada no «aparece»: se representa. Las líneas suben desde detrás de su
   máscara cada vez que se entra o se vuelve a la página, como en la referencia.
   ═══════════════════════════════════════════════════════════════════════ */
function entradaPortada() {
  const sec = document.getElementById("inicio");
  if (!sec) return;
  const lineas = sec.querySelectorAll(".linea > span");
  lineas.forEach((el, i) => {
    el.style.transition = "none";
    el.style.transform = "translateY(110%)";
  });
  // siguiente fotograma: se sueltan y suben con la curva de la casa
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      lineas.forEach((el, i) => {
        el.style.transition = "transform 1s cubic-bezier(0.16, 1, 0.3, 1) " + (0.08 + i * 0.09).toFixed(2) + "s";
        el.style.transform = "translateY(0)";
      });
      const etq = sec.querySelector(".inicio-etq");
      const par = sec.querySelector(".inicio-p");
      const acc = sec.querySelector(".inicio-acc");
      [etq, par, acc].forEach((el, i) => {
        if (!el) return;
        el.style.opacity = "0";
        el.style.transition = "opacity .9s ease " + (0.5 + i * 0.12).toFixed(2) + "s";
        requestAnimationFrame(() => { el.style.opacity = "1"; });
      });

      // al terminar, se borran los estilos en línea: si no, anulan la salida
      // por clase (.inicio.fuera) y el titular no se va nunca al bajar.
      setTimeout(() => {
        lineas.forEach((el) => { el.style.transition = ""; el.style.transform = ""; });
        [etq, par, acc].forEach((el) => { if (el) { el.style.transition = ""; el.style.opacity = ""; } });
      }, 2100);
    });
  });
}


/* ═══════════════════ CURSOR PROPIO ═══════════════════════════════════
   Un punto que sigue al ratón con retardo y un aro que crece sobre enlaces.
   Solo con ratón: en pantallas táctiles no se activa.
   ═══════════════════════════════════════════════════════════════════════ */
function parallaxHeroe() {
  const seccion = document.getElementById("inicio");
  const galaxia = document.querySelector(".galaxia");
  if (!seccion) return;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducido) return;

  let pedido = false;
  function aplicar() {
    pedido = false;
    // solo se mueve la galaxia, y solo si el héroe está a la vista
    const r = seccion.getBoundingClientRect();
    if (r.bottom < -80 || r.top > window.innerHeight) return;
    const p = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
    if (galaxia) galaxia.style.transform = "translate3d(0," + (p * 40).toFixed(1) + "px,0)";
  }
  window.addEventListener("scroll", () => {
    if (!pedido) { pedido = true; requestAnimationFrame(aplicar); }
  }, { passive: true });
  aplicar();
}

/* ═══════════════════ SELECTOR DE IDIOMA ═════════════════════════════
   Un botón con el idioma actual; al tocarlo se despliegan los otros.
   Se cierra al elegir, al tocar fuera y con Escape.
   ═════════════════════════════════════════════════════════════════════ */
function selectorIdioma() {
  const caja = document.querySelector(".idioma");
  if (!caja) return;
  const boton = caja.querySelector(".idioma__boton");

  const cerrar = () => {
    delete caja.dataset.abierto;
    boton?.setAttribute("aria-expanded", "false");
  };

  boton?.addEventListener("click", (e) => {
    e.stopPropagation();
    const abierto = caja.hasAttribute("data-abierto");
    if (abierto) { cerrar(); return; }
    caja.setAttribute("data-abierto", "");
    boton.setAttribute("aria-expanded", "true");
  });

  document.addEventListener("click", (e) => {
    if (!caja.contains(e.target)) cerrar();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrar();
  });

  // si el visitante elige un idioma a mano, se recuerda y no se le redirige más
  caja.querySelectorAll(".idioma__lista a").forEach((a) => {
    a.addEventListener("click", () => {
      try {
        const idioma = (a.getAttribute("hreflang") || "").slice(0, 2);
        if (idioma) localStorage.setItem("idioma", idioma);
      } catch (e) {}
    });
  });
}

/* ═══════════════════ GALERÍA DE FOTOS ════════════════════════════════
   Foto grande + tira de miniaturas. Se cambia con las flechas, con las
   miniaturas, con las teclas y pasando el dedo en el móvil.
   ═════════════════════════════════════════════════════════════════════ */
function galeria() {
  const caja = document.querySelector("[data-galeria]");
  if (!caja) return;

  const grande = caja.querySelector("[data-grande]");
  const pie = caja.querySelector("[data-pie]");
  const minis = [...caja.querySelectorAll(".galeria__mini")];
  let actual = 0;

  function ir(n) {
    actual = (n + minis.length) % minis.length;
    const mini = minis[actual];
    grande.classList.add("cambiando");
    setTimeout(() => {
      grande.src = mini.dataset.foto;
      grande.alt = mini.dataset.pie || "";
      if (pie) pie.textContent = mini.dataset.pie || "";
      grande.classList.remove("cambiando");
    }, 160);
    minis.forEach((m, i) => m.classList.toggle("activa", i === actual));
    mini.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  minis.forEach((m, i) => m.addEventListener("click", () => ir(i)));
  caja.querySelectorAll("[data-ir]").forEach((b) =>
    b.addEventListener("click", () => ir(actual + Number(b.dataset.ir)))
  );
  caja.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") ir(actual - 1);
    if (e.key === "ArrowRight") ir(actual + 1);
  });

  // pasar el dedo en el móvil
  let x0 = null;
  caja.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  caja.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) ir(actual + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
}

/* ──────────────── comparador «antes / después» (cocina) ───────────────
   Se arrastra la línea, se pincha en cualquier punto, o se mueve con las
   flechas del teclado. En táctil se puede seguir bajando la página: solo
   se agarra el movimiento horizontal (touch-action: pan-y en el CSS).
   ═════════════════════════════════════════════════════════════════════ */
function comparador() {
  document.querySelectorAll("[data-comparador]").forEach((caja) => {
    const marco = caja.querySelector(".comparador__marco");
    if (!marco) return;
    let arrastrando = false;

    const poner = (x) => {
      const r = marco.getBoundingClientRect();
      if (!r.width) return;
      const pct = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100));
      marco.style.setProperty("--pos", pct + "%");
      marco.setAttribute("aria-valuenow", Math.round(pct));
    };

    marco.addEventListener("pointerdown", (e) => {
      arrastrando = true;
      marco.setPointerCapture?.(e.pointerId);
      poner(e.clientX);
      e.preventDefault();
    });
    marco.addEventListener("pointermove", (e) => { if (arrastrando) poner(e.clientX); });
    const soltar = () => { arrastrando = false; };
    marco.addEventListener("pointerup", soltar);
    marco.addEventListener("pointercancel", soltar);
    marco.addEventListener("lostpointercapture", soltar);

    marco.addEventListener("keydown", (e) => {
      const actual = parseFloat(getComputedStyle(marco).getPropertyValue("--pos")) || 50;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const paso = e.shiftKey ? 10 : 3;
        const nuevo = Math.min(100, Math.max(0, actual + (e.key === "ArrowRight" ? paso : -paso)));
        marco.style.setProperty("--pos", nuevo + "%");
        marco.setAttribute("aria-valuenow", Math.round(nuevo));
      }
    });
  });
}

/* ─────────────────────────── arranque ───────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  contacto();
  transicion();
  cabecera();
  revelar();
  palabraAPalabra();
  portada();
  parallaxHeroe();
  selectorIdioma();
  galeria();
  comparador();
  scrollSuave();
  transicionSVG();
  entradaPortada();
  requestAnimationFrame(() => document.body.classList.add("listo"));
});
