# Documento Funcional — Sitio Web Centro Nikkei Argentino (CNA)

**Sitio analizado:** `https://centronikkei.org.ar`  
**Fecha de relevamiento:** 15 de diciembre de 2026  
**Propósito:** Servir como especificación funcional base (estado actual *As-Is* + recomendaciones *To-Be*) e inventario de recursos descargados para el diseño y desarrollo del nuevo sitio web del Centro Nikkei Argentino.

---

## 1. Resumen Ejecutivo

El sitio actual del **Centro Nikkei Argentino (CNA)** es un portal institucional informativo desarrollado en **WordPress** con soporte multiidioma parcial (Español, Inglés, Japonés y Portugués). Su función principal es presentar la identidad de la institución, difundir sus cursos de cultura japonesa, comunicar programas emblemáticos (**CONFRA**, **Joven Destacado Nikkei — JDN** y **DALE!**), exhibir galerías fotográficas y videos institucionales, y centralizar consultas mediante un formulario de contacto y enlaces a WhatsApp y redes sociales.

El análisis integral detectó que el sitio cumple una función informativa básica pero presenta **deuda técnica y editorial significativa**: núcleo y plugins obsoletos (WordPress 5.5), una sección completamente rota (`/noticias/`), desactualización de contenidos institucionales (autoridades 2019–2021, eventos 2019–2023 y copyright 2019), desincronización entre idiomas y ausencia de flujos nativos para inscripción a cursos o gestión estructurada de ediciones anuales.

Todos los recursos multimedia del sitio (**77 imágenes**, **6 videos MP4 con sus miniaturas** y **1 documento PDF**) fueron descargados y catalogados en `src/assets/` y [src/manifest.json](src/manifest.json).

---

## 2. Arquitectura Técnica Actual (*As-Is*) y Hallazgos Críticos

### 2.1 Stack Tecnológico Relevado
| Capa | Tecnología / Plugin Detectado | Uso Actual |
|---|---|---|
| CMS | WordPress `5.5.25` | Gestión de páginas y entradas (versión antigua) |
| Tema | Cowork `v3.2` (`apus_footer`, `apus_brand`, `apus_megamenu`) | Maquetación base, header, footer y bloque de marcas |
| Page Builder | WPBakery Page Builder `v5.6` (`js_composer`) | Construcción visual de páginas mediante shortcodes |
| Sliders | Slider Revolution `v5.4.8.2` (`revslider`) | Hero banner en Inicio y contenedor vacío en Cursos |
| Multiidioma | Polylang (`#pll_switcher`) + restos CSS de Weglot `v3.1.2` | Selector de idioma ES / EN / JA / PT y redirección por navegador |
| Formularios | Contact Form 7 `v5.1.4` | Formulario en `/contacto/` |
| Galerías | Lightbox `prettyPhoto` | Visualización ampliada de fotos en `/galeria/` y `/joven-destacado-nikkei/` |
| Feeds Sociales | Feed Them Social `v2.7.5` + Custom Twitter Feeds `v1.4` | Integración de redes (Facebook roto en `/noticias/`) |
| Descargas / Iconos | WordPress Download Manager `v3.1.08` + SVG Vector Icon Plugin | Carga global sin paquetes activos; iconos SVG en `/cursos/` |

### 2.2 Problemas Funcionales, Técnicos y Editoriales Detectados
1. **Sección `/noticias/` completamente rota:** Muestra un error de API deprecada de Facebook (`Error: (#12) deprecate_post_aggregated_fields_for_attachement is deprecated for versions v3.3 and higher / OAuthException`). No existe listado nativo de novedades.
2. **Contenedor de slider vacío en `/cursos/`:** `#rev_slider_2_1` se renderiza sin slides, generando un espacio en blanco superior innecesario.
3. **Desactualización e inconsistencias de contenido:**
   - El banner principal de Inicio promociona *XXXVII Joven Destacado Nikkei 22*, mientras `/joven-destacado-nikkei/` corresponde a la *XXXIX edición* (2024).
   - `/comision-directiva/` lista autoridades del período **2019–2021**.
   - `/relaciones-internacionales/` anuncia eventos pasados en tiempo futuro (*"Este año 2019 la sede será en San Francisco"*, *"Brasil 2020... convocatoria ya está abierta"*).
   - `/confra/` contiene erratas visibles (*"DELEGACIÓN ARGENTINA – FEBRERO 202"*, *"El Tornero"*, *"CONFRA ARNGENTINA 2023"*).
   - El copyright del footer figura en **2019** y permanece publicado el post de ejemplo de WordPress (`/2019/02/13/hola-mundo/`).
