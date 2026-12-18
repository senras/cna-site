# Sistema de Diseño y Wireframes — Centro Nikkei Argentino (CNA)

**Propósito:** Definir la dirección visual, tokens CSS (Vanilla CSS), librería de componentes y wireframes de estructura para el nuevo sitio web del Centro Nikkei Argentino, inspirados en buenas prácticas de instituciones Nikkei referentes (`apj.org.pe`, `discovernikkei.org` y `bunkyo.org.br`).

---

## 1. Principios de Diseño ("Nikkei Contemporáneo")

1. ***Ma* (間) — Espacio negativo con intención:** Márgenes generosos, aire entre bloques y jerarquía clara; evitar la saturación visual de banners o bordes gruesos.
2. **Identidad institucional fiel, ejecución moderna:** Conservar el azul CNA como color estructural y el rojo como acento preciso (el punto rojo del isotipo traducido a detalles puntuales: subrayados finos, etiquetas de fecha/categoría y CTAs clave).
3. **Textura y precisión editorial:** Alternancia de superficies blanco puro y gris papel cálido (*washi*), líneas divisorias finas de `1px` (estilo **Bunkyo** / **APJ**) y bandas institucionales azules con tramas geométricas japonesas sutiles (*seigaiha* al 4–6% de opacidad, estilo **Discover Nikkei**).
4. **Claridad y accesibilidad (WCAG 2.1 AA):** Contraste mínimo `4.5:1` en textos, foco visible en navegación por teclado y diseño *mobile-first*.

---

## 2. Tokens de Diseño (`web/src/styles/tokens.css`)

Pensados para usarse directamente con **CSS Vanilla puro** (sin preprocesadores ni frameworks obligatorios):

```css
:root {
  /* === Paleta Institucional CNA === */
  --cna-navy: #0b386b;           /* Azul marino: bandas estructurales, títulos fuertes, footer */
  --cna-navy-dark: #07264a;      /* Hover sobre marino / barra utilitaria superior */
  --cna-blue: #1b6ca8;           /* Azul primario accesible sobre blanco (contraste > 5.5:1) */
  --cna-sky: #3995e5;            /* Azul celeste de marca (acentos gráficos, bordes, iconos) */
  --cna-sky-soft: #eaf4fc;       /* Tinte suave para badges y bloques destacados */

  /* === Acento Rojo Nikkei (uso medido y preciso) === */
  --cna-red: #c81e25;            /* Rojo principal accesible para botones, fechas y detalles */
  --cna-red-hover: #a6161c;      /* Estado hover */
  --cna-red-soft: #fdf0f0;       /* Tinte suave para alertas o tags destacados */

  /* === Superficies (Inspiración papel washi) === */
  --surface-white: #ffffff;
  --surface-paper: #f7f6f2;      /* Banda alterna cálida muy sutil */
  --surface-muted: #efede7;      /* Cajas secundarias (ej. bloque Destacados) */

  /* === Tintas y Bordes === */
  --ink-primary: #141920;        /* Texto principal (negro tinta suave) */
  --ink-secondary: #4a5565;      /* Subtítulos, fechas, metadatos */
  --ink-on-dark: #f8fafc;        /* Texto sobre fondos azul marino */
  --border-hairline: rgba(11, 56, 107, 0.14);
  --border-strong: rgba(11, 56, 107, 0.28);

  /* === Tipografía === */
  --font-display: 'Plus Jakarta Sans', 'Open Sans', 'Noto Sans JP', system-ui, sans-serif;
  --font-body: 'Inter', 'Open Sans', 'Noto Sans JP', system-ui, sans-serif;

  --text-xs: 0.8125rem;          /* 13px - metadatos, badges */
  --text-sm: 0.9375rem;          /* 15px - textos secundarios */
  --text-base: 1rem;             /* 16px - cuerpo */
  --text-lg: 1.1875rem;          /* 19px - bajadas */
  --text-xl: clamp(1.35rem, 2vw, 1.65rem);
  --text-2xl: clamp(1.75rem, 3vw, 2.35rem);
  --text-3xl: clamp(2.15rem, 4vw, 3.1rem);

  /* === Espaciado y Layout === */
  --container-max: 1200px;
  --container-narrow: 780px;     /* Lectura confortable para artículos y textos institucionales */
  --gutter: clamp(1rem, 3vw, 2rem);
  --section-py: clamp(3rem, 6vw, 5.5rem);

  /* === Radios, Sombras y Transiciones === */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-pill: 999px;
  --shadow-card: 0 2px 12px rgba(11, 56, 107, 0.06);
  --shadow-hover: 0 10px 28px rgba(11, 56, 107, 0.12);
  --transition-fast: 180ms ease;
}
```

