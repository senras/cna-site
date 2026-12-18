#!/usr/bin/env node
/**
 * Script idempotente de inicialización y actualización de Directus v11
 * para el Centro Nikkei Argentino (CNA).
 *
 * Configura:
 *  - Idioma español por defecto (es-419) y branding institucional del panel.
 *  - Nombres en español claro (singular/plural), orden e íconos de todas las
 *    secciones del menú "Contenido".
 *  - Etiquetas en español, ayudas contextuales, desplegables amigables y
 *    listas visuales repetibles (sin JSON crudo) en todos los formularios.
 *  - Permisos públicos de lectura y rol + política "Editor CNA" lista para usar.
 *  - Carga inicial de imágenes, PDF y contenidos relevados.
 *
 * Uso:
 *   node infra/scripts/seed-directus.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(path.join(ROOT_DIR, '.env'));

const DIRECTUS_URL = (
  process.env.DIRECTUS_URL ||
  process.env.PUBLIC_DIRECTUS_URL ||
  'http://localhost:8055'
).replace(/\/$/, '');
const ADMIN_EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || 'admin@centronikkei.org.ar';
const ADMIN_PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD || 'admin1234';

let accessToken = '';

/** Genera entradas de traducción de colección para es-419, es-ES y fallback en-US */
function colLabel(pluralLabel, singularLabel = pluralLabel) {
  return ['es-419', 'es-ES', 'en-US'].map((language) => ({
    language,
    translation: pluralLabel,
    singular: singularLabel,
    plural: pluralLabel,
  }));
}

/** Genera entradas de traducción de campo para es-419, es-ES y fallback en-US */
function fieldLabel(label) {
  return ['es-419', 'es-ES', 'en-US'].map((language) => ({
    language,
    translation: label,
  }));
}

async function api(endpoint, { method = 'GET', body, isForm = false, ignoreErrors = false } = {}) {
  const headers = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${DIRECTUS_URL}${endpoint}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }

  if (!res.ok && !ignoreErrors) {
    throw new Error(`${method} ${endpoint} -> HTTP ${res.status}: ${text.slice(0, 400)}`);
  }
  return { ok: res.ok, status: res.status, data: json?.data ?? json };
}

async function authenticate() {
  console.log(`Conectando a Directus en ${DIRECTUS_URL} como ${ADMIN_EMAIL}...`);
  const { data } = await api('/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  accessToken = data.access_token;
  console.log('Autenticación exitosa.');
}

/**
 * Crea la colección si no existe, o actualiza sus metadatos (nombre en español,
 * orden, ícono, descripción y plantilla) y los metadatos de cada campo si ya existe.
 */
async function ensureCollectionAndFields(collection, meta, fields, schema = {}) {
  const existing = await api(`/collections/${collection}`, { ignoreErrors: true });
  if (!existing.ok) {
    console.log(`+ Creando sección: ${collection}`);
    await api('/collections', {
      method: 'POST',
      body: {
        collection,
        meta: { icon: 'box', ...meta },
        schema,
        fields,
      },
    });
    return;
  }

  console.log(`~ Actualizando etiquetas en español de sección: ${collection}`);
  await api(`/collections/${collection}`, {
    method: 'PATCH',
    body: { meta },
  });

  for (let idx = 0; idx < fields.length; idx++) {
    const f = fields[idx];
    const fieldMeta = { sort: idx + 1, ...f.meta };
    const checkField = await api(`/fields/${collection}/${f.field}`, { ignoreErrors: true });
    if (!checkField.ok) {
      await api(`/fields/${collection}`, {
        method: 'POST',
        body: { ...f, meta: fieldMeta },
      });
    } else {
      await api(`/fields/${collection}/${f.field}`, {
        method: 'PATCH',
        body: { meta: fieldMeta },
      });
    }
  }
}

async function uploadAssetIfMissing(relPath, title) {
  const absPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`  ! Archivo no encontrado, omitiendo: ${relPath}`);
    return null;
  }
  const filename = path.basename(absPath);
  const check = await api(
    `/files?filter[filename_download][_eq]=${encodeURIComponent(filename)}&limit=1`,
    { ignoreErrors: true }
  );
  if (check.ok && Array.isArray(check.data) && check.data.length > 0) {
    return check.data[0].id;
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeMap = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
  };
  const buffer = fs.readFileSync(absPath);
  const form = new FormData();
  form.append('title', title || filename);
  form.append('file', new Blob([buffer], { type: mimeMap[ext] || 'application/octet-stream' }), filename);

  const uploaded = await api('/files', { method: 'POST', body: form, isForm: true });
  console.log(`  ^ Subido archivo: ${filename} (${uploaded.data.id})`);
  return uploaded.data.id;
}

async function upsertByFilter(collection, filterField, filterValue, payload, updateIfExists = false) {
  const check = await api(
    `/items/${collection}?filter[${filterField}][_eq]=${encodeURIComponent(filterValue)}&limit=1`
  );
  if (Array.isArray(check.data) && check.data.length > 0) {
    const existing = check.data[0];
    if (updateIfExists && existing.id !== undefined) {
      const updated = await api(`/items/${collection}/${existing.id}`, {
        method: 'PATCH',
        body: payload,
      });
      return updated.data;
    }
    return existing;
  }
  const created = await api(`/items/${collection}`, { method: 'POST', body: payload });
  return created.data;
}

