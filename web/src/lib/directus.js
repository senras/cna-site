/**
 * Cliente liviano en Vanilla JS (fetch nativo) para consultar Directus SSR.
 * Si Directus no está activo (desarrollo local rápido), retorna automáticamente
 * los datos relevados de fallback-data.js sin bloquear el renderizado.
 */

import {
  FALLBACK_CONTACTS,
  FALLBACK_COURSES,
  FALLBACK_HOME,
  FALLBACK_NEWS,
  FALLBACK_NEWS_CATEGORIES,
  FALLBACK_SETTINGS,
} from './fallback-data.js';

const INTERNAL_URL = (
  process.env.DIRECTUS_INTERNAL_URL ||
  import.meta.env.DIRECTUS_INTERNAL_URL ||
  'http://localhost:8055'
).replace(/\/$/, '');

export function directusAssetUrl(fileId, params = 'format=webp&quality=82') {
  if (!fileId) return null;
  if (typeof fileId === 'string' && fileId.startsWith('/')) return fileId;
  return `/directus-assets/${encodeURIComponent(fileId)}${params ? `?${params}` : ''}`;
}

async function fetchDirectus(endpoint, timeoutMs = 1400) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${INTERNAL_URL}${endpoint}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getSiteSettings() {
  const data = await fetchDirectus('/items/site_settings');
  if (!data || !data.site_name) return FALLBACK_SETTINGS;
  return {
    ...FALLBACK_SETTINGS,
    ...data,
    logo_url: data.logo_id ? directusAssetUrl(data.logo_id, 'format=webp') : FALLBACK_SETTINGS.logo_url,
    isotipo_url: data.favicon_id
      ? directusAssetUrl(data.favicon_id, 'format=png')
      : FALLBACK_SETTINGS.isotipo_url,
  };
}

export async function getHomeData() {
  const data = await fetchDirectus('/items/home_config');
  if (!data || !data.hero_title) return FALLBACK_HOME;
  return {
    ...FALLBACK_HOME,
    ...data,
    hero_image_url: data.hero_image_id
      ? directusAssetUrl(data.hero_image_id, 'width=1400&format=webp&quality=82')
      : FALLBACK_HOME.hero_image_url,
    featured_videos: Array.isArray(data.featured_videos) && data.featured_videos.length
      ? data.featured_videos
      : FALLBACK_HOME.featured_videos,
    partners: Array.isArray(data.partners) && data.partners.length
      ? data.partners
      : FALLBACK_HOME.partners,
  };
}

export async function getNewsCategories() {
  const data = await fetchDirectus('/items/news_categories?sort=sort');
  if (!Array.isArray(data) || !data.length) return FALLBACK_NEWS_CATEGORIES;
  return data;
}

export async function getNewsList({ category = null, limit = 20 } = {}) {
  const categories = await getNewsCategories();
  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  let query = `/items/news?filter[status][_eq]=published&sort=-published_at&limit=${Number(limit)}`;
  if (category) {
    query += `&filter[category_slug][_eq]=${encodeURIComponent(category)}`;
  }

  const data = await fetchDirectus(query);
  if (!Array.isArray(data) || !data.length) {
    const list = category
      ? FALLBACK_NEWS.filter((item) => item.category_slug === category)
      : FALLBACK_NEWS;
    return list.slice(0, limit);
  }

  return data.map((item) => ({
    ...item,
    category_name: catMap[item.category_slug] || item.category_slug || 'Novedades',
    cover_image_url: item.cover_image_id
      ? directusAssetUrl(item.cover_image_id, 'width=900&format=webp&quality=80')
      : '/media/images/archivo-wp/banners/banner-ppal-2.jpg',
  }));
}

export async function getCourses() {
  const data = await fetchDirectus('/items/courses?filter[status][_eq]=published&sort=sort');
  if (!Array.isArray(data) || !data.length) return FALLBACK_COURSES;
  const symbols = {
    'idioma-japones': '語',
    manga: '漫',
    'sumi-e': '墨',
    shodo: '書',
    origami: '折',
    'espanol-para-extranjeros': '西',
  };
  return data.map((c) => ({ ...c, symbol: symbols[c.slug] || '文' }));
}

export async function getContactDirectory() {
  const data = await fetchDirectus('/items/contact_directory?sort=sort');
  if (!Array.isArray(data) || !data.length) return FALLBACK_CONTACTS;
  return data;
}