### Detalles Gráficos Japoneses Contemporáneos (CSS puro / SVG inline)
- **Línea de firma del encabezado:** Franja fina de `3px` combinando `--cna-navy` (88%) y `--cna-red` (12%), evocando el isotipo triangular celeste con punto rojo.
- **Trama *Seigaiha* en bandas azules:** SVG inline liviano (`< 600 bytes`) como `background-image` con opacidad `0.06` sobre `--cna-navy` (usado en la banda de Cursos o banda institucional del Inicio).
- **Subtítulo bilingüe discreto:** Junto al logotipo o en el footer, texto sutil en japonés (`アルゼンチン日系センター` — *a confirmar ortografía institucional con el CNA*) en `11px` con `letter-spacing: 0.12em`.
- **Encabezados de sección editoriales:** Título en `--cna-navy` con una pequeña barra horizontal roja (`32px × 2px`) arriba o debajo y divisor `1px solid var(--border-hairline)` extendido al ancho completo.

---

## 3. Catálogo de Componentes Reutilizables

| Componente | Uso | JS Vanilla Requerido |
|---|---|---|
| **Header 2 niveles** | Barra superior compacta (Horarios/WhatsApp + futuro selector `ES · EN · JA`) + barra principal sticky (Logo + menú + CTA `Novedades` / `Contacto`). | `nav.js` (menú mobile + dropdowns accesibles con `aria-expanded` y cierre por `Escape`). |
| **Hero Bento** | Anuncio/novedad destacada a la izquierda (60%) + 3 o 4 accesos visuales rápidos a la derecha (40%: Cursos, JDN, DALE!, CONFRA). | Ninguno (CSS Grid puro). |
| **NewsCard + PinnedNotices** | Tarjeta editorial de novedad (imagen 16:9, badge de categoría, fecha, título, extracto) + caja lateral `Destacados` con avisos fijados subrayados en rojo. | Ninguno. |
| **VideoEmbed (`lite-youtube`)** | Miniatura JPG con ícono play centrado; al hacer clic inyecta el `<iframe>` de YouTube. | `lite-youtube.js` (~25 líneas). |
| **CourseCard** | Tarjeta limpia con ícono SVG, nombre del curso, niveles/modalidad y estado/nota de consulta. | Ninguno. |
| **GalleryGrid + Lightbox** | Grilla responsiva con filtros por álbum/año + modal nativo `<dialog>` con navegación teclado (`←`, `→`, `Esc`). | `lightbox.js` (~60 líneas). |
| **ContactCard** | Tarjeta de área (Administración, JDN, DALE!, COPANI) con enlace `mailto:` y botón **Copiar email** con confirmación visual. | `copy-email.js` (~20 líneas). |
| **PlaceholderBanner** | Aviso discreto (controlable desde Directus) para secciones cuyos datos estén pendientes de actualización por el CNA (ej. Comisión Directiva). | Ninguno. |

---

## 4. Wireframes de Estructura (Desktop y Mobile)

### 4.1 Encabezado y Pie de Página Globales

