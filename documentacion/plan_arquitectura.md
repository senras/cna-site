# Plan de Arquitectura — Nuevo Sitio Web Centro Nikkei Argentino (CNA)

**Proyecto:** Rediseño y modernización de `centronikkei.org.ar`  
**Arquitectura vigente:** Sitio 100% Estático (**Astro 5 SSG**) + Gestión de Contenidos basada en Git (**Pages CMS**)  
**Documentos y archivos relacionados:**
- Relevamiento funcional e inventario actual: [DOCUMENTO_FUNCIONAL.md](DOCUMENTO_FUNCIONAL.md)
- Sistema de diseño y wireframes: [sistema_diseno_wireframes.md](sistema_diseno_wireframes.md)
- Configuración del panel autoadministrable: [../.pages.yml](../.pages.yml)
- Pipeline de compilación y despliegue continuo: [../.github/workflows/deploy.yml](../.github/workflows/deploy.yml)
- Catálogo de recursos descargados: [../src/manifest.json](../src/manifest.json)

---

## 1. Decisiones de Alcance y Requisitos Clave

| Dimensión | Decisión Acordada |
|---|---|
| **Objetivo Fase 1** | Renovar la imagen institucional y habilitar un módulo propio de **Novedades** (tarjetas de portada + artículos completos con imágenes intercaladas) para difundir actividades del CNA al público. |
| **Objetivo Fase 2** | Sumar flujos de captación (preinscripción a cursos y postulaciones a eventos como JDN/DALE!/CONFRA mediante formularios externos o endpoints livianos sin recargar el sitio institucional). |
| **Frecuencia de actualización** | Baja (~1 actualización o novedad nueva por mes), lo que vuelve innecesario mantener motores de base de datos y servidores de CMS encendidos las 24 hs. |
| **Secciones** | Mantener todas las secciones institucionales (Inicio, CNA, Comisión Directiva, Relaciones Internacionales, Cursos, CONFRA, JDN, DALE!, Noticias, Galería y Contacto). |
| **Contenidos iniciales** | Sembrar el repositorio con los textos, datos estructurados y medios relevados en archivos Markdown y JSON versionados en Git. |
| **Idiomas (i18n)** | Lanzamiento inicial en **Español (`es`)**, con campo `locale` y enrutamiento preparados para sumar **Inglés (`en`)** y **Japonés (`ja`)** en Fase 3. |
| **Administración** | Autoadministrable tanto por **integrantes no técnicos del CNA** (mediante **Pages CMS** con ingreso por correo electrónico, sin requerir cuenta de GitHub) como desde código/Git por el equipo técnico. |
| **Contacto** | Directorio claro de correos por área (`mailto:` + botón copiar), WhatsApp, teléfono, horarios de sede y mapa. **Sin formulario de contacto** en Fase 1 (sin dependencia de SMTP ni anti-spam). |
| **Stack Frontend** | **Astro 5 en modo estático (SSG)** generando **HTML semántico + CSS Vanilla + JavaScript Vanilla puro**, sin frameworks JS pesados en el cliente. |
| **Infraestructura** | **0% backend en ejecución:** archivos estáticos servidos directamente por **Caddy 2** (`file_server`) en el VPS compartido existente o mediante CDN gratuita (**Cloudflare Pages**). |

---

## 2. Arquitectura Tecnológica Seleccionada

### Stack: **Astro 5 (SSG) + Pages CMS + GitHub + Caddy 2 / Cloudflare Pages**

```mermaid
flowchart LR
    subgraph Flujo_Editorial["Flujo Editorial (~1 vez al mes)"]
        Editor["Integrante CNA\n(Login por Email)"] -->|Formulario visual en español| PagesCMS["Pages CMS\n(app.pagescms.org)"]
        Dev["Desarrollador\n(VS Code / Terminal)"] -->|git push| Repo[("Repositorio GitHub\nMarkdown + JSON + /media")]
        PagesCMS -->|Commit automático vía API| Repo
        Repo -->|Dispara push en main| GHA["GitHub Actions\n(astro build -> web/dist)"]
    end

    subgraph Produccion["Producción Pública (0 MB RAM de Backend)"]
        GHA -->|rsync sobre SSH o Deploy CDN| StaticHost["Caddy 2 file_server (/srv/cna-site)\no Cloudflare Pages"]
        Visitor["Visitante Web"] -->|HTTPS 443| StaticHost
    end

    Visitor -.->|Carga diferida al hacer clic| YT["YouTube (lite-youtube)"]
    Visitor -.->|Iframe diferido| Maps["Google Maps"]
```