async function createAndLocalizeCollections() {
  // 1. NOTICIAS Y NOVEDADES (Orden 1 — la más usada por editores del CNA)
  await ensureCollectionAndFields(
    'news',
    {
      sort: 1,
      icon: 'newspaper',
      translations: colLabel('Noticias y Novedades', 'Noticia'),
      display_template: '{{title}}',
      archive_field: 'status',
      archive_value: 'archived',
      unarchive_value: 'draft',
      note: 'Publicá noticias, actividades culturales, convocatorias y avisos destacados.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'status',
        type: 'string',
        schema: { default_value: 'published' },
        meta: {
          width: 'half',
          translations: fieldLabel('Estado de publicación'),
          note: 'Solo las noticias en estado "Publicado" se ven en la web pública.',
          interface: 'select-dropdown',
          display: 'labels',
          options: {
            choices: [
              { text: 'Publicado (visible en la web)', value: 'published' },
              { text: 'Borrador (oculto)', value: 'draft' },
              { text: 'Archivado', value: 'archived' },
            ],
          },
        },
      },
      {
        field: 'published_at',
        type: 'timestamp',
        meta: {
          width: 'half',
          translations: fieldLabel('Fecha de publicación'),
          note: 'Fecha que se mostrará en la tarjeta de la noticia.',
          interface: 'datetime',
        },
      },
      {
        field: 'title',
        type: 'string',
        meta: {
          width: 'full',
          required: true,
          translations: fieldLabel('Título de la noticia'),
          interface: 'input',
          options: { placeholder: 'Ej: Apertura de inscripciones a cursos de Idioma Japonés' },
        },
      },
      {
        field: 'category_slug',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Categoría / Área'),
          interface: 'select-dropdown',
          options: {
            allowOther: true,
            choices: [
              { text: 'Institucional', value: 'institucional' },
              { text: 'Cursos y Cultura', value: 'cursos' },
              { text: 'Joven Destacado Nikkei (JDN)', value: 'jdn' },
              { text: 'CONFRA · Deporte', value: 'confra' },
              { text: 'DALE! · Intercambio', value: 'dale' },
            ],
          },
        },
      },
      {
        field: 'slug',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Dirección web corta (URL / slug)'),
          note: 'Usar minúsculas y guiones, sin espacios ni tildes. Ej: apertura-cursos-2027',
          interface: 'input',
          options: { slug: true, trim: true },
        },
      },
      {
        field: 'is_pinned',
        type: 'boolean',
        schema: { default_value: false },
        meta: {
          width: 'full',
          translations: fieldLabel('Fijar en el recuadro "Destacados" de la Portada'),
          note: 'Activá esta opción para avisos importantes o convocatorias con fecha límite.',
          interface: 'boolean',
        },
      },
      {
        field: 'cover_image_id',
        type: 'uuid',
        meta: {
          width: 'full',
          translations: fieldLabel('Imagen de portada'),
          note: 'Recomendado formato horizontal (16:9). Se optimiza automáticamente.',
          interface: 'file-image',
        },
      },
      {
        field: 'excerpt',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('Resumen breve (bajada)'),
          note: '1 o 2 oraciones que aparecen debajo del título en el listado de noticias.',
          interface: 'input-multiline',
        },
      },
      {
        field: 'content',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('Cuerpo completo de la noticia'),
          interface: 'input-rich-text-html',
        },
      },
      {
        field: 'locale',
        type: 'string',
        schema: { default_value: 'es' },
        meta: {
          width: 'half',
          translations: fieldLabel('Idioma del artículo'),
          note: 'Dejar en Español (Inglés y Japonés preparados para próxima etapa).',
          interface: 'select-dropdown',
          options: {
            choices: [
              { text: 'Español', value: 'es' },
              { text: 'Inglés (próximamente)', value: 'en' },
              { text: 'Japonés (próximamente)', value: 'ja' },
            ],
          },
        },
      },
    ]
  );

  // 2. PORTADA (INICIO) (Orden 2 — Singleton)
  await ensureCollectionAndFields(
    'home_config',
    {
      sort: 2,
      icon: 'home',
      singleton: true,
      translations: colLabel('Portada (Inicio)', 'Portada (Inicio)'),
      note: 'Configurá el banner principal de bienvenida, videos de YouTube e instituciones amigas.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'hero_badge',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Etiqueta superior del banner'),
          note: 'Texto corto en rojo arriba del título. Ej: INSTITUCIONAL · DESDE 1985',
          interface: 'input',
        },
      },
      {
        field: 'hero_image_id',
        type: 'uuid',
        meta: {
          width: 'half',
          translations: fieldLabel('Foto de fondo del banner principal'),
          interface: 'file-image',
        },
      },
      {
        field: 'hero_title',
        type: 'string',
        meta: {
          width: 'full',
          translations: fieldLabel('Título principal de bienvenida'),
          interface: 'input',
        },
      },
      {
        field: 'hero_subtitle',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('Subtítulo / Bajada de bienvenida'),
          interface: 'input-multiline',
        },
      },
      {
        field: 'hero_cta_label',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Texto del botón principal'),
          note: 'Ej: Ver novedades y actividades',
          interface: 'input',
        },
      },
      {
        field: 'hero_cta_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace del botón principal'),
          note: 'Ej: /noticias o /joven-destacado-nikkei',
          interface: 'input',
        },
      },
      {
        field: 'featured_videos',
        type: 'json',
        meta: {
          width: 'full',
          translations: fieldLabel('Videos institucionales en Portada (YouTube)'),
          note: 'Agregá los videos institucionales indicando su título y el código ID de YouTube.',
          interface: 'list',
          options: {
            addLabel: 'Agregar video de YouTube',
            template: '{{title}} ({{youtube_id}})',
            fields: [
              {
                field: 'title',
                name: 'Título del video',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'youtube_id',
                name: 'ID de YouTube (ej: liHRai5MCe8)',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'poster_url',
                name: 'Miniatura opcional (ruta /media/... o URL)',
                type: 'string',
                meta: { interface: 'input', width: 'full' },
              },
            ],
          },
        },
      },
      {
        field: 'partners',
        type: 'json',
        meta: {
          width: 'full',
          translations: fieldLabel('Membresías e instituciones amigas'),
          note: 'Logos que aparecen al pie de la Portada (FANA, UNICIN, APN).',
          interface: 'list',
          options: {
            addLabel: 'Agregar institución',
            template: '{{name}}',
            fields: [
              {
                field: 'name',
                name: 'Nombre de la institución',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'href',
                name: 'Enlace web',
                type: 'string',
                meta: { interface: 'input', width: 'half' },
              },
              {
                field: 'logo_url',
                name: 'Ruta del logo (ej: /media/images/home/logo-fana.jpg)',
                type: 'string',
                meta: { interface: 'input', width: 'full' },
              },
            ],
          },
        },
      },
    ]
  );

  // 3. CURSOS Y TALLERES (Orden 3)
  await ensureCollectionAndFields(
    'courses',
    {
      sort: 3,
      icon: 'school',
      translations: colLabel('Cursos y Talleres', 'Curso'),
      display_template: '{{title}}',
      sort_field: 'sort',
      note: 'Administrá la oferta de cursos de Idioma Japonés, artes y talleres culturales.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'status',
        type: 'string',
        schema: { default_value: 'published' },
        meta: {
          width: 'half',
          translations: fieldLabel('Visibilidad del curso'),
          interface: 'select-dropdown',
          options: {
            choices: [
              { text: 'Activo (visible en la web)', value: 'published' },
              { text: 'Oculto / Pausado temporalmente', value: 'paused' },
            ],
          },
        },
      },
      {
        field: 'sort',
        type: 'integer',
        schema: { default_value: 1 },
        meta: {
          width: 'half',
          translations: fieldLabel('Orden de aparición'),
          note: 'Número menor aparece primero (1, 2, 3...).',
          interface: 'input',
        },
      },
      {
        field: 'title',
        type: 'string',
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Nombre del curso'),
          interface: 'input',
        },
      },
      {
        field: 'slug',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Identificador corto (slug)'),
          note: 'Ej: idioma-japones, sumi-e, shodo',
          interface: 'input',
        },
      },
      {
        field: 'levels',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Niveles disponibles'),
          note: 'Ej: Niveles I, II, III y IV / Todos los niveles',
          interface: 'input',
        },
      },
      {
        field: 'modality',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Modalidad'),
          note: 'Ej: Cursos individuales y grupales / Presencial o virtual',
          interface: 'input',
        },
      },
      {
        field: 'schedule',
        type: 'string',
        meta: {
          width: 'full',
          translations: fieldLabel('Días y horarios'),
          note: 'Ej: Sábados 10 a 13 hs o "Consultar horarios vigentes en Administración"',
          interface: 'input',
        },
      },
      {
        field: 'summary',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('Descripción del curso'),
          interface: 'input-multiline',
        },
      },
      {
        field: 'icon_key',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Ícono temático'),
          interface: 'select-dropdown',
          options: {
            choices: [
              { text: 'Idioma Japonés (語)', value: 'kanji' },
              { text: 'Manga / Dibujo (漫)', value: 'brush' },
              { text: 'Sumi-e / Pintura (墨)', value: 'ink' },
              { text: 'Shodo / Caligrafía (書)', value: 'calligraphy' },
              { text: 'Origami / Plegado (折)', value: 'origami' },
              { text: 'Español / Idiomas (西)', value: 'globe' },
            ],
          },
        },
      },
      {
        field: 'locale',
        type: 'string',
        schema: { default_value: 'es' },
        meta: {
          width: 'half',
          hidden: true,
          translations: fieldLabel('Idioma'),
          interface: 'input',
        },
      },
    ]
  );

  // 4. PREMIO JOVEN DESTACADO NIKKEI — JDN (Orden 4)
  await ensureCollectionAndFields(
    'jdn_editions',
    {
      sort: 4,
      icon: 'emoji_events',
      translations: colLabel('Premio Joven Destacado (JDN)', 'Edición JDN'),
      display_template: '{{year}} — {{title}}',
      note: 'Administrá cada edición anual del premio JDN, sus bases PDF, inscripción y lista de premiados.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'year',
        type: 'integer',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Año de la edición'),
          note: 'Ej: 2024, 2025, 2026',
          interface: 'input',
        },
      },
      {
        field: 'edition_roman',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Número de edición (romanos)'),
          note: 'Ej: XXXIX, XL',
          interface: 'input',
        },
      },
      {
        field: 'is_current',
        type: 'boolean',
        schema: { default_value: false },
        meta: {
          width: 'full',
          translations: fieldLabel('¿Es la edición vigente / principal?'),
          note: 'Activá esta opción en la edición actual para destacarla arriba en la página de JDN.',
          interface: 'boolean',
        },
      },
      {
        field: 'title',
        type: 'string',
        meta: {
          width: 'full',
          translations: fieldLabel('Título de la edición'),
          interface: 'input',
        },
      },
      {
        field: 'description',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('Descripción / Presentación'),
          interface: 'input-multiline',
        },
      },
      {
        field: 'registration_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace al formulario de postulación'),
          note: 'URL de Google Forms u otro formulario online.',
          interface: 'input',
        },
      },
      {
        field: 'contact_email',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Correo de consultas JDN'),
          interface: 'input',
        },
      },
      {
        field: 'banner_image_id',
        type: 'uuid',
        meta: {
          width: 'half',
          translations: fieldLabel('Banner / Membrete de la edición'),
          interface: 'file-image',
        },
      },
      {
        field: 'bases_pdf_id',
        type: 'uuid',
        meta: {
          width: 'half',
          translations: fieldLabel('Archivo PDF de Bases y Condiciones'),
          interface: 'file',
        },
      },
      {
        field: 'laureates',
        type: 'json',
        meta: {
          width: 'full',
          translations: fieldLabel('Listado de Premiados y Menciones'),
          note: 'Agregá uno por uno a los jóvenes o instituciones distinguidas en esta edición.',
          interface: 'list',
          options: {
            addLabel: 'Agregar premiado o mención',
            template: '{{area}}: {{name}}',
            fields: [
              {
                field: 'area',
                name: 'Área o Categoría',
                type: 'string',
                meta: {
                  interface: 'select-dropdown',
                  width: 'half',
                  options: {
                    allowOther: true,
                    choices: [
                      { text: 'Arte y Cultura', value: 'Área Arte y Cultura' },
                      { text: 'Deportes', value: 'Área Deportes' },
                      { text: 'Profesionales', value: 'Área Profesionales' },
                      { text: 'Emprendedores', value: 'Área Emprendedores' },
                      { text: 'Ciencia y Tecnología', value: 'Área Ciencia y Tecnología' },
                      { text: 'Comunicación', value: 'Área Comunicación' },
                      { text: 'Institución', value: 'Institución' },
                      { text: 'Mención Especial', value: 'Mención Especial' },
                    ],
                  },
                },
              },
              {
                field: 'name',
                name: 'Nombre completo o Institución',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
            ],
          },
        },
      },
    ]
  );

  // 5. GALERÍA DE FOTOS (Orden 5)
  await ensureCollectionAndFields(
    'gallery_albums',
    {
      sort: 5,
      icon: 'photo_library',
      translations: colLabel('Galería de Fotos', 'Álbum de Fotos'),
      display_template: '{{year}} — {{title}}',
      sort_field: 'sort',
      note: 'Creá álbumes fotográficos por evento y año.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'title',
        type: 'string',
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Título del álbum / evento'),
          note: 'Ej: Concurso de Oratoria 2026',
          interface: 'input',
        },
      },
      {
        field: 'year',
        type: 'integer',
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Año del evento'),
          interface: 'input',
        },
      },
      {
        field: 'slug',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Identificador corto (slug)'),
          note: 'Ej: concurso-oratoria-2026',
          interface: 'input',
        },
      },
      {
        field: 'sort',
        type: 'integer',
        schema: { default_value: 1 },
        meta: {
          width: 'half',
          translations: fieldLabel('Orden de aparición'),
          interface: 'input',
        },
      },
      {
        field: 'photos',
        type: 'json',
        meta: {
          width: 'full',
          translations: fieldLabel('Fotografías del álbum'),
          note: 'Agregá las fotos del evento con un pie de foto opcional.',
          interface: 'list',
          options: {
            addLabel: 'Agregar fotografía',
            template: '{{caption}}',
            fields: [
              {
                field: 'caption',
                name: 'Descripción o pie de foto',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'src',
                name: 'Ruta de imagen o ID en Biblioteca',
                type: 'string',
                meta: { interface: 'input', width: 'half' },
              },
            ],
          },
        },
      },
    ]
  );

  // 6. COMISIÓN DIRECTIVA (Orden 6)
  await ensureCollectionAndFields(
    'board_terms',
    {
      sort: 6,
      icon: 'groups',
      translations: colLabel('Comisión Directiva', 'Período de Autoridades'),
      display_template: 'Período {{period_label}}',
      note: 'Nómina de autoridades y Comisión Revisora de Cuentas.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'period_label',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Período de mandato'),
          note: 'Ej: 2025 – 2027',
          interface: 'input',
        },
      },
      {
        field: 'is_current',
        type: 'boolean',
        schema: { default_value: true },
        meta: {
          width: 'half',
          translations: fieldLabel('¿Es la Comisión Directiva actual?'),
          interface: 'boolean',
        },
      },
      {
        field: 'needs_update_notice',
        type: 'boolean',
        schema: { default_value: true },
        meta: {
          width: 'full',
          translations: fieldLabel('Mostrar aviso de "Nómina pendiente de actualización"'),
          note: 'Desactivá esta casilla apenas cargues las autoridades del mandato vigente.',
          interface: 'boolean',
        },
      },
      {
        field: 'group_photo_id',
        type: 'uuid',
        meta: {
          width: 'full',
          translations: fieldLabel('Fotografía grupal institucional'),
          interface: 'file-image',
        },
      },
      {
        field: 'members',
        type: 'json',
        meta: {
          width: 'full',
          translations: fieldLabel('Integrantes y cargos'),
          note: 'Agregá o editá cada cargo y nombre de la Comisión Directiva y Revisora de Cuentas.',
          interface: 'list',
          options: {
            addLabel: 'Agregar integrante',
            template: '{{role}} — {{full_name}}',
            fields: [
              {
                field: 'role',
                name: 'Cargo (ej: Presidenta, Tesorero, Vocal Titular)',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'full_name',
                name: 'Nombre y apellido',
                type: 'string',
                meta: { interface: 'input', width: 'half', required: true },
              },
              {
                field: 'group',
                name: 'Órgano',
                type: 'string',
                meta: {
                  interface: 'select-dropdown',
                  width: 'full',
                  options: {
                    choices: [
                      { text: 'Comisión Directiva', value: 'directiva' },
                      { text: 'Comisión Revisora de Cuentas', value: 'revisora' },
                    ],
                  },
                },
              },
            ],
          },
        },
      },
    ]
  );

  // 7. CORREOS DE CONTACTO (Orden 7)
  await ensureCollectionAndFields(
    'contact_directory',
    {
      sort: 7,
      icon: 'alternate_email',
      translations: colLabel('Correos de Contacto', 'Correo de Área'),
      display_template: '{{area_name}} ({{email}})',
      sort_field: 'sort',
      note: 'Direcciones de correo electrónico directo por área que se muestran en Contacto.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'area_name',
        type: 'string',
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Nombre del área o programa'),
          interface: 'input',
        },
      },
      {
        field: 'email',
        type: 'string',
        meta: {
          width: 'half',
          required: true,
          translations: fieldLabel('Dirección de correo electrónico'),
          interface: 'input',
        },
      },
      {
        field: 'description',
        type: 'string',
        meta: {
          width: 'full',
          translations: fieldLabel('Breve descripción de qué consultas recibe'),
          interface: 'input',
        },
      },
      {
        field: 'area_key',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          translations: fieldLabel('Clave interna'),
          note: 'Ej: administracion, jdn, dale',
          interface: 'input',
        },
      },
      {
        field: 'sort',
        type: 'integer',
        schema: { default_value: 1 },
        meta: {
          width: 'half',
          translations: fieldLabel('Orden de aparición'),
          interface: 'input',
        },
      },
    ]
  );

  // 8. DATOS DE SEDE, HORARIOS Y REDES (Orden 8 — Singleton)
  await ensureCollectionAndFields(
    'site_settings',
    {
      sort: 8,
      icon: 'tune',
      singleton: true,
      translations: colLabel('Datos de Sede, Horarios y Redes', 'Datos de Sede, Horarios y Redes'),
      note: 'Información institucional global que aparece en el encabezado, pie de página y Contacto.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'site_name',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Nombre de la institución'),
          interface: 'input',
        },
      },
      {
        field: 'japanese_subtitle',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Nombre en japonés (subtítulo del logo)'),
          interface: 'input',
        },
      },
      {
        field: 'address',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Dirección de la sede'),
          interface: 'input',
        },
      },
      {
        field: 'office_hours',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Días y horarios de atención'),
          interface: 'input',
        },
      },
      {
        field: 'phone',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Teléfono fijo / Fax'),
          interface: 'input',
        },
      },
      {
        field: 'primary_email',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Correo electrónico principal'),
          interface: 'input',
        },
      },
      {
        field: 'whatsapp_number',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Número visible de WhatsApp'),
          interface: 'input',
        },
      },
      {
        field: 'whatsapp_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace directo de WhatsApp'),
          note: 'Ej: https://api.whatsapp.com/send?phone=+5491122873437',
          interface: 'input',
        },
      },
      {
        field: 'facebook_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace a Facebook'),
          interface: 'input',
        },
      },
      {
        field: 'instagram_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace a Instagram'),
          interface: 'input',
        },
      },
      {
        field: 'twitter_url',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Enlace a X / Twitter'),
          interface: 'input',
        },
      },
      {
        field: 'maps_embed_url',
        type: 'text',
        meta: {
          width: 'full',
          translations: fieldLabel('URL del mapa embebido (Google Maps)'),
          interface: 'input-multiline',
        },
      },
      {
        field: 'logo_id',
        type: 'uuid',
        meta: {
          width: 'half',
          translations: fieldLabel('Logo horizontal principal'),
          interface: 'file-image',
        },
      },
      {
        field: 'favicon_id',
        type: 'uuid',
        meta: {
          width: 'half',
          translations: fieldLabel('Isotipo cuadrado / Favicon'),
          interface: 'file-image',
        },
      },
    ]
  );

  // 9. CATEGORÍAS DE NOTICIAS (Orden 9)
  await ensureCollectionAndFields(
    'news_categories',
    {
      sort: 9,
      icon: 'label',
      translations: colLabel('Categorías de Noticias', 'Categoría de Noticia'),
      display_template: '{{name}}',
      sort_field: 'sort',
      note: 'Etiquetas disponibles para filtrar las noticias en la web.',
    },
    [
      { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true } },
      {
        field: 'name',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Nombre visible de la categoría'),
          interface: 'input',
        },
      },
      {
        field: 'slug',
        type: 'string',
        schema: { is_unique: true },
        meta: {
          width: 'half',
          translations: fieldLabel('Código corto (slug)'),
          interface: 'input',
        },
      },
      {
        field: 'sort',
        type: 'integer',
        schema: { default_value: 1 },
        meta: {
          width: 'half',
          translations: fieldLabel('Orden'),
          interface: 'input',
        },
      },
    ]
  );

  // 10. IDIOMAS DEL SITIO (Orden 10)
  await ensureCollectionAndFields(
    'languages',
    {
      sort: 10,
      icon: 'translate',
      translations: colLabel('Idiomas del Sitio', 'Idioma'),
      display_template: '{{name}} ({{code}})',
      note: 'Configuración de idiomas de la web pública (Español activo; Inglés y Japonés para etapa futura).',
    },
    [
      {
        field: 'code',
        type: 'string',
        schema: { is_primary_key: true, max_length: 10 },
        meta: {
          width: 'half',
          translations: fieldLabel('Código de idioma (ej: es, en, ja)'),
          interface: 'input',
          readonly: false,
        },
      },
      {
        field: 'name',
        type: 'string',
        meta: {
          width: 'half',
          translations: fieldLabel('Nombre del idioma'),
          interface: 'input',
        },
      },
      {
        field: 'enabled',
        type: 'boolean',
        schema: { default_value: false },
        meta: {
          width: 'full',
          translations: fieldLabel('¿Habilitado en el sitio público?'),
          interface: 'boolean',
        },
      },
    ]
  );
}

