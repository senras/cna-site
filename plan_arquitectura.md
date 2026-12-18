# Plan de Arquitectura — Nuevo Sitio Web Centro Nikkei Argentino (CNA)

**Proyecto:** Rediseño y modernización de `centronikkei.org.ar`  
**Documentos relacionados:**
- Relevamiento funcional e inventario actual: [DOCUMENTO_FUNCIONAL.md](DOCUMENTO_FUNCIONAL.md)
- Sistema de diseño y wireframes: [sistema_diseno_wireframes.md](sistema_diseno_wireframes.md)
- Catálogo de recursos descargados: [src/manifest.json](src/manifest.json)

---

## 1. Decisiones de Alcance y Requisitos Clave

| Dimensión | Decisión Acordada |
|---|---|
| **Objetivo Fase 1** | Renovar la imagen institucional y habilitar un módulo propio de **Novedades** para difundir actividades del CNA al público. |
| **Objetivo Fase 2** | Sumar flujos de captación (preinscripción a cursos y postulaciones a eventos como JDN/DALE!/CONFRA). |
| **Secciones** | Mantener inicialmente todas las secciones actuales (Inicio, CNA, Comisión Directiva, Relaciones Internacionales, Cursos, CONFRA, JDN, DALE!, Noticias, Galería y Contacto) para luego evaluar fusiones o depuraciones. |
| **Contenidos iniciales** | Sembrar el sitio con los textos y recursos relevados, dejando campos/avisos claramente editables para cargar datos actualizados cuando el CNA los provea. |
| **Idiomas (i18n)** | Lanzamiento inicial en **Español (`es`)**, con base de datos y enrutamiento preparados para sumar **Inglés (`en`)** y **Japonés (`ja`)** en Fase 3. |
| **Administración** | Autoadministrable por miembros no técnicos del CNA (roles diferenciados para cargar novedades, galerías, cursos, autoridades y ediciones de JDN). |
| **Contacto** | Directorio claro de correos por área (`mailto:` + copiar al portapapeles), WhatsApp, teléfono, horarios de sede y mapa. **Sin formulario de contacto** en Fase 1 (sin dependencia de SMTP ni anti-spam). |
| **Stack preferido** | Lo más cercano posible a **HTML, CSS y JavaScript Vanilla puro**, sin frameworks frontend pesados. |
| **Infraestructura** | **VPS propio** alojando aplicación + base de datos, con migración posterior del dominio `centronikkei.org.ar`. |

---

## 2. Arquitectura Tecnológica Seleccionada

### Stack: **Astro + Directus + PostgreSQL + Caddy** (Docker Compose en VPS)

```mermaid
flowchart LR
    User["Visitante / Editor CNA"] -->|HTTPS 443| Caddy["Caddy 2 (Reverse Proxy + SSL Let's Encrypt)"]

    subgraph VPS["VPS (Docker Compose - Red Interna Privada)"]
        Caddy -->|centronikkei.org.ar| Astro["Astro SSR (Node.js :4321)\nHTML + Vanilla CSS + Vanilla JS"]
        Caddy -->|admin.centronikkei.org.ar| Directus["Directus CMS (:8055)\nPanel Admin + REST API + Optimización Imágenes"]
        Astro -->|REST API interna HTTP| Directus
        Directus -->|SQL| PG[("PostgreSQL 16\nBase de Datos")]
        Directus --> Vol[("Volumen Persistente\ndirectus_uploads")]
    end

    Astro -.->|Embeds diferidos lite-youtube| YT["YouTube"]
    Astro -.->|Embed iframe| Maps["Google Maps"]
```

### Por qué este stack encaja con tus requisitos
1. **Astro (Frontend — lo más cercano a Vanilla JS):**
   - Los componentes `.astro` son esencialmente **HTML semántico + CSS estándar + `<script>` en JavaScript Vanilla puro** (sin React, Vue ni estado complejo).
   - Envía **0 KB de JavaScript** por defecto al navegador; solo se incluye Vanilla JS mínimo y progresivo para interacciones puntuales (menú mobile, lightbox `<dialog>`, filtros de galería/noticias, botón "copiar email", fachada *lite-youtube*).
   - Renderizado **SSR (`@astrojs/node`)** para que cuando un miembro del CNA publique una noticia en Directus, aparezca **al instante** en el sitio sin tener que recompilar ni redesplegar.
