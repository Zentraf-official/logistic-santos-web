/* ═══════════════════════════════════════════════════════════════════════
   EL GLOBO 3D DE LA PORTADA
   Planeta de puntos en 3D con un anillo de órbita y nuestro camión girando
   alrededor. Arrastrable con el ratón o el dedo, con inercia.
   Three.js servido desde nuestra propia carpeta: sin CDN, sin React.
   ═══════════════════════════════════════════════════════════════════════ */

import * as THREE from "./assets/lib/three.module.min.js";

function iniciarGlobo() {
  const lienzo = document.getElementById("globo");
  const seccion = document.getElementById("inicio");
  if (!lienzo || !seccion || !window.WebGLRenderingContext) return;

  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ancho = 0, alto = 0;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camara.position.set(0, 3.6, 6.8);
  camara.lookAt(0, 0, 0);

  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const grupo = new THREE.Group();
  escena.add(grupo);

  /* ── el planeta: esfera de puntos repartida uniforme ── */
  const RADIO = 1.25;
  const CUANTOS = 2600;
  const posiciones = new Float32Array(CUANTOS * 3);
  const ORO = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < CUANTOS; i++) {
    const y = 1 - (i / (CUANTOS - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const t = ORO * i;
    posiciones[i * 3] = Math.cos(t) * r * RADIO;
    posiciones[i * 3 + 1] = y * RADIO;
    posiciones[i * 3 + 2] = Math.sin(t) * r * RADIO;
  }

  const geoPuntos = new THREE.BufferGeometry();
  geoPuntos.setAttribute("position", new THREE.BufferAttribute(posiciones, 3));

  const matPuntos = new THREE.PointsMaterial({
    color: 0x7fa8d8,
    size: 0.022,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
  });

  /* ── el volumen: una esfera tenue para que se lea como cuerpo, no como nube ── */
  const esfera = new THREE.Mesh(
    new THREE.SphereGeometry(RADIO * 0.995, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x080f26 })
  );
  grupo.add(esfera);
  grupo.add(new THREE.Points(geoPuntos, matPuntos));

  /* ── el anillo de la órbita: inclinado hacia la cámara, como un Saturno ── */
  const RADIO_ORBITA = RADIO * 1.55;
  const orbita = new THREE.Group();
  orbita.rotation.x = 0;                    // el anillo va horizontal (plano x-z): rodea el planeta
  grupo.add(orbita);

  const anillo = new THREE.Mesh(
    new THREE.TorusGeometry(RADIO_ORBITA, 0.006, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0x4d66ff, transparent: true, opacity: 0.85 })
  );
  anillo.rotation.x = Math.PI / 2;          // el toro nace vertical: se tumba
  orbita.add(anillo);

  /* ── el camión: va DENTRO del grupo del anillo, así siempre pisa la órbita ── */
  const camion = new THREE.Group();
  escena.add(camion);          // fuera del grupo inclinado: así se orienta hacia la cámara

  const tex = new THREE.TextureLoader().load("assets/camion-final.png");
  tex.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.19),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.2, color: 0xc8d4e4, depthWrite: false, depthTest: true })
  );
  plano.position.y = 0.02;
  camion.add(plano);

  // una sombrita bajo el camión para que no flote
  const sombra = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, -0.16, 0);
  camion.add(sombra);

  /* ── luz ambiente: no hace falta más, todo es material básico ── */

  /* ── medir ── */
  function medir() {
    const r = lienzo.getBoundingClientRect();
    ancho = Math.max(1, Math.round(r.width));
    alto = Math.max(1, Math.round(r.height));
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
  }

  /* ── arrastre con inercia ── */
  let girando = reducido ? 0 : 0.0018;
  let velocidad = 0;
  let arrastrando = false;
  let ultimoX = 0;

  const bajar = (x) => { arrastrando = true; ultimoX = x; };
  const mover = (x) => {
    if (!arrastrando) return;
    const d = (x - ultimoX) * 0.006;
    grupo.rotation.y += d;
    velocidad = d;
    ultimoX = x;
  };
  const soltar = () => { arrastrando = false; };

  lienzo.addEventListener("pointerdown", (e) => { lienzo.setPointerCapture(e.pointerId); bajar(e.clientX); });
  lienzo.addEventListener("pointermove", (e) => mover(e.clientX));
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", soltar);
  lienzo.style.touchAction = "pan-y";        // el dedo puede seguir bajando la página

  /* ── bucle ── */
  let visible = true;
  let t = 0;

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;

    t += 0.016;

    if (!arrastrando) {
      velocidad *= 0.94;                      // la inercia se apaga sola
      grupo.rotation.y += girando + velocidad;
    }

    // el camión recorre el anillo: se calcula su punto REAL en el mundo aplicando
    // la inclinación del grupo de la órbita, y luego se encara a la cámara.
    const ang = t * 0.55;
    orbita.updateMatrixWorld();
    const punto = new THREE.Vector3(Math.cos(ang) * RADIO_ORBITA, 0, Math.sin(ang) * RADIO_ORBITA)
      .applyMatrix4(orbita.matrixWorld);
    camion.position.copy(punto);
    camion.quaternion.copy(camara.quaternion);

    // datos para depurar (se pueden leer desde la consola)
    if (!window.__dbg) window.__dbg = {};
    window.__dbg.camionMundo = { x: +punto.x.toFixed(2), y: +punto.y.toFixed(2), z: +punto.z.toFixed(2) };
    const proy = punto.clone().project(camara);
    window.__dbg.camionPantalla = {
      x: Math.round((proy.x * 0.5 + 0.5) * ancho),
      y: Math.round((-proy.y * 0.5 + 0.5) * alto),
      ancho, alto,
    };

    // el planeta gira un poco más despacio que el anillo, para dar profundidad
    render.render(escena, camara);
  }

  medir();
  frame();

  window.addEventListener("resize", medir);

  // si la portada no se ve, no se gasta batería
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.01 })
      .observe(seccion);
  }
}

document.addEventListener("DOMContentLoaded", iniciarGlobo);