async function configureBrandingAndSpanishUI(favId) {
  console.log('Configurando temas Claro y Oscuro institucionales CNA (intercambiables libremente)...');

  // CSS personalizado agnóstico del modo: NO pisa variables --theme--* en :root,
  // permitiendo que Directus alterne libremente entre el Tema Claro CNA y el Tema Oscuro CNA.
  const cnaAccentCss = `
/* === Detalles Institucionales CNA (compatibles con Tema Claro y Tema Oscuro) === */

/* Línea de firma institucional (celeste/azul CNA + detalle rojo Nikkei) en el encabezado */
#main-content > header.header-bar {
  position: relative;
}
#main-content > header.header-bar::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, #3995e5 0%, #1b6ca8 86%, #c81e25 86%, #c81e25 100%);
  pointer-events: none;
}

/* Indicador rojo Nikkei en el módulo activo de la barra izquierda */
#module-bar .module-nav-button.active,
.module-bar .v-button.active {
  box-shadow: inset 3px 0 0 0 #c81e25 !important;
}

/* Botón principal de acción / guardado en rojo institucional */
header.header-bar .header-bar-actions .v-button.primary button,
.action-buttons .v-button.primary button {
  --v-button-background-color: #c81e25 !important;
  --v-button-background-color-hover: #a6161c !important;
  --v-button-color: #ffffff !important;
}
`.trim();

  // Tema Claro CNA (blanco, celestes suaves, azul institucional)
  const themeLightOverrides = {
    primary: '#1b6ca8',
    primaryAccent: '#0b386b',
    primaryBackground: '#eaf4fc',
    primarySubdued: '#cce5f8',
    background: '#ffffff',
    backgroundNormal: '#f4f8fc',
    backgroundAccent: '#e6f1fa',
    backgroundSubdued: '#f8fafd',
    foreground: '#141920',
    foregroundAccent: '#0b386b',
    foregroundSubdued: '#5b6777',
    borderColor: '#d8e5f2',
    borderColorAccent: '#3995e5',
    borderColorSubdued: '#e9f0f7',
    navigation: {
      background: '#f3f8fd',
      backgroundAccent: '#e3f0fc',
      borderColor: '#dce8f4',
      modules: {
        background: '#0b386b',
        button: {
          foreground: '#c7ddf2',
          foregroundHover: '#ffffff',
          foregroundActive: '#ffffff',
          backgroundActive: '#1b6ca8',
        },
      },
    },
    header: {
      background: '#ffffff',
    },
    sidebar: {
      background: '#f7fafd',
    },
  };

  // Tema Oscuro CNA (azul noche profundo, acentos celestes luminosos y texto claro)
  const themeDarkOverrides = {
    primary: '#3995e5',
    primaryAccent: '#6bb5f0',
    primaryBackground: '#132c47',
    primarySubdued: '#1c3f66',
    background: '#0b1624',
    backgroundNormal: '#122236',
    backgroundAccent: '#1a304b',
    backgroundSubdued: '#0e1b2c',
    foreground: '#e6eef8',
    foregroundAccent: '#ffffff',
    foregroundSubdued: '#93a8c2',
    borderColor: '#1e3450',
    borderColorAccent: '#3995e5',
    borderColorSubdued: '#16273d',
    navigation: {
      background: '#0e1c2e',
      backgroundAccent: '#162b44',
      borderColor: '#1c314b',
      modules: {
        background: '#07101c',
        button: {
          foreground: '#8ea8c7',
          foregroundHover: '#ffffff',
          foregroundActive: '#ffffff',
          backgroundActive: '#1b6ca8',
        },
      },
    },
    header: {
      background: '#0b1624',
    },
    sidebar: {
      background: '#0e1c2e',
    },
  };

  await api('/settings', {
    method: 'PATCH',
    body: {
      project_name: 'Centro Nikkei Argentino',
      project_descriptor: 'Panel de Contenidos Web',
      project_color: '#3995E5',
      default_language: 'es-419',
      default_appearance: 'light',
      default_theme_light: 'Directus Default',
      default_theme_dark: 'Directus Default',
      theme_light_overrides: themeLightOverrides,
      theme_dark_overrides: themeDarkOverrides,
      public_note: 'Administración de Contenidos · Centro Nikkei Argentino',
      custom_css: cnaAccentCss,
      ...(favId ? { project_logo: favId, public_favicon: favId } : {}),
    },
  });

  // Dejar appearance en null ("Usar configuración del proyecto") en los usuarios para que
  // al cambiar Claro / Oscuro en Ajustes -> Apariencia surta efecto de inmediato,
  // permitiendo también que cada usuario elija su tema preferido en su Perfil.
  await api('/users/me', {
    method: 'PATCH',
    body: { language: 'es-419', appearance: null, theme_light: null, theme_dark: null },
    ignoreErrors: true,
  });

  const usersRes = await api('/users?fields=id&limit=100', { ignoreErrors: true });
  if (usersRes.ok && Array.isArray(usersRes.data)) {
    for (const u of usersRes.data) {
      await api(`/users/${u.id}`, {
        method: 'PATCH',
        body: { appearance: null, theme_light: null, theme_dark: null },
        ignoreErrors: true,
      });
    }
  }
}

