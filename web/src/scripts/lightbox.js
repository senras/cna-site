/**
 * Visor modal Lightbox sobre <dialog> HTML5 nativo con navegación por teclado.
 */
const dialog = document.getElementById('gallery-lightbox');
if (dialog) {
  const imgEl = dialog.querySelector('[data-lb-img]');
  const captionEl = dialog.querySelector('[data-lb-caption]');
  const counterEl = dialog.querySelector('[data-lb-counter]');
  const prevBtn = dialog.querySelector('[data-lb-prev]');
  const nextBtn = dialog.querySelector('[data-lb-next]');
  const closeBtn = dialog.querySelector('[data-lb-close]');

  let activeGroup = [];
  let currentIndex = 0;

  const renderSlide = () => {
    const item = activeGroup[currentIndex];
    if (!item || !imgEl) return;
    imgEl.src = item.dataset.fullSrc || '';
    imgEl.alt = item.dataset.caption || '';
    if (captionEl) captionEl.textContent = item.dataset.caption || '';
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${activeGroup.length}`;
  };

  document.querySelectorAll('[data-lightbox-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const groupName = btn.dataset.group || 'default';
      activeGroup = Array.from(
        document.querySelectorAll(`[data-lightbox-item][data-group="${CSS.escape(groupName)}"]`)
      );
      currentIndex = Math.max(0, activeGroup.indexOf(btn));
      renderSlide();
      dialog.showModal();
    });
  });

  const step = (delta) => {
    if (!activeGroup.length) return;
    currentIndex = (currentIndex + delta + activeGroup.length) % activeGroup.length;
    renderSlide();
  };

  prevBtn?.addEventListener('click', () => step(-1));
  nextBtn?.addEventListener('click', () => step(1));
  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
}
