# Centro Nikkei Argentino — Sitio Web Estático (`cna-site`)

Sitio institucional y portal de novedades del **Centro Nikkei Argentino (CNA)** construido con arquitectura **100% estática (0% backend en ejecución)** y panel de administración visual basado en Git:

- **Frontend:** [Astro 5](https://astro.build/) en modo **SSG (Static Site Generation)** usando **HTML semántico + CSS Vanilla (Design Tokens) + JavaScript Vanilla puro**.
- **CMS / Panel Autoadministrable:** [Pages CMS](https://pagescms.org/) configurado en [.pages.yml](.pages.yml) (sin PostgreSQL ni contenedores de CMS corriendo 24/7).
- **Contenidos versionados en Git:** Archivos Markdown (`web/src/content/news/*.md`) y JSON (`web/src/content/*`) con medios estáticos en `web/public/media/`.
- **Servidor Web / Hosting:** Archivos estáticos (`web/dist/`) servidos directamente por **Caddy 2** ([Caddyfile](Caddyfile)) en el VPS o gratis en **Cloudflare Pages**.

## Documentación del Proyecto

Toda la documentación de relevamiento, diseño y arquitectura se encuentra en [`documentacion/`](documentacion/):

- [DOCUMENTO_FUNCIONAL.md](documentacion/DOCUMENTO_FUNCIONAL.md) — Relevamiento funcional e inventario completo del sitio anterior (`centronikkei.org.ar`).
- [sistema_diseno_wireframes.md](documentacion/sistema_diseno_wireframes.md) — Principios de diseño "Nikkei Contemporáneo", tokens CSS, componentes y wireframes.
- [plan_arquitectura.md](documentacion/plan_arquitectura.md) — Arquitectura estática (Astro 5 SSG + Pages CMS + CI/CD), modelo de contenidos, seguridad y checklist de migración de dominio.

---

## Estructura de Contenidos

Todos los contenidos del sitio viven en `web/src/content/` y pueden editarse **tanto desde código (Git/VS Code)** como **desde el panel visual de Pages CMS**:

| Sección en Pages CMS | Ubicación en el repositorio | Formato |
| :--- | :--- | :--- |
| **Noticias y Novedades** | `web/src/content/news/*.md` | Markdown + imágenes intercaladas |
| **Portada (Inicio)** | `web/src/content/singletons/home.json` | JSON (singleton) |
| **Cursos y Talleres** | `web/src/content/courses/*.json` | JSON (1 archivo por curso) |
| **Premio JDN** | `web/src/content/jdn/*.json` | JSON (1 archivo por edición anual) |
| **Galería de Fotos** | `web/src/content/gallery/*.json` | JSON (1 archivo por álbum) |
| **Comisión Directiva** | `web/src/content/board/*.json` | JSON (1 archivo por mandato) |
| **Correos de Contacto** | `web/src/content/singletons/contacts.json` | JSON (lista reordenable) |
| **Datos de Sede y Redes** | `web/src/content/singletons/settings.json` | JSON (singleton) |
| **Categorías de Noticias** | `web/src/content/singletons/news_categories.json` | JSON (lista) |

---

## Desarrollo y Compilación Local

No requiere Docker ni base de datos:

```bash
cd web
npm install
npm run dev
# Abrir http://localhost:4321
```

Para generar y previsualizar el sitio estático de producción (`web/dist/`):

```bash
cd web
npm run build
npm run preview
```

---

## Cómo habilitar el Panel Visual para integrantes del CNA (Pages CMS)

1. Subir este repositorio a **GitHub**.
2. Ingresar una única vez con tu cuenta de GitHub en **[app.pagescms.org](https://app.pagescms.org)** y seleccionar el repositorio (y la rama correspondiente).
3. Pages CMS leerá automáticamente [.pages.yml](.pages.yml) y mostrará todas las secciones en español (*Noticias y Novedades*, *Portada*, *Cursos*, *Premio JDN*, *Galería*, etc.).
4. Para que **otras personas del CNA** puedan subir o editar contenidos sin tener cuenta de GitHub:
   - En Pages CMS, abrir **Settings → Collaborators** e ingresar sus direcciones de correo electrónico.
   - Recibirán un enlace de acceso por email y podrán redactar noticias (con imágenes intercaladas en cualquier parte del texto), subir PDFs o actualizar cursos con un clic en **Save**.

---

## Despliegue en Producción (2 alternativas sin consumo de RAM)

### Opción 1: Caddy en tu VPS actual ( vía GitHub Actions )
1. Configurar en el repositorio de GitHub (*Settings → Secrets and variables → Actions*):
   - `VPS_SSH_HOST`: IP o dominio del VPS
   - `VPS_SSH_USER`: usuario SSH con permisos sobre `/srv/cna-site`
   - `VPS_SSH_KEY`: clave privada SSH para deploy
   - *(Opcional)* `VPS_SSH_PORT` y `VPS_TARGET_DIR` (por defecto `/srv/cna-site`)
2. Cada vez que alguien guarde un cambio en Pages CMS (o hagas `git push`), [.github/workflows/deploy.yml](.github/workflows/deploy.yml) compilará `web/dist/` en ~20 segundos y actualizará `/srv/cna-site`, que Caddy sirve usando [Caddyfile](Caddyfile).

### Opción 2: Cloudflare Pages (100% gratis, sin usar el VPS)
1. Conectar el repositorio de GitHub en **Cloudflare Pages**:
   - **Root directory:** `web`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
2. Apuntar el dominio `centronikkei.org.ar` a Cloudflare Pages. Cada cambio guardado desde Pages CMS publicará el sitio automáticamente en la CDN global.