async function configurePermissions() {
  console.log('Configurando permisos públicos y permisos completos en español para "Editor CNA"...');
  const publicCollections = [
    'languages',
    'site_settings',
    'home_config',
    'news_categories',
    'news',
    'courses',
    'board_terms',
    'jdn_editions',
    'gallery_albums',
    'contact_directory',
    'directus_files',
  ];

  const editorCollections = [
    'news',
    'home_config',
    'courses',
    'jdn_editions',
    'gallery_albums',
    'board_terms',
    'contact_directory',
    'site_settings',
    'news_categories',
    'directus_files',
    'directus_folders',
  ];

  const policiesRes = await api('/policies', { ignoreErrors: true });
  if (!policiesRes.ok || !Array.isArray(policiesRes.data)) return;

  // 1. Política Pública (solo lectura)
  const publicPolicy = policiesRes.data.find(
    (p) => p.name === '$t:public_label' || (p.admin_access === false && p.app_access === false)
  );
  if (publicPolicy) {
    const existingPerms = await api(`/permissions?filter[policy][_eq]=${publicPolicy.id}&limit=200`, {
      ignoreErrors: true,
    });
    const existingSet = new Set((existingPerms.data || []).map((p) => `${p.collection}:${p.action}`));
    for (const col of publicCollections) {
      if (!existingSet.has(`${col}:read`)) {
        await api('/permissions', {
          method: 'POST',
          body: {
            policy: publicPolicy.id,
            collection: col,
            action: 'read',
            fields: ['*'],
            permissions: col === 'news' ? { status: { _eq: 'published' } } : {},
          },
          ignoreErrors: true,
        });
      }
    }
  }

  // 2. Rol y Política "Editor CNA" (acceso al panel sin menús técnicos peligrosos)
  let editorRoleId = null;
  const rolesRes = await api('/roles?filter[name][_eq]=Editor%20CNA', { ignoreErrors: true });
  if (rolesRes.ok && Array.isArray(rolesRes.data) && rolesRes.data.length > 0) {
    editorRoleId = rolesRes.data[0].id;
  } else {
    const createdRole = await api('/roles', {
      method: 'POST',
      body: {
        name: 'Editor CNA',
        icon: 'edit_note',
        description: 'Rol para miembros del CNA que cargan noticias, cursos, fotos, autoridades y JDN.',
      },
      ignoreErrors: true,
    });
    if (createdRole.ok) {
      editorRoleId = createdRole.data.id;
      console.log('+ Rol creado: Editor CNA');
    }
  }

  let editorPolicy = policiesRes.data.find((p) => p.name === 'Política Editor CNA');
  if (!editorPolicy) {
    const createdPolicy = await api('/policies', {
      method: 'POST',
      body: {
        name: 'Política Editor CNA',
        icon: 'verified_user',
        description: 'Permite crear, editar y publicar contenidos y archivos del CNA sin tocar configuración técnica.',
        admin_access: false,
        app_access: true,
      },
      ignoreErrors: true,
    });
    if (createdPolicy.ok) editorPolicy = createdPolicy.data;
  }

  if (editorPolicy && editorRoleId) {
    // Vincular Política al Rol Editor CNA en directus_access
    const accessCheck = await api(
      `/access?filter[role][_eq]=${editorRoleId}&filter[policy][_eq]=${editorPolicy.id}`,
      { ignoreErrors: true }
    );
    if (accessCheck.ok && Array.isArray(accessCheck.data) && accessCheck.data.length === 0) {
      await api('/access', {
        method: 'POST',
        body: { role: editorRoleId, policy: editorPolicy.id },
        ignoreErrors: true,
      });
    }

    const existingEditorPerms = await api(
      `/permissions?filter[policy][_eq]=${editorPolicy.id}&limit=300`,
      { ignoreErrors: true }
    );
    const permSet = new Set((existingEditorPerms.data || []).map((p) => `${p.collection}:${p.action}`));

    for (const col of editorCollections) {
      for (const action of ['create', 'read', 'update', 'delete']) {
        if (!permSet.has(`${col}:${action}`)) {
          await api('/permissions', {
            method: 'POST',
            body: {
              policy: editorPolicy.id,
              collection: col,
              action,
              fields: ['*'],
              permissions: {},
              validation: {},
            },
            ignoreErrors: true,
          });
        }
      }
    }
  }
}

