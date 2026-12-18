/**
 * Resolución de idioma y diccionario base de UI.
 * Fase 1: 'es' activo por defecto; estructura lista para habilitar 'en' y 'ja' en Fase 3.
 */
export const SUPPORTED_LOCALES = [
  { code: 'es', label: 'ES', name: 'Español', enabled: true },
  { code: 'en', label: 'EN', name: 'English', enabled: false },
  { code: 'ja', label: '日本語', name: '日本語', enabled: false },
];

export const DEFAULT_LOCALE = 'es';

export function formatDateEs(isoDate) {
  if (!isoDate) return '';
  try {
    return new Intl.DateTimeFormat('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}
