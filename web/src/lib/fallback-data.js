/**
 * Datos iniciales relevados de centronikkei.org.ar con rutas a /media/* (copiadas de src/assets/).
 * Se utilizan como respaldo inmediato cuando Directus no está levantado en desarrollo local
 * y como fuente de verdad inicial para las secciones migradas.
 */

export const FALLBACK_SETTINGS = {
  site_name: 'Centro Nikkei Argentino',
  japanese_subtitle: 'アルゼンチン日系センター',
  phone: '+54 11 4862-7774',
  phone_href: 'tel:+541148627774',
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
  logo_url: '/media/images/branding/logo-cna-web.png',
  isotipo_url: '/media/images/branding/cna-fav.png',
};

export const FALLBACK_HOME = {
  hero_badge: 'INSTITUCIONAL · DESDE 1985',
  hero_title: 'Integrando las raíces nikkei y la cultura japonesa con la sociedad argentina',
  hero_subtitle:
    'Asociación civil sin fines de lucro abierta a toda la comunidad: formación cultural, liderazgo juvenil, deporte panamericano y difusión de novedades.',
  hero_cta_label: 'Ver novedades y actividades',
  hero_cta_url: '/noticias',
  hero_image_url: '/media/images/archivo-wp/banners/banner-ppal-1.jpg',
  pillars: [
    {
      kicker: 'Formación y Cultura',
      title: 'Cursos de Cultura Japonesa',
      description: 'Idioma Japonés, Manga, Sumi-e, Shodo, Origami y Español.',
      href: '/cursos',
    },
    {
      kicker: 'Reconocimiento Anual',
      title: 'Joven Destacado Nikkei (JDN)',
      description: 'XXXIX edición · Galardón al aporte en la sociedad argentina.',
      href: '/joven-destacado-nikkei',
    },
    {
      kicker: 'Liderazgo Juvenil',
      title: 'Intercambio DALE!',
      description: 'Espacio vivencial internacional para jóvenes de 18 a 35 años.',
      href: '/dale',
    },
    {
      kicker: 'Deporte Panamericano',
      title: 'CONFRA Argentina',
      description: 'Confraternidad Deportiva Internacional Nikkei y delegación nacional.',
      href: '/confra',
    },
  ],
  featured_videos: [
    {
      youtube_id: 'liHRai5MCe8',
      title: 'Premios Jóvenes Destacados Nikkei',
      poster_url: '/media/videos/thumbnails/joven-destacado-nikkei-2020.jpg',
    },
    {
      youtube_id: 'ebEMsaNSUpc',
      title: 'Día Internacional del Nikkei',
      poster_url: '/media/videos/thumbnails/dia-internacional-del-nikkei-2020.jpg',
    },
    {
      youtube_id: 'EecvkHIyff4',
      title: 'Actividades Institucionales CNA',
      poster_url: '/media/videos/thumbnails/actividades-2019.jpg',
    },
  ],
  partners: [
    {
      name: 'FANA — Federación de Asociaciones Nikkei en la Argentina',
      logo_url: '/media/images/home/logo-fana.jpg',
      href: 'http://fana.org.ar/',
    },
    {
      name: 'UNICIN — Unión Internacional de Clubes e Instituciones Nikkei',
      logo_url: '/media/images/home/logo-unicin.jpg',
      href: '/relaciones-internacionales',
    },
    {
      name: 'APN — Asociación Panamericana Nikkei',
      logo_url: '/media/images/home/logo-apn.jpg',
      href: 'http://apnorg.atwebpages.com/index.html',
    },
  ],
};

export const FALLBACK_NEWS_CATEGORIES = [
  { slug: 'institucional', name: 'Institucional' },
  { slug: 'cursos', name: 'Cursos y Cultura' },
  { slug: 'jdn', name: 'Joven Destacado Nikkei' },
  { slug: 'confra', name: 'CONFRA' },
  { slug: 'dale', name: 'DALE!' },
];