async function seedContent() {
  console.log('Subiendo recursos iniciales y completando datos en español...');

  const logoId = await uploadAssetIfMissing('src/assets/images/branding/logo-cna-web.png', 'Logo CNA Web');
  const favId = await uploadAssetIfMissing('src/assets/images/branding/cna-fav.png', 'Isotipo CNA');
  const heroId = await uploadAssetIfMissing('src/assets/images/archivo-wp/banners/banner-ppal-1.jpg', 'Hero Institucional CNA');
  const jdnMembreteId = await uploadAssetIfMissing('src/assets/images/jdn/jdn-2024-membrete.png', 'Membrete JDN 2024');
  const confraPhotoId = await uploadAssetIfMissing('src/assets/images/confra/confra-delegacion-01.jpeg', 'Delegación Argentina CONFRA');
  const cdPhotoId = await uploadAssetIfMissing('src/assets/images/blog/comision-directiva-2019-2021.jpg', 'Comisión Directiva CNA');
  const basesPdfId = await uploadAssetIfMissing('src/assets/docs/bases-jdn-2024.pdf', 'Bases JDN 2024 PDF');

  await configureBrandingAndSpanishUI(favId);

  // Idiomas
  for (const lang of [
    { code: 'es', name: 'Español', enabled: true },
    { code: 'en', name: 'Inglés (próximamente)', enabled: false },
    { code: 'ja', name: 'Japonés / 日本語 (próximamente)', enabled: false },
  ]) {
    await upsertByFilter('languages', 'code', lang.code, lang);
  }

  // Datos de Sede, Horarios y Redes (Singleton)
  await api('/items/site_settings', {
    method: 'PATCH',
    body: {
      site_name: 'Centro Nikkei Argentino',
      japanese_subtitle: 'アルゼンチン日系センター',
      phone: '+54 11 4862-7774',
      whatsapp_number: '+54 9 11 2287-3437',
      whatsapp_url: 'https://api.whatsapp.com/send?phone=+5491122873437',
      primary_email: 'info@centronikkei.org.ar',
      address: 'Bulnes 841 (C1176ABO), Almagro, Buenos Aires, Argentina',
      office_hours: 'Martes, Jueves y Sábados de 10:00 a 19:00 hs (con turno)',
      maps_embed_url:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13137.112431735628!2d-58.43587482014699!3d-34.59712840636225!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bcca620cc09209%3A0xa944604301cbdd85!2sBulnes+841%2C+C1176ABO+CABA!5e0!3m2!1ses-419!2sar!4v1550854630291',
      facebook_url: 'https://www.facebook.com/CentroNikkeiAR',
      instagram_url: 'https://www.instagram.com/centro_nikkei_argentino',
      twitter_url: 'https://twitter.com/centronikkeiar',
      logo_id: logoId,
      favicon_id: favId,
    },
  });

  // Portada (Singleton) con listas visuales cargadas
  await api('/items/home_config', {
    method: 'PATCH',
    body: {
      hero_badge: 'INSTITUCIONAL · DESDE 1985',
      hero_title: 'Integrando las raíces nikkei y la cultura japonesa con la sociedad argentina',
      hero_subtitle:
        'Espacio de encuentro, formación cultural, liderazgo juvenil y proyección panamericana abierto a toda la comunidad.',
      hero_cta_label: 'Ver novedades y actividades',
      hero_cta_url: '/noticias',
      hero_image_id: heroId,
      featured_videos: [
        {
          title: 'Premios Jóvenes Destacados Nikkei',
          youtube_id: 'liHRai5MCe8',
          poster_url: '/media/videos/thumbnails/joven-destacado-nikkei-2020.jpg',
        },
        {
          title: 'Día Internacional del Nikkei',
          youtube_id: 'ebEMsaNSUpc',
          poster_url: '/media/videos/thumbnails/dia-internacional-del-nikkei-2020.jpg',
        },
        {
          title: 'Actividades Institucionales CNA',
          youtube_id: 'EecvkHIyff4',
          poster_url: '/media/videos/thumbnails/actividades-2019.jpg',
        },
      ],
      partners: [
        {
          name: 'FANA — Federación de Asociaciones Nikkei en la Argentina',
          href: 'http://fana.org.ar/',
          logo_url: '/media/images/home/logo-fana.jpg',
        },
        {
          name: 'UNICIN — Unión Internacional de Clubes e Instituciones Nikkei',
          href: '/relaciones-internacionales',
          logo_url: '/media/images/home/logo-unicin.jpg',
        },
        {
          name: 'APN — Asociación Panamericana Nikkei',
          href: 'http://apnorg.atwebpages.com/index.html',
          logo_url: '/media/images/home/logo-apn.jpg',
        },
      ],
    },
  });

  // Categorías
  for (const cat of [
    { slug: 'institucional', name: 'Institucional', sort: 1 },
    { slug: 'cursos', name: 'Cursos y Cultura', sort: 2 },
    { slug: 'jdn', name: 'Joven Destacado Nikkei', sort: 3 },
    { slug: 'confra', name: 'CONFRA', sort: 4 },
    { slug: 'dale', name: 'DALE!', sort: 5 },
  ]) {
    await upsertByFilter('news_categories', 'slug', cat.slug, cat);
  }

  // Comisión Directiva con los 18 cargos cargados en la lista visual
  await upsertByFilter(
    'board_terms',
    'period_label',
    '2019 – 2021',
    {
      period_label: '2019 – 2021',
      is_current: true,
      needs_update_notice: true,
      group_photo_id: cdPhotoId,
      members: [
        { role: 'Presidenta', full_name: 'Jennifer Denise Oshiro', group: 'directiva' },
        { role: 'Vicepresidente', full_name: 'Leandro Matías Uba', group: 'directiva' },
        { role: 'Secretaria', full_name: 'Airin Hoshino', group: 'directiva' },
        { role: 'Pro-Secretaria', full_name: 'Ayumi Florencia Ikei', group: 'directiva' },
        { role: 'Tesorero', full_name: 'Horacio Yasuaki Nakabayaschi', group: 'directiva' },
        { role: 'Pro-Tesorera', full_name: 'Natalia Sabrina Kawahira', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Joaquín Heianna', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Sergio Ernesto Miyagi', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Guido Heianna', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Natalia Paola Higa', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Melisa Mariné Sano', group: 'directiva' },
        { role: 'Vocal Titular', full_name: 'Ana Francia Sato', group: 'directiva' },
        { role: 'Vocal Suplente', full_name: 'Bárbara Stefania García Miyazato', group: 'directiva' },
        { role: 'Vocal Suplente', full_name: 'Agustín Suárez', group: 'directiva' },
        { role: 'Vocal Suplente', full_name: 'Carolina Kaori Nakamura', group: 'directiva' },
        { role: 'Vocal Suplente', full_name: 'Mario Nakazato', group: 'directiva' },
        { role: 'Revisora Titular', full_name: 'Gabriela Yoshihara', group: 'revisora' },
        { role: 'Revisor Suplente', full_name: 'Alfredo Ishikawa', group: 'revisora' },
      ],
    },
    true
  );

  // Edición JDN con lista visual de premiados
  await upsertByFilter(
    'jdn_editions',
    'year',
    2024,
    {
      year: 2024,
      edition_roman: 'XXXIX',
      is_current: true,
      title: 'XXXIX Joven Destacado Nikkei',
      description:
        'Reconocimiento anual del Centro Nikkei Argentino en las áreas de Arte y Cultura, Deportes, Emprendedores y Profesionales.',
      registration_url: 'https://forms.gle/d12bmPpPbEw7Upyq6',
      contact_email: 'jdn@centronikkei.org.ar',
      banner_image_id: jdnMembreteId,
      bases_pdf_id: basesPdfId,
      laureates: [
        { area: 'Área Deportes', name: 'Julio José Ichiki (Destacado 2023)' },
        { area: 'Área Deportes', name: 'Leandro Yamamoto (Destacado 2023)' },
        { area: 'Área Deportes', name: 'Ignacio Fushimi (Destacado 2023)' },
        { area: 'Área Profesionales', name: 'Kyoshi Fortuna (Destacado 2023)' },
        { area: 'Área Emprendedores', name: 'Adrián Pablo Asato (Destacado 2023)' },
        { area: 'Área Emprendedores', name: 'Tayaki Brothers (Destacado 2023)' },
        { area: 'Mención Especial', name: 'Tomás Santillán (Destacado 2023)' },
      ],
    },
    true
  );

  // Álbumes iniciales en Galería de Fotos para que los editores vean ejemplos listos
  const albums = [
    {
      slug: 'concurso-oratoria-2019',
      title: 'Concurso de Oratoria 2019',
      year: 2019,
      sort: 1,
      photos: [
        { caption: 'Concurso de Oratoria 2019 — Foto 1', src: '/media/images/galeria/concurso-oratoria-2019/oratoria-2019-01.jpg' },
        { caption: 'Concurso de Oratoria 2019 — Foto 2', src: '/media/images/galeria/concurso-oratoria-2019/oratoria-2019-02.jpg' },
        { caption: 'Concurso de Oratoria 2019 — Foto 3', src: '/media/images/galeria/concurso-oratoria-2019/oratoria-2019-03.jpg' },
        { caption: 'Concurso de Oratoria 2019 — Foto 4', src: '/media/images/galeria/concurso-oratoria-2019/oratoria-2019-04.jpg' },
        { caption: 'Concurso de Oratoria 2019 — Foto 5', src: '/media/images/galeria/concurso-oratoria-2019/oratoria-2019-05.jpg' },
      ],
    },
    {
      slug: 'dia-internacional-nikkei-2019',
      title: 'Día Internacional del Nikkei 2019',
      year: 2019,
      sort: 2,
      photos: [
        { caption: 'Día Internacional del Nikkei 2019 — Foto 1', src: '/media/images/galeria/dia-internacional-nikkei-2019/dia-nikkei-2019-01.jpg' },
        { caption: 'Día Internacional del Nikkei 2019 — Foto 2', src: '/media/images/galeria/dia-internacional-nikkei-2019/dia-nikkei-2019-02.jpg' },
        { caption: 'Día Internacional del Nikkei 2019 — Foto 3', src: '/media/images/galeria/dia-internacional-nikkei-2019/dia-nikkei-2019-03.jpg' },
        { caption: 'Día Internacional del Nikkei 2019 — Foto 4', src: '/media/images/galeria/dia-internacional-nikkei-2019/dia-nikkei-2019-04.jpg' },
        { caption: 'Día Internacional del Nikkei 2019 — Foto 5', src: '/media/images/galeria/dia-internacional-nikkei-2019/dia-nikkei-2019-05.jpg' },
      ],
    },
  ];
  for (const album of albums) {
    await upsertByFilter('gallery_albums', 'slug', album.slug, album, true);
  }

  console.log('Panel de Directus localizado completamente al español.');
}

async function main() {
  await authenticate();
  await createAndLocalizeCollections();
  await configurePermissions();
  await seedContent();
}

main().catch((err) => {
  console.error('Error ejecutando seed-directus:', err.message);
  process.exit(1);
});
