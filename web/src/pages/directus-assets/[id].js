/**
 * Proxy interno seguro de recursos públicos de Directus (/directus-assets/:id).
 * Permite servir imágenes optimizadas (WebP) y PDFs desde el mismo origen de Astro,
 * evitando exponer el puerto 8055 (panel admin) al compartir el sitio vía túnel HTTPS.
 */

const INTERNAL_URL = (
  process.env.DIRECTUS_INTERNAL_URL ||
  import.meta.env.DIRECTUS_INTERNAL_URL ||
  'http://localhost:8055'
).replace(/\/$/, '');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_PARAMS = new Set([
  'width',
  'height',
  'format',
  'quality',
  'fit',
  'withoutEnlargement',
  'download',
]);

export async function GET({ params, url }) {
  const { id } = params;
  if (!id || !UUID_REGEX.test(id)) {
    return new Response('Identificador de archivo inválido', { status: 400 });
  }

  const safeQuery = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (ALLOWED_PARAMS.has(key)) {
      safeQuery.set(key, value);
    }
  }

  const qs = safeQuery.toString();
  const upstreamUrl = `${INTERNAL_URL}/assets/${id}${qs ? `?${qs}` : ''}`;

  try {
    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      return new Response('Recurso no encontrado', { status: upstream.status });
    }

    const headers = new Headers();
    const contentType = upstream.headers.get('content-type');
    const contentLength = upstream.headers.get('content-length');
    const etag = upstream.headers.get('etag');
    const lastModified = upstream.headers.get('last-modified');
    const contentDisposition = upstream.headers.get('content-disposition');

    if (contentType) headers.set('Content-Type', contentType);
    if (contentLength) headers.set('Content-Length', contentLength);
    if (etag) headers.set('ETag', etag);
    if (lastModified) headers.set('Last-Modified', lastModified);
    if (contentDisposition) headers.set('Content-Disposition', contentDisposition);
    headers.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return new Response('Error al obtener el recurso desde Directus', { status: 502 });
  }
}