```text
DESKTOP HEADER (sticky, max-width 1200px)
+----------------------------------------------------------------------------------+
| [Top Bar - #07264a]  Atención: Mar, Jue y Sáb 10–19 hs  |  WhatsApp  | [ES]      |
+----------------------------------------------------------------------------------+
| [Logo CNA]                  Institucional v  Cursos  Programas v  Galería        |
| Centro Nikkei Argentino     [Novedades]  [Contacto]                              |
+=============================══════════===========================================+
  (línea fina azul marino + acento rojo)

  Dropdown "Institucional": ¿Qué es el CNA? · Comisión Directiva · Rel. Internacionales
  Dropdown "Programas":     Joven Destacado Nikkei (JDN) · CONFRA · DALE!
  *(Todas las secciones actuales accesibles desde la navegación principal sin páginas ocultas)*

MOBILE HEADER (< 960px)
+-----------------------------------+
| [Logo CNA]          [≡ Menú]      |
+===================================+
  (Al abrir [≡]: panel lateral full-height con acordeones para Institucional y Programas,
   acceso directo a Novedades, Cursos, Galería, Contacto y botón WhatsApp al pie)

FOOTER (3 columnas en #0b386b + franja legal)
+----------------------------------------------------------------------------------+
|  [Isotipo CNA]             |  ATENCIÓN EN SEDE         |  SECCIONES              |
|  Centro Nikkei Argentino   |  Bulnes 841, Almagro      |  · Inicio   · Cursos    |
|  Tel: +54 11 4862-7774     |  CABA, Argentina          |  · CNA      · JDN       |
|  info@centronikkei.org.ar  |  Mar, Jue y Sáb 10–19 hs  |  · Dir.     · CONFRA    |
|  [FB] [IG] [X] [YT]        |  (con turno previo)       |  · Rel.Int. · DALE!     |
|                            |  [ Botón WhatsApp ]       |  · Noticias · Galería   |
|                            |                           |  · Contacto             |
+----------------------------------------------------------------------------------+
|  © 2026 Centro Nikkei Argentino · Todos los derechos reservados                  |
+----------------------------------------------------------------------------------+
```

---

### 4.2 Inicio (`/`) — Orientado a Imagen Institucional y Novedades

```text
DESKTOP — INICIO
+----------------------------------------------------------------------------------+
| [1. HERO BENTO — fondo papel washi]                                              |
| +-------------------------------------------+ +--------------------------------+ |
| |                                           | | [Cursos de Cultura Japonesa] ->| |
| |   [Imagen Destacada / Campaña CNA]        | +--------------------------------+ |
| |   Badge rojo: DESTACADO                   | | [Joven Destacado Nikkei]     ->| |
| |   Título principal (1-2 líneas)           | +--------------------------------+ |
| |   Bajada breve                            | | [DALE! Intercambio]          ->| |
| |   [ Botón Rojo: Ver más ]                 | +--------------------------------+ |
| |                                           | | [CONFRA Deporte Nikkei]      ->| |
| +-------------------------------------------+ +--------------------------------+ |
+----------------------------------------------------------------------------------+
| [2. NOVEDADES Y ACTIVIDADES — fondo blanco]                         Ver todas -> |
| ─── (acento rojo)                                                                |
| +-------------------------+ +-------------------------+ +----------------------+ |
| | [Foto 16:9]             | | [Foto 16:9]             | | DESTACADOS (fijados) | |
| | Categoría · 12 Dic 2026 | | Categoría · 04 Dic 2026 | | -------------------- | |
| | Título de la novedad    | | Título de la novedad    | | · Aviso importante 1 | |
| | Extracto breve 2 líneas | | Extracto breve 2 líneas | |   ─────────────────  | |
| | Leer más ->             | | Leer más ->             | | · Aviso importante 2 | |
| +-------------------------+ +-------------------------+ |   ─────────────────  | |
|                                                         | · Aviso importante 3 | |
|                                                         | [ Ver todas (rojo) ] | |
|                                                         +----------------------+ |
+----------------------------------------------------------------------------------+
| [3. SOBRE EL CNA — banda azul marino #0b386b con trama seigaiha muy sutil]       |
|   "Desde 1985 tendiendo puentes entre la cultura japonesa y la sociedad          |
|    argentina."  [ 40+ años ]  [ Representante APN y UNICIN ]  [ Conocé el CNA ->]|
+----------------------------------------------------------------------------------+
| [4. CURSOS DE CULTURA JAPONESA — fondo papel washi]          Ver todos cursos -> |
| +-------------+ +-------------+ +-------------+ +-------------+ +--------------+ |
| | [SVG]       | | [SVG]       | | [SVG]       | | [SVG]       | | [SVG]        | |
| | Japonés     | | Manga       | | Sumi-e      | | Shodo       | | Origami /Esp | |
| +-------------+ +-------------+ +-------------+ +-------------+ +--------------+ |
+----------------------------------------------------------------------------------+
| [5. VIDEOS INSTITUCIONALES — fondo blanco, 3 columnas lite-youtube]              |
| +-----------------------+ +-----------------------+ +--------------------------+ |
| | [Miniatura + ▶]       | | [Miniatura + ▶]       | | [Miniatura + ▶]          | |
| | Premios JDN           | | Día Int. del Nikkei   | | Actividades CNA          | |
| +-----------------------+ +-----------------------+ +--------------------------+ |
+----------------------------------------------------------------------------------+
| [6. MEMBRESÍAS INSTITUCIONALES — fondo papel washi]                              |
|         "Somos miembro de:"      [ Logo FANA ]   [ Logo UNICIN ]   [ Logo APN ]  |
+----------------------------------------------------------------------------------+

MOBILE — INICIO (flujo vertical 1 columna)
  1. Hero principal (16:10) + grilla 2×2 de accesos rápidos (Cursos, JDN, DALE!, CONFRA)
  2. Caja "Destacados" compacta -> Tarjetas de Novedades apiladas + botón "Ver todas"
  3. Banda institucional CNA
  4. Grilla 2 columnas de Cursos
  5. Videos apilados (16:9 lite-youtube)
  6. Logos FANA / UNICIN / APN
```

