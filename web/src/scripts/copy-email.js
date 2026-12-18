/**
 * Copiar dirección de correo electrónico al portapapeles con confirmación visual.
 */
document.querySelectorAll('[data-copy-email]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const email = btn.dataset.copyEmail;
    if (!email) return;
    const originalLabel = btn.dataset.label || btn.textContent;
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = '¡Copiado!';
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1800);
    } catch {
      window.prompt('Copiá esta dirección de correo:', email);
    }
  });
});
