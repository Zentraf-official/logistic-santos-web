/* ═══════════════════════════════════════════════════════════════════════
   FORMULARIO DE PRESUPUESTO · 3 pasos
   Decisiones y por qué:
   - Una pregunta por pantalla: se abandona menos que un muro de 16 campos.
   - El paso 1 es un solo clic: la persona ya está «dentro».
   - El teléfono se pide al final, cuando ya invirtió un minuto.
   - El correo nunca es obligatorio: es la causa nº1 de abandono.
   - Se guarda solo mientras escriben y se recupera al volver.
   - No se valida con «alert»: el error se escribe bajo el campo.
   El precio lo da una persona: la web solo recoge el dato.
   ═══════════════════════════════════════════════════════════════════════ */

const FORM_WHATSAPP = "41791267338";              // +41 79 126 73 38
const FORM_CORREO = "info@logisticst-zurich.ch";
const GUARDADO = "presu-borrador";

/** A dónde se envían los formularios. En la web publicada, /enviar.php del mismo dominio. */
function endpoint() {
  return location.hostname.includes("github.io")
    ? "https://logisticst-zurich.ch/enviar.php"
    : "/enviar.php";
}

const CABECERAS = {
  es: "SOLICITUD DE PRESUPUESTO · Logistic Santos Transport",
  de: "OFFERTENANFRAGE · Logistic Santos Transport",
  en: "QUOTE REQUEST · Logistic Santos Transport",
  it: "RICHIESTA DI PREVENTIVO · Logistic Santos Transport",
};

const ETIQUETAS = {
  fecha: "Fecha", sinFecha: "Franja", cpOrigen: "Sale de", cpDestino: "Llega a",
  habitaciones: "Habitaciones", piso: "Piso", ascensor: "Ascensor", extras: "Extras",
};