4. **Desincronización multiidioma:** Las versiones `/en/`, `/ja/` y `/pt/` tienen contenidos desfasados respecto a Español (por ejemplo, `/en/inicio-en-ingles/` muestra videos de 2018 distintos a los de `/`, faltan traducciones de `/confra/` y `/noticias/`, y algunas URLs conservan slugs numéricos o erróneos como `/ja/487-2/`, `/pt/391-2/` y `/pt/galeria-ingles-2/`). Además, la redirección automática según idioma del navegador puede llevar al usuario hispanohablante con navegador en inglés a una home desactualizada.
5. **Elementos UI sin funcionalidad:** En el header mobile existe un botón con ícono de usuario (`fa-user`) cuyo menú desplegable está vacío; el logo de UNICIN en el inicio apunta a `#`.
6. **Dependencia de formularios externos:** No existen formularios propios para inscripción a cursos (se deriva a Administración) ni para JDN (se deriva a Google Forms y Google Drive).

---

## 3. Identidad Visual y Lineamientos de Marca

- **Paleta cromática actual:**
  - Azul primario: `#3995e5`
  - Azul secundario: `#1f8bc1`
  - Azul marino institucional: `#0b386b`
  - Rojo acento (punto del isotipo y línea divisoria del header): `#f21313`
  - Neutros: `#ffffff` (fondo), `#f4f4f4` (superficies secundarias), `#0c0c0c` / `#000000` (textos)
- **Tipografías actuales:**
  - Títulos: `Open Sans`
  - Cuerpo: `Yantramanav`
  - Secundarias cargadas en tema: `Montserrat`, `Rubik`
- **Logotipos disponibles en `src/assets/images/branding/`:**
  - Logo horizontal desktop (`logo-cna-web.png` / `logo-cna-full.png`): isotipo triangular celeste con punto rojo + texto *"Centro Nikkei Argentino"*.
  - Isotipo / Favicon (`cna-fav.png`): utilizado en pestaña de navegador, header mobile y footer.

---

## 4. Arquitectura de Información y Mapa del Sitio

### 4.1 Estructura de Navegación (Español)

```text
centronikkei.org.ar/
├── /                                (Inicio)
├── ¿QUIÉNES SOMOS? (desplegable)
│   ├── /cna/                        (¿Qué es el CNA? / Historia, Misión y Visión)
│   ├── /comision-directiva/         (Autoridades vigentes)
│   └── /relaciones-internacionales/ (APN, CONFRA, COPANI, Intercambios)
├── /cursos/                         (Oferta de cursos culturales e idioma)
├── /confra/                         (Confraternidad Deportiva Internacional Nikkei)
├── /joven-destacado-nikkei/         (Premio JDN: bases, inscripción, galerías e histórico)
├── /dale/                           (Intercambio juvenil internacional DALE!)
├── /noticias/                       (Novedades — accesible desde Footer, actualmente roto)
├── /galeria/                        (Álbumes fotográficos — accesible desde Footer)
├── /contacto/                       (Sede, mapa y formulario de contacto)
└── Blog / Archivo WordPress
    ├── /2021/06/17/comision-directiva/
    ├── /2019/02/13/hola-mundo/
    └── /category/sin-categoria/
```