### Por qué se adoptó esta arquitectura 

1. **Consumo nulo de recursos en el VPS (0 MB RAM de backend):**
   - Mantener PostgreSQL 16 + un CMS como Directus + Node SSR activos 24/7 consumía ~700–900 MB de RAM para un sitio cuyo contenido cambia aproximadamente una vez al mes.
   - Al compilar a archivos estáticos (`HTML/CSS/JS`), el servidor web (**Caddy**) entrega los archivos directamente desde disco con consumo despreciable de memoria y máxima velocidad de respuesta (TTFB inmediato), liberando recursos del VPS para otras aplicaciones.
2. **Edición colaborativa simple para el CNA + control total en Git:**
   - **Pages CMS** lee el archivo [`.pages.yml`](../.pages.yml) del repositorio y construye automáticamente un panel web en español con validaciones, textos de ayuda, listas repetibles anidadas (premiados JDN, álbumes de fotos, comisión directiva, videos) y selectores de imágenes y PDFs.
   - Los integrantes del CNA ingresan con su correo electrónico (*magic link*), **sin necesitar cuenta de GitHub ni conocimientos técnicos**.
   - En simultáneo, cualquier desarrollador puede editar los mismos archivos `.md` y `.json` localmente con su editor y hacer `git push`.
3. **Artículos enriquecidos con imágenes intercaladas:**
   - Cada novedad es un archivo Markdown en `web/src/content/news/*.md` con metadatos de tarjeta (título, fecha, categoría, resumen, imagen de portada) y cuerpo `rich-text`.
   - Desde la barra visual de Pages CMS se pueden subir e intercalar fotografías en cualquier punto del texto, generando automáticamente tanto la tarjeta en Portada (`/`) como la página individual completa (`/noticias/<slug>`).
4. **Astro 5 Content Layer (Validación en compilación):**
   - El esquema definido en [`web/src/content.config.mjs`](../web/src/content.config.mjs) valida tipos y valores por defecto con **Zod** al momento del build, evitando que un campo vacío rompa el diseño público.
   - Se mantiene **0 KB de frameworks JS en el navegador**: únicamente scripts modulares en Vanilla JS para menú mobile, filtros, lightbox `<dialog>`, botón copiar email y fachada `lite-youtube`.

### Requerimientos en Servidor / Hosting
- **En el VPS compartido existente:** **0 contenedores adicionales**. Solo una carpeta estática (`/srv/cna-site`, < 50 MB en disco) servida por la instancia actual de Caddy.
- **Alternativa sin VPS:** Alojamiento 100% gratuito en **Cloudflare Pages** con ancho de banda ilimitado y SSL automático.

---

## 3. Estructura del Proyecto en el Repositorio

