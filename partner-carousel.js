
document.querySelectorAll('.partner-showcase').forEach(section => {
 const carousel = section.querySelector('.partner-carousel');
 const button = section.querySelector('.partner-pause');
 if (!carousel || !button) return;
 button.addEventListener('click', () => {
  const paused = carousel.classList.toggle('is-paused');
  button.textContent = paused ? '▶ Resume scrolling' : 'Ⅱ Pause scrolling';
  button.setAttribute('aria-pressed', String(paused));
 });
});