2. **Directus (CMS Headless + Panel Admin):**
   - Corre sobre **PostgreSQL nativo** y ofrece un panel visual en español muy intuitivo para miembros del CNA, sin tener que programar un backoffice propio.
   - Trae **transformación de imágenes integrada** (`/assets/<id>?width=1200&format=webp&quality=80`), **roles y permisos granulares**, **borradores/publicación programada** y **soporte multiidioma nativo** (`translations`) para activar `en` y `ja` más adelante.
3. **PostgreSQL 16:**
   - Base de datos relacional robusta, estándar y sencilla de respaldar (`pg_dump`) en el mismo VPS.
4. **Caddy 2:**
   - Reverse proxy minimalista que emite y renueva certificados **HTTPS (Let's Encrypt)** automáticamente con una configuración de ~15 líneas, además de comprimir respuestas (gzip/zstd) y cachear cabeceras estáticas.

### Requerimientos estimados del VPS
- **Mínimo cómodo:** 2 vCPU, **2 GB a 4 GB de RAM** (recomendado 4 GB para operar holgado con transformación de imágenes), 40 GB SSD, Ubuntu 24.04 LTS + Docker Engine + Docker Compose v2.

---

## 3. Estructura del Proyecto en el Repositorio

```text
cna-site/
├── DOCUMENTO_FUNCIONAL.md
├── plan_arquitectura.md
├── sistema_diseno_wireframes.md
├── docker-compose.yml              # Orquestación local/producción (caddy, astro, directus, postgres)
├── Caddyfile                       # Proxy HTTPS para centronikkei.org.ar y admin.centronikkei.org.ar
├── .env.example                    # Variables de entorno (DB, Directus keys, URLs)
├── infra/
│   ├── scripts/
│   │   ├── backup.sh               # Cron diario: pg_dump + tar de uploads
│   │   └── seed-directus.mjs       # Script inicial para cargar textos e imágenes de src/assets/
│   └── directus/
│       └── schema-snapshot.yaml    # Snapshot versionado del esquema de colecciones Directus
├── src/
│   ├── assets/                     # Recursos descargados del sitio actual (respaldo y seed)
│   └── manifest.json
└── web/                            # Aplicación Astro (HTML + Vanilla CSS + Vanilla JS)
    ├── astro.config.mjs            # output: 'server', adapter: node
    ├── package.json
    └── src/
        ├── lib/
        │   ├── directus.js         # Cliente liviano en Vanilla JS (fetch + helpers de imágenes y caché)
        │   ├── i18n.js             # Diccionario de UI y resolución de idioma (hoy 'es', listo para 'en'/'ja')
        │   └── fallback-data.js    # Datos de respaldo para desarrollo offline sin Directus levantado
        ├── styles/
        │   ├── tokens.css          # Variables CSS (colores CNA, tipografía, espaciados, bordes)
        │   ├── reset.css           # Normalización moderna ligera
        │   ├── base.css            # Tipografía, contenedores, grilla, utilidades
        │   └── components.css      # Estilos de componentes reutilizables
        ├── scripts/                # JS Vanilla puro para el navegador (ES modules)
        │   ├── nav.js              # Menú mobile offcanvas y dropdowns accesibles
        │   ├── lightbox.js         # Visor de galería usando <dialog> nativo
        │   ├── lite-youtube.js     # Carga diferida de embeds YouTube al hacer clic
        │   └── copy-email.js       # Botón "Copiar" en tarjetas de contacto
        ├── layouts/
        │   └── BaseLayout.astro    # HTML base, SEO/OpenGraph, Header y Footer globales
        ├── components/
        │   ├── Header.astro
        │   ├── Footer.astro
        │   ├── HeroBento.astro
        │   ├── NewsCard.astro
        │   ├── PinnedNotices.astro # Caja "Destacados" inspirada en Bunkyo
        │   ├── CourseCard.astro
        │   ├── VideoEmbed.astro    # Fachada lite-youtube con miniatura local/Directus
        │   ├── GalleryGrid.astro
        │   └── ContactCard.astro
        └── pages/
            ├── index.astro
            ├── cna.astro
            ├── comision-directiva.astro
            ├── relaciones-internacionales.astro
            ├── cursos.astro
            ├── confra.astro
            ├── joven-destacado-nikkei.astro
            ├── dale.astro
            ├── noticias/
            │   ├── index.astro     # Listado con filtro por categoría y paginación
            │   └── [slug].astro    # Detalle de novedad
            ├── galeria.astro       # Álbumes con filtro por año/evento y lightbox
            ├── contacto.astro      # Directorio de emails, WhatsApp, horarios y mapa
            └── 404.astro
```

---

## 4. Modelo de Datos en Directus (Preparado para Multiidioma)

Todas las colecciones de contenido siguen el patrón nativo de traducciones de Directus (`languages` + `*_translations`). En Fase 1 solo se habilita `es-AR` en la interfaz, pero la estructura ya queda lista para activar `en-US` y `ja-JP` en Fase 3 **sin migrar la base de datos**.

### 4.1 Tabla de Idiomas (`languages`)
- `code` (PK: `es`, `en`, `ja`), `name` (`Español`, `English`, `日本語`), `enabled` (`true` para `es`; `false` para `en`/`ja` en Fase 1).

### 4.2 Colecciones Principales

| Colección | Tipo | Campos Clave | Campos Traducibles (`*_translations`) |
|---|---|---|---|
| `site_settings` | Singleton | `phone`, `whatsapp_number`, `address`, `maps_embed_url`, `facebook_url`, `instagram_url`, `twitter_url`, `primary_email`, `logo`, `favicon` | `office_hours`, `footer_tagline`, `japanese_subtitle` |
| `home_config` | Singleton | `hero_image`, `hero_cta_url`, `featured_videos` (M2M/JSON: youtube_id, poster), `courses_cta_bg`, `partners` (logos FANA, UNICIN, APN + links) | `hero_title`, `hero_subtitle`, `hero_cta_label`, `courses_cta_title`, `courses_cta_subtitle` |
| `news_categories` | Colección | `slug` (`institucional`, `cursos`, `jdn`, `confra`, `dale`, `cultura`), `color_token`, `sort` | `name` |
| `news` *(Novedades)* | Colección | `status` (`draft`/`published`/`archived`), `slug`, `published_at`, `cover_image`, `category` (M2O), `is_pinned` (para caja *Destacados*), `external_link` (opcional) | `title`, `excerpt`, `content` (Rich Text HTML/Markdown) |
| `institutional_pages` | Colección | `slug` (`cna`, `relaciones-internacionales`, `confra`, `dale`), `hero_image`, `youtube_id` (opcional), `gallery` (M2M), `external_links` (JSON) | `title`, `subtitle`, `content`, `meta_description` |
| `board_terms` *(Mandatos CD)* | Colección | `period_label` (ej. `2019 – 2021`), `is_current` (boolean), `group_photo`, `members` (O2M: `role`, `full_name`, `group` [`directiva`/`revisora`], `sort`) | `notes` |
| `courses` | Colección | `slug`, `icon_name`, `image` (opcional), `status` (`active`/`coming_soon`/`paused`), `enrollment_open` (boolean, útil Fase 2), `sort` | `title`, `summary`, `levels`, `modality`, `schedule` |
| `jdn_editions` | Colección | `year`, `edition_roman` (ej. `XXXIX`), `is_current`, `banner_image`, `registration_url`, `bases_pdf` (archivo), `contact_email`, `gallery` (M2M) | `title`, `description` |
| `jdn_laureates` | Colección | `edition` (M2O a `jdn_editions` o `year`), `area` (`Arte y Cultura`, `Deportes`, `Emprendedores`, `Profesionales`, `Ciencia y Tecnología`, `Comunicación`, `Institución`, `Mención`), `name`, `sort` | `area_label` (opcional) |
| `gallery_albums` | Colección | `slug`, `year`, `event_tag`, `cover_image`, `photos` (M2M con `caption`), `sort` | `title`, `description` |
| `contact_directory` | Colección | `email`, `area_key`, `whatsapp_url` (opcional), `sort`, `active` | `area_name`, `description` |

### 4.3 Roles y Permisos en Directus
1. **`Administrador` (Desarrollador / Comisión Sistemas):** Acceso total al esquema, usuarios, integraciones y backups.
2. **`Editor CNA` (Miembros de la Asociación):**
   - Puede crear, editar y publicar en `news`, `gallery_albums`, `courses`, `jdn_editions`, `jdn_laureates`, `board_terms`, `institutional_pages`, `home_config` y `site_settings`.
   - Puede subir/organizar imágenes y PDFs en la biblioteca de medios.
   - **Sin acceso** a modificar esquemas de tablas, permisos, variables técnicas ni eliminar usuarios.
3. **`Public` (Anónimo / Solo lectura):**
   - Lectura estrictamente limitada a ítems con `status = published` y archivos públicos.

---

## 5. Estrategia de Medios, Videos y SEO

### 5.1 Imágenes
- Las **55 imágenes activas** y piezas útiles de `src/assets/images/` se cargarán en Directus mediante script de *seed* inicial.
- Astro solicitará las imágenes a Directus con parámetros de redimensionamiento y compresión automática (`format=webp&width=800&quality=80`, `srcset` responsivo) y `loading="lazy"` fuera del *above-the-fold*.
- *Nota:* Los archivos originales descargados en `src/assets/videos/*.mp4` (especialmente los de 349 MB y 906 MB) **no deben subirse al servidor web ni a Git**; se conservan localmente como respaldo/edición.

### 5.2 Videos (YouTube con carga diferida)
- En el sitio público se utilizará un componente ligero `<VideoEmbed />` + Vanilla JS (`lite-youtube.js`):
  - Muestra la miniatura en JPG/WebP (`src/assets/videos/thumbnails/` cargadas en Directus) + botón de reproducción accesible.
  - Recién al hacer clic reemplaza la fachada por el `<iframe>` de `youtube-nocookie.com/embed/<id>?autoplay=1`.
  - Beneficio: **0 KB de scripts de YouTube** en la carga inicial y máxima puntuación en Core Web Vitals.

### 5.3 SEO y Redirecciones desde el WordPress Actual
- **Preservación de URLs:** Todas las rutas en español actuales (`/cna/`, `/comision-directiva/`, `/relaciones-internacionales/`, `/cursos/`, `/confra/`, `/joven-destacado-nikkei/`, `/dale/`, `/noticias/`, `/galeria/`, `/contacto/`) se mantienen idénticas para no perder posicionamiento ni enlaces externos existentes.
- **Redirecciones `301` en Caddy/Astro:**
  - `/2021/06/17/comision-directiva/` → `/comision-directiva/`
  - Antiguas rutas `/en/*`, `/ja/*`, `/pt/*` → temporalmente `302` a su equivalente en español hasta activar Fase 3 (evitando errores 404).
- **Metadatos dinámicos:** `<title>`, `meta description`, Open Graph (`og:title`, `og:description`, `og:image`), `sitemap.xml` generado dinámicamente desde las noticias y páginas publicadas, y JSON-LD (`Organization` / `EducationalOrganization`).

---

## 6. Infraestructura en VPS, Seguridad y Migración de Dominio

### 6.1 Servicios en `docker-compose.yml`
- `postgres`: `postgres:16-alpine` (solo red interna, volumen `pg_data`, healthcheck).
- `directus`: `directus/directus:11` (conectado a `postgres`, volumen `directus_uploads`, memoria limitada con `deploy.resources` si aplica).
- `astro`: imagen propia basada en `node:22-alpine` (multi-stage build, corre como usuario no-root `node`).
- `caddy`: `caddy:2-alpine` (puertos `80` y `443`, volúmenes `caddy_data` y `caddy_config`).

### 6.2 Seguridad Básica del VPS
- Firewall **UFW** permitiendo únicamente puertos `22` (SSH por llave pública, login root/password deshabilitado), `80` y `443`.
- PostgreSQL y Astro **no exponen puertos** en `0.0.0.0` (solo accesibles dentro de la red interna de Docker).
- Variables sensibles (`DB_PASSWORD`, `DIRECTUS_SECRET`, `DIRECTUS_ADMIN_PASSWORD`) exclusivamente en `.env` con permisos `600` (nunca commiteado a Git).
- Actualizaciones automáticas de seguridad en Ubuntu (`unattended-upgrades`).

### 6.3 Backups Automatizados
- Cron diario (`03:00 AM`) ejecutando `infra/scripts/backup.sh`:
  1. `pg_dump` comprimido de PostgreSQL.
  2. Archivo `.tar.gz` del volumen `directus_uploads`.
  3. Retención local de 7 días + sincronización recomendada a almacenamiento externo económico (`rclone` a Backblaze B2 / Cloudflare R2 / Google Drive institucional).

### 6.4 Checklist de Migración de Dominio (`centronikkei.org.ar`) sin Cortes
1. **Staging previo:** Desplegar primero en un subdominio de pruebas (ej. `nuevo.centronikkei.org.ar` y `admin-nuevo.centronikkei.org.ar`) apuntando a la IP del VPS para revisión interna del CNA.
2. **Proteger el correo institucional:** Antes de tocar DNS, verificar y conservar intactos todos los registros **`MX`**, **`TXT` (SPF, DKIM, DMARC)** y subdominios de mail (`mail.`, `webmail.`) para no interrumpir `info@`, `jdn@`, `interdale@`, `copani@`.
3. **Bajar TTL:** 48 horas antes del cambio, bajar el TTL de los registros `A` (`@` y `www`) a `300` segundos.
4. **Cutover:** Apuntar `A` de `centronikkei.org.ar`, `www.centronikkei.org.ar` y `admin.centronikkei.org.ar` a la IP del VPS; Caddy emitirá automáticamente los certificados SSL.
5. **Resguardo del sitio anterior:** Mantener un backup completo del WordPress anterior durante al menos 30 días post-lanzamiento.

---

## 7. Hoja de Ruta de Implementación

### Fase 1 — Lanzamiento Institucional + Novedades (MVP)
- **Hito 1 — Base de Infraestructura y CMS:** `docker-compose.yml`, `Caddyfile`, esquema de Directus, roles `Editor CNA` y script de *seed* con contenidos e imágenes de `src/assets/`.
- **Hito 2 — Sistema de Diseño y Layout Global (Astro):** `tokens.css`, `base.css`, `Header`, `Footer`, navegación mobile y componentes base en Vanilla CSS/JS.
- **Hito 3 — Inicio + Módulo de Novedades:** Hero bento, bloque de Novedades + Destacados, listado `/noticias/` con categorías y paginación, y detalle `/noticias/[slug]`.
- **Hito 4 — Páginas Institucionales, Programas, Galería y Contacto:** Migración de las 9 páginas restantes con soporte de placeholders claros, visor lightbox `<dialog>` y directorio de contacto sin formulario.
- **Hito 5 — QA, Staging en VPS y Cutover:** Auditoría Lighthouse (Performance/Accesibilidad/SEO ≥ 90), capacitación breve de 30 min a editores del CNA y migración de DNS.

### Fase 2 — Captación y Participación (Posterior)
- Formularios de preinscripción/consulta por curso y postulación a JDN/DALE!/CONFRA almacenados en Directus con notificaciones.
- Agenda/Calendario de eventos mensuales (inspirado en Discover Nikkei y APJ).

### Fase 3 — Multiidioma (`en` y `ja`) (Posterior)
- Activación de locales `en` y `ja` en Directus, selector de idioma visible en la barra utilitaria superior, prefijos de ruta `/en/` y `/ja/`, etiquetas `hreflang` y badges de idiomas disponibles por novedad.