### 4.2 Cobertura Multiidioma Detectada
| Sección | Español (`/`) | Inglés (`/en/`) | Japonés (`/ja/`) | Portugués (`/pt/`) |
|---|---|---|---|---|
| Inicio | `/` | `/en/inicio-en-ingles/` | `/ja/inicio-en-japones/` | `/pt/391-2/` |
| CNA | `/cna/` | `/en/cna-ingles/` | `/ja/cna-japones/` | `/pt/cna-portugues/` |
| Comisión Directiva | `/comision-directiva/` | `/en/cd-ingles/` | `/ja/cd-japones/` | `/pt/cd-portugues/` |
| Relaciones Internacionales | `/relaciones-internacionales/` | `/en/rel-int-ingles/` | `/ja/rel-int-japones/` | `/pt/rel-int-portugues-2/` |
| Cursos | `/cursos/` | `/en/cursos-ingles/` | `/ja/cursos-japones/` | `/pt/cursos-portugues/` |
| CONFRA | `/confra/` | No existe | No existe | No existe |
| JDN | `/joven-destacado-nikkei/` | `/en/jdn-ingles/` | No existe | `/pt/jdn-portugues/` |
| DALE! | `/dale/` | `/en/dale-ingles/` | `/ja/dale-japones/` | `/pt/dale-portugues/` |
| Noticias | `/noticias/` (roto) | No existe | No existe | No existe |
| Galería | `/galeria/` | `/en/galeria-ingles/` | `/ja/galeria-japones/` | `/pt/galeria-ingles-2/` |
| Contacto | `/contacto/` | `/en/contacto-ingles/` | `/ja/487-2/` | `/pt/contacto-portugues/` |

---

## 5. Especificación Funcional de Componentes Globales

### 5.1 Encabezado (Header)
- **Versión Desktop:**
  - Logotipo a la izquierda con enlace a Inicio (`/`).
  - Menú principal horizontal con 6 ítems de primer nivel: `¿QUIÉNES SOMOS?` (desplegable de 3 subítems), `CURSOS`, `CONFRA`, `JDN`, `DALE!`, `CONTACTO`.
  - Selector de idioma (`#pll_switcher`) con opciones Español, English, 日本語, Português.
  - Línea decorativa inferior con acento rojo/azul.
- **Versión Mobile:**
  - Botón hamburguesa con menú lateral desplegable (*offcanvas*).
  - Logotipo isotipo centrado (`cna-fav.png`).
  - *Nota para rediseño:* Eliminar el botón de ícono de usuario (`fa-user`) sin función e incluir acceso claro a `Noticias` y `Galería` en el menú principal si siguen siendo secciones activas.

### 5.2 Pie de Página (Footer — 3 Columnas + Legal)
- **Columna 1 — Datos Institucionales y Redes:**
  - Isotipo CNA (`cna-fav.png`).
  - Tel./Fax: `+54 11 4862 7774` (enlace `tel:1148627774`).
  - E-mail: `info@centronikkei.org.ar`.
  - Dirección: `Bulnes 841 (C1176ABO) Buenos Aires - Argentina`.
  - Enlaces a redes oficiales: Facebook (`/CentroNikkeiAR`), Instagram (`@centro_nikkei_argentino`), X/Twitter (`@centronikkeiar`).
- **Columna 2 — Días y Horarios de Atención:**
  - Texto: *"Atención en Sede: Martes, Jueves y Sábados: 10 - 19 hs (con turno)"*.
  - Botón/enlace directo a WhatsApp: `https://api.whatsapp.com/send?phone=+5491122873437`.
- **Columna 3 — Mapa de Enlaces Rápidos:**
  - `Inicio`, `Qué es el CNA?`, `Comisión Directiva`, `Cursos`, `Relaciones Internacionales`, `DALE!`, `Noticias`, `Galería`, `Contacto` *(Nota: faltan `CONFRA` y `JDN` en el footer actual)*.
- **Franja Legal Inferior:** Copyright institucional (actualizar año dinámicamente en el nuevo sitio).

---

## 6. Especificación Funcional Detallada por Sección

