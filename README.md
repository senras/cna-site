# Centro Nikkei Argentino — Nuevo Sitio Web (`cna-site`)

Sitio institucional y portal de novedades del **Centro Nikkei Argentino (CNA)** construido con foco en simplicidad, velocidad, accesibilidad y autoadministración:

- **Frontend:** [Astro](https://astro.build/) (SSR sobre Node.js) usando **HTML semántico + CSS Vanilla (Design Tokens) + JavaScript Vanilla puro**.
- **CMS / Panel Autoadministrable:** [Directus 11](https://directus.io/) sobre **PostgreSQL 16**.
- **Reverse Proxy y HTTPS:** [Caddy 2](https://caddyserver.com/) con certificados Let's Encrypt automáticos.

## Documentación del Proyecto

- [DOCUMENTO_FUNCIONAL.md](DOCUMENTO_FUNCIONAL.md) — Relevamiento funcional e inventario completo del sitio anterior (`centronikkei.org.ar`).
- [plan_arquitectura.md](plan_arquitectura.md) — Arquitectura de contenedores, esquema de datos Directus (preparado para i18n `es` / `en` / `ja`), seguridad en VPS y checklist de migración de dominio.
- [sistema_diseno_wireframes.md](sistema_diseno_wireframes.md) — Principios de diseño "Nikkei Contemporáneo", tokens CSS, catálogo de componentes y wireframes.
- [src/manifest.json](src/manifest.json) — Catálogo trazable de los recursos descargados en `src/assets/`.

---

## Desarrollo Rápido del Frontend (sin levantar Docker)

El frontend en `web/` cuenta con una capa de datos híbrida (`web/src/lib/directus.js`): si Directus está disponible consume la API en vivo; si Directus no está corriendo, utiliza automáticamente los datos relevados y las imágenes locales de `web/public/media/`.

```bash
cd web
npm install
npm run dev
# Abrir http://localhost:4321
```

---

## Ejecución del Stack Completo con Docker Compose (Local o VPS)

1. Crear el archivo `.env` en la raíz a partir de la plantilla:
   ```bash
   cp .env.example .env
   ```
2. Levantar PostgreSQL, Directus, Astro y Caddy:
   ```bash
   docker compose up -d --build
   ```
3. Inicializar colecciones, rol `Editor CNA`, permisos públicos y contenidos iniciales en Directus:
   ```bash
   node infra/scripts/seed-directus.mjs
   ```
4. Accesos locales:
   - **Sitio público (Astro):** `http://localhost:4321` (o `http://localhost` vía Caddy)
   - **Panel de Administración (Directus):** `http://localhost:8055`

---

## Backups en el VPS

```bash
./infra/scripts/backup.sh
```
Genera dumps comprimidos de PostgreSQL y de `directus_uploads` en `./backups/` con rotación automática de 7 días.

---

## Compartir públicamente (demo con Cloudflare Quick Tunnel)

El túnel compartido con **gestión-eventos** vive en `../publicar` y corre en un
único contenedor Docker con un Quick Tunnel por servicio (sitio, panel Directus
y eventos). El flujo recomendado es levantar primero las apps y después los
túneles:

```bash
cd ../publicar
./iniciar-apps.sh start   # levanta cna-site (Docker) y gestion-eventos (segundo plano)
./publicar.sh start       # muestra las URLs públicas
./publicar.sh status      # vuelve a mostrar las URLs actuales
./publicar.sh stop        # detiene el contenedor de túneles
./iniciar-apps.sh stop    # detiene cna-site y gestion-eventos
```

`./infra/scripts/tunnels.sh` se mantiene como alias de compatibilidad hacia
`../publicar/publicar.sh`. Ver `../publicar/README.md` para detalles,
personalización y consideraciones de seguridad.