```text
cna-site/
├── README.md                           # Guía rápida de desarrollo, Pages CMS y despliegue
├── .pages.yml                          # Esquema completo del panel Pages CMS en español
├── Caddyfile                           # Configuración Caddy 2 estática (file_server + redirecciones WP)
├── .env.example                        # Variable SITE_DOMAIN para Caddy
├── .github/
│   └── workflows/
│       └── deploy.yml                  # CI/CD: compila Astro y sincroniza web/dist al VPS por SSH
├── documentacion/                      # Documentación funcional, visual y arquitectónica
│   ├── DOCUMENTO_FUNCIONAL.md
│   ├── plan_arquitectura.md
│   └── sistema_diseno_wireframes.md
├── infra/
│   └── scripts/
│       └── tunnels.sh                  # Alias opcional para demos con Cloudflare Quick Tunnel
├── src/
│   ├── assets/                         # Respaldo original de recursos relevados del sitio anterior
│   └── manifest.json
└── web/                                # Aplicación Astro 5 (output: 'static')
    ├── astro.config.mjs                # Configuración SSG pura (sin adaptador Node SSR)
    ├── package.json
    ├── public/
    │   └── media/                      # Imágenes y PDFs públicos gestionados también desde Pages CMS
    └── src/
        ├── content.config.mjs          # Definición y esquemas Zod de Astro Content Collections
        ├── content/                    # Fuente de verdad de todos los contenidos del sitio
        │   ├── news/                   # Artículos de novedades (.md con imágenes intercaladas)
        │   ├── courses/                # Cursos y talleres (.json por curso)
        │   ├── jdn/                    # Ediciones anuales Premio JDN (.json por año)
        │   ├── gallery/                # Álbumes fotográficos (.json por evento)
        │   ├── board/                  # Períodos de Comisión Directiva (.json por mandato)
        │   └── singletons/             # Configuraciones únicas (home, settings, contacts, news_categories)
        ├── lib/
        │   ├── content.js              # Capa unificada de consulta de colecciones y singletons locales
        │   └── i18n.js                 # Formateo de fechas y utilidades de localización
        ├── styles/
        │   ├── tokens.css              # Design Tokens (paleta CNA, tipografías, radios, sombras)
        │   ├── reset.css               # Normalización CSS ligera
        │   ├── base.css                # Ritmo editorial, botones, badges y estilos .prose para artículos
        │   └── components.css          # Estilos de Header, Bento, tarjetas, grilla y Footer
        ├── scripts/                    # JavaScript Vanilla puro en el cliente
        │   ├── nav.js
        │   ├── lightbox.js
        │   ├── lite-youtube.js
        │   └── copy-email.js
        ├── layouts/
        │   └── BaseLayout.astro        # HTML base, SEO/OpenGraph, JSON-LD, Header y Footer
        ├── components/
        │   ├── Header.astro
        │   ├── Footer.astro
        │   ├── HeroBento.astro
        │   ├── NewsCard.astro
        │   ├── PinnedNotices.astro
        │   ├── CourseCard.astro
        │   ├── VideoEmbed.astro
        │   ├── GalleryGrid.astro
        │   ├── ContactCard.astro
        │   └── PlaceholderBanner.astro
        └── pages/
            ├── index.astro                 # Portada principal institucional
            ├── cna.astro                   # ¿Qué es el CNA? (Historia, Misión, Visión y Valores)
            ├── comision-directiva.astro    # Autoridades vigentes y Revisora de Cuentas
            ├── relaciones-internacionales.astro # APN, COPANI y red panamericana
            ├── cursos.astro                # Catálogo de cursos e inscripción vía Administración
            ├── confra.astro                # Confraternidad Deportiva Internacional Nikkei
            ├── joven-destacado-nikkei.astro # Premio JDN: bases PDF, postulación, premiados y galerías
            ├── dale.astro                  # Intercambio juvenil internacional DALE!
            ├── galeria.astro               # 6 álbumes con filtro por año y Lightbox <dialog>
            ├── contacto.astro              # Directorio de áreas, sede, WhatsApp y Google Maps
            ├── noticias/
            │   ├── index.astro             # Catálogo completo con filtro interactivo por categoría
            │   └── [slug].astro            # Vista detallada de artículo con imágenes intercaladas
            └── 404.astro                   # Página 404 estática integrada con handle_errors de Caddy
```

---

## 4. Modelo de Contenidos (Pages CMS + Astro Content Collections)

Toda la estructura editorial está declarada en [`.pages.yml`](../.pages.yml) y validada por [`web/src/content.config.mjs`](../web/src/content.config.mjs).

### 4.1 Secciones Configuradas

| Sección en Pages CMS | Tipo / Formato | Ruta en el Repositorio | Campos Principales |
|---|---|---|---|
| **Noticias y Novedades** (`news`) | Colección Markdown (`yaml-frontmatter`) | `web/src/content/news/*.md` | `status` (`published`/`draft`/`archived`), `published_at`, `title`, `category_slug`, `is_pinned`, `cover_image_url`, `excerpt`, `body` (`rich-text` con imágenes intercaladas), `locale` |
| **Portada (Inicio)** (`home`) | Archivo único (`json`) | `web/src/content/singletons/home.json` | `hero_badge`, `hero_image_url`, `hero_title`, `hero_subtitle`, `hero_cta_label`, `hero_cta_url`, listas `pillars`, `featured_videos` y `partners` |
| **Cursos y Talleres** (`courses`) | Colección (`json`) | `web/src/content/courses/*.json` | `status` (`published`/`paused`), `sort`, `title`, `symbol` (Kanji), `levels`, `modality`, `schedule`, `summary` |
| **Premio JDN** (`jdn`) | Colección (`json`) | `web/src/content/jdn/*.json` | `year`, `edition_roman`, `is_current`, `title`, `description`, `registration_url`, `contact_email`, `banner_image_url`, `bases_pdf_url` (PDF), lista `laureates` (`area` + `name`) |
| **Galería de Fotos** (`gallery`) | Colección (`json`) | `web/src/content/gallery/*.json` | `title`, `year`, `sort`, lista `photos` (`src` selector visual de imagen + `caption`) |
| **Comisión Directiva** (`board`) | Colección (`json`) | `web/src/content/board/*.json` | `period_label`, `is_current`, `needs_update_notice`, `group_photo_url`, lista `members` (`role`, `full_name`, `group` [`directiva`/`revisora`]) |
| **Correos de Contacto** (`contacts`) | Archivo único (`json`) | `web/src/content/singletons/contacts.json` | Lista reordenable `items` (`area_name`, `email`, `description`, `area_key`) |
| **Datos de Sede y Redes** (`settings`) | Archivo único (`json`) | `web/src/content/singletons/settings.json` | `site_name`, `japanese_subtitle`, `address`, `office_hours`, `phone`, `primary_email`, `whatsapp_number`, `whatsapp_url`, redes sociales, `maps_embed_url`, `logo_url`, `isotipo_url` |
| **Categorías de Noticias** (`news_categories`) | Archivo único (`json`) | `web/src/content/singletons/news_categories.json` | Lista `items` (`name`, `slug`) |