function iniciarFormulario() {
  const form = document.getElementById("formPresu");
  if (!form) return;

  const pasos = [...form.querySelectorAll(".presu__paso")];
  const nodos = [...document.querySelectorAll(".presu__prog-paso")];
  const lineas = [...document.querySelectorAll(".presu__prog-linea i")];
  const vivo = document.getElementById("presuVivo");
  const fin = document.getElementById("presuFin");
  const caja = document.querySelector(".presu__caja");
  const resumen = document.getElementById("presuResumen");
  const bEnviar = document.getElementById("presuEnviar");
  const bCorreo = document.getElementById("presuCorreo");
  const bOtra = document.getElementById("presuOtra");
  const error = document.getElementById("presuError");

  const fechaAlDerecho = (v) => v && v.includes("-") ? v.split("-").reverse().join("/") : v;
  const leer = () => {
    const d = {};
    new FormData(form).forEach((v, k) => { d[k] = v; });
    return d;
  };

  /* ── resumen que se construye mientras eligen ── */
  function pintarVivo() {
    const d = leer();
    const trozos = [];
    if (d.tipo) trozos.push("<b>" + d.tipo + "</b>");
    if (d.fecha) trozos.push("el " + fechaAlDerecho(d.fecha));
    else if (d.sinFecha) trozos.push(d.sinFecha.toLowerCase());
    if (d.cpOrigen || d.cpDestino) trozos.push((d.cpOrigen || "?") + " → " + (d.cpDestino || "?"));
    if (d.habitaciones) trozos.push(d.habitaciones + " hab.");
    if (d.piso) trozos.push(d.piso);
    if (d.ascensor) trozos.push("ascensor: " + d.ascensor.toLowerCase());
    if (d.extras) trozos.push(d.extras.toLowerCase());

    if (trozos.length === 0) { vivo.hidden = true; return; }
    vivo.hidden = false;
    vivo.innerHTML = "Tu solicitud: " + trozos.join(" · ");
  }

  const guardar = () => {
    try { localStorage.setItem(GUARDADO, JSON.stringify(leer())); } catch (e) {}
    pintarVivo();
  };

  function recuperar() {
    try {
      const d = JSON.parse(localStorage.getItem(GUARDADO) || "{}");
      Object.entries(d).forEach(([k, v]) => {
        const campo = form.elements[k];
        if (!campo) return;
        if (campo instanceof RadioNodeList) {
          [...campo].forEach((c) => { if (c.value === v) c.checked = true; });
        } else if (campo.type === "checkbox") {
          campo.checked = v === "on";
        } else {
          campo.value = v;
        }
      });
    } catch (e) {}
  }

  /* ── cambiar de paso ── */
  function ir(n) {
    pasos.forEach((p) => {
      const es = Number(p.dataset.paso) === n;
      p.hidden = !es;
      if (es) {                       // reiniciar la animación de entrada
        p.style.animation = "none";
        void p.offsetWidth;
        p.style.animation = "";
      }
    });
    nodos.forEach((nd) => {
      const k = Number(nd.dataset.p);
      nd.classList.toggle("activo", k === n);
      nd.classList.toggle("hecho", k < n);
    });
    if (lineas[0]) lineas[0].style.width = n >= 2 ? "100%" : "0%";
    if (lineas[1]) lineas[1].style.width = n >= 3 ? "100%" : "0%";

    const primero = pasos.find((p) => Number(p.dataset.paso) === n);
    if (primero) {
      const foco = primero.querySelector(".tarjeta input, input, select");
      if (foco) foco.focus({ preventScroll: true });
    }
    pintarVivo();
    guardar();
  }

  /* ── paso 1: se habilita al elegir ── */
  form.querySelectorAll('input[name="tipo"]').forEach((r) =>
    r.addEventListener("change", () => {
      const sig = pasos[0].querySelector(".presu__sig");
      if (sig) sig.disabled = false;
      guardar();
    })
  );

  form.addEventListener("input", guardar);
  form.addEventListener("change", guardar);

  form.querySelectorAll("[data-ir]").forEach((b) =>
    b.addEventListener("click", () => ir(Number(b.dataset.ir)))
  );

  /* ── enviar ── */
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = leer();
    error.hidden = true;

    const faltan = [];
    if (!d.nombre) faltan.push("tu nombre");
    if (!d.telefono) faltan.push("un teléfono");
    if (!d.email) faltan.push("un correo");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) faltan.push("un correo que sea válido");
    if (!d.privacidad) faltan.push("aceptar la política de privacidad");
    if (faltan.length) {
      error.textContent = "Nos falta " + faltan.join(", ") + " para poder contestarte.";
      error.hidden = false;
      return;
    }

    const idioma = (document.documentElement.lang || "de").slice(0, 2).toLowerCase();
    const lineasTexto = [
      CABECERAS[idioma] || CABECERAS.de,
      "",
      "Tipo: " + (d.tipo || "—"),
      "Fecha: " + (fechaAlDerecho(d.fecha) || d.sinFecha || "sin concretar"),
      "Salida (CP): " + (d.cpOrigen || "—"),
      "Llegada (CP): " + (d.cpDestino || "—"),
      "Habitaciones: " + (d.habitaciones || "—"),
      "Piso: " + (d.piso || "—"),
      "Ascensor: " + (d.ascensor || "—"),
      "Extras: " + (d.extras || "solo la mudanza"),
      "",
      "Nombre: " + d.nombre,
      "Teléfono: " + d.telefono,
      "Correo: " + (d.email || "—"),
    ].join("\n");

    resumen.textContent = lineasTexto;
    form.hidden = true;
    fin.hidden = false;

    // se manda al buzón de la empresa
    const enviar = bEnviar.closest(".presu__fin")?.querySelector(".presu__aviso");
    if (enviar) { enviar.textContent = "Enviando…"; enviar.hidden = false; }
    fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origen: "presupuesto", tipo: d.tipo || "", nombre: d.nombre,
        telefono: d.telefono, email: d.email || "", mensaje: lineasTexto, web: "",
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (enviar) {
          enviar.textContent = res.ok
            ? "✅ Recibido. Te contestamos el mismo día laborable."
            : (res.error || "No se pudo enviar.");
        }
      })
      .catch(() => { if (enviar) enviar.textContent = "No se pudo enviar. Escríbenos por WhatsApp."; });

    const texto = encodeURIComponent(lineasTexto);
    if (FORM_WHATSAPP) {
      bEnviar.href = "https://wa.me/" + FORM_WHATSAPP.replace(/\D/g, "") + "?text=" + texto;
      bEnviar.target = "_blank";
    } else {
      bEnviar.href = "contacto.html";
      bEnviar.title = "Pendiente del número de WhatsApp del cliente";
    }

    bCorreo.onclick = () => {
      window.location.href = "mailto:" + FORM_CORREO +
        "?subject=" + encodeURIComponent("Presupuesto — " + d.nombre) +
        "&body=" + texto;
    };

    try { localStorage.removeItem(GUARDADO); } catch (e) {}
    fin.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  bOtra?.addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    fin.hidden = true;
    const sig = pasos[0].querySelector(".presu__sig");
    if (sig) sig.disabled = true;
    if (error) error.hidden = true;
    try { localStorage.removeItem(GUARDADO); } catch (e) {}
    ir(1);
  });

  recuperar();
  if (form.querySelector('input[name="tipo"]:checked')) {
    const sig = pasos[0].querySelector(".presu__sig");
    if (sig) sig.disabled = false;
  }
  ir(1);
}