---

### 4.3 Novedades (`/noticias/`) y Detalle (`/noticias/[slug]`)

```text
LISTADO (/noticias/)
+----------------------------------------------------------------------------------+
| Breadcrumb: Inicio / Novedades                                                   |
| NOVEDADES Y ACTIVIDADES                                                          |
| Filtros: [Todas*] [Institucional] [Cursos] [JDN] [CONFRA] [DALE!] [Cultura]      |
+----------------------------------------------------------------------------------+
| +-----------------------+ +-----------------------+ +--------------------------+ |
| | [Cover 16:9]          | | [Cover 16:9]          | | [Cover 16:9]             | |
| | Badge · Fecha         | | Badge · Fecha         | | Badge · Fecha            | |
| | Título de novedad     | | Título de novedad     | | Título de novedad        | |
| | Extracto 2-3 líneas   | | Extracto 2-3 líneas   | | Extracto 2-3 líneas      | |
| +-----------------------+ +-----------------------+ +--------------------------+ |
|                      [ ← Anterior ]   1  2  3   [ Siguiente → ]                  |
+----------------------------------------------------------------------------------+

DETALLE (/noticias/[slug]) — ancho de lectura 780px centrado
+----------------------------------------------------------------------------------+
| ← Volver a Novedades   |   Badge Categoría · Fecha de publicación                |
| TÍTULO PRINCIPAL DE LA NOVEDAD (H1)                                              |
| Bajada / copete destacado                                                        |
| [ Imagen de portada 16:9 con pie de foto opcional ]                              |
| Cuerpo de la noticia (párrafos, subtítulos, citas, fotos o videos embebidos)     |
| ──────────────────────────────────────────────────────────────────────────────── |
| Compartir: [Copiar enlace] [WhatsApp] [Facebook] [X]                             |
| Novedades relacionadas (3 tarjetas)                                              |
+----------------------------------------------------------------------------------+
```

---

### 4.4 Secciones Institucionales, Cursos y Programas

- **¿Qué es el CNA? (`/cna/`):** Encabezado editorial con foto/banda azul, bloque de reseña histórica (1985), línea de reconocimientos (1998 Japón / 2004 Senado), grilla de **7 Valores** en tarjetas tipográficas minimalistas, y bloque 2 columnas de **Misión y Visión**.
- **Comisión Directiva (`/comision-directiva/`):** Banner discreto indicando período listado (`2019–2021` hasta que el CNA cargue el mandato actual desde Directus), foto grupal destacada y grilla ordenada en dos secciones claras: **Comisión Directiva** (Mesa ejecutiva + Vocales) y **Comisión Revisora de Cuentas**.
- **Cursos (`/cursos/`):** Introducción + grilla 2×3 de tarjetas enriquecidas (ícono SVG, título, niveles, modalidad, espacio listo para días/horarios desde Directus) + banda inferior invitando a consultar a `info@centronikkei.org.ar` o WhatsApp *(en Fase 2 cada tarjeta sumará botón "Preinscribirme")*.
- **Joven Destacado Nikkei (`/joven-destacado-nikkei/`):**
  ```text
  +-------------------------------------------------------------------------------+
  | [Banner Edición Vigente] + Descripción + Áreas de premiación                  |
  | Caja de Acción (fondo azul suave):                                            |
  |   [ Descargar Bases PDF ]   [ Ficha de Inscripción ]   jdn@centronikkei.org.ar|
  +-------------------------------------------------------------------------------+
  | Galerías por Edición (tabs/secciones: 2024 | 2022) con Lightbox               |
  +-------------------------------------------------------------------------------+
  | Histórico de Premiados (2016–2023) — Acordeón o filtro por año y área         |
  +-------------------------------------------------------------------------------+
  ```
