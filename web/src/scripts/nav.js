/**
 * Navegación principal accesible + Drawer mobile (<dialog>) en Vanilla JS.
 */
const drawer = document.getElementById('mobile-drawer');
const openBtn = document.getElementById('mobile-nav-open');
const closeBtn = document.getElementById('mobile-nav-close');

if (drawer && openBtn) {
  openBtn.addEventListener('click', () => {
    drawer.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  });

  const closeDrawer = () => {
    drawer.close();
    openBtn.setAttribute('aria-expanded', 'false');
  };

  closeBtn?.addEventListener('click', closeDrawer);

  // Cerrar al tocar el backdrop fuera del panel
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) closeDrawer();
  });

  drawer.addEventListener('close', () => {
    openBtn.setAttribute('aria-expanded', 'false');
  });
}

// Soporte de clic/teclado para menús desplegables desktop
const dropdownButtons = document.querySelectorAll('[data-dropdown-btn]');

function closeAllDropdowns(exceptItem = null) {
  document.querySelectorAll('.nav-item[data-open="true"]').forEach((item) => {
    if (item !== exceptItem) {
      item.dataset.open = 'false';
      item.querySelector('[data-dropdown-btn]')?.setAttribute('aria-expanded', 'false');
    }
  });
}

dropdownButtons.forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    const item = btn.closest('.nav-item');
    if (!item) return;
    const isOpen = item.dataset.open === 'true';
    closeAllDropdowns(item);
    item.dataset.open = isOpen ? 'false' : 'true';
    btn.setAttribute('aria-expanded', String(!isOpen));
  });
});

document.addEventListener('click', () => closeAllDropdowns());
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeAllDropdowns();
});