export const FALLBACK_NEWS = [
  {
    slug: 'renovacion-portal-institucional-cna',
    title: 'Nuevo portal institucional del Centro Nikkei Argentino',
    category_slug: 'institucional',
    category_name: 'Institucional',
    published_at: '2026-12-15T12:00:00Z',
    is_pinned: true,
    cover_image_url: '/media/images/archivo-wp/banners/banner-ppal-2.jpg',
    excerpt:
      'Presentamos nuestro sitio renovado para acercar las actividades culturales, programas juveniles y comunicados oficiales del CNA a toda la comunidad.',
    content: `
      <p>El <strong>Centro Nikkei Argentino (CNA)</strong> estrena su nuevo portal institucional con una arquitectura pensada para mantener informada a toda la comunidad sobre nuestras actividades, cursos y programas panamericanos.</p>
      <p>Desde esta sección de <em>Novedades</em> compartiremos periódicamente convocatorias, crónicas de eventos, aperturas de cursos y comunicados institucionales.</p>
    `,
  },
  {
    slug: 'xxxix-edicion-joven-destacado-nikkei',
    title: 'XXXIX Premio Joven Destacado Nikkei: reconocimiento al aporte en la sociedad argentina',
    category_slug: 'jdn',
    category_name: 'Joven Destacado Nikkei',
    published_at: '2026-11-20T12:00:00Z',
    is_pinned: true,
    cover_image_url: '/media/images/jdn/2024/jdn-2024-01.jpeg',
    excerpt:
      'El galardón anual distingue a jóvenes y organizaciones nikkei sobresalientes en Arte y Cultura, Deportes, Emprendedores y Profesionales.',
    content: `
      <p>En su trigésima novena edición, el premio <strong>Joven Destacado Nikkei (JDN)</strong> reconoce el papel predominante de integrantes e instituciones de la colectividad japonesa que realizan un aporte destacado a la sociedad argentina.</p>
      <p>Podés consultar las bases, la galería fotográfica y el listado histórico de premiados en la <a href="/joven-destacado-nikkei">sección dedicada a JDN</a>.</p>
    `,
  },
  {
    slug: 'cursos-cultura-e-idioma-japones-sede-almagro',
    title: 'Cursos permanentes de Idioma Japonés, Manga, Sumi-e, Shodo, Origami y Español',
    category_slug: 'cursos',
    category_name: 'Cursos y Cultura',
    published_at: '2026-11-05T12:00:00Z',
    is_pinned: true,
    cover_image_url: '/media/images/archivo-wp/banners/banner-cursos.jpg',
    excerpt:
      'Conocé la propuesta formativa abierta a todo público en nuestra sede de Bulnes 841, Almagro, con opciones individuales y grupales.',
    content: `
      <p>Nuestra oferta educativa está abierta tanto a descendientes nikkei como a todas las personas interesadas en la lengua y las artes tradicionales y contemporáneas de Japón.</p>
      <p>Visitá la sección <a href="/cursos">Cursos</a> o comunicate con Administración para consultar cupos y horarios vigentes.</p>
    `,
  },
];

export const FALLBACK_COURSES = [
  {
    slug: 'idioma-japones',
    symbol: '語',
    title: 'Idioma Japonés',
    levels: 'Niveles I, II, III y IV (Principiante, Intermedio y Avanzado)',
    modality: 'Cursos individuales y grupales',
    schedule: 'Consultar horarios vigentes en Administración',
    summary: 'Formación integral en comprensión, conversación, lectura y escritura japonesa.',
  },
  {
    slug: 'manga',
    symbol: '漫',
    title: 'Manga',
    levels: 'Todos los niveles',
    modality: 'Taller práctico grupal',
    schedule: 'Consultar horarios vigentes en Administración',
    summary: 'Dibujo estilo japonés, construcción de personajes, expresividad y narrativa secuencial.',
  },
  {
    slug: 'sumi-e',
    symbol: '墨',
    title: 'Sumi-e',
    levels: 'Todos los niveles',
    modality: 'Taller artístico',
    schedule: 'Consultar horarios vigentes en Administración',
    summary: 'Pintura tradicional japonesa a tinta monocroma basada en la síntesis y la armonía del trazo.',
  },
  {
    slug: 'shodo',
    symbol: '書',
    title: 'Shodo',
    levels: 'Todos los niveles',
    modality: 'Taller artístico',
    schedule: 'Consultar horarios vigentes en Administración',
    summary: 'Caligrafía tradicional japonesa con pincel y tinta: equilibrio, ritmo y concentración.',
  },
  {
    slug: 'origami',
    symbol: '折',
    title: 'Origami',
    levels: 'Todos los niveles',
    modality: 'Taller cultural',
    schedule: 'Consultar horarios vigentes en Administración',
    summary: 'Arte japonés del plegado de papel, explorando figuras tradicionales y contemporáneas.',
  },
  {
    slug: 'espanol-para-extranjeros',
    symbol: '西',
    title: 'Español para Extranjeros',
    levels: 'Adaptado a cada estudiante',
    modality: 'Clases individuales de 1 h, 1:30 h o 2 h',
    schedule: 'Días y horarios coordinados por Administración',
    summary: 'Clases personalizadas orientadas a residentes, estudiantes y visitantes extranjeros en Argentina.',
  },
];

export const FALLBACK_CONTACTS = [
  {
    area_key: 'administracion',
    area_name: 'Administración y Cursos',
    description: 'Consultas generales, turnos de atención en sede e información sobre cursos.',
    email: 'info@centronikkei.org.ar',
  },
  {
    area_key: 'jdn',
    area_name: 'Premio Joven Destacado Nikkei (JDN)',
    description: 'Consultas sobre bases, jurado y postulación anual de candidatos.',
    email: 'jdn@centronikkei.org.ar',
  },
  {
    area_key: 'dale',
    area_name: 'Intercambio Juvenil DALE!',
    description: 'Programa internacional de liderazgo vivencial para jóvenes de 18 a 35 años.',
    email: 'interdale@centronikkei.org.ar',
  },
  {
    area_key: 'internacionales',
    area_name: 'Relaciones Internacionales y COPANI',
    description: 'Vinculación con APN, COPANI e intercambios panamericanos.',
    email: 'copani@centronikkei.org.ar',
  },
];