### 6.1 Inicio (`/`)
- **Objetivo:** Puerta de entrada institucional, destaque de la campaña/evento principal vigente, muestra audiovisual de actividades, promoción de cursos y respaldo de membresías internacionales.
- **Bloques funcionales:**
  1. **Hero Banner / Slider principal:** Imagen destacada a ancho completo con llamado a la acción (`MÁS INFO`) dirigido al evento vigente (actualmente apunta a `/joven-destacado-nikkei/`).
  2. **Grilla de Videos Institucionales (3 columnas):** Reproductores embebidos de YouTube:
     - *Premios Jóvenes Destacados Nikkei 2020* (`liHRai5MCe8`)
     - *Día Internacional del Nikkei 2020* (`ebEMsaNSUpc`)
     - *Actividades 2019* (`EecvkHIyff4`)
     *(En versiones EN/PT se embeben `cKYogCjisvg` — Actividades 2018 y `NBxdH9t3igE` — #YOSOYNIKKEI).*
  3. **Banner CTA de Cursos:** Imagen de fondo (`background-banner-cursos.png`), título *"CONTAMOS CON CURSOS DE CULTURA JAPONESA"*, bajada *"Inscribite al curso que más te interesa!"* y botón `VER MÁS INFO` -> `/cursos/`.
  4. **Membresías Institucionales:** Bloque de 3 logotipos con título *"Somos Miembro de las siguientes instituciones nacionales e internacionales:"* -> **FANA** (`http://fana.org.ar/`), **UNICIN** (sin enlace activo, `#`), **APN** (`http://apnorg.atwebpages.com/index.html`).

### 6.2 Institucional — ¿Qué es el CNA? (`/cna/`)
- **Objetivo:** Presentar historia, identidad, valores, liderazgo, reconocimientos, misión y visión de la entidad.
- **Bloques de contenido:**
  - **Reseña histórica:** Asociación civil sin fines de lucro fundada en **1985** por descendientes de japoneses (Nikkei) en Argentina, abierta también a personas sin ascendencia nipona interesadas en la cultura japonesa. Representante argentino ante **APN** y **UNICIN**.
  - **Valores institucionales:** Honestidad, respeto, responsabilidad, disciplina, solidaridad, gratitud y humildad.
  - **¿Quiénes la lideran?:** Jóvenes profesionales nikkei *ad honorem*, asesorados por personalidades destacadas de la colectividad.
  - **Reconocimientos:** Ministerio de Relaciones Exteriores del Japón (**1998**) y Honorable Senado de la Nación Argentina (**2004**).
  - **Misión** (4 ejes estratégicos) y **Visión**.
- **Interactividad actual:** Ninguna (página puramente textual).

### 6.3 Comisión Directiva (`/comision-directiva/`)
- **Objetivo:** Transparentar la nómina vigente de autoridades y órganos de fiscalización.
- **Estructura de cargos relevada (período listado: 2019–2021):**
  - Presidencia y Vicepresidencia
  - Secretaría y Pro-Secretaría
  - Tesorería y Pro-Tesorería
  - Vocales Titulares (6) y Vocales Suplentes (4)
  - Comisión Revisora de Cuentas: Revisor/a Titular y Revisor/a Suplente
- **Nota:** Existe una entrada de blog (`/2021/06/17/comision-directiva/`) con fotografía grupal junto al Embajador y cuerpo diplomático del Japón (`src/assets/images/blog/comision-directiva-2019-2021.jpg`). En el nuevo sitio conviene unificar la nómina, período vigente, foto grupal e histórico de mandatos en una sola entidad administrable.

### 6.4 Relaciones Internacionales (`/relaciones-internacionales/`)
- **Objetivo:** Explicar la inserción internacional del CNA y canalizar la participación de delegaciones argentinas en eventos panamericanos.
- **Subsecciones y enlaces externos:**
  - **APN (Asociación Panamericana Nikkei):** Rol del CNA como único miembro argentino entre 13 países americanos + Japón como miembro extrarregional. Enlace a sitio APN.
  - **CONFRA:** Reseña histórica (desde 1968), disciplinas deportivas (atletismo, bowling, futsal, golf, judo, karate, natación, tenis, tenis de mesa y voleibol — masculino y femenino), contacto (`info@centronikkei.org.ar`, `confra2020@centronikkei.org.ar`) y enlace a `confrabrasil.com`.
  - **COPANI (Convención Panamericana Nikkei):** Evento bienal desde 1981, contacto `copani@centronikkei.org.ar`, enlace a `copani.org`.
  - **Intercambios Internacionales Juveniles:** Referencia a `/dale/` y listado de programas hermanos en Latinoamérica: **Brasil (Movimente)**, **Paraguay (Fénix)**, **Perú (Lidercambio)**, **México (Vibrajoven)**.
  - **Otras instituciones panamericanas:** Enlaces a **NET-NI Chile** (`netnichile.cl`) y **Federación Nikkei Japonesa de Venezuela** (`fnjv.org`).

### 6.5 Cursos (`/cursos/`)
- **Objetivo:** Difundir la oferta académica y cultural del CNA.
- **Oferta relevada (grilla de 6 tarjetas con ícono SVG):**
  1. **Idioma Japonés:** Niveles I, II, III y IV (Principiante, Intermedio y Avanzado). Modalidad individual y grupal.
  2. **Manga:** Dibujo estilo japonés. Todos los niveles.
  3. **Sumi-e:** Pintura/dibujo tradicional japonés.
  4. **Shodo:** Caligrafía japonesa.
  5. **Origami:** Arte del plegado de papel.
  6. **Español para Extranjeros:** Clases individuales de 1 h, 1:30 h o 2 h. Días y horarios coordinados a través de Administración.
- **Limitaciones actuales:** No muestra días/horarios, modalidad presencial/online, aranceles, programa/temario ni formulario de consulta/preinscripción por curso.

### 6.6 CONFRA (`/confra/`)
- **Objetivo:** Página dedicada a la Confraternidad Deportiva Internacional Nikkei y la delegación argentina.
- **Bloques funcionales:**
  - 2 fotografías de delegación/evento (`src/assets/images/confra/`).
  - Reseña (*¿Qué es el CONFRA?*), historia desde 1968 (sedes argentinas: 1970, 1975, 1981, 1992), información sobre la XXV edición Argentina 2023 y objetivos institucionales.
- **Nota:** Conviene vincular esta sección con el bloque CONFRA de `/relaciones-internacionales/` para evitar contenido duplicado y desactualizado.

### 6.7 Joven Destacado Nikkei — JDN (`/joven-destacado-nikkei/`)
- **Objetivo:** Presentar el galardón anual del CNA, habilitar la postulación/inscripción de candidatos, publicar las bases y conservar el historial fotográfico y de premiados.
- **Bloques funcionales:**
  1. **Banner/Membrete de edición vigente** (`jdn-2024-membrete.png`) y texto descriptivo de la **XXXIX edición** y sus áreas de premiación (*Arte y Cultura, Deportes, Emprendedores, Profesionales*, más categorías históricas como *Ciencia y Tecnología, Comunicación, Institución y Menciones*).
  2. **Contacto y Postulación:**
     - Correo específico: `jdn@centronikkei.org.ar`.
     - Enlace a **Ficha de inscripción** (Google Forms: `https://forms.gle/d12bmPpPbEw7Upyq6`).
     - Enlace a **Bases | JDN 2024** (PDF en Google Drive, descargado en `src/assets/docs/bases-jdn-2024.pdf`).
  3. **Galerías fotográficas con Lightbox (`prettyPhoto`):**
     - Edición **2024** (7 fotografías).
     - Edición **2022** (6 fotografías).
  4. **Archivo histórico de premiados (2016 a 2023):** Listado por año y área de los jóvenes e instituciones distinguidas.

### 6.8 DALE! (`/dale/`)
- **Objetivo:** Informar sobre el programa de intercambio juvenil internacional organizado por la comisión juvenil del CNA y captar participantes.
- **Bloques funcionales:**
  - Presentación: *¿Quiénes somos?*, *Nuestra misión* y *Metodología* (aprendizaje vivencial con facilitadores).
  - **Video institucional embebido de YouTube:** *Video Oficial DALE! 2019 - Un Desafío Te Espera* (`5oWiSfPfG0I`).
  - **Requisitos de participación:**
    - Edad entre 18 y 35 años.
    - Aval de una institución Nikkei.
    - Disposición a participar de la experiencia grupal.
  - **Canales propios de DALE!:** Instagram (`@inter.dale`), Facebook (`/interdale`), X/Twitter (`@InterDALE`) y correo `interdale@centronikkei.org.ar`.

### 6.9 Noticias (`/noticias/`)
- **Objetivo original:** Mostrar novedades y publicaciones recientes del CNA sincronizadas desde Facebook.
- **Estado actual:** **Fuera de servicio** por error de autenticación/versión deprecada del plugin *Feed Them Social* (`OAuthException Code 12`).
- **Entrada de blog existente (no enlazada desde `/noticias/`):**
  - `/2021/06/17/comision-directiva/`: Plantilla de artículo individual con fecha, autor, categoría, foto, botones de compartir (Facebook/Twitter), navegación anterior/siguiente y formulario de comentarios de WordPress (`author`, `email`, `comment`).

### 6.10 Galería (`/galeria/`)
- **Objetivo:** Archivo fotográfico de eventos institucionales.
- **Funcionalidad:** Breadcrumb (`Home / Galería`) y 6 álbumes organizados en grillas de miniaturas cuadradas (`150x150`) que al hacer clic abren un visor modal *lightbox* con navegación entre fotos:
  1. *Concurso de Oratoria 2019* (5 fotos)
  2. *Día Internacional del Nikkei 2019* (5 fotos)
  3. *Jóven Destacado Nikkei 2019* (5 fotos)
  4. *Fiesta de Fin de Curso 2018* (5 fotos)
  5. *Concurso de Oratoria 2018* (4 fotos)
  6. *Confraternidad Chile 2018* (5 fotos)

### 6.11 Contacto (`/contacto/`)
- **Objetivo:** Brindar canales de comunicación directa, ubicación geográfica de la sede y formulario de consulta web.
- **Bloques funcionales:**
  1. **Datos de contacto:** Tel./Fax `011-4862-7774`, E-mail `info@centronikkei.org.ar`, Dirección `Bulnes 841 (C1176ABO), Almagro, Buenos Aires – Argentina`.
  2. **Mapa interactivo:** Iframe embebido de Google Maps centrado en `Bulnes 841, C1176ABO CABA` (`-34.597128, -58.435875`).
  3. **Formulario de Contacto (Contact Form 7):**

| Campo | Name HTML | Tipo | Obligatorio | Etiqueta |
|---|---|---|---|---|
| Nombre | `your-name` | `text` | Sí | Nombre (obligatorio) |
| Correo electrónico | `your-email` | `email` | Sí | Correo electrónico (obligatorio) |
| Asunto | `your-subject` | `text` | No | Asunto |
| Mensaje | `your-message` | `textarea` | No | Mensaje |
| Acción | — | `submit` | — | `Enviar` (POST `/contacto/#wpcf7-f13-p24-o1`) |

*Nota:* El formulario actual no implementa protección anti-spam visible (CAPTCHA/honeypot/Turnstile) ni selección de motivo/área de consulta (Cursos, JDN, DALE!, CONFRA, Institucional).

---

## 7. Integraciones Externas y Canales Digitales

| Servicio / Canal | Destino / Identificador | Uso en el Sitio |
|---|---|---|
| YouTube | 6 videos embebidos (ver Sección 9 y `src/manifest.json`) | Inicio (ES/EN/PT) y DALE! |
| Google Maps | Embed `Bulnes 841, C1176ABO CABA` | Página Contacto |
| Google Forms | `https://forms.gle/d12bmPpPbEw7Upyq6` | Inscripción JDN |
| Google Drive | PDF `Bases \| JDN 2024` (`1fSmfM6vFTFgM3oMd2yRz30jkJK66n7R3`) | Descarga de bases JDN |
| WhatsApp | `+54 9 11 2287-3437` | Atención / turnos en Footer |
| Redes Sociales CNA | Facebook `CentroNikkeiAR`, Instagram `centro_nikkei_argentino`, Twitter `centronikkeiar` | Footer |
| Redes Sociales DALE! | Instagram `inter.dale`, Facebook `interdale`, Twitter `InterDALE` | Página DALE! |
| Correos Electrónicos | `info@`, `jdn@`, `interdale@`, `copani@`, `confra2020@` (`@centronikkei.org.ar`) | Contacto por área |
| Instituciones Aliadas | FANA, UNICIN, APN, COPANI, CONFRA Brasil, NET-NI Chile, FNJV | Inicio y Relaciones Internacionales |

---

## 8. Requerimientos Recomendados para el Nuevo Sitio (*To-Be*)

### 8.1 Requerimientos Funcionales (RF)
- **RF-01 — Navegación unificada y clara:** Consolidar todas las secciones activas en la navegación principal y el footer (evitando páginas "huérfanas" solo accesibles por footer como Galería/Noticias) y eliminar íconos sin acción en mobile.
- **RF-02 — Módulo propio de Noticias / Novedades:** Reemplazar el feed roto de Facebook por un gestor nativo de novedades con categorías (Institucional, Cursos, JDN, CONFRA, DALE!), paginación, búsqueda y vista de detalle, con opción de enlazar publicaciones de Instagram/YouTube sin depender de APIs frágiles.
- **RF-03 — Catálogo administrable de Cursos + Consulta/Preinscripción:** Modelar cada curso con ficha estructurada (descripción, niveles, modalidad presencial/virtual, días y horarios, duración, arancel/becas, estado de inscripción abierta/cerrada) y un botón de consulta/preinscripción que precargue el curso en el formulario de contacto o WhatsApp.
- **RF-04 — Gestor de Ediciones de JDN:** Estructurar JDN por edición anual (banner, fechas clave, enlace/PDF de bases, formulario de postulación, galería de fotos y tabla filtrable de premiados por año y categoría).
- **RF-05 — Gestión de Comisión Directiva por Período:** Permitir actualizar fácilmente la nómina vigente, período de mandato y fotografía institucional, conservando opcionalmente historial de gestiones.
- **RF-06 — Galería Multimedia Moderna:** Galería filtrable por evento y año, con *lazy loading*, imágenes optimizadas (WebP/AVIF) y lightbox accesible por teclado y gestos táctiles.
- **RF-07 — Formulario de Contacto Inteligente:** Incorporar selector de área/motivo (Cursos, JDN, DALE!, CONFRA, Administración/General) para enrutar automáticamente a `info@`, `jdn@`, `interdale@`, etc., con validación en cliente/servidor, confirmación visual y protección anti-spam (honeypot / Cloudflare Turnstile o reCAPTCHA).
- **RF-08 — Multiidioma Consistente (i18n):** Definir el alcance real de idiomas a mantener (ej. ES + EN + JA + PT, o ES + EN/JA con fallback explícito), utilizando rutas limpias (`/es/`, `/en/`, `/ja/`, `/pt/`), evitando redirecciones forzadas inesperadas y garantizando paridad de contenido entre idiomas.
- **RF-09 — Botón de WhatsApp y Turnos:** Destacar horarios de atención en sede y acceso a WhatsApp de forma consistente en Contacto y Footer (o botón flotante discreto).
- **RF-10 — Consolidación de CONFRA y Relaciones Internacionales:** Unificar el relato de CONFRA para evitar duplicación de textos entre `/relaciones-internacionales/` y `/confra/`.

### 8.2 Requerimientos No Funcionales (RNF)
- **RNF-01 — Rendimiento Web (Core Web Vitals):** Imágenes servidas en formatos modernos (`WebP`/`AVIF`) con tamaños responsivos (`srcset`). Para videos, utilizar reproductores *lite-youtube* (carga diferida con las miniaturas descargadas en `src/assets/videos/thumbnails/`) o versiones comprimidas/streaming en lugar de servir archivos MP4 pesados directamente.
- **RNF-02 — Diseño Responsivo (*Mobile-First*):** Adaptación completa desde 360 px hasta pantallas desktop anchas.
- **RNF-03 — Accesibilidad (WCAG 2.1 AA):** Contraste adecuado (revisar azul claro sobre blanco), textos alternativos descriptivos en todas las imágenes, navegación completa por teclado y etiquetas ARIA en menús y formularios.
- **RNF-04 — SEO Técnico:** Metadatos Open Graph y Twitter Cards por página, etiquetas `hreflang` consistentes, `sitemap.xml` limpio (sin posts de ejemplo ni slugs rotos) y datos estructurados (`Organization`, `EducationalOrganization`, `Event`).
- **RNF-05 — Seguridad y Mantenimiento:** HTTPS estricto, cabeceras de seguridad, sin plugins legacy vulnerables; arquitectura fácil de actualizar (CMS Headless, Astro/Next.js + CMS o WordPress moderno limpio con bloques nativos).

---

## 9. Inventario de Recursos Descargados en `src/`

Todos los recursos relevados fueron descargados, verificados y organizados en la carpeta `src/assets/`, acompañados del catálogo completo en formato JSON en [src/manifest.json](src/manifest.json).

### 9.1 Estructura de Carpetas en `src/`
```text
src/
├── manifest.json                         # Catálogo completo con rutas locales, URLs origen, pesos y descripciones
└── assets/
    ├── docs/
    │   └── bases-jdn-2024.pdf            # Bases oficiales JDN 2024 (720 KB)
    ├── images/
    │   ├── branding/                     # 5 archivos: logos CNA (web, full, favicon) y fondos de header
    │   ├── home/                         # 5 archivos: hero banner JDN 2022, fondo CTA cursos, logos FANA/UNICIN/APN
    │   ├── confra/                       # 2 fotos de delegación y evento CONFRA
    │   ├── jdn/
    │   │   ├── jdn-2024-membrete.png     # Banner/membrete JDN 2024
    │   │   ├── 2024/                     # 7 fotos de galería JDN 2024
    │   │   └── 2022/                     # 6 fotos en alta resolución de galería JDN 2022
    │   ├── galeria/
    │   │   ├── concurso-oratoria-2019/   # 5 fotos
    │   │   ├── dia-internacional-nikkei-2019/  # 5 fotos
    │   │   ├── joven-destacado-nikkei-2019/    # 5 fotos
    │   │   ├── fiesta-fin-de-curso-2018/       # 5 fotos
    │   │   ├── concurso-oratoria-2018/         # 4 fotos
    │   │   └── confraternidad-chile-2018/      # 5 fotos
    │   ├── blog/                         # 1 foto de Comisión Directiva 2019–2021
    │   └── archivo-wp/                   # 21 recursos institucionales adicionales de la biblioteca WP
    │       ├── banners/                  # 11 banners históricos (principal, CNA, cursos, DALE!, Japón, logos)
    │       ├── relaciones-internacionales/     # 6 fotos institucionales
    │       └── eventos/                  # 4 piezas gráficas / fotos (Oratoria, JDN 2020/2021/2022)
    └── videos/
        ├── thumbnails/                   # 6 miniaturas JPG (poster images) de los videos
        ├── joven-destacado-nikkei-2020.mp4     # 906 MB (YouTube: liHRai5MCe8)
        ├── dia-internacional-del-nikkei-2020.mp4 # 349 MB (YouTube: ebEMsaNSUpc)
        ├── dale-intercambio.mp4                # 86 MB  (YouTube: 5oWiSfPfG0I)
        ├── actividades-2018.mp4                # 56 MB  (YouTube: cKYogCjisvg)
        ├── actividades-2019.mp4                # 43 MB  (YouTube: EecvkHIyff4)
        └── yosoynikkei.mp4                     # 33 MB  (YouTube: NBxdH9t3igE)
```

### 9.2 Resumen Cuantitativo de Recursos
| Categoría | Cantidad | Ubicación | Observaciones |
|---|---|---|---|
| Imágenes activas del sitio | 55 | `src/assets/images/{branding,home,confra,jdn,galeria,blog}/` | Descargadas en máxima resolución disponible |
| Imágenes adicionales de biblioteca WP | 22 *(1 en `branding/` + 21 en `archivo-wp/`)* | `src/assets/images/archivo-wp/` y `branding/logo-cna-full.png` | Banners históricos, fotos de Relaciones Internacionales y piezas de eventos reutilizables |
| Videos institucionales (MP4) | 6 | `src/assets/videos/` | Descargados desde YouTube en MP4 (hasta 1080p) para respaldo/edición; se recomienda embeber YouTube o comprimir para producción web |
| Miniaturas de video (JPG) | 6 | `src/assets/videos/thumbnails/` | Útiles como `poster` o fachadas *lite-youtube* |
| Documentos (PDF) | 1 | `src/assets/docs/bases-jdn-2024.pdf` | Bases oficiales JDN 2024 descargadas desde Google Drive |