### 4.2 Preparación para Multiidioma (Fase 3)
- Los artículos cuentan con el campo `locale` (`es` activo por defecto; `en` y `ja` previstos).
- Al ser archivos estáticos en Git, activar `en` y `ja` en Fase 3 solo requerirá habilitar subcarpetas o sufijos de idioma en `web/src/content/` y rutas estáticas `/en/*` y `/ja/*` en Astro, sin migraciones de bases de datos.

### 4.3 Accesos y Permisos Editoriales
1. **Administrador del Repositorio (GitHub):** Control total sobre el código fuente, [`.pages.yml`](../.pages.yml), workflows de despliegue e invitación/revocación de colaboradores en Pages CMS.
2. **Colaboradores Editoriales del CNA (Invitados por Email en Pages CMS):**
   - Ingresan en `https://app.pagescms.org` mediante enlace mágico enviado a su correo (sin cuenta de GitHub).
   - Solo ven y editan los formularios definidos en `.pages.yml` y la carpeta multimedia `web/public/media/`.
   - **No tienen acceso** a archivos de código `.astro`, estilos CSS, `Caddyfile` ni configuración del servidor.
   - Cada cambio queda registrado como un commit en Git, permitiendo auditar o revertir cualquier modificación en un clic.

---

## 5. Estrategia de Medios, Videos y SEO

### 5.1 Imágenes y Documentos PDF
- Todos los recursos públicos residen en `web/public/media/` y se sirven bajo `/media/*` con cabeceras de caché larga (`Cache-Control: public, max-age=31536000, immutable` en Caddy).
- En `.pages.yml`, `media` apunta a `input: web/public/media` y `output: /media`, por lo que cualquier foto o PDF subido desde el panel o insertado en medio de una noticia queda disponible de inmediato con rutas relativas limpias.
- Los videos `.mp4` pesados de archivo histórico en `src/assets/videos/*.mp4` están excluidos en `.gitignore` para mantener el repositorio liviano y ágil.

### 5.2 Videos Institucionales (`lite-youtube`)
- El componente `<VideoEmbed />` junto con `lite-youtube.js` renderiza únicamente la imagen miniatura local y el botón de reproducción accesible.
- Recién cuando el visitante hace clic se inserta el `<iframe>` de `youtube-nocookie.com`, logrando **0 KB de scripts externos de YouTube** en la carga inicial.

### 5.3 SEO, Generación Automática de Rutas y Redirecciones
- **Generación automática de enlaces de noticias:** `getStaticPaths()` en [`web/src/pages/noticias/[slug].astro`](../web/src/pages/noticias/%5Bslug%5D.astro) genera automáticamente una URL estática `/noticias/<slug>` por cada archivo `.md` en estado `published`, además de incluir su tarjeta en `/` y `/noticias`.
- **Redirecciones heredadas de WordPress en [`Caddyfile`](../Caddyfile):**
  - `/2021/06/17/comision-directiva*` → `301` hacia `/comision-directiva`.
  - `/2019/02/13/hola-mundo*` → `301` hacia `/`.
  - `/en/*`, `/ja/*`, `/pt/*` → `302` temporal a `/` hasta habilitar Fase 3.
- **Metadatos y Datos Estructurados:** `<title>`, `meta description`, etiquetas Open Graph (`og:image` específico por artículo) y esquema JSON-LD `Organization` en [`BaseLayout.astro`](../web/src/layouts/BaseLayout.astro).

---

## 6. Despliegue Continuo (CI/CD), Seguridad, Respaldos y Dominio

