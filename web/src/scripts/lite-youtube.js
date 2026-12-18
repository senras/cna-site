/**
 * Fachada ligera para videos de YouTube (0 KB de scripts de YouTube hasta hacer clic).
 */
document.querySelectorAll('[data-lite-yt]').forEach((container) => {
  const activate = () => {
    if (container.dataset.loaded === 'true') return;
    const videoId = container.dataset.liteYt;
    const title = container.dataset.title || 'Video institucional CNA';
    if (!videoId) return;

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;

    container.innerHTML = '';
    container.appendChild(iframe);
    container.dataset.loaded = 'true';
  };

  container.addEventListener('click', activate);
  container.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  });
});
