# DESIGN.md · Logistic Santos Transport

**Escrito el 30.11.2026**, después de que el socio viera el clon de United Carriers y dijera:
*«me gusta su estructura, me gusta ese azul que se va degradando, me gusta ese mapa… y la tipografía de
la otra web. Y quiero una transición de página muy chula»*.

> **Esta es la norma.** Ningún color, tipografía, radio ni sombra se añade si no está aquí.
> Es lo que impide volver al aspecto genérico.

---

## 1 · La dirección, en una línea

> Leo esto como: **«Nocturno técnico con acento eléctrico»** para una empresa de mudanzas de Zúrich
> que también mueve muebles entre países. Fondo casi negro, tipografía grotesca enorme, etiquetas en
> monoespaciada, **un solo azul eléctrico** y un mapa de Europa con Zúrich en el centro.
> Diales: VARIANCE 6 · MOTION 5 · DENSITY 3.

**Anti-referencias (lo que NO puede parecer):**
- Ni crema y dorado «de hotel».
- Ni plantilla de mudanzas con tarjetas de colores.
- Ni degradados morados, ni sombras suaves, ni cristal.
- Ni el burdeos del logo como color principal: el logo va **dentro** del sistema, no lo dirige.

## 2 · Paleta

| Token | Valor | Trabajo |
|---|---|---|
| `--ink` | `#111111` | Fondo base |
| `--ink-2` | `#0A0A0B` | Fondo de la transición y del pie |
| `--azul` | `#0016CB` | **Único acento.** Botón de WhatsApp, arcos del mapa, banda de cierre |
| `--azul-claro` | `#4D66FF` | Solo para los puntos que viajan por los arcos |
| `--hueso` | `#F2EFE9` | Texto principal (nunca `#FFF`) |
| `--gris` | `rgba(242,239,233,.62)` | Texto secundario |
| `--nota` | `rgba(242,239,233,.30)` | Etiquetas mono y metadatos |
| `--linea` | `rgba(242,239,233,.13)` | Filetes de 1 px |
| `--foto-gris` | `#1F1F22` | **Los huecos de foto** (con un icono fino y la medida escrita) |

Sin blanco puro, sin negro puro, sin segundo acento. **El dorado del logo solo aparece dentro del
archivo del logo.**

## 3 · Tipografía

| Uso | Familia | Tamaño |
|---|---|---|
| Titular de portada | Grotesca del sistema (Helvetica Neue → Inter → Arial) | `clamp(3rem, 11vw, 10rem)`, interlineado 0.86, tracking −0.045em |
| Títulos de sección | La misma | `clamp(1.9rem, 4.4vw, 4rem)` |
| Cuerpo | La misma | 17 px, entre 60 y 72 caracteres por línea |
| Etiquetas y datos | **Monoespaciada** del sistema | 0.66 rem, tracking 0.16em, mayúsculas |

Dos familias en total (una grotesca y su mono). **Cero fuentes de Google.**

## 4 · Forma y profundidad

- **Radios**: `2px` en los huecos de foto y en las etiquetas; **botones en píldora** (`999px`).
- **Profundidad: ninguna.** Solo filetes de 1 px al 13 %. Sin sombras, sin desenfoques.
- **Ritmo**: secciones separadas por un filete, con aire arriba y abajo (`clamp(80px, 12vw, 170px)`).

## 5 · El mapa (la pieza firma)

Sustituye al globo terráqueo del sitio que clonamos.

- Fondo: retícula de puntos tenue.
- **Zúrich** marcado en el centro con un punto azul y su etiqueta en mono.
- **Cuatro arcos** hacia `DEUTSCHLAND`, `FRANCE`, `ÖSTERREICH`, `ITALIA` (y opcionalmente `ESPANA`
  para el mercado hispanohablante).
- **Puntos que viajan** por cada arco, de ida y vuelta, a distinta velocidad.
- Todo en `<canvas>`, sin imágenes, sin librerías.

## 6 · Movimiento (cada uno con su propósito)

| Efecto | Dónde | Por qué |
|---|---|---|
| **Transición de página** | Al cambiar de página | Una cortina azul con el nombre sube desde abajo, tapa 0,5 s y se va. Da continuidad y hace que la web se sienta hecha, no ensamblada |
| Puntos viajando por los arcos | Mapa de la portada | Cuenta el servicio internacional sin texto |
| Cortina del titular | Portada | El titular entra por líneas, no con un fundido genérico |
| Aparición por bloques | Al bajar | Solo en elementos sueltos, escalonado 60 ms |
| Subrayado que crece | Enlaces | Señal de que se puede pulsar |

**Sin scroll-jacking. Sin parallax. Sin vídeo automático.** `prefers-reduced-motion` lo desactiva todo.

## 7 · La transición de página (detalle)

1. Al pulsar un enlace interno: se activa `body.saliendo`.
2. Una capa `--azul` sube desde abajo en 420 ms con `cubic-bezier(.76,0,.24,1)`.
3. Cuando cubre: navegación real al siguiente HTML.
4. La página nueva arranca con la capa ya puesta y la retira hacia arriba (380 ms).
5. **Si el enlace tarda, no se queda en blanco**: la capa lleva el nombre y un filete.
6. En `prefers-reduced-motion` y con el botón «atrás» del navegador: **sin transición**, navegación normal.

## 8 · Estructura de páginas

`index` · `servicios` · `material` · `extranjero` · `guia` · `precios` · `zonas` · `nosotros` ·
`contacto` · `legal/aviso` · `legal/privacidad` · `legal/condiciones`

Cabecera: 5 enlaces + **botón WhatsApp**. En móvil: menú hamburguesa + **barra fija inferior** con
WhatsApp y Llamar.

## 9 · Reglas de contenido

- **WhatsApp primero**: en la cabecera, en cada cierre de sección y en la barra fija del móvil.
- **Tres clics** como máximo desde cualquier página al WhatsApp.
- **Huecos de foto en `--foto-gris`**, con la proporción correcta y la medida escrita dentro.
  Cuando llegue la foto, no se mueve nada.
- **Nada inventado**: precios, UID, seguro y teléfono van marcados como pendientes hasta que lleguen.

## 10 · Suelo de calidad (se comprueba antes de entregar)

- [ ] `python3 zen/qa/reglas-web.py <carpeta>` sin fallos.
- [ ] `python3 zen/qa/juez-web.py` — y **comparado con el original** (que también se puntúa).
- [ ] Sin fuentes ni scripts externos.
- [ ] Menos de 1 s en móvil.
- [ ] Cero cookies de terceros.
- [ ] Probado a 1440, 834 y 390 px.