### 6.1 Pipeline de Compilación y Publicación (`deploy.yml`)
Ante cada cambio guardado en Pages CMS o `git push` sobre `main`, el workflow [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml):
1. Instala dependencias con Node.js 22 (`npm ci`) y ejecuta `npm run build` dentro de `web/` (~1.5 segundos de compilación).
2. Si están configurados los *Secrets* del VPS (`VPS_SSH_HOST`, `VPS_SSH_USER`, `VPS_SSH_KEY`), sincroniza `web/dist/` hacia `/srv/cna-site` mediante `rsync --delete` sobre SSH.
3. *(Alternativa sin VPS)* El mismo repositorio puede conectarse directamente a **Cloudflare Pages** (`Root: web`, `Build: npm run build`, `Output: dist`).

### 6.2 Seguridad y Superficie de Ataque Mínima
- **Sin panel ni base de datos expuestos en el VPS:** Desaparece la necesidad del subdominio `admin.centronikkei.org.ar`, contenedores Node/Directus abiertos y motores SQL en ejecución.
- Caddy aplica cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), compresión `zstd`/`gzip` y HTTPS automático con Let's Encrypt.
- En el VPS basta mantener **UFW** con puertos `22` (SSH por llave pública), `80` y `443`.

### 6.3 Estrategia de Respaldos (Git como Fuente Única)
- Ya no se requieren cronjobs diarios de `pg_dump` ni backups separados de volúmenes Docker: **todo el código, los textos, los datos JSON y las imágenes/PDFs de `web/public/media/` están versionados en Git y respaldados en GitHub** con historial completo de cambios.

### 6.4 Checklist de Migración de Dominio (`centronikkei.org.ar`) sin Cortes
1. **Validación previa:** Revisar el sitio compilado en una URL temporal (Cloudflare Pages `.pages.dev`, Quick Tunnel o subdominio `nuevo.centronikkei.org.ar` en Caddy).
2. **Proteger el correo institucional:** Conservar intactos todos los registros DNS **`MX`**, **`TXT` (SPF, DKIM, DMARC)** y subdominios de correo (`mail.`, `webmail.`) para no afectar `info@`, `jdn@`, `interdale@` y `copani@`.
3. **Bajar TTL:** 48 horas antes del cambio, reducir el TTL de los registros `A` / `CNAME` (`@` y `www`) a `300` segundos.
4. **Cutover:** Apuntar únicamente `centronikkei.org.ar` y `www.centronikkei.org.ar` al VPS (Caddy) o a Cloudflare Pages (ya no se requiere subdominio `admin.`).
5. **Resguardo histórico:** Conservar durante al menos 30 días el backup del WordPress anterior (y la rama local `legacy-directus` si se desea referencia histórica).

---

## 7. Hoja de Ruta de Implementación

### Fase 1 — Lanzamiento Institucional + Novedades Estáticas
- [x] **Hito 1 — Base de Contenidos y Pages CMS:** Migración de colecciones y singletons a `web/src/content/`, validación Zod en `content.config.mjs` y panel completo en español en `.pages.yml`.
- [x] **Hito 2 — Sistema de Diseño y Layout Global (Astro SSG):** `tokens.css`, `base.css`, `components.css`, `Header`, `Footer` y scripts modulares en Vanilla JS.
- [x] **Hito 3 — Portada + Módulo Completo de Novedades:** Hero Bento, bloque de Novedades + Destacados, catálogo `/noticias` con filtro por categoría y vista de artículo `/noticias/[slug]` con soporte de imágenes intercaladas.
- [x] **Hito 4 — Páginas Interiores Restantes:** Completadas las vistas dedicadas `/cna`, `/comision-directiva`, `/relaciones-internacionales`, `/cursos`, `/confra`, `/joven-destacado-nikkei`, `/dale`, `/galeria` y `/contacto` integradas con `web/src/lib/content.js`, Lightbox global `<dialog>` y Pages CMS.
- [ ] **Hito 5 — Conexión a GitHub / Pages CMS y Cutover DNS:** Subir repositorio a GitHub, invitar colaboradores del CNA en Pages CMS, activar deploy automático y migrar el dominio `centronikkei.org.ar`.

### Fase 2 — Captación y Participación (Posterior)
- Integración de formularios de preinscripción a cursos y postulaciones (mediante enlaces limpios a Google Forms institucionales, Tally o un endpoint serverless liviano como Cloudflare Pages Functions / Web3Forms, manteniendo el sitio 100% estático).
- Agenda o calendario de actividades culturales.

### Fase 3 — Multiidioma (`en` y `ja`) (Posterior)
- Habilitación de contenidos traducidos en `web/src/content/` y `.pages.yml`, selector de idioma activo en la barra superior, rutas estáticas `/en/*` y `/ja/*` y etiquetas SEO `hreflang`.