/* ═══════════════════ FORMULARIO DE CONTACTO ═══════════════════════════
   El de la página de contacto. Antes usaba mailto: (abría el programa de
   correo del visitante). Ahora manda los datos al buzón de la empresa.
   ═════════════════════════════════════════════════════════════════════ */
function contactoForm() {
  const form = document.querySelector("[data-contacto]");
  if (!form) return;
  const aviso = form.querySelector(".form__aviso");

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    const nombre = (d.Nombre || "").trim();
    const contacto = (d.Contacto || "").trim();

    if (!nombre || !contacto) {
      if (aviso) { aviso.textContent = "Falta tu nombre o cómo llamarte."; aviso.hidden = false; }
      return;
    }

    const mensaje = [
      "CONTACTO DESDE LA WEB",
      "",
      "Nombre: " + nombre,
      "Teléfono o correo: " + contacto,
      "Desde: " + (d.Desde || "—"),
      "Hasta: " + (d.Hasta || "—"),
      "Fecha: " + (d.Fecha || "—"),
      "",
      "Qué hay que mover:",
      (d.Detalle || "—"),
    ].join("\n");

    const boton = form.querySelector('button[type="submit"]');
    if (boton) boton.disabled = true;
    if (aviso) { aviso.textContent = "Enviando…"; aviso.hidden = false; }

    const correo = /@/.test(contacto) ? contacto : "";
    fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origen: "contacto", tipo: "contacto", nombre,
        telefono: /@/.test(contacto) ? "" : contacto, email: correo,
        mensaje, web: (d.web || ""),
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (boton) boton.disabled = false;
        if (!res.ok) {
          if (aviso) { aviso.textContent = res.error || "No se pudo enviar."; aviso.hidden = false; }
          return;
        }
        form.reset();
        if (aviso) { aviso.textContent = "✅ Recibido. Te contestamos el mismo día laborable."; aviso.hidden = false; }
      })
      .catch(() => {
        if (boton) boton.disabled = false;
        if (aviso) { aviso.textContent = "No se pudo enviar. Prueba por WhatsApp o llámanos."; aviso.hidden = false; }
      });
  });
}

document.addEventListener("DOMContentLoaded", iniciarFormulario);
document.addEventListener("DOMContentLoaded", contactoForm);