- **CONFRA (`/confra/`), DALE! (`/dale/`) y Relaciones Internacionales (`/relaciones-internacionales/`):** Layout editorial limpio con barra lateral o bloque resumen de datos clave (requisitos/edades en DALE!, video *lite-youtube*, enlaces externos en botones con ícono de enlace externo, y cruce limpio entre CONFRA y Relaciones Internacionales).

---

### 4.5 Galería (`/galeria/`)

```text
+----------------------------------------------------------------------------------+
| GALERÍA FOTOGRÁFICA                                                              |
| Filtros: [Todos*] [2024] [2022] [2019] [2018]                                    |
+----------------------------------------------------------------------------------+
| Álbum: Concurso de Oratoria 2019 (5 fotos)                                       |
| [Foto 1]  [Foto 2]  [Foto 3]  [Foto 4]  [Foto 5]                                 |
| ──────────────────────────────────────────────────────────────────────────────── |
| Álbum: Día Internacional del Nikkei 2019 (5 fotos)                               |
| [Foto 1]  [Foto 2]  [Foto 3]  [Foto 4]  [Foto 5]                                 |
+----------------------------------------------------------------------------------+
  Al hacer clic en cualquier foto -> <dialog> nativo a pantalla centrada:
  [ ← ]  [ Imagen WebP en alta resolución + pie de foto + "3 / 5" ]  [ → ]  [ × ]
```

---

### 4.6 Contacto (`/contacto/`) — Sin Formulario (Fase 1)

```text
+----------------------------------------------------------------------------------+
| CONTACTO Y SEDE                                                                  |
| "Escribinos directamente al área correspondiente o acercate a nuestra sede."     |
+----------------------------------------------------------------------------------+
| [Columna Izquierda — Directorio de Canales]  | [Columna Derecha — Sede y Mapa]   |
|                                              |                                   |
| +------------------------------------------+ | SEDE CENTRO NIKKEI ARGENTINO      |
| | Administración y Cursos                  | | Bulnes 841 (C1176ABO), Almagro    |
| | info@centronikkei.org.ar   [Enviar][Copiar]| Buenos Aires, Argentina           |
| +------------------------------------------+ |                                   |
| | Joven Destacado Nikkei (JDN)             | | Horarios de atención:             |
| | jdn@centronikkei.org.ar    [Enviar][Copiar]| Martes, Jueves y Sábados          |
| +------------------------------------------+ | 10:00 a 19:00 hs (con turno)      |
| | Intercambio Juvenil DALE!                | |                                   |
| | interdale@centronikkei.org.ar [Env][Cop] | | Tel./Fax: +54 11 4862-7774        |
| +------------------------------------------+ | [ Botón WhatsApp: +54 9 11 ... ]  |
| | Relaciones Internacionales / COPANI      | |                                   |
| | copani@centronikkei.org.ar [Enviar][Copiar]| +-------------------------------+ |
| +------------------------------------------+ | |                               | |
|                                              | |     Google Maps Embed         | |
| Redes oficiales: [Facebook] [Instagram] [X]  | |     (Bulnes 841, Almagro)     | |
|                                              | +-------------------------------+ |
+----------------------------------------------------------------------------------+
```

---

## 5. Criterios de Calidad Visual y Técnica (Checklist antes de Lanzar)

- **Tipografía y legibilidad:** Ningún texto de cuerpo menor a `16px`; ancho máximo de párrafo `~68ch` en artículos de Novedades e Institucional.
- **Imágenes:** 100% servidas en WebP/AVIF desde Directus con atributos `width`, `height` y `alt` descriptivos (sin saltos de layout / CLS ≈ 0).
- **JavaScript mínimo:** Peso total de JS propio en el cliente `< 15 KB` comprimido (solo Vanilla JS modular para menú, lightbox, *lite-youtube* y copiar email).
- **Responsive verificado:** Pruebas en `375px` (móvil), `768px` (tablet) y `1280px` / `1440px` (desktop).
