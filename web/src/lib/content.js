/**
 * Capa de lectura estática de contenidos locales (Markdown + JSON)
 * gestionados con Git y Pages CMS (.pages.yml).
 */

import { getCollection } from 'astro:content';

import settingsData from '../content/singletons/settings.json';
import homeData from '../content/singletons/home.json';
import contactsData from '../content/singletons/contacts.json';
import categoriesData from '../content/singletons/news_categories.json';

const DEFAULT_NEWS_COVER = '/media/images/archivo-wp/banners/banner-ppal-2.jpg';

const COURSE_SYMBOLS = {
  'idioma-japones': '語',
  manga: '漫',
  'sumi-e': '墨',
  shodo: '書',
  origami: '折',
  'espanol-para-extranjeros': '西',
};

export async function getSiteSettings() {
  const phoneDigits = (settingsData.phone || '').replace(/[^\d+]/g, '');
  return {
    ...settingsData,
    phone_href: settingsData.phone_href || (phoneDigits ? `tel:${phoneDigits}` : ''),
  };
}

export async function getHomeData() {
  return {
    ...homeData,
    pillars: Array.isArray(homeData.pillars) ? homeData.pillars : [],
    featured_videos: Array.isArray(homeData.featured_videos) ? homeData.featured_videos : [],
    partners: Array.isArray(homeData.partners) ? homeData.partners : [],
  };
}

export async function getNewsCategories() {
  return Array.isArray(categoriesData.items) ? categoriesData.items : [];
}

export async function getNewsList({ category = null, limit = 50 } = {}) {
  const [entries, categories] = await Promise.all([getCollection('news'), getNewsCategories()]);
  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  const published = entries
    .filter((entry) => entry.data.status === 'published')
    .map((entry) => {
      const slug = (entry.data.slug || entry.id).replace(/\.md$/, '');
      const categorySlug = entry.data.category_slug || 'institucional';
      return {
        ...entry.data,
        slug,
        category_slug: categorySlug,
        category_name: catMap[categorySlug] || categorySlug || 'Novedades',
        cover_image_url: entry.data.cover_image_url || DEFAULT_NEWS_COVER,
        entry,
      };
    })
    .sort((a, b) => {
      const timeA = a.published_at ? new Date(a.published_at).getTime() : 0;
      const timeB = b.published_at ? new Date(b.published_at).getTime() : 0;
      return timeB - timeA;
    });

  const filtered = category
    ? published.filter((item) => item.category_slug === category)
    : published;

  return filtered.slice(0, limit);
}

export async function getCourses() {
  const entries = await getCollection('courses');
  return entries
    .filter((entry) => entry.data.status === 'published')
    .map((entry) => {
      const slug = (entry.data.slug || entry.id).replace(/\.json$/, '');
      return {
        ...entry.data,
        slug,
        symbol: entry.data.symbol || COURSE_SYMBOLS[slug] || '文',
      };
    })
    .sort((a, b) => (a.sort ?? 99) - (b.sort ?? 99));
}

export async function getContactDirectory() {
  return Array.isArray(contactsData.items) ? contactsData.items : [];
}

export async function getJdnEditions() {
  const entries = await getCollection('jdn');
  return entries
    .map((e) => e.data)
    .sort((a, b) => Number(b.year) - Number(a.year));
}

export async function getGalleryAlbums() {
  const entries = await getCollection('gallery');
  return entries
    .map((e) => ({
      ...e.data,
      slug: (e.data.slug || e.id).replace(/\.json$/, ''),
    }))
    .sort((a, b) => (a.sort ?? 99) - (b.sort ?? 99) || Number(b.year) - Number(a.year));
}

export async function getBoardTerms() {
  const entries = await getCollection('board');
  return entries
    .map((e) => e.data)
    .sort((a, b) => Number(b.is_current) - Number(a.is_current));
}
